"""YouTube thumbnail(s) for "What Is at the Edge of the Universe?".

Renders the observable-universe bubble, a galaxy backdrop and the astronaut with
the film's own renderer, composites them in HDR and sets the headline in Inter.

  VIDEO_PROJECT=edge python3 projects/edge/thumbnail.py      -> out/edge_thumbnail_*.jpg
"""
import os, sys
import numpy as np
import cv2
from PIL import Image, ImageDraw, ImageFilter, ImageFont

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
sys.path.insert(0, ROOT)
os.environ.setdefault("VIDEO_PROJECT", "edge")

from render.film import Film, post  # noqa: E402
from render.components.camera_rig import Camera  # noqa: E402
from render import astronaut as A, models  # noqa: E402

W, H = 1920, 1080
TEXT = (243, 239, 232)
ACCENT = (255, 155, 66)
BLACK = "/usr/share/fonts/opentype/inter/Inter-Black.otf"


def shot(spec):
    return dict(start=0.0, end=1.0, spec=spec, ch=1, sid="thumb", part=(0.0, 1.0))


def render_layers(film, v):
    # backdrop: deep galaxy field
    bg, _ = film.render_shot(shot({"kind": "cosmos", "field": "web", "stars": True,
                                   "cam": {"from": dict(pos=[2100, 0, 0], yaw=v["bgYaw"], pitch=-6, fov=70, roll=0)}}), 0.5)
    # the observable-universe bubble (centred), shifted later
    bub, _ = film.render_shot(shot({"kind": "bubble", "dist": v["dist"], "az": v["az"], "el": 20, "fov": 50,
                                    "glow": 1.0}), 0.5)
    # astronaut on a matte: render over 0 and over 1, alpha = 1 - difference
    p = dict(r=5000, incl=18, az=20, yaw=0, pitch=0, roll=0, fov=40)
    cam = Camera(p, W, H)
    film.T.update(5000.0)
    P = film._P(cam, 5000.0, 0.5, disk=0.0, bh_on=0.0)
    light = A.env_lighting(P, film.T, film.sky, film.tex)
    a0 = np.zeros((H, W, 3), np.float32); a1 = np.ones((H, W, 3), np.float32)
    for img in (a0, a1):
        models.draw(img, cam, v["astro"], "astro", P, film.T, film.sky, film.tex, light, 0.5)
    alpha = np.clip(1.0 - (a1 - a0).mean(2, keepdims=True), 0, 1)
    return bg, bub, a0, alpha


def composite(bg, bub, ast, alpha, v):
    dx, dy = v["shift"]
    M = np.float32([[1, 0, dx], [0, 1, dy]])
    bub = cv2.warpAffine(bub, M, (W, H), borderValue=(0, 0, 0))
    hdr = bg * v["bgDim"] + bub
    # warm rim light on the astronaut from the bubble side
    ast = ast * np.array([1.12, 1.0, 0.92], np.float32) * v["astroGain"]
    hdr = hdr * (1 - alpha) + ast
    out = post.finish(hdr, 0, exposure=1.05, bloom_k=0.09, grain=0.01)
    return Image.fromarray(out)


def fit_font(text, width, start):
    s = start
    while s > 40:
        f = ImageFont.truetype(BLACK, s)
        if f.getbbox(text)[2] <= width:
            return f
        s -= 4
    return ImageFont.truetype(BLACK, s)


def headline(im, lines, x, y, width):
    """lines: [(text, colour, max_size)] stacked, left aligned, with a soft dark halo."""
    halo = Image.new("L", im.size, 0)
    hd = ImageDraw.Draw(halo)
    layout = []
    cy = y
    for text, col, size in lines:
        f = fit_font(text, width, size)
        bb = f.getbbox(text)
        layout.append((text, col, f, cy - bb[1]))
        hd.text((x, cy - bb[1]), text, font=f, fill=255, stroke_width=int(f.size * 0.10), stroke_fill=255)
        cy += (bb[3] - bb[1]) + int(f.size * 0.16)
    halo = halo.filter(ImageFilter.GaussianBlur(26))
    dark = Image.new("RGB", im.size, (5, 6, 10))
    im = Image.composite(dark, im, halo.point(lambda a: int(a * 0.85)))
    d = ImageDraw.Draw(im)
    for text, col, f, ty in layout:
        d.text((x + 4, ty + 6), text, font=f, fill=(0, 0, 0))
        d.text((x, ty), text, font=f, fill=col)
    return im, cy


def arrow(im, p0, p1, w=14):
    d = ImageDraw.Draw(im)
    x0, y0 = p0; x1, y1 = p1
    pts = []
    for i in range(41):  # gentle curve
        s = i / 40
        cx = x0 + (x1 - x0) * s; cy = y0 + (y1 - y0) * s - 70 * 4 * s * (1 - s)
        pts.append((cx, cy))
    d.line(pts, fill=ACCENT, width=w, joint="curve")
    (ax, ay), (bx, by) = pts[-4], pts[-1]
    v = np.array([bx - ax, by - ay], float); v /= np.linalg.norm(v); n = np.array([-v[1], v[0]])
    tip = np.array([bx, by]) + v * 22
    d.polygon([tuple(tip), tuple(tip - v * 52 + n * 30), tuple(tip - v * 52 - n * 30)], fill=ACCENT)
    return im


VARIANTS = {
    "A": dict(dist=5.0, az=150, shift=(380, 20), bgYaw=10, bgDim=0.38, astroGain=1.05,
              astro=dict(x=-2.35, y=-2.25, z=10.8, yaw=70, pitch=6, roll=-8, pose="reach"),
              lines=[("WHAT'S BEYOND", TEXT, 150), ("THE EDGE?", ACCENT, 230)],
              arrow=((640, 690), (905, 575))),
    "B": dict(dist=4.4, az=200, shift=(330, 40), bgYaw=40, bgDim=0.38, astroGain=1.1,
              astro=dict(x=-1.55, y=-2.35, z=22.0, yaw=95, pitch=4, roll=-10, pose="reach"),
              lines=[("IS THERE AN", TEXT, 150), ("EDGE?", ACCENT, 300)],
              arrow=None),
}


def main():
    film = Film()
    os.makedirs(os.path.join(ROOT, "out"), exist_ok=True)
    for name, v in VARIANTS.items():
        bg, bub, ast, alpha = render_layers(film, v)
        im = composite(bg, bub, ast, alpha, v)
        im, _ = headline(im, v["lines"], 80, 70, 860)
        if v["arrow"]:
            im = arrow(im, *v["arrow"])
        big = os.path.join(ROOT, "out", f"edge_thumbnail_{name}.png")
        im.save(big)
        small = im.resize((1280, 720), Image.LANCZOS)
        p = os.path.join(ROOT, "out", f"edge_thumbnail_{name}.jpg")
        small.save(p, quality=92, optimize=True)
        print("wrote", p, os.path.getsize(p) // 1024, "KB")


if __name__ == "__main__":
    main()
