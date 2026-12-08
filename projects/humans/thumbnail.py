"""YouTube thumbnails for "What If Every Human Suddenly Disappeared?".

Renders frames of the film's own world scenes (overgrown skyline, empty street)
and sets the headline in Inter with the film's three colours.

  VIDEO_PROJECT=humans python3 projects/humans/thumbnail.py   -> out/humans_thumbnail_*.jpg
"""
import os, sys
from PIL import Image, ImageDraw

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
sys.path.insert(0, ROOT)
os.environ.setdefault("VIDEO_PROJECT", "humans")

from render.film import Film, post  # noqa: E402
from projects.humans.shots import SHOTS, BUSY, street  # noqa: E402
from projects.edge.thumbnail import headline, TEXT, ACCENT  # noqa: E402  (shared thumbnail helpers)

VARIANTS = {
    # split: the same street, busy at night | reclaimed by nature
    "A": dict(split=(street(**BUSY, camz=3, camy=2.0), street(**{**SHOTS["s87"], "camz": 3, "camy": 2.0})),
              k=0.5, exposure=1.06,
              lines=[("EVERY HUMAN", TEXT, 150), ("GONE?", ACCENT, 300)]),
    # empty dawn street, nobody left
    "B": dict(sid="s87", k=0.5, exposure=1.05,
              lines=[("EARTH", TEXT, 200), ("WITHOUT", TEXT, 200), ("US", ACCENT, 330)]),
}


def render(film, v, spec=None):
    spec = dict(spec or SHOTS[v["sid"]])
    dur = 6.0
    sh = dict(start=0.0, end=dur, spec=spec, ch=1, sid=v.get("sid", "thumb"), part=(0.0, 1.0))
    t = v["k"] * dur
    img = film.render_shot(sh, t)
    if isinstance(img, tuple):
        img = img[0]
    out = post.finish(img, 0, exposure=v["exposure"], bloom_k=0.08, grain=0.008)
    return Image.fromarray(out)


def split(left, right):
    """Diagonal before/after split with an accent seam."""
    W, H = left.size
    mask = Image.new("L", (W, H), 0)
    d = ImageDraw.Draw(mask)
    x0, x1 = int(W * 0.60), int(W * 0.50)  # seam leans to the left
    d.polygon([(x0, 0), (W, 0), (W, H), (x1, H)], fill=255)
    im = Image.composite(right, left, mask)
    d = ImageDraw.Draw(im)
    d.line([(x0, 0), (x1, H)], fill=ACCENT, width=12)
    return im


def main():
    film = Film()
    os.makedirs(os.path.join(ROOT, "out"), exist_ok=True)
    for name, v in VARIANTS.items():
        if "split" in v:
            im = split(render(film, v, v["split"][0]), render(film, v, v["split"][1]))
        else:
            im = render(film, v)
        im, _ = headline(im, v["lines"], 80, 70, 900)
        big = os.path.join(ROOT, "out", f"humans_thumbnail_{name}.png")
        im.save(big)
        p = os.path.join(ROOT, "out", f"humans_thumbnail_{name}.jpg")
        im.resize((1280, 720), Image.LANCZOS).save(p, quality=92, optimize=True)
        print("wrote", p, os.path.getsize(p) // 1024, "KB")


if __name__ == "__main__":
    main()
