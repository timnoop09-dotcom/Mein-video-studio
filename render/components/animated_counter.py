"""AnimatedCounter: label + large number that counts with an ease-out curve."""
from PIL import ImageDraw
from .typo import font, tracked, tracked_width, TEXT, ACCENT, ease


def fmt(v, decimals=0):
    if decimals:
        return f"{v:,.{decimals}f}"
    return f"{int(round(v)):,}"


def draw_counter(layer, label, v0, v1, suffix, k, age, note=None, y=None, decimals=0):
    if age < 0:
        return
    W, H = layer.size
    d = ImageDraw.Draw(layer)
    a = int(255 * ease(age / 0.4))
    y = y if y is not None else H - 300
    val = v0 + (v1 - v0) * ease(k)
    s = fmt(val, decimals) + suffix
    f = font(92, "Bold")
    # fixed-width digits so the number does not wobble while counting
    cw = max(d.textlength(c, font=f) for c in "0123456789")
    widths = [cw if c.isdigit() else d.textlength(c, font=f) for c in s]
    total = sum(widths)
    x = (W - total) / 2
    fl = font(24, "Bold")
    lw = tracked_width(d, label, fl, 4)
    tracked(d, ((W - lw) / 2, y - 40), label, fl, (*ACCENT, a), 4)
    for c, w in zip(s, widths):
        d.text((x + (w - d.textlength(c, font=f)) / 2, y), c, font=f, fill=(*TEXT, a))
        x += w
    if note:
        fn = font(22, "Medium")
        nw = d.textlength(note, font=fn)
        d.text(((W - nw) / 2, y + 112), note, font=fn, fill=(*TEXT, int(a * 0.7)))
