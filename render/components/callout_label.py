"""CalloutLabel: dot on the subject, leader line, title + subtitle."""
from PIL import ImageDraw
from .typo import font, tracked, tracked_width, TEXT, ACCENT, ease


def draw_callout(layer, anchor, at, text, sub, age):
    if anchor is None or age < 0:
        return
    W, H = layer.size
    d = ImageDraw.Draw(layer)
    ax, ay = anchor
    lx, ly = at[0] * W, at[1] * H
    k1 = ease(age / 0.45)
    k2 = ease((age - 0.3) / 0.45)
    r = 7 * ease(age / 0.25)
    d.ellipse([ax - r, ay - r, ax + r, ay + r], outline=(*ACCENT, 255), width=3)
    d.ellipse([ax - 3, ay - 3, ax + 3, ay + 3], fill=(*ACCENT, 255))
    # elbow leader line
    ex = lx; ey = ly
    mx, my = ax + (ex - ax) * min(k1 * 1.6, 1), ay + (ey - ay) * min(k1 * 1.6, 1)
    d.line([(ax, ay), (mx, my)], fill=(*ACCENT, 230), width=3)
    f1 = font(30, "Bold"); f2 = font(22, "Medium")
    w1 = tracked_width(d, text, f1, 3)
    right = lx >= ax
    if k1 > 0.6:
        kk = min(1, (k1 - 0.6) / 0.4)
        x2 = lx + (w1 + 20) * kk * (1 if right else -1)
        d.line([(lx, ly), (x2, ly)], fill=(*ACCENT, 230), width=3)
    if k2 > 0:
        tx = lx + 10 if right else lx - 10 - w1
        a = int(255 * k2)
        tracked(d, (tx, ly - 44 + (1 - k2) * 10), text, f1, (*TEXT, a), 3)
        if sub:
            sw = d.textlength(sub, font=f2)
            sx = tx if right else lx - 10 - sw
            d.text((sx, ly + 12), sub, font=f2, fill=(*TEXT, int(a * 0.8)))
