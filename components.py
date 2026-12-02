"""Reusable visual components: palette, typography, caption words, CalloutLabel, AnimatedCounter, HUD.

House rules (CLAUDE.md): one typeface (Inter), three colours (BG / TEXT / ACCENT), soft easing only.
"""
import math, os
from PIL import Image, ImageDraw, ImageFilter, ImageFont

ROOT = os.path.dirname(os.path.abspath(__file__))
FONT_PATH = os.path.join(ROOT, "assets/fonts/Inter-ExtraBold.otf")

# ---- the three colours ----
BG = (11, 15, 23)          # #0B0F17
TEXT = (248, 250, 252)     # #F8FAFC
ACCENT = (245, 158, 11)    # #F59E0B
PALETTE = (BG, TEXT, ACCENT)

OW, OH = 1080, 1920


def clamp01(x):
    return min(max(x, 0.0), 1.0)


def ease_out(x):
    x = clamp01(x)
    return 1 - (1 - x) ** 3


def smooth(x):
    x = clamp01(x)
    return x * x * (3 - 2 * x)


def spring(x, overshoot=0.12, freq=2.2):
    """0 -> 1 with a soft, organic overshoot (damped)."""
    if x <= 0:
        return 0.0
    return 1 - math.exp(-6 * x) * math.cos(freq * math.pi * x)


def mix(c1, c2, q):
    q = clamp01(q)
    return tuple(int(round(a + (b - a) * q)) for a, b in zip(c1, c2))


_fonts = {}


def font(sz):
    if sz not in _fonts:
        _fonts[sz] = ImageFont.truetype(FONT_PATH, sz)
    return _fonts[sz]


# ------------------------------------------------------------------ caption typography
def layout(words, maxw=960, start=118, max_lines=3):
    """Fit the sentence into <= 3 centred lines; returns (font, size, [(word, x, y_rel)], block_h)."""
    sz = start
    while sz > 50:
        f = font(sz)
        space = f.getlength(" ")
        lines, cur, cw = [], [], 0
        for wd in words:
            wl = f.getlength(wd)
            if cur and cw + space + wl > maxw:
                lines.append(cur); cur, cw = [], 0
            cur.append(wd); cw += (space if len(cur) > 1 else 0) + wl
        lines.append(cur)
        if len(lines) <= max_lines and all(f.getlength(" ".join(l)) <= maxw for l in lines):
            break
        sz -= 4
    f = font(sz)
    lh = int(sz * 1.18)
    boxes = []
    for li, l in enumerate(lines):
        total = f.getlength(" ".join(l))
        x = (OW - total) / 2
        for wd in l:
            boxes.append((wd, x, li * lh))
            x += f.getlength(wd + " ")
    return f, sz, boxes, len(lines) * lh


