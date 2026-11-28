"""Video: "Warum ist es so schwer, in die NBA zu kommen?"

Rendert 1080x1920 @ 30 fps Frames mit Pillow und schickt sie per Pipe an FFmpeg.
Aufruf:  python3 src/nba_video.py   ->  out/video.mp4
"""
import math
import os
import subprocess
from functools import lru_cache

import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

W, H, FPS = 1080, 1920, 30
DURATION = 29.0
OUT = os.path.join(os.path.dirname(__file__), "..", "out", "video.mp4")

FONT_BOLD = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
FONT_REG = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"

ORANGE = (255, 122, 26)
WHITE = (255, 255, 255)
GREY = (150, 160, 185)
DIM = (60, 70, 100)


# ---------------------------------------------------------------- helpers
def clamp(x, a=0.0, b=1.0):
    return max(a, min(b, x))


def ease_out(x):
    x = clamp(x)
    return 1 - (1 - x) ** 3


def ease_back(x):
    x = clamp(x)
    c1, c3 = 1.70158, 2.70158
    return 1 + c3 * (x - 1) ** 3 + c1 * (x - 1) ** 2


def prog(t, start, dur):
    return clamp((t - start) / dur)


@lru_cache(maxsize=None)
def font(size, bold=True):
    return ImageFont.truetype(FONT_BOLD if bold else FONT_REG, size)


@lru_cache(maxsize=512)
def text_img(text, size, color, bold=True):
    f = font(size, bold)
    l, t, r, b = f.getbbox(text)
    pad = 10
    img = Image.new("RGBA", (r - l + pad * 2, b - t + pad * 2), (0, 0, 0, 0))
    ImageDraw.Draw(img).text((pad - l, pad - t), text, font=f, fill=color + (255,))
    return img


@lru_cache(maxsize=64)
def glow_text_img(text, size, color):
    base = text_img(text, size, color)
    pad = 40
    big = Image.new("RGBA", (base.width + pad * 2, base.height + pad * 2), (0, 0, 0, 0))
    big.alpha_composite(base, (pad, pad))
    glow = big.filter(ImageFilter.GaussianBlur(18))
    a = np.array(glow)
    a[..., 3] = (a[..., 3] * 0.8).astype(np.uint8)
    out = Image.fromarray(a)
    out.alpha_composite(big)
    return out


def paste(frame, img, cx, cy, scale=1.0, alpha=1.0):
    if alpha <= 0.01 or scale <= 0.01:
        return
    if abs(scale - 1) > 0.01:
        img = img.resize((max(1, int(img.width * scale)), max(1, int(img.height * scale))),
                         Image.BILINEAR)
    if alpha < 0.99:
        a = np.array(img)
        a[..., 3] = (a[..., 3] * alpha).astype(np.uint8)
        img = Image.fromarray(a)
    frame.alpha_composite(img, (int(cx - img.width / 2), int(cy - img.height / 2)))


def text(frame, s, size, cx, cy, color=WHITE, alpha=1.0, scale=1.0, bold=True, glow=False):
    img = glow_text_img(s, size, color) if glow else text_img(s, size, color, bold)
    paste(frame, img, cx, cy, scale, alpha)


@lru_cache(maxsize=None)
def circle_sprite(d, color, ring=0):
    """Antialiasierter Kreis (4x supersampled)."""
    s = 4
    img = Image.new("RGBA", (d * s, d * s), (0, 0, 0, 0))
    dr = ImageDraw.Draw(img)
    if ring:
        dr.ellipse((0, 0, d * s - 1, d * s - 1), outline=color + (255,), width=ring * s)
    else:
        dr.ellipse((0, 0, d * s - 1, d * s - 1), fill=color + (255,))
    return img.resize((d, d), Image.LANCZOS)


