"""Episode 3 – "Quarantine": 24 hours in a steel container, the camp falls, the blood that fights back.

Same pipeline as ep2.py (procedural 2D world -> light -> handheld camera -> grade), but in full colour:
daylight camp, sunset, sirens, fire, a lab with a glowing monitor, mountains at sunrise.
Storyboard and timing live in ep3/script.json + ep3/voice/durations.json (written by tts.py).

Usage:
    python3 ep3.py stills [n,n] | pacing | at T | video | parallel (4 processes)
"""
import hashlib, inspect, json, math, os, subprocess, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

from components import (BG, TEXT, ACCENT, font, draw_caption, callout_label, animated_counter, hud, timeline_bar,
                        minimap, ease_out, smooth, spring)

ROOT = os.path.dirname(os.path.abspath(__file__))
EP = os.path.join(ROOT, "ep3")
FPS = 30
RW, RH = 540, 960
OW, OH = 1080, 1920

SCRIPT = json.load(open(os.path.join(EP, "script.json")))
_VO = json.load(open(os.path.join(EP, "voice/durations.json")))
NS = len(SCRIPT)
IDX = {sc["id"]: i for i, sc in enumerate(SCRIPT)}
END = IDX["END"]

# ----------------------------------------------------------------------------------- audio-first timing
VO_OFF = [0.5] + [-0.2] * (NS - 1)
VO, KEY_IN_VO = [v["dur"] for v in _VO], [v["key_t"] for v in _VO]
KEY_OFF = [VO_OFF[i] + KEY_IN_VO[i] for i in range(NS)]
DUR = [max(2.5, v + 0.1) for v in VO]
DUR[0] = VO[0] + 0.5
DUR = [max(d, k + 0.8) for d, k in zip(DUR, KEY_OFF)]
DUR[IDX["SHOTS"]] = max(DUR[IDX["SHOTS"]], 3.4)          # let the silence land
DUR[IDX["IMMUNE"]] = max(DUR[IDX["IMMUNE"]], 2.9)
DUR[END] = 3.2
START = np.concatenate([[0], np.cumsum(DUR)])[:-1].tolist()
TOTAL = float(sum(DUR))
VO_START = [START[i] + VO_OFF[i] for i in range(NS)]
KEY_T = [START[i] + KEY_OFF[i] for i in range(NS)]
S_ = lambda name: START[IDX[name]]

ANIM = [10, 2, 17, 5, 12, 13, 0, 15, 3, 8, 11, 6, 19, 4, 7, 16, 18, 2, 10, 12, 3, 17, 6, 15, 4, 13, 3]

def ev(name):
    for i, sc in enumerate(SCRIPT):
        if name in sc.get("events", {}):
            return START[i] + sc["events"][name]
    raise KeyError(name)


def scene_at(t):
    for i in range(NS - 1, -1, -1):
        if t >= START[i]:
            return i, t - START[i]
    return 0, t


def fbm(h, w, octaves=6, base=4, seed=0, persistence=0.55):
    r = np.random.default_rng(seed)
    out = np.zeros((h, w), np.float32)
    amp, tot = 1.0, 0.0
    for o in range(octaves):
        gh, gw = max(2, int(base * 2 ** o * h / max(h, w))), max(2, int(base * 2 ** o * w / max(h, w)))
        g = r.random((gh, gw)).astype(np.float32)
        im = Image.fromarray((g * 255).astype(np.uint8)).resize((w, h), Image.BICUBIC)
        out += amp * (np.asarray(im, np.float32) / 255.0)
        tot += amp
        amp *= persistence
    return out / tot


def concrete(h, w, seed, base=0.36, tint=(1.02, 1.0, 0.95)):
    n1, n2 = fbm(h, w, 6, 6, seed), fbm(h, w, 4, 36, seed + 1, 0.6)
    g = base + 0.2 * (n1 - 0.5) + 0.1 * (n2 - 0.5)
    return np.stack([g * tint[0], g * tint[1], g * tint[2]], -1)


def to_img(a):
    return Image.fromarray((np.clip(a, 0, 1) * 255).astype(np.uint8))


def to_arr(im):
    return np.asarray(im, np.float32) / 255.0


G = lambda v: (int(v * 255),) * 3          # grey albedo -> RGB tuple
C = lambda r, g, b: (int(r * 255), int(g * 255), int(b * 255))     # coloured albedo


# ===================================================================================== EP3 WORLD (sets, actors, light)
# Sets for episode 3 (albedo + emissive sky), all in colour.

PAL = {
    "orange": (0.92, 0.45, 0.08), "blue": (0.12, 0.38, 0.88), "red": (0.82, 0.12, 0.12), "yellow": (0.98, 0.8, 0.15),
    "green": (0.15, 0.62, 0.3), "teal": (0.05, 0.6, 0.62), "purple": (0.52, 0.25, 0.75), "pink": (0.95, 0.4, 0.6),
}

# ----------------------------------------------------------------------------------- cell (quarantine container)
CRACK = [(292, 610), (318, 640), (306, 700), (322, 760), (310, 830), (326, 900), (312, 950), (296, 920), (300, 840),
         (288, 770), (298, 700), (284, 650)]
DOOR = (900, 420, 1250, 1250)


def set_cell():
    W, H = 1400, 1700
    a = concrete(H, W, 101, 0.4, (0.32, 1.0, 1.12))          # teal paint
    im = to_img(a)
    d = ImageDraw.Draw(im)
    for x in range(0, W, 46):                                 # corrugation
        d.rectangle([x, 0, x + 12, 1250], fill=C(0.07, 0.3, 0.34))
        d.rectangle([x + 24, 0, x + 30, 1250], fill=C(0.2, 0.55, 0.58))
    d.rectangle([0, 0, W, 90], fill=C(0.06, 0.15, 0.17))
    fl = concrete(H - 1250, W, 102, 0.5, (1.0, 0.72, 0.45))   # plywood floor
    a2 = to_arr(im); a2[1250:] = fl; im = to_img(a2); d = ImageDraw.Draw(im)
    for y in range(1290, H, 90):
        d.line([(0, y), (W, y)], fill=C(0.3, 0.2, 0.12), width=4)
    for k in range(6):                                        # rust streaks
        x = 60 + k * 230
        d.rectangle([x, 90, x + 10, 400 + k * 60], fill=C(0.5, 0.25, 0.12))
    d.text((390, 470), "Q-07", font=font(120), fill=C(0.95, 0.92, 0.85))
    for y in range(470, 600, 8):                              # worn stencil
        d.line([(390 + (y * 37) % 260, y), (420 + (y * 37) % 260, y)], fill=C(0.12, 0.42, 0.46), width=3)
    for k in range(7):                                        # tally marks scratched into the paint
        x = 120 + k * 26
        d.line([(x, 880), (x + 6, 960)], fill=C(0.85, 0.9, 0.88), width=5)
    d.line([(110, 930), (290, 900)], fill=C(0.85, 0.9, 0.88), width=5)
    d.polygon(CRACK, fill=C(0.02, 0.02, 0.02))
    # cot with an orange blanket
    for lx in (150, 680):
        d.rectangle([lx, 1100, lx + 16, 1262], fill=C(0.35, 0.37, 0.4))
    d.rectangle([120, 1050, 720, 1110], fill=C(0.3, 0.45, 0.25))
    d.polygon([(260, 1040), (720, 1040), (735, 1150), (650, 1140), (560, 1160), (430, 1140), (270, 1120)], fill=C(0.95, 0.45, 0.08))
    for k in range(4):
        d.line([(320 + k * 100, 1050), (340 + k * 100, 1140)], fill=C(0.7, 0.3, 0.05), width=6)
    d.rounded_rectangle([130, 1010, 260, 1062], 18, fill=C(0.92, 0.92, 0.88))
    # blue bucket + yellow water bottle
    d.polygon([(760, 1170), (870, 1170), (855, 1262), (775, 1262)], fill=C(0.12, 0.35, 0.8))
    d.rounded_rectangle([1290, 1150, 1330, 1262], 10, fill=C(0.95, 0.8, 0.15))
    # door frame (leaf drawn live)
    x0, y0, x1, y1 = DOOR
    d.rectangle([x0 - 26, y0 - 26, x1 + 26, y1], fill=C(0.06, 0.2, 0.22))
    d.rectangle([x0, y0, x1, y1], fill=C(0.03, 0.03, 0.03))
    # caged ceiling bulb (dead)
    d.line([(700, 90), (700, 150)], fill=G(0.1), width=4)
    d.ellipse([675, 150, 725, 200], fill=C(0.4, 0.38, 0.3))
    return to_arr(im), np.zeros((H, W), np.float32)


# ----------------------------------------------------------------------------------- camp
CAMP_W, CAMP_H = 4400, 1800
TENTS = []      # (x, yb, w, h, colour, kind)
_r = np.random.default_rng(5)
for _x in range(980, 2700, 230):
    TENTS.append((_x + _r.uniform(-30, 30), 1000, 200, 170, list(PAL)[int(_r.integers(0, 8))], "ridge"))
for _x in range(900, 2700, 300):
    if 2150 < _x < 2560:
        continue
    TENTS.append((_x + _r.uniform(-40, 40), 1140, 260, 220, list(PAL)[int(_r.integers(0, 8))], "ridge"))
MED_TENT = (2200, 1140, 380, 300)
QBOX = (250, 760, 820, 1080)                 # quarantine container (outside view)
QDOOR = (600, 820, 760, 1080)
SIRENS = [(2400, 560), (3480, 600)]
FLOODS3 = [(1450, 640), (3000, 600), (3600, 640)]
FENCE_X = 3640
BURNING = [0, 2, 3, 5, 7, 8, 9, 11]          # tents (by index) that burn


def tent(d, x, yb, w, h, col, dark=1.0):
    c = tuple(v * dark for v in col)
    side = C(*(v * 0.72 for v in c))
    fw = w * 0.55
    d.polygon([(x + fw / 2, yb - h), (x + w, yb - h * 0.9), (x + w, yb), (x + fw, yb)], fill=side)
    d.polygon([(x, yb), (x + fw / 2, yb - h), (x + fw, yb)], fill=C(*c))
    d.polygon([(x + fw * 0.32, yb), (x + fw / 2, yb - h * 0.55), (x + fw * 0.68, yb)], fill=C(*(v * 0.25 for v in c)))
    d.line([(x + fw / 2, yb - h), (x + w, yb - h * 0.9)], fill=C(*(min(1, v * 1.2 + 0.1) for v in c)), width=5)


