"""Shared typography: one font family (Inter), three colours."""
from functools import lru_cache
from PIL import ImageFont

FONT_DIR = "/usr/share/fonts/opentype/inter/"
TEXT = (243, 239, 232)      # #F3EFE8
ACCENT = (255, 155, 66)     # #FF9B42
BG = (5, 6, 10)             # #05060A


@lru_cache(None)
def font(size, weight="SemiBold"):
    return ImageFont.truetype(FONT_DIR + f"Inter-{weight}.otf", size)


def tracked(draw, xy, text, fnt, fill, tracking=0.0, anchor_center=False):
    """Draw text with letter spacing (tracking in px). Returns width."""
    widths = [draw.textlength(ch, font=fnt) for ch in text]
    total = sum(widths) + tracking * (len(text) - 1)
    x, y = xy
    if anchor_center:
        x -= total / 2
    for ch, w in zip(text, widths):
        draw.text((x, y), ch, font=fnt, fill=fill)
        x += w + tracking
    return total


def tracked_width(draw, text, fnt, tracking=0.0):
    return sum(draw.textlength(ch, font=fnt) for ch in text) + tracking * (len(text) - 1)


def mix(a, b, k):
    return tuple(int(round(x + (y - x) * k)) for x, y in zip(a, b))


def ease(t):
    t = min(max(t, 0.0), 1.0)
    return 1 - (1 - t) ** 3
