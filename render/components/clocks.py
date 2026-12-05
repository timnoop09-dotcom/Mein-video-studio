"""Digital clocks for gravitational time dilation."""
from PIL import ImageDraw
from .typo import font, tracked, tracked_width, TEXT, ACCENT, ease


def hms(sec):
    sec = max(sec, 0.0)
    h = int(sec // 3600); m = int(sec % 3600 // 60); s = sec % 60
    return f"{h:02d}:{m:02d}:{s:04.1f}"


def _digits(d, x, y, s, f, fill):
    cw = max(d.textlength(c, font=f) for c in "0123456789")
    for c in s:
        w = cw if c.isdigit() else d.textlength(c, font=f)
        d.text((x + (w - d.textlength(c, font=f)) / 2, y), c, font=f, fill=fill)
        x += w
    return x


def _width(d, s, f):
    cw = max(d.textlength(c, font=f) for c in "0123456789")
    return sum(cw if c.isdigit() else d.textlength(c, font=f) for c in s)


def panel(layer, cx, y, label, value, rate_txt, a, accent=False, sub=None):
    d = ImageDraw.Draw(layer)
    fl = font(22, "Bold"); fv = font(64, "SemiBold"); fr = font(24, "Medium")
    w = max(_width(d, value, fv), tracked_width(d, label, fl, 4)) + 70
    x0 = cx - w / 2
    d.rounded_rectangle([x0, y, x0 + w, y + 170], 14, fill=(5, 6, 10, int(170 * a)),
                        outline=(*(ACCENT if accent else TEXT), int(150 * a)), width=2)
    lw = tracked_width(d, label, fl, 4)
    tracked(d, (cx - lw / 2, y + 18), label, fl, (*(ACCENT if accent else TEXT), int(255 * a)), 4)
    vw = _width(d, value, fv)
    _digits(d, cx - vw / 2, y + 50, value, fv, (*TEXT, int(255 * a)))
    rw = d.textlength(rate_txt, font=fr)
    d.text((cx - rw / 2, y + 128), rate_txt, font=fr, fill=(*(ACCENT if accent else TEXT), int(220 * a)))


def draw_clocks(layer, far_s, near_s, rate, age, fast_years=None):
    a = ease(age / 0.4)
    W, H = layer.size
    y = H - 300
    if fast_years is not None:
        panel(layer, W * 0.27, y, "FAR AWAY  ·  YOUR FRIEND", f"+{int(fast_years):,} YRS", "time keeps passing", a)
    else:
        panel(layer, W * 0.27, y, "FAR AWAY  ·  YOUR FRIEND", hms(far_s), "rate  1.00x", a)
    panel(layer, W * 0.73, y, "NEAR THE BLACK HOLE  ·  YOU", hms(near_s), f"as seen from afar  {rate:.2f}x", a, accent=True)


def draw_single(layer, at, label, sec, age):
    a = ease(age / 0.4)
    W, H = layer.size
    panel(layer, at[0] * W, at[1] * H, label, hms(sec), "rate  1.00x  (for you)", a, accent=True)