@lru_cache(maxsize=None)
def ball_sprite(d):
    s = 4
    D = d * s
    img = Image.new("RGBA", (D, D), (0, 0, 0, 0))
    dr = ImageDraw.Draw(img)
    dr.ellipse((0, 0, D - 1, D - 1), fill=ORANGE + (255,))
    # Schattierung
    shade = Image.new("RGBA", (D, D), (0, 0, 0, 0))
    ImageDraw.Draw(shade).ellipse((D * 0.25, D * 0.25, D * 1.3, D * 1.3), fill=(120, 40, 0, 110))
    shade = shade.filter(ImageFilter.GaussianBlur(D * 0.08))
    mask = Image.new("L", (D, D), 0)
    ImageDraw.Draw(mask).ellipse((0, 0, D - 1, D - 1), fill=255)
    img.paste(Image.alpha_composite(img, shade), (0, 0), mask)
    dr = ImageDraw.Draw(img)
    lw = int(D * 0.035)
    line = (40, 15, 5, 255)
    dr.line((D / 2, 0, D / 2, D), fill=line, width=lw)
    dr.line((0, D / 2, D, D / 2), fill=line, width=lw)
    dr.arc((-D * 0.55, D * 0.05, D * 0.45, D * 0.95), -60, 60, fill=line, width=lw)
    dr.arc((D * 0.55, D * 0.05, D * 1.55, D * 0.95), 120, 240, fill=line, width=lw)
    return img.resize((d, d), Image.LANCZOS)


def ball(frame, cx, cy, d, angle=0.0, alpha=1.0):
    img = ball_sprite(d)
    if angle:
        img = img.rotate(angle, resample=Image.BICUBIC)
    paste(frame, img, cx, cy, 1.0, alpha)


# ---------------------------------------------------------------- background
def make_background():
    y = np.linspace(0, 1, H)[:, None]
    top = np.array([14, 18, 40])
    bot = np.array([4, 6, 16])
    arr = np.broadcast_to((top * (1 - y) + bot * y)[:, None, :], (H, W, 3)).astype(np.uint8)
    img = Image.fromarray(arr.copy()).convert("RGBA")
    # dezente Spielfeld-Linien
    lines = Image.new("RGBA", (W * 2, H * 2), (0, 0, 0, 0))
    d = ImageDraw.Draw(lines)
    c = (255, 255, 255, 18)
    d.ellipse((W - 360, H * 2 - 360, W + 360, H * 2 + 360), outline=c, width=6)
    d.rectangle((W - 320, H * 2 - 1150, W + 320, H * 2), outline=c, width=6)
    d.ellipse((W - 320, H * 2 - 1150 - 320, W + 320, H * 2 - 1150 + 320), outline=c, width=6)
    d.arc((W - 1500, H * 2 - 2700, W + 1500, H * 2 + 300), 180, 360, fill=c, width=6)
    d.line((0, 200, W * 2, 200), fill=c, width=6)
    img.alpha_composite(lines.resize((W, H), Image.LANCZOS))
    # Vignette / orangener Glow oben
    glow = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    ImageDraw.Draw(glow).ellipse((-200, -600, W + 200, 700), fill=ORANGE + (28,))
    img.alpha_composite(glow.filter(ImageFilter.GaussianBlur(160)))
    return img


BG = None
OVERLAY = None
CLIP_DIR = os.path.join(os.path.dirname(__file__), "..", "assets", "clips")


class Footage:
    """Liest einen Clip als 1080x1920-RGB-Frames (9:16-Zuschnitt) nacheinander per FFmpeg."""

    def __init__(self, path, start=0.0):
        vf = (f"scale={W}:{H}:force_original_aspect_ratio=increase,crop={W}:{H},"
              f"fps={FPS},eq=saturation=1.15:contrast=1.05")
        self.proc = subprocess.Popen(
            ["ffmpeg", "-loglevel", "error", "-stream_loop", "-1", "-ss", str(start), "-i", path,
             "-vf", vf, "-f", "rawvideo", "-pix_fmt", "rgb24", "-an", "-"],
            stdout=subprocess.PIPE)
        self.last = None

    def next(self):
        buf = self.proc.stdout.read(W * H * 3)
        if len(buf) == W * H * 3:
            self.last = Image.frombuffer("RGB", (W, H), buf).convert("RGBA")
        return self.last

    def close(self):
        self.proc.kill()


def make_overlay():
    """Abdunklung: oben/unten stärker, damit Texte gut lesbar sind."""
    y = np.linspace(0, 1, H)
    a = 0.62 + 0.25 * (np.abs(y - 0.5) * 2) ** 2
    arr = np.zeros((H, W, 4), np.uint8)
    arr[..., :3] = (6, 8, 20)
    arr[..., 3] = (a * 255).astype(np.uint8)[:, None]
    return Image.fromarray(arr)