def set_camp():
    W, H = CAMP_W, CAMP_H
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
    clouds = fbm(H, W, 5, 7, 201)
    emis = np.where(yy < 900, 1.0 + 0.6 * np.clip((clouds - 0.55) * 4, 0, 1), 0).astype(np.float32)
    a = np.zeros((H, W, 3), np.float32)
    g = fbm(H, W, 5, 20, 202)
    a[...] = np.stack([0.3 + 0.1 * g, 0.55 + 0.12 * g, 0.18 + 0.06 * g], -1)     # grass
    im = to_img(a)
    occ = Image.new("L", (W, H), 0)
    d, o = ImageDraw.Draw(im), ImageDraw.Draw(occ)

    def both(fn, pts, col):
        getattr(d, fn)(pts, fill=C(*col)); getattr(o, fn)(pts, fill=255)
    # hills: far (blue-green), near (green)
    far = [(x, 700 - 70 * math.sin(x / 520) - 40 * math.sin(x / 190 + 1)) for x in range(0, W + 40, 40)]
    both("polygon", far + [(W, 1000), (0, 1000)], (0.2, 0.42, 0.45))
    near = [(x, 800 - 50 * math.sin(x / 380 + 2) - 20 * math.sin(x / 120)) for x in range(0, W + 40, 40)]
    both("polygon", near + [(W, 1000), (0, 1000)], (0.25, 0.52, 0.25))
    o.rectangle([0, 900, W, H], fill=255)
    base = to_arr(im).copy()
    # dirt path
    d.polygon([(0, 1160), (W, 1180), (W, 1300), (0, 1290)], fill=C(0.6, 0.45, 0.3))
    for k in range(60):
        x, y = _r.uniform(0, W), 1200 + _r.uniform(0, 70)
        d.ellipse([x, y, x + 24, y + 12], fill=C(0.48, 0.36, 0.24))
    # flowers in the grass
    for k in range(900):
        x, y = _r.uniform(0, W), _r.uniform(1310, H)
        col = [(0.95, 0.85, 0.2), (0.9, 0.2, 0.2), (0.95, 0.95, 0.95), (0.7, 0.4, 0.9)][k % 4]
        d.ellipse([x, y, x + 7, y + 7], fill=C(*col))
    # quarantine container
    x0, y0, x1, y1 = QBOX
    d.rectangle([x0, y0, x1, y1], fill=C(0.9, 0.9, 0.86))
    for x in range(x0 + 10, x1, 30):
        d.line([(x, y0 + 6), (x, y1 - 6)], fill=C(0.75, 0.75, 0.72), width=6)
    for k in range(4):
        d.polygon([(x0 + k * 90, y0), (x0 + k * 90 + 40, y0), (x0 + k * 90 + 10, y0 + 50), (x0 + k * 90 - 30, y0 + 50)], fill=C(0.85, 0.12, 0.1))
    d.text((x0 + 30, y0 + 90), "QUARANTINE", font=font(52), fill=C(0.85, 0.12, 0.1))
    d.text((x0 + 40, y0 + 160), "Q-07", font=font(60), fill=C(0.15, 0.15, 0.15))
    qx0, qy0, qx1, qy1 = QDOOR
    d.rectangle([qx0, qy0, qx1, qy1], fill=C(0.8, 0.8, 0.76))
    d.rectangle([qx0 + 10, qy0 + 120, qx1 - 10, qy0 + 140], fill=C(0.95, 0.8, 0.15))
    d.rectangle([qx0 + 120, qy0 + 120, qx0 + 140, qy0 + 200], fill=C(0.3, 0.3, 0.3))
    # laundry lines (clothes drawn live)
    for (lx0, lx1, ly) in LINES:
        d.line([(lx0, ly - 120), (lx0, 1150)], fill=C(0.4, 0.28, 0.18), width=10)
        d.line([(lx1, ly - 120), (lx1, 1150)], fill=C(0.4, 0.28, 0.18), width=10)
        d.line([(lx0, ly - 110), ((lx0 + lx1) / 2, ly - 90), (lx1, ly - 110)], fill=C(0.9, 0.9, 0.9), width=3)
    # tents
    for (x, yb, w, h, col, kind) in sorted(TENTS, key=lambda t_: t_[1]):
        tent(d, x, yb, w, h, PAL[col])
    mx, my, mw, mh = MED_TENT
    d.rectangle([mx, my - mh * 0.62, mx + mw, my], fill=C(0.93, 0.93, 0.9))
    d.polygon([(mx - 20, my - mh * 0.62), (mx + mw / 2, my - mh), (mx + mw + 20, my - mh * 0.62)], fill=C(0.85, 0.85, 0.82))
    d.rectangle([mx + mw / 2 - 18, my - mh * 0.55, mx + mw / 2 + 18, my - mh * 0.2], fill=C(0.85, 0.1, 0.1))
    d.rectangle([mx + mw / 2 - 52, my - mh * 0.42, mx + mw / 2 + 52, my - mh * 0.33], fill=C(0.85, 0.1, 0.1))
    d.rectangle([mx + mw * 0.1, my - mh * 0.25, mx + mw * 0.28, my], fill=C(0.2, 0.25, 0.3))
    # water tower, generator, barrels, crates
    d.line([(2720, 1100), (2760, 760)], fill=C(0.4, 0.25, 0.15), width=12)
    d.line([(2880, 1100), (2840, 760)], fill=C(0.4, 0.25, 0.15), width=12)
    d.line([(2730, 1000), (2870, 900)], fill=C(0.4, 0.25, 0.15), width=8)
    d.rectangle([2710, 620, 2890, 770], fill=C(0.75, 0.3, 0.12))
    d.polygon([(2700, 620), (2800, 570), (2900, 620)], fill=C(0.6, 0.22, 0.1))
    d.rectangle([2950, 1010, 3120, 1110], fill=C(0.98, 0.78, 0.1))
    d.rectangle([2970, 1030, 3040, 1060], fill=C(0.2, 0.2, 0.2))
    for k in range(4):
        bx = 3180 + k * 60
        d.rounded_rectangle([bx, 1040, bx + 50, 1112], 8, fill=C(0.12, 0.35, 0.85) if k % 2 == 0 else C(0.85, 0.15, 0.12))
    for k in range(3):
        d.rectangle([1980 + k * 70, 1090 - (k % 2) * 60, 2040 + k * 70, 1150 - (k % 2) * 60], fill=C(0.65, 0.48, 0.25))
    # pickup truck parked
    truck(d, 3300, 1250, 0.8, 0, C(0.15, 0.4, 0.75))
    # siren / flood poles
    for (sx, sy) in SIRENS + FLOODS3:
        d.rectangle([sx - 7, sy, sx + 7, 1160], fill=C(0.3, 0.3, 0.32))
        d.rectangle([sx - 26, sy - 20, sx + 26, sy + 8], fill=C(0.25, 0.25, 0.27))
    # east fence: posts, chain-link, the torn gap, forest beyond
    for k in range(40):
        tx = 3700 + k * 18 + _r.uniform(-8, 8)
        th = _r.uniform(160, 260)
        both("polygon", [(tx - 50, 940), (tx, 940 - th), (tx + 50, 940)], (0.08, 0.3, 0.15))
    for px in range(FENCE_X, W, 130):
        d.rectangle([px - 6, 780, px + 6, 1120], fill=C(0.45, 0.47, 0.5))
    for k in range(0, 340, 22):
        for px in range(FENCE_X, W, 44):
            if FENCE_X + 60 < px < FENCE_X + 200 and k > 40:
                continue
            d.line([(px, 790 + k), (px + 22, 812 + k)], fill=C(0.62, 0.65, 0.68), width=2)
            d.line([(px + 22, 790 + k), (px, 812 + k)], fill=C(0.62, 0.65, 0.68), width=2)
    for k in range(6):                                                         # bent wire at the gap
        d.line([(FENCE_X + 60, 850 + k * 40), (FENCE_X + 20 - k * 6, 900 + k * 40)], fill=C(0.62, 0.65, 0.68), width=4)
    for k in range(20):
        cx = FENCE_X + k * 40
        d.ellipse([cx - 22, 760, cx + 22, 792], outline=C(0.7, 0.7, 0.72), width=3)
    a = to_arr(im)
    occ = np.maximum(np.asarray(occ, np.float32) / 255, (np.abs(a - base).sum(-1) > 0.004).astype(np.float32))
    emis *= 1 - occ                                  # everything drawn into the sky blocks it
    a[emis > 0] = 0
    return a, emis


LINES = [(1020, 1440, 990), (1660, 2080, 1000)]


def truck(d, x, yb, s, wph, col=C(0.85, 0.12, 0.1), driver=False):
    """Pickup truck facing right, wheels on yb."""
    P = lambda px, py: (x + px * s, yb + py * s)
    dark = tuple(int(v * 0.65) for v in col)
    d.polygon([P(0, -150), P(250, -150), P(250, -60), P(0, -60)], fill=col)                         # bed
    d.rectangle([P(0, -160), P(250, -150)], fill=dark)
    d.polygon([P(250, -150), P(270, -250), P(390, -250), P(430, -160), P(540, -150), P(545, -60), P(250, -60)], fill=col)
    d.polygon([P(283, -238), P(375, -238), P(408, -165), P(283, -165)], fill=C(0.55, 0.78, 0.92))  # window
    if driver:
        d.ellipse([P(320, -225), P(360, -180)], fill=C(0.12, 0.1, 0.1))
    d.rectangle([P(250, -60), P(545, -40)], fill=dark)
    d.rectangle([P(-10, -70), P(20, -40)], fill=C(0.7, 0.7, 0.72))
    d.rectangle([P(530, -80), P(560, -50)], fill=C(0.7, 0.7, 0.72))
    d.ellipse([P(528, -140), P(548, -118)], fill=C(1.0, 0.9, 0.5))
    for wx in (95, 445):
        cx_, cy_ = P(wx, -28)
        r_ = 52 * s
        d.ellipse([cx_ - r_, cy_ - r_, cx_ + r_, cy_ + r_], fill=C(0.06, 0.06, 0.06))
        d.ellipse([cx_ - r_ * 0.5, cy_ - r_ * 0.5, cx_ + r_ * 0.5, cy_ + r_ * 0.5], fill=C(0.65, 0.65, 0.68))
        for k in range(3):
            an = wph + k * 2.09
            d.line([(cx_, cy_), (cx_ + math.cos(an) * r_ * 0.45, cy_ + math.sin(an) * r_ * 0.45)], fill=C(0.3, 0.3, 0.32), width=max(2, int(5 * s)))


# ----------------------------------------------------------------------------------- lab (medical tent)
SCREEN_R = (860, 700, 1160, 900)


def set_lab():
    W, H = 1700, 1700
    a = concrete(H, W, 301, 0.72, (0.72, 1.05, 0.95))
    im = to_img(a)
    d = ImageDraw.Draw(im)
    for x in range(0, W, 220):
        d.line([(x, 0), (x + 20, 1150)], fill=C(0.4, 0.62, 0.55), width=6)
    d.polygon([(0, 0), (W, 0), (W, 160), (850, 240), (0, 160)], fill=C(0.3, 0.5, 0.45))
    d.rectangle([0, 1150, W, H], fill=C(0.15, 0.42, 0.32))                 # green tarp floor
    for x in range(0, W, 160):
        d.line([(x, 1150), (x - 120, H)], fill=C(0.1, 0.32, 0.25), width=4)
    for k in range(10):                                                    # blue curtain
        x = k * 38
        d.rectangle([x, 120, x + 38, 1150], fill=C(0.15, 0.38, 0.78) if k % 2 else C(0.1, 0.3, 0.66))
    d.line([(0, 118), (400, 118)], fill=C(0.6, 0.6, 0.62), width=8)
    # warning sign
    d.polygon([(560, 560), (660, 390), (760, 560)], fill=C(0.98, 0.8, 0.1))
    d.polygon([(560, 560), (660, 390), (760, 560)], outline=C(0.08, 0.08, 0.08), width=8)
    d.text((646, 440), "!", font=font(100), fill=C(0.08, 0.08, 0.08))
    # shelf with supplies on the right
    for sy in (640, 820, 1000):
        d.rectangle([1500, sy, W, sy + 14], fill=C(0.75, 0.76, 0.78))
    for k, (bx, by, col) in enumerate([(1510, 560, (0.85, 0.15, 0.12)), (1590, 580, (0.95, 0.95, 0.92)), (1520, 740, (0.98, 0.78, 0.12)),
                                       (1610, 760, (0.15, 0.4, 0.85)), (1520, 920, (0.2, 0.6, 0.35)), (1600, 940, (0.95, 0.5, 0.1))]):
        d.rectangle([bx, by, bx + 72, by + (640 if by < 640 else 820 if by < 820 else 1000) - by], fill=C(*col))
    d.rectangle([1606, 600, 1650, 612], fill=C(0.2, 0.6, 0.3)); d.rectangle([1622, 584, 1634, 628], fill=C(0.2, 0.6, 0.3))
    # hanging lamp
    d.line([(980, 180), (980, 300)], fill=G(0.15), width=4)
    d.polygon([(930, 340), (980, 290), (1030, 340)], fill=C(0.1, 0.4, 0.3))
    return to_arr(im), np.zeros((H, W), np.float32)