def draw_word(canvas, f, sz, word, x, y, color, alpha=1.0, scale=1.0, reveal=1.0):
    """One caption word: fill colour, BG-coloured outline + soft BG shadow. `reveal` = soft left-to-right wipe."""
    if alpha <= 0.01 or reveal <= 0.0:
        return
    stroke = max(5, sz // 16)
    pad = stroke * 2 + 14
    tw = int(f.getlength(word))
    w, h = tw + pad * 2, int(sz * 1.45) + pad * 2
    lay = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    sh = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    ImageDraw.Draw(sh).text((pad + 4, pad + 8), word, font=f, fill=BG + (220,), stroke_width=stroke + 4, stroke_fill=BG + (220,))
    lay = Image.alpha_composite(lay, sh.filter(ImageFilter.GaussianBlur(9)))
    ImageDraw.Draw(lay).text((pad, pad), word, font=f, fill=color + (255,), stroke_width=stroke, stroke_fill=BG + (255,))
    a = lay.getchannel("A")
    if reveal < 1.0:   # soft wipe
        grad = Image.linear_gradient("L").rotate(90, expand=True).resize((w, h))   # 255 left -> 0 right
        edge = reveal * 1.3
        lut = [int(255 * clamp01((edge - v / 255) / 0.3)) for v in range(256)]
        a = Image.composite(a, Image.new("L", (w, h), 0), grad.point(lut))
    if alpha < 1.0:
        a = a.point(lambda v: int(v * alpha))
    lay.putalpha(a)
    if scale != 1.0:
        lay = lay.resize((max(1, int(w * scale)), max(1, int(h * scale))), Image.BICUBIC)
    cx, cy = x + tw / 2, y + sz * 0.72
    canvas.alpha_composite(lay, (int(cx - lay.width / 2), int(cy - lay.height / 2)))


# ------------------------------------------------------------------ infographic components
def callout_label(canvas, k, target, label, value=None, box_y=1430):
    """CalloutLabel: focus ring on the target, leader line drawn with ease-out, label box slides in.
    k = seconds since the callout started; target = (x, y) in output pixels."""
    if k <= 0:
        return
    d = ImageDraw.Draw(canvas)
    tx, ty = target
    ring = ease_out(k / 0.45)
    rr = 70 + 30 * (1 - ring)
    al = int(255 * ring)
    d.ellipse([tx - rr, ty - rr, tx + rr, ty + rr], outline=ACCENT + (al,), width=5)
    d.ellipse([tx - 9, ty - 9, tx + 9, ty + 9], fill=ACCENT + (al,))
    # box geometry
    f = font(44)
    fv = font(96)
    side_left = tx > OW / 2
    bw = int(max(f.getlength(label), fv.getlength(str(value)) if value is not None else 0)) + 70
    bh = 96 if value is None else 200
    bx = 70 if side_left else OW - 70 - bw
    by = box_y
    # leader line from ring edge to box (elbow), drawn progressively
    p = ease_out((k - 0.2) / 0.5)
    ang = math.atan2(by - ty, (bx + bw / 2) - tx)
    sx, sy = tx + math.cos(ang) * rr, ty + math.sin(ang) * rr
    ex, ey = bx + bw / 2, by
    if p > 0:
        d.line([(sx, sy), (sx + (ex - sx) * p, sy + (ey - sy) * p)], fill=ACCENT + (255,), width=5)
    q = ease_out((k - 0.55) / 0.45)
    if q <= 0:
        return
    off = int((1 - q) * 40)
    box = Image.new("RGBA", (bw, bh), BG + (int(215 * q),))
    bd = ImageDraw.Draw(box)
    bd.rectangle([0, 0, bw - 1, bh - 1], outline=ACCENT + (int(255 * q),), width=4)
    bd.rectangle([0, 0, 10, bh - 1], fill=ACCENT + (int(255 * q),))
    if value is not None:
        bd.text((36, 12), str(value), font=fv, fill=ACCENT + (int(255 * q),))
        bd.text((36, 130), label, font=f, fill=TEXT + (int(255 * q),))
    else:
        bd.text((36, 18), label, font=f, fill=TEXT + (int(255 * q),))
    canvas.alpha_composite(box, (bx, by + off))


def animated_counter(k, start, end, dur=1.6):
    """AnimatedCounter value with ease-out."""
    return int(round(start + (end - start) * ease_out(k / dur)))


def hud(canvas, t, clip_start=2 * 3600 + 13 * 60 + 41):
    """Found-footage camera HUD: REC (soft pulsing dot), timecode, viewfinder corners, low battery."""
    d = ImageDraw.Draw(canvas)
    f = font(40)
    pulse = 0.5 + 0.5 * math.cos(t * math.pi * 2 / 1.4)
    d.ellipse([70, 106, 102, 138], fill=ACCENT + (int(80 + 175 * pulse),))
    d.text((116, 98), "REC", font=f, fill=TEXT + (255,), stroke_width=3, stroke_fill=BG + (255,))
    secs = int(t) + clip_start
    tc = f"{secs // 3600:02d}:{secs // 60 % 60:02d}:{secs % 60:02d}"
    d.text((OW - 70 - f.getlength(tc), 98), tc, font=f, fill=TEXT + (255,), stroke_width=3, stroke_fill=BG + (255,))
    L, m = 70, 50
    for (x, y, sx, sy) in [(m, 190, 1, 1), (OW - m, 190, -1, 1), (m, OH - m - 60, 1, -1), (OW - m, OH - m - 60, -1, -1)]:
        d.line([(x, y), (x + L * sx, y)], fill=TEXT + (190,), width=4)
        d.line([(x, y), (x, y + L * sy)], fill=TEXT + (190,), width=4)
    bx, by = OW - 160, OH - 150
    d.rectangle([bx, by, bx + 80, by + 36], outline=TEXT + (255,), width=4)
    d.rectangle([bx + 80, by + 10, bx + 88, by + 26], fill=TEXT + (255,))
    d.rectangle([bx + 7, by + 7, bx + 20, by + 29], fill=ACCENT + (255,))


def _label_box(canvas, x, y, text, q, size=40, anchor="center"):
    """Small BG box with TEXT label and an accent edge (shared by pins / lines / bars)."""
    if q <= 0:
        return
    f = font(size)
    tw = int(f.getlength(text))
    bw, bh = tw + 44, int(size * 1.55)
    box = Image.new("RGBA", (bw, bh), BG + (int(215 * q),))
    bd = ImageDraw.Draw(box)
    bd.rectangle([0, 0, bw - 1, bh - 1], outline=ACCENT + (int(255 * q),), width=3)
    bd.text((22, int(size * 0.18)), text, font=f, fill=TEXT + (int(255 * q),))
    bx = int(x - bw / 2) if anchor == "center" else int(x)
    bx = max(40, min(OW - 40 - bw, bx))
    canvas.alpha_composite(box, (bx, int(y)))


def map_pin(canvas, k, pos, label):
    """MapPin: drops in with a spring, pulse ring, label underneath. pos = output pixels."""
    if k <= 0:
        return
    d = ImageDraw.Draw(canvas)
    x, y = pos
    p = spring(k / 0.6)
    drop = (1 - min(1.0, p)) * 80
    a = int(255 * clamp01(k / 0.2))
    pr = 1 - ((k * 0.9) % 1.0)                 # soft repeating pulse
    rr = 20 + 50 * (1 - pr)
    d.ellipse([x - rr, y - rr * 0.45, x + rr, y + rr * 0.45], outline=ACCENT + (int(a * pr * 0.8),), width=4)
    hy = y - 62 - drop
    d.polygon([(x - 22, hy + 10), (x + 22, hy + 10), (x, y - drop)], fill=ACCENT + (a,))
    d.ellipse([x - 28, hy - 28, x + 28, hy + 28], fill=ACCENT + (a,))
    d.ellipse([x - 11, hy - 11, x + 11, hy + 11], fill=BG + (a,))
    _label_box(canvas, x, y + 22, label, ease_out((k - 0.25) / 0.4), 38)


def distance_line(canvas, k, a, b, text):
    """Dashed route from a to b, drawn progressively (ease-out), with a distance label at its middle."""
    if k <= 0:
        return
    d = ImageDraw.Draw(canvas)
    p = ease_out(k / 1.4)
    (ax, ay), (bx, by) = a, b
    L = math.hypot(bx - ax, by - ay)
    n = int(L / 26)
    for i in range(n):
        s0, s1 = i / n, (i + 0.55) / n
        if s0 > p:
            break
        s1 = min(s1, p)
        d.line([(ax + (bx - ax) * s0, ay + (by - ay) * s0), (ax + (bx - ax) * s1, ay + (by - ay) * s1)], fill=ACCENT + (255,), width=7)
    hx, hy = ax + (bx - ax) * p, ay + (by - ay) * p
    d.ellipse([hx - 11, hy - 11, hx + 11, hy + 11], fill=TEXT + (255,), outline=ACCENT + (255,), width=4)
    mx, my = (ax + bx) / 2, (ay + by) / 2
    q = ease_out((k - 0.3) / 0.4)
    if q > 0:
        f = font(80)
        tw = f.getlength(text)
        bw, bh = int(tw + 60), 118
        box = Image.new("RGBA", (bw, bh), BG + (int(225 * q),))
        bd = ImageDraw.Draw(box)
        bd.rectangle([0, 0, bw - 1, bh - 1], outline=ACCENT + (int(255 * q),), width=4)
        bd.text((30, 10), text, font=f, fill=ACCENT + (int(255 * q),))
        canvas.alpha_composite(box, (int(max(40, min(OW - 40 - bw, mx + 40))), int(my - bh / 2 + (1 - q) * 30)))


def distance_meter(canvas, k, value, unit, label, frac):
    """Distance meter at the bottom: label, big value, progress bar."""
    if k <= 0:
        return
    q = ease_out(k / 0.5)
    y = 1540 + (1 - q) * 50
    x0, x1 = 120, OW - 120
    panel = Image.new("RGBA", (x1 - x0 + 60, 200), BG + (int(170 * q),))
    canvas.alpha_composite(panel, (x0 - 30, int(y - 30)))
    d = ImageDraw.Draw(canvas)
    d.text((x0, y), label, font=font(38), fill=TEXT + (int(230 * q),))
    vt = f"{value} {unit}"
    fv = font(64)
    d.text((x1 - fv.getlength(vt), y - 14), vt, font=fv, fill=ACCENT + (int(255 * q),))
    by = y + 90
    d.rectangle([x0, by, x1, by + 14], fill=TEXT + (int(70 * q),))
    d.rectangle([x0, by, x0 + (x1 - x0) * frac, by + 14], fill=ACCENT + (int(255 * q),))
    for i in range(11):
        tx = x0 + (x1 - x0) * i / 10
        d.line([(tx, by + 20), (tx, by + 34 if i % 5 == 0 else by + 26)], fill=TEXT + (int(160 * q),), width=3)


def timeline_bar(canvas, k, labels, progress):
    """TimelineHeader-style bar: start/end labels, a marker that travels along it."""
    if k <= 0:
        return
    q = ease_out(k / 0.5)
    y = 1560
    x0, x1 = 150, OW - 150
    d = ImageDraw.Draw(canvas)
    panel = Image.new("RGBA", (x1 - x0 + 120, 210), BG + (int(170 * q),))
    canvas.alpha_composite(panel, (x0 - 60, y - 110))
    w = (x1 - x0) * ease_out(k / 0.7)
    d.rectangle([x0, y, x0 + w, y + 10], fill=TEXT + (int(140 * q),))
    d.rectangle([x0, y, x0 + (x1 - x0) * progress, y + 10], fill=ACCENT + (int(255 * q),))
    f = font(42)
    for i, lab in enumerate(labels):
        tx = x0 + (x1 - x0) * i / (len(labels) - 1)
        d.ellipse([tx - 14, y - 9, tx + 14, y + 19], fill=(ACCENT if progress >= i / (len(labels) - 1) - 1e-3 else TEXT) + (int(255 * q),))
        d.text((tx - f.getlength(lab) / 2, y - 80), lab, font=f, fill=TEXT + (int(255 * q),))
    mx = x0 + (x1 - x0) * progress
    d.polygon([(mx - 16, y + 50), (mx + 16, y + 50), (mx, y + 24)], fill=ACCENT + (int(255 * q),))


def draw_caption(canvas, text, key, k, a, key_k, dur, e=0.0, panic_k=None, hits=None, t_abs=None):
    """The sentence at the top: big, centred, key word turns ACCENT exactly when it is spoken.
    k = seconds into the scene; a = animation id (0..19); key_k = key-word time in the scene;
    e = impact energy (id 1); panic_k = seconds since panic (id 9); hits = impact times in the scene (id 14)."""
    words = text.upper().split()
    keyw = key.upper()
    f, sz, boxes, block_h = layout(words)
    top = 290
    grad = Image.linear_gradient("L").resize((OW, 780)).point(lambda v: int(170 * (1 - v / 255) ** 1.4))
    shade = Image.new("RGBA", (OW, 780), BG + (0,))
    shade.putalpha(grad)
    canvas.alpha_composite(shade, (0, 0))
    kq = ease_out((k - key_k) / 0.25)
    kbump = math.sin(math.pi * min(1.0, max(0.0, (k - key_k) / 0.4)))
    char_pos = 0
    t = k if t_abs is None else t_abs
    for j, (wd, x, y) in enumerate(boxes):
        is_key = wd.strip(".,!?\"").replace("’", "'") == keyw or keyw in wd.strip(".,!?'\"")
        col = mix(TEXT, ACCENT, kq) if is_key else TEXT
        X, Y, alpha, scale, reveal = x, top + y, 1.0, 1.0, 1.0
        if a == 0:      # words pop in one by one (spring)
            p = (k - 0.15 - j * 0.16) / 0.35
            alpha = smooth(p * 2); scale = 0.6 + 0.4 * spring(p)
        elif a == 1:    # drops in from above, jolts with every impact
            p = ease_out((k - 0.1) / 0.4)
            Y -= (1 - p) * 220; alpha = smooth(p * 2)
            X += e * 12 * math.sin(t * 40 + j); Y += e * 8 * math.sin(t * 34 + j)
        elif a == 2:    # soft left-to-right wipe, word after word (diary)
            reveal = (k - 0.15 - char_pos / 22) / (len(wd) / 22 + 0.15)
            char_pos += len(wd) + 1
        elif a == 3:    # slow, quiet fade – key word last
            d0 = 0.15 + j * 0.25 + (0.5 if is_key else 0)
            alpha = smooth((k - d0) / 0.7)
            scale = 1.0 + 0.08 * (1 - smooth((k - d0) / 1.5))
        elif a == 4:    # lines rise softly into place
            line = round(y / (sz * 1.18))
            p = ease_out((k - 0.25 - line * 0.18) / 0.6)
            Y += (1 - p) * 60; alpha = p
        elif a == 5:    # each word lands when the beam hits something
            p = (k - 0.2 - j * 0.45) / 0.3
            alpha = smooth(p * 1.5); scale = 1.25 - 0.25 * ease_out(p)
        elif a == 6:    # slides in from the left, settles with a damped wobble
            p = ease_out((k - 0.1 - j * 0.07) / 0.45)
            X -= (1 - p) * 900; alpha = smooth(p * 1.5)
        elif a == 7:    # creeping zoom; key word swells
            p = ease_out((k - 0.1 - j * 0.1) / 0.5)
            alpha = smooth(p * 1.5)
            if is_key:
                scale = 0.6 + 0.4 * ease_out((k - 0.6) / 0.8)
                alpha = smooth((k - 0.6) / 0.35)
        elif a == 8:    # words drift in from alternating sides
            p = ease_out((k - 0.1 - j * 0.12) / 0.55)
            X += (1 - p) * (140 if j % 2 else -140); alpha = smooth(p * 1.4)
        elif a == 9:    # hit + panic: damped spring shake
            p = ease_out((k - 0.1) / 0.3)
            alpha = smooth(p * 2)
            env = 14 * math.exp(-max(0, k - 0.15) * 4) + 26 * (math.exp(-max(0, panic_k) * 2.2) if panic_k is not None and panic_k > 0 else 0)
            X += env * math.sin(k * 26 + j * 1.3); Y += env * 0.6 * math.sin(k * 21 + j)
            scale = 0.85 + 0.15 * p
        elif a == 10:   # rises from below, keeps trembling softly
            p = ease_out((k - 0.1 - j * 0.12) / 0.5)
            Y += (1 - p) * 120; alpha = smooth(p * 1.4)
            X += 2.5 * math.sin(k * 31 + j * 1.7)
        elif a == 11:   # sinks in from above (we look up)
            p = ease_out((k - 0.15 - j * 0.15) / 0.6)
            Y -= (1 - p) * 180; alpha = p
        elif a == 12:   # one word at a time, each fades up from small
            p = ease_out((k - 0.15 - j * 0.3) / 0.25)
            alpha = p; scale = 0.88 + 0.12 * p
        elif a == 13:   # words spring open like a signal tuning in
            p = (k - 0.1 - j * 0.14) / 0.5
            alpha = smooth(p * 2); scale = 0.5 + 0.5 * spring(p)
        elif a == 14:   # every impact on the door knocks the next word in
            hs = [h for h in (hits or []) if h <= k]
            if j >= len(hs) + 1:
                continue
            last = max(hs + [0.0])
            if j == len(hs):
                q = ease_out((k - last) / 0.2)
                scale = 1.3 - 0.3 * q; alpha = smooth(q * 2)
        elif a == 15:   # appears and slowly sinks, heavy
            p = smooth((k - 0.1 - j * 0.18) / 0.6)
            alpha = p; Y += 20 * smooth(k / dur) - (1 - p) * 30
        elif a == 16:   # whole line pushes in slowly
            p = ease_out((k - 0.1) / 0.5)
            alpha = p; scale = 0.82 + 0.18 * p + 0.03 * smooth(k / dur)
            X = OW / 2 + (X + f.getlength(wd) / 2 - OW / 2) * scale - f.getlength(wd) / 2
        elif a == 17:   # whispered: wide tracking that slowly tightens
            p = ease_out((k - 0.1) / 1.4)
            alpha = smooth((k - 0.1) / 0.5)
            cxw = X + f.getlength(wd) / 2
            X += (cxw - OW / 2) * 0.35 * (1 - p)
        elif a == 18:   # settles from slightly large, like focus pulling in
            p = ease_out((k - 0.3 - j * 0.08) / 0.8)
            alpha = smooth(p * 1.5); scale = 1.18 - 0.18 * p
        elif a == 19:   # words appear from the centre outwards
            cxw = x + f.getlength(wd) / 2
            d0 = 0.15 + abs(cxw - OW / 2) / OW * 0.9 + y / 400
            p = ease_out((k - d0) / 0.45)
            alpha = smooth(p * 1.5); X += (cxw - OW / 2) * -0.15 * (1 - p)
        if is_key:
            scale *= 1 + 0.08 * kbump
        draw_word(canvas, f, sz, wd, X, Y, col, alpha, scale, reveal)


_ROUTE = [(0.06, 0.82), (0.2, 0.74), (0.3, 0.78), (0.42, 0.6), (0.55, 0.56), (0.64, 0.4), (0.78, 0.34), (0.9, 0.2)]


def minimap(canvas, k, progress, total_km, y=1340, labels=("BUNKER", "NORTH BRIDGE")):
    """Route mini-map: BUNKER -> NORTH BRIDGE, travelled part in ACCENT, pulsing position marker, km left."""
    if k <= 0:
        return
    q = ease_out(k / 0.5)
    x0, w, h = 110, OW - 220, 400
    yy = y + (1 - q) * 60
    panel = Image.new("RGBA", (w, h), BG + (int(200 * q),))
    pd = ImageDraw.Draw(panel)
    pd.rectangle([0, 0, w - 1, h - 1], outline=TEXT + (int(90 * q),), width=2)
    for gx in range(0, w, 70):
        pd.line([(gx, 0), (gx, h)], fill=TEXT + (int(18 * q),), width=1)
    for gy in range(0, h, 70):
        pd.line([(0, gy), (w, gy)], fill=TEXT + (int(18 * q),), width=1)
    pd.line([(0, h * 0.3), (w * 0.4, h * 0.22), (w * 0.75, h * 0.12), (w, h * 0.05)], fill=TEXT + (int(45 * q),), width=22)
    pts = [(px * w, py * h) for px, py in _ROUTE]
    seg = [math.hypot(b[0] - a[0], b[1] - a[1]) for a, b in zip(pts, pts[1:])]
    tot = sum(seg)
    draw_p = ease_out((k - 0.1) / 0.9)                      # the dashed route draws itself first
    def point_at(f):
        dd = f * tot
        for (a, b), s in zip(zip(pts, pts[1:]), seg):
            if dd <= s:
                u = dd / s
                return a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u
            dd -= s
        return pts[-1]
    n = 60
    for j in range(n):
        f0, f1 = j / n, (j + 0.55) / n
        if f0 > draw_p:
            break
        pd.line([point_at(f0), point_at(min(f1, draw_p))], fill=TEXT + (int(200 * q),), width=5)
    if progress > 0:
        m = 80
        trail = [point_at(progress * j / m) for j in range(m + 1)]
        pd.line(trail, fill=ACCENT + (int(255 * q),), width=9, joint="curve")
    f = font(30)
    for (fx, fy), lab, anchor in ((pts[0], labels[0], 0), (pts[-1], labels[1], 1)):
        pd.ellipse([fx - 10, fy - 10, fx + 10, fy + 10], fill=TEXT + (int(255 * q),))
        tx = fx + 18 if anchor == 0 else fx - 18 - f.getlength(lab)
        pd.text((tx, fy + (14 if anchor == 0 else -48)), lab, font=f, fill=TEXT + (int(230 * q),))
    mx, my = point_at(progress)
    pulse = (k * 1.2) % 1.0
    rr = 14 + 30 * pulse
    pd.ellipse([mx - rr, my - rr, mx + rr, my + rr], outline=ACCENT + (int(255 * q * (1 - pulse)),), width=4)
    pd.ellipse([mx - 13, my - 13, mx + 13, my + 13], fill=ACCENT + (int(255 * q),))
    left = f"{round(total_km * (1 - progress))} KM LEFT"
    fv = font(56)
    pd.text((w - 30 - fv.getlength(left), h - 84), left, font=fv, fill=ACCENT + (int(255 * q),))
    canvas.alpha_composite(panel, (x0, int(yy)))
