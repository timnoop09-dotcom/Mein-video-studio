"""Short scientific text overlays: title, tag, HUD, formula, theory pair, end cards."""
import math
from PIL import ImageDraw
from .typo import font, tracked, tracked_width, TEXT, ACCENT, ease


def draw_title(layer, text, age, y=None):
    """Big tracked caps in the lower third."""
    if age < 0:
        return
    W, H = layer.size
    d = ImageDraw.Draw(layer)
    f = font(58, "Bold")
    tr = 10 - 4 * ease(age / 1.2)
    w = tracked_width(d, text, f, tr)
    if w > W - 240:
        f = font(46, "Bold"); w = tracked_width(d, text, f, tr)
    a = ease(age / 0.5)
    y = y if y is not None else H - 250
    tracked(d, ((W - w) / 2, y), text, f, (*TEXT, int(255 * a)), tr)
    lw = w * ease((age - 0.15) / 0.6)
    d.rectangle([(W - lw) / 2, y + 82, (W + lw) / 2, y + 85], fill=(*ACCENT, int(255 * a)))


def draw_tag(layer, text, age, quiet=False):
    if age < 0:
        return
    W, H = layer.size
    d = ImageDraw.Draw(layer)
    f = font(22, "Bold")
    w = tracked_width(d, text, f, 3)
    a = ease(age / 0.4) * (0.6 if quiet else 1.0)
    x1 = W - 96; x0 = x1 - w - 44; y0 = H - 128; y1 = y0 + 48
    d.rounded_rectangle([x0, y0, x1, y1], 24, fill=(5, 6, 10, int(150 * a)), outline=(*ACCENT, int(255 * a)), width=2)
    d.ellipse([x0 + 16, y0 + 19, x0 + 26, y0 + 29], fill=(*ACCENT, int(255 * a)))
    tracked(d, (x0 + 34, y0 + 11), text, f, (*TEXT, int(255 * a)), 3)


def draw_hud(layer, text, at, age, t):
    if age < 0:
        return
    W, H = layer.size
    d = ImageDraw.Draw(layer)
    f = font(28, "SemiBold")
    w = tracked_width(d, text, f, 4)
    a = ease(age / 0.3)
    cx, cy = at[0] * W, at[1] * H
    x0 = cx - w / 2 - 40; x1 = cx + w / 2 + 24
    d.rectangle([x0, cy - 34, x1, cy + 34], fill=(5, 6, 10, int(120 * a)), outline=(*TEXT, int(110 * a)), width=2)
    for (x, s) in ((x0, 1), (x1, -1)):
        d.line([(x, cy - 34), (x + 18 * s, cy - 34)], fill=(*ACCENT, int(255 * a)), width=3)
        d.line([(x, cy + 34), (x + 18 * s, cy + 34)], fill=(*ACCENT, int(255 * a)), width=3)
    blink = 0.5 + 0.5 * math.cos(t * 6)
    d.ellipse([x0 + 16, cy - 6, x0 + 28, cy + 6], fill=(*ACCENT, int(255 * a * blink)))
    tracked(d, (x0 + 40, cy - 18), text, f, (*TEXT, int(255 * a)), 4)


def draw_formula(layer, age):
    if age < 0:
        return
    W, H = layer.size
    d = ImageDraw.Draw(layer)
    a = ease(age / 0.5)
    f = font(36, "Medium"); fl = font(20, "Bold")
    s = "clock rate  =  √( 1 − Rs / r )"
    w = d.textlength(s, font=f)
    y = H - 160
    d.text(((W - w) / 2, y), s, font=f, fill=(*TEXT, int(235 * a)))
    lab = "Rs = EVENT-HORIZON RADIUS,  r = YOUR DISTANCE"
    lw = tracked_width(d, lab, fl, 2)
    tracked(d, ((W - lw) / 2, y + 54), lab, fl, (*ACCENT, int(220 * a)), 2)


def draw_pair(layer, left, right, age):
    if age < 0:
        return
    W, H = layer.size
    d = ImageDraw.Draw(layer)
    f = font(40, "Bold")
    aL = ease(age / 0.5); aR = ease((age - 0.5) / 0.5); aQ = ease((age - 1.1) / 0.5)
    y = H / 2 + 170
    wl = tracked_width(d, left, f, 4); wr = tracked_width(d, right, f, 4)
    tracked(d, (W * 0.27 - wl / 2, y), left, f, (*TEXT, int(255 * aL)), 4)
    tracked(d, (W * 0.73 - wr / 2, y), right, f, (*TEXT, int(255 * aR)), 4)
    fq = font(110, "Bold")
    q = "+ ?"
    wq = d.textlength(q, font=fq)
    d.text(((W - wq) / 2, H / 2 - 70), q, font=fq, fill=(*ACCENT, int(255 * aQ)))


def draw_card(layer, text, accent, age, dur, y_frac=0.70):
    """centred end card. '|' breaks lines; the accent phrase (its last occurrence) is highlighted."""
    if age < 0 or age > dur:
        return
    W, H = layer.size
    d = ImageDraw.Draw(layer)
    a = ease(age / 0.9) * (1 - ease((age - dur + 0.8) / 0.8))
    f = font(66, "Bold")
    lines = [ln.strip().split(" ") for ln in text.split("|")]
    flat = [w for ln in lines for w in ln]
    accw = accent.split(" ")
    acc_idx = set()
    for i in range(len(flat) - len(accw), -1, -1):
        if [w.strip(".,") for w in flat[i:i + len(accw)]] == [w.strip(".,") for w in accw]:
            acc_idx = set(range(i, i + len(accw)))
            break
    tr = 3
    space = d.textlength(" ", font=f) + 8
    lh = 92
    y0 = H * y_frac - (len(lines) - 1) * lh / 2 + (1 - ease(age / 1.2)) * 16
    gi = 0
    for li, words in enumerate(lines):
        ws = [tracked_width(d, w, f, tr) for w in words]
        total = sum(ws) + space * (len(words) - 1)
        x = (W - total) / 2
        y = y0 + li * lh
        for w, wd in zip(words, ws):
            col = ACCENT if gi in acc_idx else TEXT
            tracked(d, (x, y), w, f, (*col, int(255 * a)), tr)
            x += wd + space
            gi += 1