def lab_props(d, x0, y0, t, sid, k):
    """Foreground props in front of the doctor: steel cabinet, monitor, vial rack, cooler."""
    R = lambda a, b, c_, e: [a - x0, b - y0, c_ - x0, e - y0]
    d.rectangle(R(420, 1040, 1500, 1160), fill=C(0.55, 0.58, 0.62))
    d.rectangle(R(420, 1030, 1500, 1046), fill=C(0.8, 0.82, 0.85))
    for dx in (620, 900, 1180):
        d.rectangle(R(dx, 1070, dx + 140, 1080), fill=C(0.35, 0.37, 0.4))
    sx0, sy0, sx1, sy1 = SCREEN_R
    d.rectangle(R(990, 920, 1010, 1032), fill=C(0.2, 0.2, 0.22))
    d.rectangle(R(930, 1018, 1070, 1032), fill=C(0.2, 0.2, 0.22))
    d.rectangle(R(sx0 - 22, sy0 - 22, sx1 + 22, sy1 + 22), fill=C(0.12, 0.12, 0.14))
    d.rectangle(R(sx0, sy0, sx1, sy1), fill=C(0.02, 0.03, 0.04))
    d.rectangle(R(560, 990, 770, 1032), fill=C(0.9, 0.9, 0.9))            # vial rack
    n_left = 6
    if sid == "COOLER":
        n_left = 6 - min(6, int(max(0, k - 0.5) / 0.22))
    for v in range(6):
        vx = 575 + v * 32
        d.rounded_rectangle(R(vx, 930, vx + 18, 1000), 8, fill=C(0.85, 0.9, 0.95))
        if v < n_left:
            d.rounded_rectangle(R(vx + 3, 950, vx + 15, 997), 6, fill=C(0.78, 0.05, 0.08))
    # cooler
    d.rectangle(R(1250, 930, 1450, 1032), fill=C(0.15, 0.42, 0.85))
    d.rectangle(R(1250, 990, 1450, 1000), fill=C(0.95, 0.95, 0.95))
    d.text((1280, 942), "BIO", font=font(40), fill=C(0.98, 0.8, 0.1))
    lid = 0.0
    if sid == "COOLER":
        lid = 1 - smooth((k - 1.9) / 0.4)
    if lid > 0.02:
        d.polygon([(1250 - x0, 930 - y0), (1450 - x0, 930 - y0), (1450 - x0 - 40 * lid, 930 - 170 * lid - y0), (1250 - x0, 930 - 190 * lid - y0)], fill=C(0.95, 0.95, 0.95))
    else:
        d.rectangle(R(1244, 912, 1456, 932), fill=C(0.95, 0.95, 0.95))


def doctor(d, x, yf, h, face, pose, t, jitter=0.0):
    """The camp doctor: white coat, teal scrubs, blue mask, dark hair in a bun. Returns hand position."""
    P = lambda px, py: (x + px * h * face, yf + py * h)
    crouch = pose == "crouch"
    sy = 0.62 if crouch else 1.0
    top = -0.98 * sy
    hx, hy = P(0.02, top + 0.08)
    r = 0.075 * h
    d.polygon([P(-0.16, top + 0.2), P(0.16, top + 0.2), P(0.19, top + 0.2 + 0.55 * sy), P(-0.2, top + 0.2 + 0.55 * sy)], fill=C(0.94, 0.94, 0.92))
    d.polygon([P(-0.05, top + 0.2), P(0.05, top + 0.2), P(0.0, top + 0.36)], fill=C(0.05, 0.55, 0.55))      # scrubs V
    d.rectangle([P(-0.03, top + 0.15)[0] - (0 if face > 0 else 0.06 * h), P(0, top + 0.15)[1], P(0.03, top + 0.2)[0] + (0.06 * h if face < 0 else 0), P(0, top + 0.2)[1]], fill=C(0.78, 0.56, 0.44))
    d.ellipse([hx - r, hy - r * 1.15, hx + r, hy + r * 1.05], fill=C(0.8, 0.58, 0.45))                       # face
    d.chord([hx - r * 1.05, hy - r * 1.25, hx + r * 1.05, hy + r * 0.6], 180, 360, fill=C(0.2, 0.11, 0.06))  # hair
    bx, by = P(-0.07, top + 0.02)
    d.ellipse([bx - r * 0.55, by - r * 0.55, bx + r * 0.55, by + r * 0.55], fill=C(0.2, 0.11, 0.06))         # bun
    mx0, my0 = P(0.0, top + 0.08)
    d.polygon([(mx0 - r * 0.1 * face, my0), (mx0 + r * 1.05 * face, my0 - r * 0.05), (mx0 + r * 0.9 * face, my0 + r * 0.85), (mx0, my0 + r * 0.95)], fill=C(0.45, 0.75, 0.92))   # mask
    ex, ey = P(0.1, top + 0.04)
    d.ellipse([ex - r * 0.12, ey - r * 0.12, ex + r * 0.12, ey + r * 0.12], fill=C(0.08, 0.06, 0.05))
    # arms
    j = math.sin(t * 47) * jitter + math.sin(t * 31 + 1) * jitter * 0.6
    sh = P(0.08, top + 0.25)
    if pose in ("hold", "hands"):
        el = P(0.2, top + 0.42)
        hd = P(0.36 + j / h, top + 0.34 + j * 0.7 / h)
    elif pose == "crouch":
        el = P(0.18, top + 0.4)
        hd = P(0.3, top + 0.3)
    else:
        el = P(0.12, top + 0.5)
        hd = P(0.16, top + 0.66)
    d.line([sh, el, hd], fill=C(0.78, 0.8, 0.8), width=max(3, int(0.07 * h)), joint="curve")
    d.ellipse([hd[0] - 0.05 * h, hd[1] - 0.045 * h, hd[0] + 0.05 * h, hd[1] + 0.05 * h], fill=C(0.45, 0.8, 0.95))   # glove
    return hd


# ----------------------------------------------------------------------------------- arm close-up (on the orange blanket)
ARM_WOUND = (830, 1140)
_r2 = np.random.default_rng(77)
VEINS = []
for _n in range(9):
    pts = [ARM_WOUND]
    ang = _r2.uniform(0, 2 * math.pi)
    for _s in range(14):
        ang += _r2.uniform(-0.5, 0.5)
        dx, dy = math.cos(ang), math.sin(ang) * 0.45 - 0.25 * math.cos(ang)
        pts.append((pts[-1][0] + dx * 26, pts[-1][1] + dy * 26))
    VEINS.append(pts)


def set_arm():
    W, H = 1400, 1700
    a = concrete(H, W, 91, 0.6, (1.45, 0.72, 0.18))
    im = to_img(a)
    d = ImageDraw.Draw(im)
    for k in range(9):
        d.line([(0, 200 + k * 180), (W, 120 + k * 190)], fill=C(0.65, 0.28, 0.05), width=14)
    p0, p1 = np.array([150, 1430.0]), np.array([1260, 930.0])
    v = (p1 - p0) / np.linalg.norm(p1 - p0); n = np.array([-v[1], v[0]])
    wid = lambda u: 150 - 40 * u
    pts = [tuple(p0 + (p1 - p0) * u + n * wid(u)) for u in np.linspace(0, 1, 20)] + \
          [tuple(p0 + (p1 - p0) * u - n * wid(u)) for u in np.linspace(1, 0, 20)]
    sh = [(x + 30, y + 40) for (x, y) in pts]
    d.polygon(sh, fill=C(0.45, 0.18, 0.03))
    d.polygon(pts, fill=C(0.86, 0.63, 0.5))
    for k in range(6):
        u0 = 0.05 + k * 0.16
        q = p0 + (p1 - p0) * u0
        d.line([tuple(q - n * wid(u0) * 0.85), tuple(q - n * wid(u0))], fill=C(0.7, 0.48, 0.38), width=30)
    hc = p1 + v * 70
    d.ellipse([hc[0] - 110, hc[1] - 95, hc[0] + 110, hc[1] + 95], fill=C(0.84, 0.6, 0.48))
    for k in range(4):
        d.line([(hc[0] + 40, hc[1] - 70 + k * 42), (hc[0] + 100, hc[1] - 60 + k * 42)], fill=C(0.62, 0.42, 0.34), width=5)
    sl0 = p0 + (p1 - p0) * 0.18
    sleeve = [tuple(p0 - v * 400 + n * 220), tuple(sl0 + n * 190), tuple(sl0 + n * 120 + v * 40), tuple(sl0 + v * 10),
              tuple(sl0 - n * 90 + v * 50), tuple(sl0 - n * 200), tuple(p0 - v * 400 - n * 230)]
    d.polygon(sleeve, fill=C(0.22, 0.25, 0.15))
    # white bandage half-unwrapped around the bite
    wx, wy = ARM_WOUND
    d.polygon([(wx - 190, wy + 90), (wx - 150, wy - 60), (wx - 120, wy - 56), (wx - 160, wy + 96)], fill=C(0.95, 0.95, 0.92))
    for side in (-1, 1):
        for k in range(7):
            ang = math.pi * (0.15 + 0.7 * k / 6)
            tx = wx + math.cos(ang) * 75
            ty = wy + side * (math.sin(ang) * 38 + 8)
            d.ellipse([tx - 9, ty - 6, tx + 9, ty + 6], fill=C(0.5, 0.04, 0.06))
    return to_arr(im), np.zeros((H, W), np.float32)


# ----------------------------------------------------------------------------------- road (sunrise, mountains)
ROAD_W, ROAD_H = 4200, 1800
ROAD_SUN = (3300, 640)


def ridge(W, base, amp, f1, f2, seed):
    r = np.random.default_rng(seed)
    ph = r.uniform(0, 6, 3)
    return [(x, base - amp * (0.55 * abs(math.sin(x / f1 + ph[0])) + 0.3 * math.sin(x / f2 + ph[1]) + 0.15 * math.sin(x / 70 + ph[2])))
            for x in range(0, W + 30, 30)]


