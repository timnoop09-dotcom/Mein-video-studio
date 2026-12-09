"""YouTube thumbnails for "What If We Discovered Alien Life Tomorrow?".

Renders the film's own scenes and sets the headline in Inter with the film's three colours.
Every variant is framed as a question / "what if", matching the hypothetical premise.

  VIDEO_PROJECT=aliens python3 projects/aliens/thumbnail.py [A B ...]   -> out/aliens_thumbnail_*.jpg
"""
import os, sys
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
sys.path.insert(0, ROOT)
os.environ.setdefault("VIDEO_PROJECT", "aliens")

from render.film import Film  # noqa: E402
from projects.aliens.shots import se  # noqa: E402
from projects.humans.thumbnail import render, grade  # noqa: E402  (shared thumbnail helpers)
from projects.edge.thumbnail import headline, TEXT, ACCENT  # noqa: E402
from projects.light.thumbnail import badge  # noqa: E402

VARIANTS = {
    # lone radio telescope under the Milky Way, catching the signal
    "A": dict(spec=se("dish", mode="single", tilt=-18, zoom=1.25, cx=0.5, cy=0.62, dx=0.17),
              k=0.6, exposure=1.0, grade=(1.12, 1.15, 0.45),
              lines=[("WHAT IF", TEXT, 170), ("WE'RE NOT", TEXT, 170), ("ALONE?", ACCENT, 300)]),
    # the crowd in the square watching the (hypothetical) breaking news
    "B": dict(spec=se("square", mood="cheer", zoom=1.08, cy=0.6),
              k=0.7, exposure=1.0, grade=(1.1, 1.15, 0.4),
              lines=[("ALIEN LIFE", ACCENT, 250), ("FOUND TOMORROW?", TEXT, 160)], top=230),
    # the imagined alien world with its ring, looking back
    "C": dict(spec=se("alien", mode="surface", zoom=1.05, cx=0.3, cy=0.6, dx=0.12),
              k=0.6, exposure=1.0, grade=(1.12, 1.2, 0.45),
              lines=[("IS ANYONE", TEXT, 190), ("OUT THERE?", ACCENT, 260)]),
}


def main():
    film = Film()
    os.makedirs(os.path.join(ROOT, "out"), exist_ok=True)
    only = sys.argv[1:] or list(VARIANTS)
    for name in only:
        v = VARIANTS[name]
        im = render(film, v, v["spec"])
        if v.get("top"):
            W = im.size[0]
            im, bottom = headline(im, v["lines"], 90, v["top"], W - 180)
        else:
            im, bottom = headline(im, v["lines"], 90, 90, 900)
        if v.get("badge"):
            badge(im, v["badge"], 94, bottom + 30)
        big = os.path.join(ROOT, "out", f"aliens_thumbnail_{name}.png")
        im.save(big)
        p = os.path.join(ROOT, "out", f"aliens_thumbnail_{name}.jpg")
        im.resize((1280, 720), Image.LANCZOS).save(p, quality=92, optimize=True)
        print("wrote", p, os.path.getsize(p) // 1024, "KB")


if __name__ == "__main__":
    main()