FOOTAGE = {}  # Szenen-Index -> Footage


# ---------------------------------------------------------------- scenes
def scene_alpha(lt, d, fin=0.35, fout=0.3):
    return ease_out(lt / fin) * (1 - ease_out((lt - (d - fout)) / fout))


def label(frame, s, cy, lt, delay=0.0, a=1.0, color=GREY, size=44):
    p = ease_out((lt - delay) / 0.45)
    text(frame, s, size, W / 2, cy + (1 - p) * 40, color, alpha=p * a)


def s_hook(f, lt, d):
    a = 1 - ease_out((lt - (d - 0.3)) / 0.3)
    # Ball fällt rein und springt
    tb = lt
    if tb < 0.6:
        by = -150 + (560 + 150) * (tb / 0.6) ** 2
    else:
        bt = (tb - 0.6)
        by = 560 - abs(math.sin(bt * 3.2)) * 160 * math.exp(-bt * 1.2)
    ball(f, W / 2, by, 260, angle=lt * 160, alpha=a)
    lines = [("WARUM IST ES", WHITE, 92), ("SO SCHWER,", WHITE, 92),
             ("IN DIE NBA", ORANGE, 120), ("ZU KOMMEN?", WHITE, 92)]
    y = 900
    for i, (s, c, sz) in enumerate(lines):
        p = ease_back((lt - 0.5 - i * 0.28) / 0.45)
        text(f, s, sz, W / 2, y, c, alpha=clamp(p) * a, scale=0.6 + 0.4 * p, glow=(c == ORANGE))
        y += sz + 50


def s_draft(f, lt, d):
    a = scene_alpha(lt, d)
    label(f, "JEDES JAHR GIBT ES NUR", 640, lt, 0.0, a)
    n = int(round(60 * ease_out((lt - 0.3) / 1.6)))
    p = ease_back((lt - 0.2) / 0.5)
    text(f, str(n), 380, W / 2, 900, ORANGE, alpha=a * clamp(p), scale=0.5 + 0.5 * p, glow=True)
    label(f, "DRAFT-PICKS", 1150, lt, 0.5, a, WHITE, 96)
    # 60 Punkte = 2 Runden x 30 Teams
    for i in range(60):
        row, col = divmod(i, 15)
        x = W / 2 - 7 * 52 + col * 52
        y = 1330 + row * 52
        pi = ease_back((lt - 0.4 - i * 0.025) / 0.3)
        paste(f, circle_sprite(34, ORANGE if i < n else DIM), x, y, clamp(pi) * 1.0, a)
    label(f, "2 Runden × 30 Teams", 1600, lt, 1.6, a, GREY, 48)