def set_road():
    W, H = ROAD_W, ROAD_H
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
    clouds = fbm(H, W, 5, 8, 401)
    emis = np.where(yy < 1000, 1.0 + 0.7 * np.clip((clouds - 0.5) * 3, 0, 1), 0).astype(np.float32)
    a = np.zeros((H, W, 3), np.float32)
    im = to_img(a)
    occ = Image.new("L", (W, H), 0)
    d, o = ImageDraw.Draw(im), ImageDraw.Draw(occ)

    def both(pts, col):
        d.polygon(pts, fill=C(*col)); o.polygon(pts, fill=255)
    far = ridge(W, 700, 330, 260, 610, 1)
    both(far + [(W, 1100), (0, 1100)], (0.62, 0.48, 0.82))
    for (x, y) in far:                                                          # snow caps
        if y < 470 and int(x) % 90 == 0:
            d.polygon([(x - 34, y + 50), (x, y - 4), (x + 34, y + 50)], fill=C(0.98, 0.95, 1.0))
    both(ridge(W, 820, 220, 210, 480, 2) + [(W, 1100), (0, 1100)], (0.38, 0.3, 0.68))
    both(ridge(W, 930, 120, 160, 400, 3) + [(W, 1100), (0, 1100)], (0.15, 0.4, 0.45))
    o.rectangle([0, 960, W, H], fill=255)
    g = fbm(H, W, 4, 30, 402)
    fld = np.stack([0.9 + 0.1 * g, 0.66 + 0.12 * g, 0.18 + 0.05 * g], -1)       # golden fields
    arr = to_arr(im)
    m = (yy >= 960) & (yy < 1120)
    arr[m] = fld[m]
    im = to_img(arr); d = ImageDraw.Draw(im)
    for k in range(14):
        d.line([(k * 340 - 200, 1120), (k * 340 + 60, 965)], fill=C(0.75, 0.52, 0.12), width=6)
    rr = np.random.default_rng(403)
    for k in range(700):
        x, y = rr.uniform(0, W), rr.uniform(975, 1115)
        d.ellipse([x, y, x + 8, y + 8], fill=C(0.9, 0.1, 0.12))
    for k in range(12):                                                         # round trees
        x = rr.uniform(0, W)
        d.rectangle([x - 6, 960, x + 6, 1010], fill=C(0.35, 0.22, 0.12))
        d.ellipse([x - 50, 880, x + 50, 980], fill=C(0.18, 0.5, 0.22))
    d.rectangle([0, 1120, W, 1330], fill=C(0.24, 0.24, 0.3))                   # road
    d.rectangle([0, 1128, W, 1136], fill=C(0.92, 0.92, 0.9)); d.rectangle([0, 1314, W, 1322], fill=C(0.92, 0.92, 0.9))
    for x in range(0, W, 220):
        d.rectangle([x, 1220, x + 120, 1232], fill=C(0.98, 0.8, 0.15))
    gg = fbm(H, W, 4, 24, 404)
    arr = to_arr(im)
    m = yy >= 1330
    arr[m] = np.stack([0.22 + 0.08 * gg, 0.55 + 0.1 * gg, 0.2 + 0.05 * gg], -1)[m]
    im = to_img(arr); d = ImageDraw.Draw(im)
    for k in range(1100):
        x, y = rr.uniform(0, W), rr.uniform(1340, H)
        d.ellipse([x, y, x + 9, y + 9], fill=C(*[(0.98, 0.85, 0.15), (0.95, 0.95, 0.95), (0.85, 0.25, 0.6)][k % 3]))
    for px in range(300, W, 620):                                               # telephone poles
        d.rectangle([px - 8, 640, px + 8, 1124], fill=C(0.38, 0.24, 0.14)); o.rectangle([px - 8, 640, px + 8, 1124], fill=255)
        d.rectangle([px - 50, 660, px + 50, 672], fill=C(0.38, 0.24, 0.14)); o.rectangle([px - 50, 660, px + 50, 672], fill=255)
    for px in range(300, W - 620, 620):
        for dy in (0, 20):
            pts = [(px + 40 + u * 580, 664 + dy + 40 * math.sin(math.pi * u)) for u in np.linspace(0, 1, 16)]
            d.line(pts, fill=C(0.1, 0.1, 0.1), width=2); o.line(pts, fill=255, width=2)
    d.rectangle([2050, 860, 2066, 1120], fill=C(0.5, 0.5, 0.52)); o.rectangle([2050, 860, 2066, 1120], fill=255)
    d.rectangle([1930, 790, 2190, 880], fill=C(0.08, 0.45, 0.25)); o.rectangle([1930, 790, 2190, 880], fill=255)
    d.text((1948, 806), "PASS ROAD 200", font=font(36), fill=C(0.95, 0.95, 0.95))
    a = to_arr(im)
    emis *= 1 - np.asarray(occ, np.float32) / 255
    a[emis > 0] = 0
    return a, emis



SET_BUILDERS = {"cell": set_cell, "camp": set_camp, "lab": set_lab, "arm": set_arm, "road": set_road}
_CACHE = os.path.join(ROOT, "build/ep3_sets.npz")


def load_sets():
    src = "".join(inspect.getsource(f) for f in list(SET_BUILDERS.values()) + [fbm, concrete, tent, truck, ridge])
    key = hashlib.md5(src.encode()).hexdigest()
    if os.path.exists(_CACHE):
        z = np.load(_CACHE)
        if str(z["key"]) == key:
            return {n: (z[n + "_a"].astype(np.float32), z[n + "_e"].astype(np.float32)) for n in SET_BUILDERS}
    print("building sets...", file=sys.stderr)
    sets = {n: f() for n, f in SET_BUILDERS.items()}
    os.makedirs(os.path.dirname(_CACHE), exist_ok=True)
    np.savez(_CACHE, key=key, **{n + "_a": v[0].astype(np.float16) for n, v in sets.items()},
             **{n + "_e": v[1].astype(np.float16) for n, v in sets.items()})
    return sets


SETS = load_sets()

# ----------------------------------------------------------------------------------- camera
RUNS = []       # contiguous scenes on the same set: (t0, t1, set, keys)
for i, sc in enumerate(SCRIPT):
    keys = [(START[i] + min(k[0], DUR[i] - 0.05), k[1], k[2], k[3], k[4] if len(k) > 4 else 0.0) for k in sc["camera"]]
    if RUNS and RUNS[-1][2] == sc["set"]:
        prev = max(RUNS[-1][3], key=lambda k: k[0]) if RUNS[-1][3] else None
        if prev and keys and keys[0][0] == START[i] and math.hypot(prev[1] - keys[0][1], prev[2] - keys[0][2]) > 300:
            RUNS[-1][3].append((START[i] - 1e-3, *prev[1:]))       # hard cut inside the same set
        RUNS[-1][1] = START[i] + DUR[i]
        RUNS[-1][3].extend(keys)
    else:
        RUNS.append([START[i], START[i] + DUR[i], sc["set"], keys])
for r_ in RUNS:
    r_[3].sort()


def shake_amp(t):
    i, _ = scene_at(t)
    return SCRIPT[i].get("shake", 0.7)


def camera(t):
    run = next((r_ for r_ in RUNS if r_[0] <= t < r_[1]), RUNS[-1])
    keys = run[3]
    if not keys:
        return 0, 0, 1, 0
    if t <= keys[0][0]:
        _, cx, cy, z, roll = keys[0]
    elif t >= keys[-1][0]:
        _, cx, cy, z, roll = keys[-1]
    else:
        for a, b in zip(keys, keys[1:]):
            if a[0] <= t <= b[0]:
                f = smooth((t - a[0]) / max(1e-6, b[0] - a[0]))
                cx, cy, z, roll = [a[k] + (b[k] - a[k]) * f for k in range(1, 5)]
                break
    i, k = scene_at(t)
    sc = SCRIPT[i]
    amp = shake_amp(t)
    s = math.sin(t * 2.1 + 1) * 0.6 + math.sin(t * 3.7 + 2) * 0.3 + math.sin(t * 7.9) * 0.15 + math.sin(t * 13.3 + 4) * 0.08
    s2 = math.sin(t * 1.7 + 3) * 0.6 + math.sin(t * 4.3 + 1) * 0.3 + math.sin(t * 9.1 + 2) * 0.15 + math.sin(t * 15.1) * 0.08
    jx, jy = s * 6 * amp / z, s2 * 6 * amp / z
    rot = math.radians(s * 0.8 * amp)
    if sc.get("run"):
        ph = t * 2 * math.pi * 2.9
        jy += abs(math.sin(ph)) * 30 / z
        jx += math.sin(ph / 2) * 22 / z
        rot += math.radians(math.sin(ph / 2) * 3.5)
    if sc.get("walk"):
        ph = t * 2 * math.pi * 1.0
        jy += abs(math.sin(ph)) * 10 / z
        jx += math.sin(ph / 2) * 6 / z
    if sc["set"] == "shaft" and SCRIPT[i]["id"] == "LADDER":     # climbing: rhythmic pulls
        jy += -abs(math.sin(t * 2 * math.pi * 0.9)) * 14 / z
    if sc["id"] == "FOLLOWED" and k < 0.35:                       # whip pan into the shot
        jx -= (1 - ease_out(k / 0.35)) * 600 / z
    if sc["id"] == "AIR":
        lk = t - ev("lid_open")
        if 0 < lk < 0.8:
            jx += math.sin(lk * 60) * 6 * (1 - lk / 0.8) / z      # shoving the lid
    return cx + jx, cy + jy, z, rot + math.radians(roll)


def project(t, wx, wy):
    cx, cy, z, rot = camera(t)
    dx, dy = wx - cx, wy - cy
    c, s_ = math.cos(rot), math.sin(rot)
    return (RW / 2 + z * (c * dx + s_ * dy)) * OW / RW, (RH / 2 + z * (-s_ * dx + c * dy)) * OH / RH



# ----------------------------------------------------------------------------------- figures
def zombie(d, x, yf, h, ph, face, var, col):
    """Shambling silhouette, feet at (x, yf), height h."""
    lean = 0.12 * h * face
    hx, hy = x + lean + math.sin(ph * 0.5) * 0.02 * h, yf - 0.9 * h
    sh = (x + lean * 0.8, yf - 0.78 * h)
    hip = (x + lean * 0.2, yf - 0.47 * h)
    d.ellipse([hx - 0.085 * h, hy - 0.1 * h, hx + 0.085 * h, hy + 0.09 * h], fill=col)
    d.polygon([(sh[0] - 0.14 * h, sh[1]), (sh[0] + 0.14 * h, sh[1] + 0.02 * h), (hip[0] + 0.11 * h, hip[1]),
               (hip[0] + 0.05 * h, hip[1] + 0.06 * h), (hip[0] - 0.03 * h, hip[1] + 0.02 * h), (hip[0] - 0.11 * h, hip[1] + 0.05 * h)], fill=col)
    lw = max(2, int(0.07 * h))
    st = math.sin(ph) * 0.13 * h
    d.line([hip, (x - st * 0.6, yf - 0.24 * h), (x - st, yf)], fill=col, width=lw)
    d.line([hip, (x + st * 0.6, yf - 0.24 * h), (x + st + (0.05 * h if var % 3 == 0 else 0), yf)], fill=col, width=lw)
    aw = max(2, int(0.05 * h))
    reach = 0.32 * h * face
    if var % 2 == 0:
        d.line([(sh[0] + 0.1 * h * face, sh[1] + 0.02 * h), (sh[0] + reach, sh[1] + 0.04 * h + math.sin(ph) * 0.03 * h)], fill=col, width=aw)
    else:
        d.line([(sh[0] + 0.1 * h * face, sh[1] + 0.02 * h), (sh[0] + 0.12 * h * face, sh[1] + 0.33 * h)], fill=col, width=aw)
    d.line([(sh[0] - 0.12 * h * face, sh[1] + 0.02 * h), (sh[0] - 0.08 * h * face, sh[1] + 0.36 * h)], fill=col, width=aw)


def dog(d, x, yf, s, face, ph, wag, col, sit=False, growl=False):
    """Scruffy medium-sized dog, side view (feet at yf). Returns the eye position."""
    P = lambda px, py: (x + px * s * face, yf + py * s)
    dark = tuple(int(c * 0.72) for c in col)
    low = 14 if growl else 0                       # head low, back up when growling
    for k, (lx, back) in enumerate(((-58, True), (-40, True), (48, False), (64, False))):
        sw = math.sin(ph + k * math.pi / 2 + (math.pi if k % 2 else 0)) * 14
        c_ = dark if k in (1, 3) else col
        if back:
            d.line([P(lx, -66), P(lx - 12 + sw * 0.5, -30), P(lx - 4 + sw, 0)], fill=c_, width=max(2, int(12 * s)), joint="curve")
        else:
            d.line([P(lx, -62), P(lx + sw * 0.6, -28), P(lx + sw, 0)], fill=c_, width=max(2, int(11 * s)), joint="curve")
        d.ellipse([P(lx + sw - 9, -6)[0] - 9 * s * (face < 0), P(0, -7)[1], P(lx + sw - 9, -6)[0] + 18 * s, yf + 2 * s], fill=c_)
    body = [P(-80, -88), P(-60, -100), P(0, -98 + low * 0.3), P(52, -102), P(72, -84), P(66, -58), P(36, -54), P(-10, -60),
            P(-58, -56), P(-82, -66)]
    d.polygon(body, fill=col)
    hy0 = -128 + low
    d.polygon([P(44, -96), P(70, hy0 + 2), P(98, hy0 + 6), P(84, -70)], fill=col)          # neck
    d.ellipse([P(72, hy0 - 22)[0] if face > 0 else P(120, hy0 - 22)[0], yf + (hy0 - 22) * s,
               P(120, hy0 + 20)[0] if face > 0 else P(72, hy0 + 20)[0], yf + (hy0 + 20) * s], fill=col)
    d.polygon([P(108, hy0 - 10), P(146, hy0 + 2), P(146, hy0 + 14), P(108, hy0 + 18)], fill=col)   # muzzle
    d.ellipse([P(141, hy0 - 1)[0] - 6 * s, yf + (hy0 - 1) * s, P(141, hy0 - 1)[0] + 6 * s, yf + (hy0 + 10) * s], fill=(15, 15, 15))
    if growl:
        d.line([P(116, hy0 + 14), P(142, hy0 + 12)], fill=(240, 240, 240), width=max(1, int(3 * s)))
    ear = (P(80, hy0 - 10), P(74, hy0 - 34 + (8 if growl else 0)), P(90, hy0 - 30 + (8 if growl else 0)), P(102, hy0 - 12))
    d.polygon(ear, fill=dark)
    ta = math.radians(55 + wag) if not growl else math.radians(10 + wag * 0.1)
    tx0, ty0 = P(-80, -86)
    tx1 = tx0 - math.cos(ta) * 62 * s * face
    ty1 = ty0 - math.sin(ta) * 62 * s
    d.line([(tx0, ty0), ((tx0 + tx1) / 2 - 6 * s * face, (ty0 + ty1) / 2 - 8 * s), (tx1, ty1)], fill=col, width=max(2, int(10 * s)), joint="curve")
    return P(104, hy0 - 6)



