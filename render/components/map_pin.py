"""MapPin: a location pin with a pulsing ring and a short label ("YOU ARE HERE")."""
import math
from PIL import ImageDraw
from .typo import font, tracked, tracked_width, TEXT, ACCENT, ease


def draw_pin(layer, anchor, text, age, sub=None):
    if anchor is None or age < 0:
        return
    W, H = layer.size
    d = ImageDraw.Draw(layer)
    x, y = anchor
    a = ease(age / 0.35)
    drop = (1 - ease(age / 0.5)) * 40
    # pulsing ring on the spot
    ph = (age * 0.8) % 1.0
    rr = 10 + 46 * ph
    d.ellipse([x - rr, y - rr * 0.45, x + rr, y + rr * 0.45], outline=(*ACCENT, int(200 * a * (1 - ph))), width=3)
    # pin body: circle head + point
    hy = y - 58 - drop
    r = 17
    d.polygon([(x - r * 0.72, hy + r * 0.62), (x + r * 0.72, hy + r * 0.62), (x, y - drop)], fill=(*ACCENT, int(255 * a)))
    d.ellipse([x - r, hy - r, x + r, hy + r], fill=(*ACCENT, int(255 * a)))
    d.ellipse([x - 6, hy - 6, x + 6, hy + 6], fill=(5, 6, 10, int(255 * a)))
    f = font(28, "Bold")
    w = tracked_width(d, text, f, 4)
    tracked(d, (x - w / 2, hy - r - 50), text, f, (*TEXT, int(255 * a)), 4)
    if sub:
        fs = font(22, "Medium")
        sw = d.textlength(sub, font=fs)
        d.text((x - sw / 2, hy - r - 16), sub, font=fs, fill=(*TEXT, int(200 * a)))
