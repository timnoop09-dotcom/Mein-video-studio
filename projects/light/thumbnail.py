"""YouTube thumbnails for "What If You Traveled at the Speed of Light?".

Renders the film's own relativistic warp scene (ship from behind, starlight crowded
and blue-shifted ahead) and sets the headline in Inter with the film's three colours.

  VIDEO_PROJECT=light python3 projects/light/thumbnail.py   -> out/light_thumbnail_*.jpg
"""
import os, sys
from PIL import Image, ImageDraw

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
sys.path.insert(0, ROOT)
os.environ.setdefault("VIDEO_PROJECT", "light")

from render.film import Film  # noqa: E402
from projects.light.shots import warp  # noqa: E402
from projects.humans.thumbnail import render, grade  # noqa: E402  (shared thumbnail helpers)
from projects.edge.thumbnail import headline, fit_font, TEXT, ACCENT  # noqa: E402

VARIANTS = {
    # chase view at 99 % of c: ship on the right, starbow tunnel ahead
    "A": dict(spec=warp(beta=0.99, fov=95, tunnel=0.45, streak=0.85, ship=1, shipx=0.72, shipy=0.70, ships=260,
                        thrust=0.6, glow=0.25, bank=-6),
              k=0.5, exposure=0.95, grade=(1.12, 1.2, 0.5),
              lines=[("TRAVELING AT", TEXT, 140), ("LIGHT", ACCENT, 300), ("SPEED?", ACCENT, 300)]),
    # same scene, the time-dilation hook as the headline
    "B": dict(spec=warp(beta=0.99, fov=95, tunnel=0.45, streak=0.85, ship=1, shipx=0.72, shipy=0.70, ships=260,
                        thrust=0.6, glow=0.25, bank=-6),
              k=0.5, exposure=0.95, grade=(1.12, 1.2, 0.5),
              lines=[("YOU: 10 YEARS", TEXT, 150), ("EARTH: 71 YEARS", ACCENT, 250)], badge="AT 99% OF LIGHT SPEED"),
}


def badge(im, text, x, y):
    """Small accent-outlined pill, e.g. '99% OF c'."""
    d = ImageDraw.Draw(im)
    f = fit_font(text, 600, 64)
    bb = f.getbbox(text)
    w, h = bb[2] - bb[0], bb[3] - bb[1]
    pad = 26
    d.rounded_rectangle((x, y, x + w + 2 * pad, y + h + 2 * pad), radius=18, fill=(5, 6, 10), outline=ACCENT, width=6)
    d.text((x + pad - bb[0], y + pad - bb[1]), text, font=f, fill=TEXT)
    return im


def main():
    film = Film()
    os.makedirs(os.path.join(ROOT, "out"), exist_ok=True)
    only = sys.argv[1:] or list(VARIANTS)
    for name in only:
        v = VARIANTS[name]
        im = render(film, v, v["spec"])
        im, bottom = headline(im, v["lines"], 80, 70, 860)
        if v.get("badge"):
            badge(im, v["badge"], 84, bottom + 30)
        big = os.path.join(ROOT, "out", f"light_thumbnail_{name}.png")
        im.save(big)
        p = os.path.join(ROOT, "out", f"light_thumbnail_{name}.jpg")
        im.resize((1280, 720), Image.LANCZOS).save(p, quality=92, optimize=True)
        print("wrote", p, os.path.getsize(p) // 1024, "KB")


if __name__ == "__main__":
    main()