# ----------------------------------------------------------------------------------- frame
def get_crop(arr, x0, y0, cw, ch):
    H, W = arr.shape[:2]
    out = np.zeros((ch, cw) + arr.shape[2:], np.float32)
    sx0, sy0, sx1, sy1 = max(0, x0), max(0, y0), min(W, x0 + cw), min(H, y0 + ch)
    if sx1 > sx0 and sy1 > sy0:
        out[sy0 - y0:sy1 - y0, sx0 - x0:sx1 - x0] = arr[sy0:sy1, sx0:sx1]
    return out


_prev_cam = None


# ===================================================================================== EP3 LIVE (actors, light, grade)
PHASES = {"CRACK": "day", "KIDS": "day", "OLD": "day", "SUNSET": "sunset", "DOGDOOR": "dusk", "SIREN": "night",
          "FENCE": "night", "BURNING": "fire", "NOBODY": "fire", "ONLY": "dawn", "MOUNT": "sunrise", "TRUCK": "sunrise",
          "FOLLOW": "sunrise"}
#            sky top              horizon              ambient  ambient colour
PH = {"day":     ((0.2, 0.5, 1.05), (0.65, 0.85, 1.05), 1.0, (1.05, 1.0, 0.92)),
      "sunset":  ((0.38, 0.22, 0.62), (1.35, 0.5, 0.25), 0.78, (1.25, 0.7, 0.48)),
      "dusk":    ((0.1, 0.1, 0.36), (0.75, 0.32, 0.5), 0.5, (0.72, 0.6, 1.0)),
      "night":   ((0.02, 0.03, 0.12), (0.08, 0.1, 0.28), 0.24, (0.45, 0.58, 1.15)),
      "fire":    ((0.1, 0.03, 0.06), (0.75, 0.22, 0.06), 0.3, (0.85, 0.5, 0.55)),
      "dawn":    ((0.35, 0.42, 0.9), (1.3, 0.62, 0.55), 0.72, (1.1, 0.82, 0.86)),
      "sunrise": ((0.28, 0.4, 0.92), (1.4, 0.72, 0.38), 0.95, (1.15, 0.92, 0.75))}


def phase_vals(t):
    i, k = scene_at(t)
    sid = SCRIPT[i]["id"]
    p = PHASES.get(sid, "day")
    v = [np.array(x, np.float32) if isinstance(x, tuple) else x for x in PH[p]]
    if sid == "SUNSET":                       # day -> sunset while he speaks
        u = 0.35 + 0.65 * smooth(k / 2.4)
        dv = [np.array(x, np.float32) if isinstance(x, tuple) else x for x in PH["day"]]
        v = [a * (1 - u) + b * u for a, b in zip(dv, v)]
    return v, p


def flick(t, seed):
    return 0.75 + 0.15 * math.sin(t * 13 + seed) + 0.1 * math.sin(t * 29 + seed * 3)


def kid(d, x, yf, h, ph, col):
    lw = max(2, int(0.09 * h))
    st = math.sin(ph) * 0.18 * h
    d.line([(x, yf - 0.45 * h), (x - st, yf)], fill=C(0.12, 0.15, 0.35), width=lw)
    d.line([(x, yf - 0.45 * h), (x + st, yf)], fill=C(0.12, 0.15, 0.35), width=lw)
    d.polygon([(x - 0.14 * h, yf - 0.8 * h), (x + 0.14 * h, yf - 0.8 * h), (x + 0.11 * h, yf - 0.42 * h), (x - 0.11 * h, yf - 0.42 * h)], fill=col)
    d.line([(x - 0.1 * h, yf - 0.75 * h), (x - 0.1 * h - st * 0.8, yf - 0.5 * h)], fill=col, width=lw)
    d.line([(x + 0.1 * h, yf - 0.75 * h), (x + 0.1 * h + st * 0.8, yf - 0.5 * h)], fill=col, width=lw)
    d.ellipse([x - 0.12 * h, yf - 1.05 * h, x + 0.12 * h, yf - 0.8 * h], fill=C(0.75, 0.52, 0.38))
    d.chord([x - 0.13 * h, yf - 1.08 * h, x + 0.13 * h, yf - 0.86 * h], 180, 360, fill=C(0.15, 0.1, 0.06))


def dog_lying(d, x, yf, s, col, breath):
    dark = tuple(int(c * 0.72) for c in col)
    d.ellipse([x - 90 * s, yf - (62 + breath * 4) * s, x + 70 * s, yf], fill=col)
    d.ellipse([x + 40 * s, yf - 70 * s, x + 110 * s, yf - 12 * s], fill=col)
    d.polygon([(x + 95 * s, yf - 50 * s), (x + 140 * s, yf - 36 * s), (x + 138 * s, yf - 20 * s), (x + 98 * s, yf - 18 * s)], fill=col)
    d.ellipse([x + 130 * s, yf - 40 * s, x + 142 * s, yf - 30 * s], fill=(15, 15, 15))
    d.polygon([(x + 52 * s, yf - 62 * s), (x + 44 * s, yf - 88 * s), (x + 66 * s, yf - 76 * s)], fill=dark)
    d.line([(x + 60 * s, yf - 44 * s), (x + 74 * s, yf - 44 * s)], fill=(20, 20, 20), width=max(1, int(3 * s)))   # closed eye
    d.line([(x - 90 * s, yf - 20 * s), (x - 60 * s, yf - 4 * s), (x + 10 * s, yf - 2 * s)], fill=col, width=max(2, int(14 * s)), joint="curve")
    d.rectangle([x + 40 * s, yf - 12 * s, x + 130 * s, yf], fill=dark)


def truck_x(t):
    i, k = scene_at(t)
    sid = SCRIPT[i]["id"]
    if sid == "FOLLOW":
        return 1150 + 90 * k * k
    return 1150


