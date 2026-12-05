"""CLI.
  python3 -m render.main stills [--ids s01,s02] [--at 0.6]     -> stills/<shot>.png + contact sheets
  python3 -m render.main video [--workers 4]                    -> build/video_noaudio.mp4
"""
import argparse, os, subprocess, sys, time, math
import numpy as np

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def stills(ids=None, at=(0.65,), scale=1.0):
    from .film import Film
    import cv2
    film = Film()
    os.makedirs(os.path.join(ROOT, "stills"), exist_ok=True)
    paths = []
    for n, sh in enumerate(film.shots):
        name = sh["sid"] or "intro"
        if sh.get("alt"):
            name += "b"
        if ids and (sh["sid"] or "intro") not in ids:
            continue
        for a in at:
            t = sh["start"] + (sh["end"] - sh["start"]) * a
            t0 = time.time()
            img = film.frame(t, int(t * 30))
            p = os.path.join(ROOT, "stills", f"{n:03d}_{name}_{int(a * 100)}.png")
            cv2.imwrite(p, img[:, :, ::-1])
            paths.append(p)
            print(f"{name} t={t:.2f} {time.time() - t0:.2f}s", flush=True)
    return paths


def _worker(args):
    wid, f0, f1, out, fps = args
    os.environ["NUMBA_NUM_THREADS"] = os.environ.get("NUMBA_NUM_THREADS", "1")
    from .film import Film
    film = Film()
    cmd = ["ffmpeg", "-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{film.W}x{film.H}",
           "-r", str(fps), "-i", "-", "-c:v", "libx264", "-preset", "medium", "-crf", "15", "-pix_fmt", "yuv420p",
           "-threads", "1", out]
    pr = subprocess.Popen(cmd, stdin=subprocess.PIPE)
    t0 = time.time()
    for fi in range(f0, f1):
        img = film.frame(fi / fps, fi)
        pr.stdin.write(img.tobytes())
        if (fi - f0) % 50 == 0:
            el = time.time() - t0
            done = fi - f0 + 1
            print(f"[w{wid}] {done}/{f1 - f0} frames  {el / done:.2f}s/f", flush=True)
    pr.stdin.close(); pr.wait()
    return out


def video(workers=4, fps=30, start=None, end=None, segs=None):
    import json
    from multiprocessing import get_context
    timing = json.load(open(os.path.join(ROOT, "build", "timing.json")))
    total = int(math.ceil(timing["total"] * fps))
    f_start = int((start or 0) * fps); f_end = int(end * fps) if end else total
    nseg = segs or workers * 3
    bounds = np.linspace(f_start, f_end, nseg + 1).astype(int)
    os.makedirs(os.path.join(ROOT, "build", "segs"), exist_ok=True)
    jobs = [(i, bounds[i], bounds[i + 1], os.path.join(ROOT, "build", "segs", f"seg_{i:03d}.mp4"), fps)
            for i in range(nseg)]
    todo = [j for j in jobs if not os.path.exists(j[3])]
    print(f"{len(todo)} of {len(jobs)} segments to render", flush=True)
    ctx = get_context("fork")
    with ctx.Pool(workers) as pool:
        for out in pool.imap_unordered(_worker, todo):
            print("done", out, flush=True)
    lst = os.path.join(ROOT, "build", "segs", "list.txt")
    with open(lst, "w") as f:
        for j in jobs:
            f.write(f"file '{j[3]}'\n")
    out = os.path.join(ROOT, "build", "video_noaudio.mp4")
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-f", "concat", "-safe", "0", "-i", lst, "-c", "copy", out], check=True)
    print("wrote", out)


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("cmd")
    ap.add_argument("--ids")
    ap.add_argument("--at", default="0.65")
    ap.add_argument("--workers", type=int, default=4)
    ap.add_argument("--segs", type=int)
    a = ap.parse_args()
    if a.cmd == "stills":
        stills(a.ids.split(",") if a.ids else None, tuple(float(x) for x in a.at.split(",")))
    elif a.cmd == "video":
        video(a.workers, segs=a.segs)