def s_odds(f, lt, d):
    a = scene_alpha(lt, d)
    label(f, "VON ALLEN HIGHSCHOOL-SPIELERN", 420, lt, 0.0, a, GREY, 44)
    label(f, "IN DEN USA SCHAFFEN ES", 480, lt, 0.1, a, GREY, 44)
    p = ease_back((lt - 0.3) / 0.5)
    text(f, "0,03 %", 230, W / 2, 680, ORANGE, alpha=a * clamp(p), scale=0.5 + 0.5 * p, glow=True)
    # Punktraster: alle grau, einer leuchtet orange
    cols, rows, sp = 30, 22, 30
    x0 = W / 2 - (cols - 1) * sp / 2
    y0 = 900
    reveal = ease_out((lt - 0.5) / 1.6)
    total = cols * rows
    shown = int(total * reveal)
    special = (rows // 2) * cols + cols // 2 + 3
    for i in range(shown):
        r, c = divmod(i, cols)
        if i == special:
            continue
        paste(f, circle_sprite(16, DIM), x0 + c * sp, y0 + r * sp, 1.0, a)
    if lt > 2.0:
        sr, sc = divmod(special, cols)
        pulse = 1 + 0.25 * math.sin((lt - 2.0) * 8)
        ps = ease_back((lt - 2.0) / 0.4)
        paste(f, circle_sprite(60, ORANGE, ring=4), x0 + sc * sp, y0 + sr * sp,
              clamp(ps) * pulse, a * 0.9)
        paste(f, circle_sprite(22, ORANGE), x0 + sc * sp, y0 + sr * sp, clamp(ps) * 1.2, a)
    label(f, "≈ 1 von 3.000", 1640, lt, 2.2, a, WHITE, 84)


def s_spots(f, lt, d):
    a = scene_alpha(lt, d)
    label(f, "IN DER GANZEN LIGA GIBT ES", 470, lt, 0.0, a, GREY, 44)
    n = int(round(450 * ease_out((lt - 0.3) / 1.8)))
    p = ease_back((lt - 0.2) / 0.5)
    text(f, str(n), 280, W / 2, 680, ORANGE, alpha=a * clamp(p), scale=0.5 + 0.5 * p, glow=True)
    label(f, "KADERPLÄTZE", 880, lt, 0.4, a, WHITE, 96)
    cols, rows = 30, 15
    sp = 31
    x0 = W / 2 - (cols - 1) * sp / 2
    y0 = 1010
    for i in range(cols * rows):
        c, r = divmod(i, rows)  # spaltenweise = Team für Team
        pi = clamp((lt - 0.3 - c * 0.06) / 0.25)
        if pi <= 0:
            continue
        x, y = x0 + c * sp, y0 + r * sp
        col = ORANGE if i < n else DIM
        paste(f, circle_sprite(22, col), x, y, ease_back(pi), a)
    label(f, "30 Teams × 15 Spieler", 1530, lt, 1.8, a, GREY, 48)
    label(f, "Und fast alle sind schon besetzt.", 1620, lt, 2.4, a, WHITE, 48)


def s_world(f, lt, d):
    a = scene_alpha(lt, d)
    label(f, "DIE GANZE WELT", 380, lt, 0.0, a, WHITE, 96)
    label(f, "WILL REIN", 490, lt, 0.15, a, ORANGE, 96)
    # stilisierter Globus
    cx, cy, R = W / 2, 980, 300
    pg = ease_out((lt - 0.2) / 0.6)
    paste(f, circle_sprite(2 * R, (90, 110, 160), ring=4), cx, cy, pg, a)
    # Meridiane / Breitengrade (statisch gecacht)
    paste(f, globe_lines(R), cx, cy, pg, a * 0.6)
    # Spieler-Punkte "landen" auf dem Globus
    rng = np.random.default_rng(7)
    pts = rng.uniform(0, 1, (43, 2))
    for i, (u, v) in enumerate(pts):
        pi = clamp((lt - 0.5 - i * 0.04) / 0.3)
        if pi <= 0:
            continue
        ang = u * 2 * math.pi + lt * 0.4
        lat = (v - 0.5) * 2.4
        x = cx + math.sin(ang) * math.cos(lat) * R * 0.92
        y = cy + math.sin(lat) * R * 0.92
        if math.cos(ang) < 0:
            paste(f, circle_sprite(14, DIM), x, y, ease_back(pi), a)
        else:
            paste(f, circle_sprite(20, ORANGE), x, y, ease_back(pi), a)
    n = int(round(125 * ease_out((lt - 0.5) / 1.6)))
    text(f, f"{n}", 170, W / 2, 1420, ORANGE, alpha=a * ease_out((lt - 0.4) / 0.4), glow=True)
    label(f, "internationale NBA-Spieler", 1560, lt, 0.8, a, WHITE, 52)
    label(f, "aus 43 Ländern (Saison 2024/25)", 1630, lt, 1.2, a, GREY, 40)


@lru_cache(maxsize=None)
def globe_lines(R):
    s = 2
    D = 2 * R * s
    img = Image.new("RGBA", (D, D), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    c = (90, 110, 160, 255)
    for k in (0.3, 0.65):
        w = D * k
        d.ellipse((D / 2 - w / 2, 0, D / 2 + w / 2, D - 1), outline=c, width=2 * s)
    d.line((D / 2, 0, D / 2, D), fill=c, width=2 * s)
    for k in (0.25, 0.5, 0.75):
        y = D * k
        half = math.sqrt(max(0, (D / 2) ** 2 - (y - D / 2) ** 2))
        d.line((D / 2 - half, y, D / 2 + half, y), fill=c, width=2 * s)
    return img.resize((2 * R, 2 * R), Image.LANCZOS)


def s_talent(f, lt, d):
    a = scene_alpha(lt, d)
    label(f, "TALENT ALLEIN", 470, lt, 0.0, a, WHITE, 100)
    p = ease_back((lt - 0.3) / 0.45)
    text(f, "REICHT NICHT", 100, W / 2, 600, ORANGE, alpha=a * clamp(p), scale=0.6 + 0.4 * p,
         glow=True)
    items = ["Größe & Athletik", "10.000+ Stunden Training", "Mentale Stärke", "Glück & Timing"]
    for i, s in enumerate(items):
        pi = ease_out((lt - 0.8 - i * 0.4) / 0.45)
        y = 860 + i * 190
        x_off = (1 - pi) * -300
        al = a * pi
        # Karte
        card = card_img(s)
        paste(f, card, W / 2 + x_off, y, 1.0, al)
        # Haken
        pc = ease_back((lt - 1.0 - i * 0.4) / 0.35)
        paste(f, check_img(), W / 2 - 450 + 75 + x_off, y, clamp(pc), al)


@lru_cache(maxsize=None)
def card_img(s):
    w, h = 900, 140
    s4 = 2
    img = Image.new("RGBA", (w * s4, h * s4), (0, 0, 0, 0))
    ImageDraw.Draw(img).rounded_rectangle((0, 0, w * s4 - 1, h * s4 - 1), radius=36 * s4,
                                          fill=(255, 255, 255, 22),
                                          outline=(255, 255, 255, 50), width=2 * s4)
    img = img.resize((w, h), Image.LANCZOS)
    t = text_img(s, 46, WHITE)
    img.alpha_composite(t, (140, (h - t.height) // 2))
    return img


@lru_cache(maxsize=None)
def check_img():
    d = 80
    img = circle_sprite(d, ORANGE).copy()
    big = img.resize((d * 4, d * 4), Image.LANCZOS)
    dr = ImageDraw.Draw(big)
    dr.line((d * 1.1, d * 2.1, d * 1.75, d * 2.75, d * 2.95, d * 1.35), fill=(20, 10, 0, 255),
            width=int(d * 0.4), joint="curve")
    return big.resize((d, d), Image.LANCZOS)


def s_outro(f, lt, d):
    a = ease_out(lt / 0.35)
    bp = ease_back((lt - 0.0) / 0.6)
    bob = math.sin(lt * 3) * 15
    ball(f, W / 2, 600 + bob, 300, angle=lt * 90, alpha=a * clamp(bp))
    label(f, "NUR DIE BESTEN", 900, lt, 0.3, a, WHITE, 96)
    label(f, "DER BESTEN", 1010, lt, 0.5, a, WHITE, 96)
    p = ease_back((lt - 0.8) / 0.5)
    text(f, "SCHAFFEN ES.", 110, W / 2, 1150, ORANGE, alpha=a * clamp(p), scale=0.6 + 0.4 * p,
         glow=True)
    label(f, "Würdest du es schaffen?", 1400, lt, 1.4, a, GREY, 56)
    if FOOTAGE:
        label(f, "Videos: Wikimedia Commons (CC BY / CC BY-SA) – siehe CREDITS", 1840, lt, 0.5,
              a * 0.8, GREY, 24)


SCENES = [
    (0.0, 3.6, s_hook),
    (3.6, 4.2, s_draft),
    (7.8, 4.6, s_odds),
    (12.4, 4.4, s_spots),
    (16.8, 4.2, s_world),
    (21.0, 4.6, s_talent),
    (25.6, 3.4, s_outro),
]


def sfx_events():
    """(Effekt, Zeitpunkt in s, Lautstärke) – synchron zu den Animationen oben."""
    ev = []
    # Hook: Ball landet und springt aus, Textzeilen ploppen
    ev.append(("bounce", 0.6, 1.0))
    for k in range(1, 4):
        ev.append(("bounce", 0.6 + k * math.pi / 3.2, 0.7 ** k))
    for i in range(4):
        ev.append(("pop", 0.55 + i * 0.28, 0.8))
    ev += [("riser", 2.6, 0.8), ("impact", 3.6, 1.0)]
    # Szenenwechsel
    for start, _, _ in SCENES[2:]:
        ev.append(("whoosh", start - 0.25, 0.8))
    # 60 Draft-Picks
    ev += [("pop", 3.8, 1.0), ("ding", 5.5, 0.9), ("pop", 5.25, 0.6)]
    ev += [("tick", 4.0 + i * 0.1, 0.8) for i in range(15)]
    # 0,03 %
    ev += [("pop", 8.1, 1.0), ("ding", 9.8, 1.0), ("pop", 10.05, 0.7)]
    ev += [("tick", 8.3 + i * 0.1, 0.6) for i in range(15)]
    # 450 Kaderplätze
    ev += [("pop", 12.6, 1.0), ("pop", 12.85, 0.6), ("ding", 14.5, 0.9),
           ("pop", 14.25, 0.5), ("pop", 14.85, 0.5)]
    ev += [("tick", 12.7 + c * 0.06, 0.6) for c in range(0, 30, 2)]
    # Welt
    ev += [("pop", 16.85, 0.8), ("pop", 17.0, 0.8), ("ding", 18.9, 0.9), ("pop", 17.65, 0.5)]
    ev += [("tick", 17.3 + i * 0.12, 0.6) for i in range(14)]
    # Talent reicht nicht
    ev += [("impact", 21.3, 0.5)]
    for i in range(4):
        ev += [("whoosh", 21.75 + i * 0.4, 0.35), ("check", 22.0 + i * 0.4, 1.0)]
    # Outro
    ev += [("bounce", 25.65, 0.9), ("pop", 25.95, 0.7), ("pop", 26.15, 0.7),
           ("impact", 26.4, 0.9), ("swish", 27.0, 1.0), ("pop", 27.05, 0.5)]
    # Hallen-Effekte
    ev += [("cheer", 3.6, 0.9), ("squeak", 7.7, 0.8), ("squeak", 12.2, 0.7),
           ("cheer", 16.9, 0.6), ("squeak", 20.9, 0.8), ("cheer", 26.4, 1.0),
           ("buzzer", 27.9, 0.8)]
    return ev


def render_frame(t):
    f = BG.copy()
    for idx, (start, dur, fn) in enumerate(SCENES):
        if start <= t < start + dur:
            fo = FOOTAGE.get(idx)
            if fo is not None and fo.next() is not None:
                f = fo.last.copy()
                f.alpha_composite(OVERLAY)
            fn(f, t - start, dur)
            if idx > 0 and t - start < 0.12:  # kurzer Blitz beim Schnitt
                fl = Image.new("RGBA", (W, H), (255, 255, 255, int(150 * (1 - (t - start) / 0.12))))
                f.alpha_composite(fl)
    # Fortschrittsbalken oben
    dr = ImageDraw.Draw(f)
    dr.rectangle((0, 0, W, 10), fill=(255, 255, 255, 30))
    dr.rectangle((0, 0, int(W * t / DURATION), 10), fill=ORANGE + (255,))
    return f.convert("RGB")


def main():
    global BG, OVERLAY
    BG = make_background()
    OVERLAY = make_overlay()
    for idx in range(len(SCENES)):
        clip = os.path.join(CLIP_DIR, f"scene{idx}.mp4")
        if os.path.exists(clip):
            FOOTAGE[idx] = Footage(clip)
    print(f"{len(FOOTAGE)} Szenen mit echtem Footage", flush=True)
    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    out_dir = os.path.dirname(os.path.abspath(OUT))
    silent = os.path.join(out_dir, ".video_silent.mp4")
    wav = os.path.join(out_dir, ".audio.wav")
    cmd = ["ffmpeg", "-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "rgb24",
           "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-",
           "-c:v", "libx264", "-preset", "medium", "-crf", "18", "-pix_fmt", "yuv420p",
           silent]
    proc = subprocess.Popen(cmd, stdin=subprocess.PIPE)
    n = int(DURATION * FPS)
    for i in range(n):
        proc.stdin.write(render_frame(i / FPS).tobytes())
        if i % 90 == 0:
            print(f"Frame {i}/{n}", flush=True)
    proc.stdin.close()
    proc.wait()
    if proc.returncode != 0:
        raise SystemExit("FFmpeg-Fehler")
    print("Audio wird erzeugt ...", flush=True)
    from audio import build_audio
    build_audio(wav, DURATION, sfx_events(), music_on=False)
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", silent, "-i", wav,
                    "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-shortest",
                    "-movflags", "+faststart", os.path.abspath(OUT)], check=True)
    os.remove(silent)
    os.remove(wav)
    print("Fertig:", os.path.abspath(OUT))


if __name__ == "__main__":
    main()