def draw_actors(img, t, x0, y0, glows, eim, haze, smoke):
    """Live elements. img = albedo layer, eim = emissive layer, haze = soft additive light (1/4 res), smoke = RGBA."""
    i, k = scene_at(t)
    sc = SCRIPT[i]
    S, sid = sc["set"], sc["id"]
    d, e, hz, sm = ImageDraw.Draw(img), ImageDraw.Draw(eim), ImageDraw.Draw(haze), ImageDraw.Draw(smoke)
    R = lambda a, b, c_, f: [a - x0, b - y0, c_ - x0, f - y0]
    Q = lambda pts: [(px - x0, py - y0) for px, py in pts]
    Hq = lambda pts: [((px - x0) / 4, (py - y0) / 4) for px, py in pts]
    ph = PHASES.get(sid, "")

    def walkers():
        for j, sc_ in enumerate(SCRIPT):
            for a in sc_.get("actors", []):
                ta = START[j] + a["t"]
                tb = S_(a["until"]) if "until" in a else START[j] + DUR[j]
                if not (ta <= t < tb) or sc_["set"] != S or a["type"] != "walkers":
                    continue
                r = np.random.default_rng(a["seed"])
                items = []
                for n in range(a["n"]):
                    x = r.uniform(*a["x"]); yf = r.uniform(*a["y"]); sp = r.uniform(8, 26); face = 1 if r.random() < 0.5 else -1
                    if "advance" in a:
                        face = 1 if a["advance"] > 0 else -1; sp = abs(a["advance"]) * r.uniform(0.7, 1.3)
                    x += face * sp * (t - ta)
                    depth = (yf - 1000) / 600
                    items.append((yf, x, depth, face, r.uniform(0, 6), n, sp))
                for (yf, x, depth, face, p0, n, sp) in sorted(items):
                    h = 300 * (0.75 + depth * 0.9)
                    ph_ = p0 + t * (1.6 + sp * 0.05)
                    zombie(d, x - x0, yf - y0 + abs(math.sin(ph_)) * -4, h, ph_, face, n, G(0.03))
                    zombie(e, x - x0, yf - y0 + abs(math.sin(ph_)) * -4, h, ph_, face, n, (0, 0, 0))

    if S == "cell":
        x0d, y0d, x1d, y1d = DOOR
        if sid == "CAGE":
            p = 1 - ease_out((k - SCRIPT[i]["events"]["slam"]) / 0.3) if k > SCRIPT[i]["events"]["slam"] else 1.0
            inside = (1.0, 0.95, 0.78)
        elif sid == "UNLOCK":
            p = 0.6 * ease_out((k - SCRIPT[i]["events"]["door"]) / 1.3) if k > SCRIPT[i]["events"]["door"] else 0.0
            inside = tuple(v * flick(t, 2) for v in (1.0, 0.45, 0.12))
        else:
            p, inside = 0.0, None
        if p > 0.01 and inside:
            e.rectangle(R(x0d, y0d, x1d - (x1d - x0d) * (1 - p), y1d), fill=C(*inside))
            if sid == "UNLOCK":                                           # burning tents beyond the door
                for n in range(3):
                    fx = x0d + 60 + n * 120
                    hgt = 120 + 40 * math.sin(t * 9 + n)
                    e.polygon(Q([(fx - 40, 1250), (fx, 1250 - hgt), (fx + 40, 1250)]), fill=C(1.0, 0.85, 0.3))
            hz.polygon(Hq([(x0d, y0d), (x0d + (x1d - x0d) * p, y0d), (x0d + (x1d - x0d) * p + 200, 1700), (x0d - 350, 1700)]), fill=C(*(v * 0.35 for v in inside)))
        lw = (x1d - x0d) * (1 - p * 0.85)
        lx0 = x1d - lw
        skew = p * 60
        d.polygon(Q([(lx0, y0d - skew), (x1d, y0d), (x1d, y1d), (lx0, y1d + skew)]), fill=C(0.1, 0.38, 0.42))
        for n in range(int(lw // 46) + 1):
            xx_ = lx0 + n * 46
            d.line(Q([(xx_, y0d + 10), (xx_, y1d - 10)]), fill=C(0.06, 0.28, 0.32), width=10)
        d.rectangle(R(lx0 + 10, 600, x1d - 10, 650), fill=C(0.98, 0.8, 0.12))
        for n in range(int(lw // 50) + 1):
            xx_ = lx0 + 10 + n * 50
            d.polygon(Q([(xx_, 650), (xx_ + 22, 600), (xx_ + 44, 600), (xx_ + 22, 650)]), fill=C(0.08, 0.08, 0.08))
        d.rectangle(R(lx0 + 30, 820, lx0 + 50, 960), fill=C(0.75, 0.75, 0.78))
        # light through the crack
        lvl = 0.0; col = (1.0, 0.9, 0.7)
        if sid in ("CAGE", "CLOCK"):
            lvl = 1.0
        elif sid == "SHOTS":
            q = SCRIPT[i]["events"]["quiet"]
            lvl = 0.25 + (1.6 if k < q and (math.sin(k * 37) > 0.75 or math.sin(k * 23 + 1) > 0.85) else 0.0)
            col = (1.0, 0.55, 0.2)
        elif sid == "UNLOCK":
            lvl = 0.5 * flick(t, 1); col = (1.0, 0.5, 0.15)
        if lvl > 0:
            e.polygon(Q(CRACK), fill=C(*(min(1, v * lvl) for v in col)))
            hz.polygon(Hq([(300, 610), (320, 620), (900, 1700), (-200, 1700)]), fill=C(*(min(1, v * lvl * 0.22) for v in col)))

    if S == "camp":
        burning = ph == "fire"
        charred = ph in ("fire", "dawn")
        # birds
        if ph == "day":
            for n in range(7):
                bx = (300 + n * 520 + t * 90 * (1 + n % 3 * 0.3)) % CAMP_W
                by = 300 + 80 * math.sin(n * 2.1) + 20 * math.sin(t * 2 + n)
                w_ = 14 + 4 * math.sin(t * 9 + n)
                d.line(Q([(bx - 18, by - w_ * 0.6), (bx, by), (bx + 18, by - w_ * 0.6)]), fill=C(0.1, 0.1, 0.15), width=4)
        # sunset sun
        if sid == "SUNSET":
            sy = 560 + 200 * smooth(k / DUR[i])
            glows.append((2350 - x0, sy - y0, 30, 2.6, (1.0, 0.55, 0.2), 1.0))
        # charred tents + flames
        if charred:
            for n in BURNING:
                x, yb, w, h, col, kind = TENTS[n]
                tent(d, x - x0, yb - y0, w, h, PAL[col], dark=0.22 if burning else 0.15)
        # laundry
        if not charred:
            for li, (lx0, lx1, ly) in enumerate(LINES):
                for n in range(6):
                    u = (n + 0.5) / 6
                    cx = lx0 + (lx1 - lx0) * u
                    cy = ly - 110 + 20 * math.sin(math.pi * u)
                    sw = math.sin(t * 3.1 + n * 1.3 + li) * 14 * (1 if ph in ("day", "sunset") else 0.3)
                    col = PAL[list(PAL)[(n * 3 + li) % 8]]
                    hh = 70 + (n % 3) * 18
                    d.polygon(Q([(cx - 26, cy), (cx + 26, cy), (cx + 26 + sw, cy + hh), (cx - 26 + sw, cy + hh)]), fill=C(*col))
        # kids + ball
        if ph == "day":
            kc = [(0.9, 0.15, 0.12), (0.98, 0.82, 0.15), (0.15, 0.45, 0.9), (0.2, 0.7, 0.35)]
            for n in range(4):
                cx = 1180 + n * 70 + 110 * math.sin(t * 1.5 + n * 1.7)
                yf = 1230 + n * 14
                kid(d, cx - x0, yf - y0 - abs(math.sin(t * 9 + n)) * 6, 150 + n * 8, t * 9 + n, C(*kc[n]))
            bx = 1250 + 160 * math.sin(t * 1.9)
            by = 1255 - abs(math.sin(t * 4.2)) * 70
            d.ellipse(R(bx - 13, by - 13, bx + 13, by + 13), fill=C(0.98, 0.98, 0.98))
            d.chord(R(bx - 13, by - 13, bx + 13, by + 13), 200, 340, fill=C(0.9, 0.15, 0.12))
        # dog asleep at the quarantine door
        if sid == "DOGDOOR":
            dog_lying(d, 650 - x0, 1112 - y0, 1.25, C(0.66, 0.47, 0.28), math.sin(t * 2.2))
            for n in range(3):                                     # lanterns in tents
                glows.append((1050 + n * 460 - x0, 1080 - y0, 7, 1.4, (1.0, 0.75, 0.35), 0.5))
        # sirens + searchlights
        if ph == "night":
            on = sid == "FENCE" or k > SCRIPT[i]["events"].get("siren", 99)
            for n, (sx, sy) in enumerate(SIRENS):
                if on:
                    a_ = t * 7 + n
                    rl, bl = max(0, math.cos(a_)) ** 2, max(0, math.cos(a_ + math.pi)) ** 2
                    glows.append((sx - x0, sy - 14 - y0, 10, 2.6 * rl, (1.0, 0.1, 0.08), 0.0))
                    glows.append((sx + 14 - x0, sy - 14 - y0, 10, 2.6 * bl, (0.15, 0.35, 1.0), 0.0))
                    for side, lvl_, col_ in ((-1, rl, (0.6, 0.05, 0.04)), (1, bl, (0.06, 0.15, 0.6))):
                        bx = sx + side * 650 * abs(math.sin(a_))
                        hz.polygon(Hq([(sx, sy - 14), (bx - 160, 1300), (bx + 160, 1300)]), fill=C(*(v * lvl_ * 0.9 for v in col_)))
            for n, (fx, fy) in enumerate(FLOODS3):
                glows.append((fx - x0, fy - 8 - y0, 9, 1.8, (0.9, 0.95, 1.0), 0.0))
                sweep = math.sin(t * 0.9 + n * 2) * 0.6
                tx = fx + math.sin(sweep) * 900
                hz.polygon(Hq([(fx - 10, fy - 8), (fx + 10, fy - 8), (tx + 180, 1350), (tx - 180, 1350)]), fill=C(0.2, 0.22, 0.26))
        if burning:
            for n in BURNING:
                x, yb, w, h, col, kind = TENTS[n]
                cx_ = x + w * 0.45
                for f in range(5):
                    fx = cx_ - w * 0.35 + f * w * 0.18
                    hgt = h * (0.5 + 0.25 * math.sin(t * (7 + f) + n * 2 + f)) * (1.3 if f == 2 else 1.0)
                    sway = math.sin(t * 5 + f + n) * 14
                    e.polygon(Q([(fx - 26, yb), (fx + sway, yb - hgt), (fx + 26, yb)]), fill=C(0.75, 0.22, 0.03))
                    e.polygon(Q([(fx - 12, yb), (fx + sway * 0.6, yb - hgt * 0.55), (fx + 12, yb)]), fill=C(0.85, 0.6, 0.15))
                glows.append((cx_ - x0, yb - h * 0.5 - y0, 30, 0.45 * flick(t, n), (1.0, 0.4, 0.08), 0.0))
                hz.ellipse(Hq([(cx_ - 260, yb - 360), (cx_ + 260, yb + 60)]), fill=C(0.14, 0.04, 0.0))
            for n in range(40):                                    # embers
                ex = 900 + (n * 137) % 1900 + math.sin(t + n) * 30
                ey = 1100 - ((t * 120 + n * 53) % 700)
                e.ellipse(R(ex - 3, ey - 3, ex + 3, ey + 3), fill=C(1.0, 0.6, 0.15))
        walkers()
        if sid == "NOBODY":
            cx, cy, z, _ = camera(t)
            dog(e, cx + 120 / z - x0, 1330 - y0, 1.35, 1, 0.0, math.sin(t * 3) * 6, (0, 0, 0))
            dog(d, cx + 120 / z - x0, 1330 - y0, 1.35, 1, 0.0, math.sin(t * 3) * 6, C(0.66, 0.47, 0.28))
        if charred:
            for n in BURNING[::2]:
                x, yb, w, h, col, kind = TENTS[n]
                for q in range(8):
                    rise = (t * 60 + q * 90) % 720
                    rad = 40 + rise * 0.35
                    a_ = int(130 * (1 - rise / 720))
                    sx = x + w * 0.45 + math.sin(q + t * 0.5) * 30 + rise * 0.25
                    sm.ellipse(R(sx - rad, yb - h - rise - rad, sx + rad, yb - h - rise + rad), fill=(30, 28, 32, a_))

    if S == "lab":
        dark_scene = sid in ("LABFIND", "SHAKE")
        hand = None
        if sid == "BLOOD":
            u = ease_out(k / 1.0)
            hand = doctor(d, 380 + 360 * u - x0, 1150 - y0, 640, 1, "hold" if k > 0.6 else "stand", t)
        elif sid == "SCREEN":
            doctor(d, 1300 - x0, 1150 - y0, 640, -1, "stand", t)
        elif sid == "LABFIND":
            doctor(d, 1350 - x0, 1150 - y0, 640, -1, "crouch", t, jitter=2)
        elif sid == "SHAKE":
            hand = doctor(d, 720 - x0, 1150 - y0, 640, 1, "hands", t, jitter=6)
        elif sid in ("FIGHTS", "IMMUNE"):
            doctor(d, 1310 - x0, 1150 - y0, 640, -1, "stand", t)
        elif sid == "COOLER":
            doctor(d, 1560 - x0, 1150 - y0, 640, -1, "stand", t)
        lab_props(d, x0, y0, t, sid, k)
        if hand is not None:                                   # glass vial in her hand, filling red
            hx, hy = hand
            fill = 1.0
            if sid == "BLOOD":
                fill = smooth((k - SCRIPT[i]["events"]["syringe"]) / 1.0)
            d.rounded_rectangle([hx - 9, hy - 70, hx + 9, hy], 7, fill=C(0.85, 0.9, 0.95))
            if fill > 0:
                d.rounded_rectangle([hx - 6, hy - 6 - 58 * fill, hx + 6, hy - 3], 5, fill=C(0.82, 0.04, 0.08))
        if sid == "COOLER":                                    # vials travel into the cooler
            for v in range(6):
                q_ = (k - 0.5 - v * 0.22) / 0.35
                if 0 < q_ < 1:
                    vx = 575 + v * 32 + (1350 - 575 - v * 32) * smooth(q_)
                    vy = 930 - 160 * math.sin(math.pi * q_)
                    d.rounded_rectangle(R(vx, vy, vx + 18, vy + 70), 8, fill=C(0.85, 0.9, 0.95))
                    d.rounded_rectangle(R(vx + 3, vy + 20, vx + 15, vy + 67), 6, fill=C(0.78, 0.05, 0.08))
        # the monitor (emissive)
        sx0, sy0, sx1, sy1 = SCREEN_R
        f = font(26)
        e.rectangle(R(sx0, sy0, sx1, sy1), fill=C(0.02, 0.08, 0.1))
        e.text((sx0 + 14 - x0, sy0 + 10 - y0), "SAMPLE Q-07", font=f, fill=C(0.3, 0.95, 1.0))
        # heartbeat trace
        pts = []
        for n in range(60):
            xx_ = sx0 + 12 + n * 4.6
            ph_ = (n * 0.12 - t * 3) % 3.0
            yy_ = sy1 - 40 - (34 if 0.0 < ph_ < 0.12 else -14 if 0.12 < ph_ < 0.22 else 0)
            pts.append((xx_ - x0, yy_ - y0))
        e.line(pts, fill=C(0.25, 1.0, 0.45), width=3)
        if sid in ("SCREEN", "LABFIND", "SHAKE"):
            for n in range(8):                                 # scan bars
                hgt = 20 + 60 * abs(math.sin(t * 3 + n * 0.9))
                bx = sx0 + 20 + n * 34
                e.rectangle(R(bx, sy0 + 130 - hgt, bx + 22, sy0 + 130), fill=C(*[(0.95, 0.3, 0.75), (0.3, 0.95, 1.0)][n % 2]))
        if sid in ("FIGHTS", "IMMUNE", "COOLER"):
            q_ = 1.0 if sid != "FIGHTS" else ease_out((k - SCRIPT[i]["events"]["curve"]) / 1.8)
            n_ = max(2, int(40 * q_))
            red = [(sx0 + 14 + j * 6.8 - x0, sy0 + 70 + 40 * (j / 40) ** 0.6 + 10 * math.sin(j * 0.7) - y0) for j in range(n_)]
            grn = [(sx0 + 14 + j * 6.8 - x0, sy0 + 140 - 90 * (j / 40) ** 1.4 + 4 * math.sin(j * 1.3) - y0) for j in range(n_)]
            e.line(red, fill=C(1.0, 0.2, 0.2), width=4)
            e.line(grn, fill=C(0.25, 1.0, 0.45), width=5)
        if sid == "IMMUNE" and k > SCRIPT[i]["events"]["word"]:
            bl = 1.0 if (k * 2.5) % 1.0 < 0.75 else 0.4
            fw = font(64)
            e.rectangle(R(sx0, sy0 + 50, sx1, sy0 + 150), fill=C(0.02, 0.08, 0.1))
            e.text(((sx0 + sx1) / 2 - fw.getlength("IMMUNE?") / 2 - x0, sy0 + 62 - y0), "IMMUNE?", font=fw, fill=C(0.25 * bl, 1.0 * bl, 0.45 * bl))
        glows.append(((sx0 + sx1) / 2 - x0, (sy0 + sy1) / 2 - y0, 60, 0.25, (0.3, 0.9, 1.0), 0.0))
        if not dark_scene:
            glows.append((980 - x0, 345 - y0, 12, 1.6, (1.0, 0.85, 0.55), 0.0))

    if S == "arm":
        lvl = 0.0
        if sid == "HOUR6":
            lvl = 0.2 + 0.6 * smooth(k / 2.4)
        elif sid == "HOUR24":
            lvl = 0.8 * (1 - smooth((k - 0.3) / 2.0))
        if lvl > 0.01:
            for pts in VEINS:
                m = max(2, int(len(pts) * min(1, lvl * 1.2)))
                col = C(0.42 * lvl + 0.84 * (1 - lvl), 0.12 * lvl + 0.62 * (1 - lvl), 0.4 * lvl + 0.5 * (1 - lvl))
                for a_, b_ in zip(pts[:m - 1], pts[1:m]):
                    d.line(Q([a_, b_]), fill=col, width=7)
            if sid == "HOUR6":
                pulse = 0.5 + 0.5 * math.sin(t * 5)
                glows.append((ARM_WOUND[0] - x0, ARM_WOUND[1] - y0, 60, 0.25 * pulse * lvl, (1.0, 0.1, 0.1), 0.0))

    if S == "road":
        tx = truck_x(t)
        glows.append((ROAD_SUN[0] - x0, ROAD_SUN[1] - y0, 36, 2.4, (1.0, 0.78, 0.4), 0.0))
        hz.ellipse(Hq([(ROAD_SUN[0] - 900, ROAD_SUN[1] - 500), (ROAD_SUN[0] + 900, ROAD_SUN[1] + 400)]), fill=C(0.35, 0.18, 0.08))
        for q in range(10):                                            # the burning camp, far behind
            rise = (t * 40 + q * 80) % 800
            rad = 50 + rise * 0.3
            sm.ellipse(R(220 + rise * 0.3 - rad, 900 - rise - rad, 220 + rise * 0.3 + rad, 900 - rise + rad), fill=(40, 34, 40, int(120 * (1 - rise / 800))))
        glows.append((220 - x0, 940 - y0, 40, 0.8, (1.0, 0.4, 0.1), 0.0))
        walkers()
        dcol = C(0.66, 0.47, 0.28)
        jump = SCRIPT[IDX["TRUCK"]]["events"]["jump"]
        kd = t - (S_("TRUCK") + jump)
        in_bed = kd > 0.55 or sid == "FOLLOW"
        if sid == "TRUCK" and not in_bed:
            if kd < 0:
                dog(d, 1030 - x0, 1300 - y0, 1.15, 1, 0.0, math.sin(t * 16) * 28, dcol)
            else:
                q_ = kd / 0.55
                jx = 1030 + (tx + 110 - 1030) * q_
                jy = 1300 + (1212 - 1300) * q_ - 260 * math.sin(math.pi * q_)
                truck(d, tx - x0, 1270 - y0, 1.0, -tx / 52, driver=True)
                dog(d, jx - x0, jy - y0, 1.15, 1, q_ * 3, 20, dcol)
        if in_bed:
            dog(d, tx + 130 - x0, 1212 - y0, 1.15, -1, 0.0, math.sin(t * 12) * 20, dcol)
        if not (sid == "TRUCK" and 0 <= kd <= 0.55):
            truck(d, tx - x0, 1270 - y0, 1.0, -tx / 52, driver=True)
        if sid == "FOLLOW":
            for q in range(10):                                        # dust
                age = (t * 3 + q * 0.1) % 1.0
                dx = tx - 30 - age * 260
                rad = 30 + age * 90
                sm.ellipse(R(dx - rad, 1250 - rad * 0.8 - age * 40, dx + rad, 1250 + rad * 0.4 - age * 40), fill=(170, 130, 90, int(110 * (1 - age))))


def beam_center(t, pc, cur):
    cx = RW / 2 + math.sin(t * 1.3) * 18 + math.sin(t * 3.1) * 8 + (cur[0] - pc[0]) * FPS * 0.1
    cy = RH / 2 + 60 + math.sin(t * 1.1 + 2) * 16
    i, k = scene_at(t)
    if SCRIPT[i]["id"] == "LABFIND":
        cx += (1 - smooth(k / 1.6)) * -140
    return cx, cy


def render_scene(t):
    global _prev_cam
    i, k = scene_at(t)
    sc = SCRIPT[i]
    S, sid = sc["set"], sc["id"]
    alb_w, emis_w = SETS[S]
    cx, cy, z, rot = camera(t)
    pc = _prev_cam or (cx, cy)
    _prev_cam = (cx, cy)
    half = math.hypot(RW, RH) / (2 * z) + 8
    x0, y0 = int(cx - half), int(cy - half)
    cw = ch = int(2 * half)
    alb = get_crop(alb_w, x0, y0, cw, ch)
    emis = get_crop(emis_w, x0, y0, cw, ch)
    glows = []
    pim = to_img(alb)
    eim = Image.new("RGB", (cw, ch))
    haze = Image.new("RGB", (cw // 4 + 1, ch // 4 + 1))
    smoke = Image.new("RGBA", (cw, ch), (0, 0, 0, 0))
    draw_actors(pim, t, x0, y0, glows, eim, haze, smoke)
    pim = Image.alpha_composite(pim.convert("RGBA"), smoke).convert("RGB")
    alb = to_arr(pim)

    yy, xx = np.mgrid[0:ch:2, 0:cw:2].astype(np.float32)
    X, Y = xx + x0, yy + y0
    (top, hor, amb, amb_col), pname = phase_vals(t)
    if S == "cell":
        amb, amb_col = 0.2, np.array([0.7, 0.9, 1.05], np.float32)
        if sid == "CAGE" and k < sc["events"]["slam"] + 0.2:
            amb = 0.2 + 0.5 * (1 - smooth((k - sc["events"]["slam"]) / 0.25))
        if sid == "SHOTS":
            amb = 0.1
    elif S == "lab":
        amb = {"LABFIND": 0.08, "SHAKE": 0.2, "FIGHTS": 0.3, "IMMUNE": 0.3, "COOLER": 0.75}.get(sid, 0.7)
        amb_col = np.array([1.05, 0.98, 0.88] if sid != "COOLER" else [1.1, 0.88, 0.85], np.float32)
    elif S == "arm":
        amb = 0.35 if sid == "HOUR6" else 0.6
        amb_col = np.array([1.0, 0.9, 0.85] if sid == "HOUR6" else [1.15, 0.95, 0.75], np.float32)
    L = np.zeros(X.shape + (3,), np.float32) + np.asarray(amb_col, np.float32) * amb

    def pool(px, py, rad, lvl, col):
        nonlocal L
        d2 = (X - px) ** 2 + (Y - py) ** 2
        L += np.array(col, np.float32) * (lvl * np.exp(-d2 / (2 * rad ** 2)))[..., None]

    if S == "cell":
        if sid in ("CAGE", "CLOCK"):
            pool(330, 900, 320, 0.9, (1.0, 0.85, 0.6))
        if sid == "SHOTS":
            q = sc["events"]["quiet"]
            if k < q and (math.sin(k * 37) > 0.75 or math.sin(k * 23 + 1) > 0.85):
                pool(320, 800, 600, 1.4, (1.0, 0.55, 0.2))
        if sid == "UNLOCK" and k > sc["events"]["door"]:
            p = ease_out((k - sc["events"]["door"]) / 1.3)
            pool(900, 1150, 650, 1.6 * p * flick(t, 4), (1.0, 0.45, 0.12))
        if sid == "CAGE" and k < sc["events"]["slam"] + 0.2:
            pool(1080, 1100, 600, 1.2 * (1 - smooth((k - sc["events"]["slam"]) / 0.25)), (1.0, 0.95, 0.8))
    if S == "camp":
        if pname == "night":
            for (fx, fy) in FLOODS3:
                pool(fx, fy + 500, 330, 0.8, (0.85, 0.9, 1.0))
            if sid == "FENCE" or k > sc["events"].get("siren", 99):
                for n, (sx, sy) in enumerate(SIRENS):
                    a_ = t * 7 + n
                    pool(sx, sy + 450, 420, 1.1 * max(0, math.cos(a_)) ** 2, (1.0, 0.08, 0.06))
                    pool(sx, sy + 450, 420, 1.1 * max(0, math.cos(a_ + math.pi)) ** 2, (0.12, 0.3, 1.0))
        if pname == "dusk":
            for n in range(3):
                pool(1050 + n * 460, 1100, 160, 0.6, (1.0, 0.7, 0.35))
        if pname == "fire":
            for n in BURNING:
                x, yb, w, h, col, kind = TENTS[n]
                pool(x + w * 0.45, yb - 60, 300, 0.55 * flick(t, n), (1.0, 0.42, 0.12))
        if sid == "SUNSET":
            pool(2350, 760, 1400, 0.45, (1.0, 0.5, 0.25))
    if S == "lab":
        pool(1010, 900, 260, 0.35 if sid in ("LABFIND", "SHAKE", "FIGHTS", "IMMUNE") else 0.15, (0.3, 0.9, 1.0))
        if sid not in ("LABFIND", "SHAKE"):
            pool(980, 700, 700, 0.45, (1.0, 0.85, 0.6))
    if S == "arm":
        pool(760, 1000, 650, 0.85, (1.0, 0.92, 0.78) if sid == "HOUR6" else (1.0, 0.82, 0.55))
    if S == "road":
        pool(ROAD_SUN[0], ROAD_SUN[1] + 400, 1400, 0.5, (1.0, 0.75, 0.45))
    if sc.get("flash"):
        bx, by = beam_center(t, pc, (cx, cy))
        ddx, ddy = bx - RW / 2, by - RH / 2
        c, s_ = math.cos(rot), math.sin(rot)
        wx = cx + (c * ddx - s_ * ddy) / z
        wy = cy + (s_ * ddx + c * ddy) / z
        d2 = (X - wx) ** 2 + (Y - wy) ** 2
        sig = 125 / z
        beam = 1.6 * np.exp(-d2 / (2 * sig ** 2)) + 0.35 * np.exp(-d2 / (2 * (sig * 2.6) ** 2)) + 0.04
        L += np.array([1.0, 0.93, 0.8], np.float32) * beam[..., None]
    L = np.repeat(np.repeat(L, 2, 0), 2, 1)[:ch, :cw]
    hy = np.clip((np.arange(ch, dtype=np.float32) + y0) / (1000 if S == "road" else 900), 0, 1)[:, None, None] ** 1.3
    sky_col = top + (hor - top) * hy
    img = alb * L + emis[..., None] * sky_col
    img += to_arr(eim) * 1.5
    hzimg = haze.filter(ImageFilter.GaussianBlur(10)).resize((cw, ch), Image.BILINEAR)
    img += to_arr(hzimg) * 1.4
    if glows:
        gy, gx = np.mgrid[0:ch, 0:cw].astype(np.float32)
        for (px, py, sg, lvl, col, aw) in glows:
            if lvl <= 0 or not (-6 * sg < px < cw + 6 * sg and -6 * sg < py < ch + 6 * sg):
                continue
            r0, r1 = int(max(0, py - 6 * sg - 40)), int(min(ch, py + 6 * sg + 40))
            c0, c1 = int(max(0, px - 6 * sg - 40)), int(min(cw, px + 6 * sg + 40))
            d2 = (gx[r0:r1, c0:c1] - px) ** 2 + (gy[r0:r1, c0:c1] - py) ** 2
            g_ = lvl * (np.exp(-d2 / (2 * sg ** 2)) + 0.3 * np.exp(-d2 / (2 * (sg * 3) ** 2)))
            img[r0:r1, c0:c1] += np.array(col, np.float32) * g_[..., None]
    img = img / (1 + 0.22 * img) * 1.12
    pil = Image.fromarray((np.clip(img, 0, 1) ** (1 / 1.05) * 255).astype(np.uint8))
    c, s_ = math.cos(rot), math.sin(rot)
    a, b_ = c / z, -s_ / z
    d_, e_ = s_ / z, c / z
    cc = cx - x0 - (a * RW / 2 + b_ * RH / 2)
    ff = cy - y0 - (d_ * RW / 2 + e_ * RH / 2)
    return pil.transform((RW, RH), Image.AFFINE, (a, b_, cc, d_, e_, ff), resample=Image.BILINEAR), None


VIGNETTE = None
_prev_frame = None
_BG = np.array(BG, np.float32) / 255
SLIT = None


def post(pil, accm, t, focus=None):
    global VIGNETTE, _prev_frame, SLIT
    a = np.asarray(pil, np.float32) / 255.0
    if VIGNETTE is None:
        yy, xx = np.mgrid[0:RH, 0:RW].astype(np.float32)
        r = np.sqrt(((xx - RW / 2) / (RW / 2)) ** 2 * 0.8 + ((yy - RH / 2) / (RH / 2)) ** 2)
        VIGNETTE = np.clip(1.15 - 0.5 * r ** 2, 0.2, 1)[..., None]
        edge = 0.25 * RW * (1 + 0.18 * np.sin(yy / 60) + 0.07 * np.sin(yy / 17 + 1)) * (0.8 + 0.4 * np.exp(-((yy - RH * 0.6) / (RH * 0.4)) ** 2))
        m = np.clip((edge - np.abs(xx - RW / 2 + 10 * np.sin(yy / 40))) / 10, 0, 1)
        SLIT = m[..., None]
    a = a * VIGNETTE
    i, _ = scene_at(t)
    if SCRIPT[i].get("slit"):
        wall = np.array([0.03, 0.12, 0.13], np.float32)
        a = a * SLIT + wall * (1 - SLIT)
    a[..., 0] = np.roll(a[..., 0], 1, 1)
    a[..., 2] = np.roll(a[..., 2], -1, 1)
    if _prev_frame is not None:
        a = a * 0.75 + _prev_frame * 0.25
    _prev_frame = a.copy()
    r = np.random.default_rng(int(t * 1000))
    noise = r.normal(0, 0.03, (RH // 2, RW // 2)).astype(np.float32)
    noise = np.asarray(Image.fromarray(((noise + 0.5) * 255).clip(0, 255).astype(np.uint8)).resize((RW, RH), Image.BILINEAR), np.float32) / 255 - 0.5
    a = a + noise[..., None] * (0.5 + 0.6 * (1 - a.mean(-1, keepdims=True)))
    if focus is not None:
        fx, fy, fs = focus
        yy, xx = np.mgrid[0:RH, 0:RW].astype(np.float32)
        dd = np.sqrt((xx - fx * RW / OW) ** 2 + (yy - fy * RH / OH) ** 2)
        a = a * (1 - fs * np.clip((dd - 50) / 160, 0, 1))[..., None]
    a = np.clip(a, 0, 1)
    lum = (a @ np.array([0.299, 0.587, 0.114], np.float32))[..., None]
    a = np.clip(lum + (a - lum) * 1.5, 0, 1) ** 0.88           # vivid grade: much more colour
    out = _BG + (1.0 - _BG) * a
    return Image.fromarray((np.clip(out, 0, 1) * 255).astype(np.uint8)).resize((OW, OH), Image.BICUBIC)


def overlays(canvas, t):
    i, k = scene_at(t)
    for o in SCRIPT[i].get("overlay", []):
        kk = k - o["t"]
        if kk <= 0:
            continue
        if o["type"] == "minimap":
            p = o["from"] + (o["to"] - o["from"]) * ease_out((kk - 0.5) / 1.4)
            minimap(canvas, kk, p, o.get("km", 12), labels=tuple(o.get("labels", ("BUNKER", "NORTH BRIDGE"))))
        elif o["type"] == "timeline":
            timeline_bar(canvas, kk, o["labels"], o["from"] + (o["to"] - o["from"]) * ease_out((kk - 0.3) / o["dur"]))



def callout_state(t):
    i, _ = scene_at(t)
    c = SCRIPT[i].get("callout")
    if not c:
        return None
    k = t - (START[i] + c["t"])
    if k <= 0:
        return None
    value = animated_counter(k, c["from"], c["to"]) if c.get("type") == "counter" else None
    return k, project(t, *c["target"]), c["label"], value



def captions(canvas, t):
    i, k = scene_at(t)
    sc = SCRIPT[i]
    draw_caption(canvas, sc["text"], sc["key"], k, ANIM[i], KEY_T[i] - START[i], DUR[i], t_abs=t)


def render_frame(t):
    i, k = scene_at(t)
    if SCRIPT[i]["set"] == "black":
        base = Image.new("RGBA", (OW, OH), BG + (255,))
        captions(base, t)
        return base.convert("RGB")
    cs = callout_state(t)
    focus = (cs[1][0], cs[1][1], 0.45 * ease_out(cs[0] / 0.6)) if cs else None
    pil, accm = render_scene(t)
    base = post(pil, accm, t, focus).convert("RGBA")
    if t < 0.7:
        base = Image.blend(Image.new("RGBA", base.size, BG + (255,)), base, smooth(t / 0.7))
    hud(base, t, clip_start=5 * 3600 + 41 * 60 + 3)
    overlays(base, t)
    if cs:
        callout_label(base, cs[0], cs[1], cs[2], cs[3])
    captions(base, t)
    return base.convert("RGB")


def pacing_report():
    bad, lines = 0, []
    allkeys = [k for r_ in RUNS for k in r_[3]]
    for i, sc in enumerate(SCRIPT):
        s0, s1 = START[i], START[i] + DUR[i]
        evs = {s0: "cut", KEY_T[i]: "key word"}
        for kk in allkeys:
            if s0 < kk[0] < s1:
                evs[kk[0]] = "camera move"
        if "callout" in sc:
            evs[s0 + sc["callout"]["t"]] = "callout"
        for o in sc.get("overlay", []):
            evs[s0 + o["t"]] = o["type"]; evs[s0 + o["t"] + 1.5] = o["type"] + " moves"
        for a in sc.get("actors", []):
            evs[s0 + a["t"]] = a["type"]
        for n, v in sc.get("events", {}).items():
            evs[s0 + v] = n
        ts = sorted(x for x in evs if s0 <= x <= s1) + [s1]
        gap = max(b - a for a, b in zip(ts, ts[1:]))
        bad += gap > 3.0
        lines.append((i, s0, DUR[i], gap, ", ".join(f"{evs[x]}@{x - s0:.1f}" for x in sorted(evs) if s0 <= x <= s1)))
    return lines, bad


if __name__ == "__main__":
    mode = sys.argv[1] if len(sys.argv) > 1 else "stills"
    outdir = os.path.join(ROOT, "build/ep3_stills")
    os.makedirs(outdir, exist_ok=True)
    if mode == "stills":
        only = [int(x) for x in sys.argv[2].split(",")] if len(sys.argv) > 2 else range(1, NS + 1)
        for n in only:
            i = n - 1
            tt = START[i] + DUR[i] - 0.12
            _prev_cam = None; _prev_frame = None
            if SCRIPT[i]["set"] != "black":
                render_scene(tt - 1 / FPS)
            _prev_frame = None
            render_frame(tt).save(os.path.join(outdir, f"scene{i + 1:02d}.jpg"), quality=88)
            print("still", i + 1, round(tt, 2), file=sys.stderr)
    elif mode == "pacing":
        lines, bad = pacing_report()
        for i, s0, d, gap, desc in lines:
            print(f"{i + 1:2d} {SCRIPT[i]['id']:8s} {s0:5.1f}s dur {d:.1f}s  max gap {gap:.1f}s  {'OK' if gap <= 3 else 'TOO LONG'} | {desc}")
        print(f"total {TOTAL:.1f}s; scenes over 3 s without a new event: {bad}")
    elif mode == "at":
        tt = float(sys.argv[2])
        render_frame(tt).save(os.path.join(outdir, f"t_{tt:.2f}.jpg"), quality=88)
    elif mode == "chunk":                     # python3 ep3.py chunk F0 F1 OUT  (parallel rendering)
        f0, f1, out = int(sys.argv[2]), int(sys.argv[3]), sys.argv[4]
        p = subprocess.Popen(["ffmpeg", "-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{OW}x{OH}",
                              "-r", str(FPS), "-i", "-", "-c:v", "libx264", "-preset", "medium", "-crf", "18",
                              "-pix_fmt", "yuv420p", out], stdin=subprocess.PIPE)
        for fi in range(f0, f1):
            p.stdin.write(render_frame(fi / FPS).tobytes())
            if fi % 60 == 0:
                print(f"frame {fi}/{f1}", file=sys.stderr)
        p.stdin.close(); p.wait()
        print("done", out, file=sys.stderr)
    elif mode == "parallel":                  # split at scene cuts, render 4 chunks at once, concatenate
        n = int(round(TOTAL * FPS))
        cuts = [0]
        for q in (0.25, 0.5, 0.75):
            cuts.append(min((int(round(s0 * FPS)) for s0 in START), key=lambda f: abs(f - n * q)))
        cuts.append(n)
        procs, parts = [], []
        for c in range(4):
            part = os.path.join(ROOT, f"build/ep3_part{c}.mp4"); parts.append(part)
            procs.append(subprocess.Popen([sys.executable, __file__, "chunk", str(cuts[c]), str(cuts[c + 1]), part],
                                          stderr=open(os.path.join(ROOT, f"build/ep3_part{c}.log"), "w")))
        for p in procs:
            p.wait()
        lst = os.path.join(ROOT, "build/ep3_parts.txt")
        open(lst, "w").write("".join(f"file '{p_}'\n" for p_ in parts))
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-f", "concat", "-safe", "0", "-i", lst, "-c", "copy",
                        os.path.join(ROOT, "build/ep3_noaudio.mp4")], check=True)
        print("done parallel", cuts, file=sys.stderr)
    else:
        n = int(round(TOTAL * FPS))
        out = os.path.join(ROOT, "build/ep3_noaudio.mp4")
        p = subprocess.Popen(["ffmpeg", "-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{OW}x{OH}",
                              "-r", str(FPS), "-i", "-", "-c:v", "libx264", "-preset", "medium", "-crf", "18",
                              "-pix_fmt", "yuv420p", out], stdin=subprocess.PIPE)
        for fi in range(n):
            p.stdin.write(render_frame(fi / FPS).tobytes())
            if fi % 60 == 0:
                print(f"frame {fi}/{n}", file=sys.stderr)
        p.stdin.close(); p.wait()
        print("done", out, file=sys.stderr)
