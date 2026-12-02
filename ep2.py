"""Episode 2 – "The Way": the 12 km walk from the bunker to the North Bridge safe zone.

Same pipeline and look as render.py (procedural 2D world -> light -> handheld camera -> 3-colour grade),
but with several sets (tunnel, shaft, street, under the bus, pharmacy, bridge, arm close-up).
Storyboard and timing live in ep2/script.json + ep2/voice/durations.json (written by tts.py).

Usage:
    python3 ep2.py stills | pacing | at T | video
"""
import hashlib, inspect, json, math, os, subprocess, sys
import numpy as np
from PIL import Image, ImageDraw

from components import (BG, TEXT, ACCENT, font, draw_caption, callout_label, animated_counter, hud, timeline_bar,
                        minimap, ease_out, smooth, spring)

ROOT = os.path.dirname(os.path.abspath(__file__))
EP = os.path.join(ROOT, "ep2")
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
DUR[IDX["RUN"]] = max(DUR[IDX["RUN"]], 2.3)
DUR[IDX["BITTEN"]] = max(DUR[IDX["BITTEN"]], 3.4)        # let it sink in
DUR[END] = 3.2
START = np.concatenate([[0], np.cumsum(DUR)])[:-1].tolist()
TOTAL = float(sum(DUR))
VO_START = [START[i] + VO_OFF[i] for i in range(NS)]
KEY_T = [START[i] + KEY_OFF[i] for i in range(NS)]
S_ = lambda name: START[IDX[name]]

ANIM = [10, 11, 18, 17, 2, 3, 5, 12, 0, 4, 15, 19, 13, 6, 8, 7, 16, 4, 18, 13, 17, 9, 1, 6, 3, 15, 12, 3]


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


# ----------------------------------------------------------------------------------- sets
TUN_VP = (700, 770)


def set_tunnel():
    W, H = 1400, 1700
    a = concrete(H, W, 31, 0.34, (0.92, 1.0, 0.9))
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
    rr = np.maximum(np.abs(xx - TUN_VP[0]) / 560, np.abs(yy - TUN_VP[1]) / 600)
    a *= (0.05 + 0.95 * np.clip(rr, 0, 1) ** 1.2)[..., None]
    im = to_img(a)
    d = ImageDraw.Draw(im)
    vx, vy = TUN_VP
    for (px, py, wd, c) in [(-560, -470, 30, 0.42), (-560, -400, 18, 0.36), (560, -480, 26, 0.4), (560, 330, 16, 0.3)]:
        f = 0.03
        d.polygon([(vx + px, vy + py - wd / 2), (vx + px * f, vy + py * f - 1), (vx + px * f, vy + py * f + 1), (vx + px, vy + py + wd / 2)], fill=C(c * 1.3, c * 0.8, c * 0.55))
    for i in range(12):                                   # floor joints converge to the far end
        x0 = vx + (-460 + i * 84)
        d.line([(x0, vy + 600), (vx + (x0 - vx) * 0.03, vy + 18)], fill=G(0.2), width=2)
    for k in range(5):                                    # puddles near the camera
        cx, cy = vx - 300 + k * 150, vy + 520 + (k % 2) * 40
        d.ellipse([cx - 90, cy - 16, cx + 90, cy + 16], fill=C(0.1, 0.16, 0.2))
    return to_arr(im), np.zeros((H, W), np.float32)


SH_O, SH_R = (600, 540), 120          # shaft: opening (manhole) centre + radius


def set_shaft():
    W, H = 1200, 1700
    a = concrete(H, W, 41, 0.36, (1.0, 0.95, 0.86))
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
    ox, oy = SH_O
    r = np.sqrt((xx - ox) ** 2 + ((yy - oy) * 0.9) ** 2)
    a *= (0.1 + 0.9 * np.clip((r - SH_R) / 900, 0, 1) ** 0.8)[..., None]
    im = to_img(a)
    d = ImageDraw.Draw(im)
    for i in range(1, 14):                                # shaft rings (segments) in perspective
        rad = SH_R + 40 * i ** 1.55
        d.ellipse([ox - rad, oy - rad / 0.9, ox + rad, oy + rad / 0.9], outline=G(0.12), width=max(2, int(1 + i * 0.6)))
    # ladder: rails converge towards the opening, rungs with perspective spacing
    L0, R0 = (400, 1700), (800, 1700)
    L1, R1 = (575, oy + SH_R - 6), (625, oy + SH_R - 6)
    d.polygon([(L0[0] - 16, L0[1]), (L0[0] + 16, L0[1]), (L1[0] + 3, L1[1]), (L1[0] - 3, L1[1])], fill=C(0.66, 0.4, 0.24))
    d.polygon([(R0[0] - 16, R0[1]), (R0[0] + 16, R0[1]), (R1[0] + 3, R1[1]), (R1[0] - 3, R1[1])], fill=C(0.66, 0.4, 0.24))
    for i in range(22):
        f = 1 - 1 / (1 + i * 0.32)
        lx, ly = L0[0] + (L1[0] - L0[0]) * f, L0[1] + (L1[1] - L0[1]) * f
        rx, ry = R0[0] + (R1[0] - R0[0]) * f, R0[1] + (R1[1] - R0[1]) * f
        d.line([(lx, ly), (rx, ry)], fill=C(0.72, 0.46, 0.28), width=max(2, int(16 * (1 - f))))
        d.line([(lx, ly + 10 * (1 - f)), (rx, ry + 10 * (1 - f))], fill=G(0.2), width=max(1, int(6 * (1 - f))))
    for k in range(6):                                    # rust streaks
        x = ox - 380 + k * 150
        d.line([(x, 0), (x + 20, 1700)], fill=C(0.34, 0.2, 0.12), width=3)
    d.ellipse([ox - SH_R, oy - SH_R, ox + SH_R, oy + SH_R], fill=G(0.05))        # the hole (lid drawn dynamically)
    return to_arr(im), np.zeros((H, W), np.float32)


STREETLIGHTS = [(560, 625, "on"), (1720, 625, "off"), (2920, 625, "flicker"), (4110, 625, "on")]
MOON = (3350, 250)
FIRE = (1320, 850)
BUS_X = (2420, 3160)


def car(d, x, yg, w, burned, door=False):
    h = w * 0.36
    body = [(x, yg - h * 0.35), (x + w * 0.06, yg - h * 0.62), (x + w * 0.3, yg - h * 0.66), (x + w * 0.4, yg - h),
            (x + w * 0.74, yg - h), (x + w * 0.86, yg - h * 0.64), (x + w, yg - h * 0.56), (x + w, yg - h * 0.3)]
    c = 0.14 if burned else 0.42
    body_col = C(0.2, 0.13, 0.1) if burned else C(0.62, 0.1, 0.1)
    d.polygon(body + [(x + w, yg - h * 0.16), (x, yg - h * 0.16)], fill=body_col)
    win = [(x + w * 0.42, yg - h * 0.93), (x + w * 0.72, yg - h * 0.93), (x + w * 0.82, yg - h * 0.66), (x + w * 0.33, yg - h * 0.66)]
    d.polygon(win, fill=G(0.04))
    d.line([(x + w * 0.57, yg - h * 0.93), (x + w * 0.57, yg - h * 0.66)], fill=body_col, width=8)
    if not burned:
        d.line([(x + w * 0.1, yg - h * 0.5), (x + w * 0.95, yg - h * 0.5)], fill=G(0.6), width=4)
    else:
        for k in range(14):
            px = x + w * (0.05 + 0.065 * k)
            d.line([(px, yg - h * 0.6), (px + 8, yg - h * 0.2)], fill=C(0.42, 0.22, 0.1), width=3)
    for wx in (x + w * 0.2, x + w * 0.8):
        rr = h * 0.27
        if burned:
            d.ellipse([wx - rr, yg - rr * 2 + 6, wx + rr, yg + 6], outline=G(0.3), width=6)
            d.ellipse([wx - rr * 0.4, yg - rr * 1.4 + 6, wx + rr * 0.4, yg - rr * 0.6 + 6], fill=G(0.3))
        else:
            d.ellipse([wx - rr, yg - rr * 2 + 6, wx + rr, yg + 6], fill=G(0.05))
            d.ellipse([wx - rr * 0.5, yg - rr * 1.5 + 6, wx + rr * 0.5, yg - rr * 0.5 + 6], fill=G(0.5))
    if door:
        d.polygon([(x + w * 0.42, yg - h * 0.66), (x + w * 0.3, yg - h * 0.95), (x + w * 0.26, yg - h * 0.2), (x + w * 0.42, yg - h * 0.2)], fill=C(0.5, 0.08, 0.08))


def set_street():
    W, H = 4600, 1700
    a = concrete(H, W, 51, 0.36, (0.95, 0.98, 1.04))
    emis = np.zeros((H, W), np.float32)
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
    sky = yy < 860
    clouds = fbm(H, W, 5, 5, 52)
    emis[sky] = (0.10 + 0.22 * (yy[sky] / 860) ** 1.5) * (0.8 + 0.5 * (clouds[sky] - 0.5))
    md = np.sqrt((xx - MOON[0]) ** 2 + (yy - MOON[1]) ** 2)
    emis += np.where(md < 40, 2.2, 0) + 0.25 * np.exp(-md ** 2 / (2 * 150 ** 2))
    a[sky] = 0.0
    im = to_img(a)
    occ = Image.new("L", (W, H), 0)          # occluders of the sky
    d, o = ImageDraw.Draw(im), ImageDraw.Draw(occ)
    r = np.random.default_rng(53)
    # far skyline
    x = 0
    while x < W:
        w_ = r.uniform(120, 300); top = r.uniform(430, 760)
        d.rectangle([x, top, x + w_, 900], fill=C(0.04, 0.045, 0.07)); o.rectangle([x, top, x + w_, 900], fill=255)
        if r.random() < 0.3:                 # broken top
            d.polygon([(x, top), (x + w_ * 0.4, top - 60), (x + w_ * 0.6, top + 30), (x + w_, top - 20), (x + w_, top + 40), (x, top + 40)], fill=G(0.05))
            o.polygon([(x, top), (x + w_ * 0.4, top - 60), (x + w_ * 0.6, top + 30), (x + w_, top - 20), (x + w_, top + 40), (x, top + 40)], fill=255)
        x += w_ + r.uniform(-20, 30)
    # near facades
    x = -40
    k = 0
    while x < W:
        if 1300 < x < 1700:                 # empty lot: rubble, the sky shows down to the skyline
            for k_ in range(8):
                rx_ = x + k_ * 55
                d.polygon([(rx_, 1120), (rx_ + 40, 1040 + (k_ % 3) * 25), (rx_ + 90, 1120)], fill=G(0.22)); o.polygon([(rx_, 1120), (rx_ + 40, 1040 + (k_ % 3) * 25), (rx_ + 90, 1120)], fill=255)
            d.rectangle([x, 900, x + 480, 1120], fill=G(0.12)); o.rectangle([x, 900, x + 480, 1120], fill=255)
            for fx_ in range(int(x), int(x + 480), 30):          # chain-link fence
                d.line([(fx_, 900), (fx_ + 30, 1120)], fill=G(0.3), width=2); d.line([(fx_ + 30, 900), (fx_, 1120)], fill=G(0.3), width=2)
            x += 480
            continue
        w_ = r.uniform(460, 720); top = r.uniform(260, 470)
        base = r.uniform(0.3, 0.42)
        fac = [(1.35, 0.72, 0.55), (1.15, 1.05, 0.85), (0.85, 0.98, 1.15), (1.25, 1.0, 0.6), (0.95, 1.1, 0.95)][k % 5]
        FC = lambda v: C(v * fac[0], v * fac[1], v * fac[2])
        d.rectangle([x, top, x + w_, 1120], fill=FC(base)); o.rectangle([x, top, x + w_, 1120], fill=255)
        d.rectangle([x, top, x + w_, top + 18], fill=FC(base * 0.6))
        for fy in np.arange(top + 70, 880, 150):
            d.line([(x, fy + 110), (x + w_, fy + 110)], fill=FC(base * 0.75), width=4)
            for wx in np.arange(x + 50, x + w_ - 80, 112):
                kind = r.random()
                d.rectangle([wx, fy, wx + 62, fy + 88], fill=C(0.03, 0.04, 0.07))
                if kind < 0.25:              # broken glass shards
                    d.polygon([(wx, fy), (wx + r.uniform(15, 40), fy), (wx, fy + r.uniform(20, 60))], fill=C(0.45, 0.55, 0.62))
                    d.polygon([(wx + 62, fy + 88), (wx + 62 - r.uniform(10, 40), fy + 88), (wx + 62, fy + 88 - r.uniform(20, 50))], fill=G(0.45))
                elif kind < 0.38:            # boarded up
                    d.line([(wx - 4, fy + 10), (wx + 66, fy + 70)], fill=C(0.6, 0.45, 0.28), width=10)
                    d.line([(wx - 4, fy + 70), (wx + 66, fy + 14)], fill=C(0.55, 0.4, 0.25), width=10)
                elif kind < 0.5:             # curtain
                    d.polygon([(wx, fy), (wx + 30, fy), (wx + 18, fy + 88), (wx, fy + 88)], fill=C(0.4, 0.12, 0.14))
        # ground floor: shutters / shop glass
        d.rectangle([x + 20, 900, x + w_ - 20, 1120], fill=G(0.1))
        if k % 2 == 0:
            for sy in range(905, 1118, 12):
                d.line([(x + 24, sy), (x + w_ - 24, sy)], fill=C(0.3, 0.38, 0.36), width=5)
        k += 1
        # rooftop clutter against the sky
        if r.random() < 0.6:
            tx = x + r.uniform(40, w_ - 140)
            d.rectangle([tx, top - 90, tx + 90, top], fill=G(0.06)); o.rectangle([tx, top - 90, tx + 90, top], fill=255)
            d.line([(tx + 45, top - 90), (tx + 45, top - 200)], fill=G(0.06), width=6); o.line([(tx + 45, top - 90), (tx + 45, top - 200)], fill=255, width=6)
        x += w_ + 10
    # graffiti on shutters (same typeface)
    d.text((150, 960), "HELP US", font=font(92), fill=C(0.85, 0.12, 0.1))
    d.text((3420, 985), "THEY HEAR YOU", font=font(60), fill=C(0.2, 0.8, 0.85))
    # sidewalk, curb, road
    d.rectangle([0, 1120, W, 1192], fill=G(0.42))
    for sx in range(0, W, 140):
        d.line([(sx, 1120), (sx - 20, 1192)], fill=G(0.3), width=2)
    d.rectangle([0, 1192, W, 1204], fill=G(0.55))
    road = np.asarray(im, np.float32)
    road[1204:] = road[1204:] * 0 + (0.27 + 0.1 * (fbm(H - 1204, W, 5, 20, 54) - 0.5))[..., None] * np.array([0.92, 0.95, 1.05]) * 255
    im = Image.fromarray(road.astype(np.uint8))
    d = ImageDraw.Draw(im)
    for lx in range(0, W, 220):
        d.polygon([(lx, 1432), (lx + 130, 1432), (lx + 136, 1446), (lx + 6, 1446)], fill=C(0.85, 0.7, 0.2))
    for _ in range(40):                      # cracks + papers
        cx, cy = r.uniform(0, W), r.uniform(1220, 1690)
        d.line([(cx, cy), (cx + r.uniform(-90, 90), cy + r.uniform(-20, 20))], fill=G(0.14), width=2)
        px, py = r.uniform(0, W), r.uniform(1210, 1690)
        d.polygon([(px, py), (px + 30, py + 6), (px + 24, py + 26), (px - 6, py + 20)], fill=G(0.6))
    # the open manhole we climbed out of
    d.ellipse([190, 1560, 430, 1630], fill=G(0.02)); d.ellipse([440, 1580, 660, 1650], fill=G(0.3), outline=G(0.18), width=6)
    # cars + bus
    car(d, 880, 1430, 470, True)
    car(d, 1930, 1452, 500, True)
    car(d, 3480, 1410, 470, False, door=True)
    bx0, bx1 = BUS_X
    d.rectangle([bx0, 930, bx1, 1400], fill=C(0.85, 0.62, 0.1))
    d.rectangle([bx0, 1300, bx1, 1400], fill=C(0.25, 0.2, 0.12))
    for wx in range(bx0 + 30, bx1 - 80, 118):
        d.rectangle([wx, 980, wx + 96, 1110], fill=G(0.05))
    d.rectangle([bx0 + 20, 1150, bx1 - 20, 1170], fill=C(0.2, 0.2, 0.22))
    d.text((bx0 + 40, 1190), "42  NORTH BRIDGE", font=font(40), fill=C(0.12, 0.1, 0.08))
    for wx in (bx0 + 130, bx1 - 140):
        d.ellipse([wx - 70, 1330, wx + 70, 1470], fill=G(0.04))
        d.ellipse([wx - 30, 1370, wx + 30, 1430], fill=G(0.4))
    # trash bags + a toppled cart
    for k in range(9):
        bx_ = r.uniform(0, W); by_ = r.uniform(1150, 1200)
        d.ellipse([bx_, by_ - 50, bx_ + 80, by_ + 8], fill=G(0.1))
    d.line([(1520, 1330), (1660, 1300), (1690, 1360), (1550, 1395), (1520, 1330)], fill=G(0.55), width=5)
    # streetlights
    for (lx, ly, _) in STREETLIGHTS:
        d.rectangle([lx - 70, ly - 10, lx - 60, 1190], fill=C(0.12, 0.25, 0.2))
        d.line([(lx - 65, ly + 4), (lx, ly - 6)], fill=C(0.12, 0.25, 0.2), width=10)
        d.polygon([(lx - 30, ly - 14), (lx + 34, ly - 14), (lx + 24, ly + 8), (lx - 20, ly + 8)], fill=G(0.3))
        o.rectangle([lx - 70, ly - 20, lx + 34, 1190], fill=255)
    a = to_arr(im)
    occm = np.asarray(occ, np.float32) / 255
    emis *= (1 - occm)
    return a, emis


def set_under():
    """Lying under the bus: chassis above (y < 900), the lit street through the gap (900-1140), asphalt below."""
    W, H = 1100, 1700
    a = concrete(H, W, 61, 0.28)
    im = to_img(a)
    d = ImageDraw.Draw(im)
    d.rectangle([0, 0, W, 900], fill=C(0.2, 0.16, 0.12))               # bus underside
    for y_ in range(300, 880, 110):
        d.rectangle([0, y_, W, y_ + 24], fill=C(0.42, 0.26, 0.16))
        d.rectangle([0, y_ + 24, W, y_ + 30], fill=G(0.08))
    for bx in (330, 770):
        d.rectangle([bx, 0, bx + 50, 900], fill=C(0.45, 0.28, 0.18))
    d.rectangle([0, 740, W, 785], fill=G(0.4))                         # axle
    d.ellipse([460, 700, 640, 820], fill=G(0.34))                     # differential
    d.line([(700, 820), (1100, 860)], fill=G(0.42), width=30)         # exhaust
    for k in range(9):
        x = 60 + k * 120
        d.line([(x, 890), (x + 3, 905 + (k % 3) * 9)], fill=G(0.05), width=5)    # drips
    d.rectangle([0, 860, W, 900], fill=C(0.7, 0.5, 0.08))
    for (x0_, x1_) in ((40, 280), (820, 1060)):                        # tyres framing the gap
        d.ellipse([x0_, 700, x1_, 1250], fill=G(0.04))
        for k in range(9):
            yy_ = 730 + k * 58
            d.line([(x0_ + 8, yy_), (x0_ + 34, yy_ + 20)], fill=G(0.14), width=6)
        d.ellipse([x0_ + 70, 860, x1_ - 70, 1090], fill=G(0.3))
    d.rectangle([280, 900, 820, 1140], fill=C(0.42, 0.42, 0.46))       # the street beyond (lit)
    for k in range(3):
        d.polygon([(300 + k * 200, 1080), (400 + k * 200, 1080), (404 + k * 200, 1092), (304 + k * 200, 1092)], fill=C(0.85, 0.7, 0.2))
    d.rectangle([0, 1140, W, H], fill=G(0.22))                         # asphalt right under us
    r = np.random.default_rng(62)
    for _ in range(70):
        x, y = r.uniform(0, W), r.uniform(1150, H)
        d.ellipse([x - 4, y - 3, x + 4, y + 3], fill=G(0.36))
    d.ellipse([250, 1300, 760, 1440], fill=C(0.08, 0.1, 0.16))         # oil puddle
    return to_arr(im), np.zeros((H, W), np.float32)


CROSS = (880, 780)


def set_pharmacy():
    W, H = 2600, 1700
    a = concrete(H, W, 71, 0.38, (0.95, 1.02, 1.0))
    im = to_img(a)
    d = ImageDraw.Draw(im)
    # exterior x 0..1100
    d.rectangle([0, 0, 1100, 600], fill=C(0.2, 0.32, 0.34))
    for wy in (120, 330):
        for wx in range(80, 1000, 190):
            d.rectangle([wx, wy, wx + 110, wy + 150], fill=G(0.05))
    d.rectangle([60, 700, 1040, 860], fill=C(0.08, 0.45, 0.3))
    d.text((100, 735), "PHARMACY", font=font(84), fill=C(0.92, 0.95, 0.92))
    cx, cy = CROSS
    d.rectangle([cx - 22, cy - 70, cx + 22, cy + 70], fill=C(0.3, 1.0, 0.5)); d.rectangle([cx - 70, cy - 22, cx + 70, cy + 22], fill=C(0.3, 1.0, 0.5))
    d.rectangle([120, 920, 500, 1410], fill=G(0.06))                   # shop window, broken
    for (p, q) in [((120, 920), (260, 1060)), ((500, 940), (380, 1120)), ((120, 1410), (240, 1260))]:
        d.polygon([p, q, (p[0], q[1])], fill=G(0.55))
    d.rectangle([560, 900, 820, 1420], fill=G(0.03))                   # door, smashed
    d.rectangle([560, 900, 820, 920], fill=G(0.4)); d.rectangle([560, 900, 578, 1420], fill=G(0.4)); d.rectangle([802, 900, 820, 1420], fill=G(0.4))
    d.polygon([(578, 920), (700, 920), (640, 1060)], fill=G(0.5)); d.polygon([(802, 1420), (802, 1260), (720, 1420)], fill=G(0.5))
    d.rectangle([0, 1420, 1100, H], fill=G(0.36))
    r = np.random.default_rng(72)
    for _ in range(60):                                                 # glass on the ground
        x, y = r.uniform(480, 960), r.uniform(1430, 1560)
        d.polygon([(x, y), (x + r.uniform(6, 20), y + 3), (x + 4, y + r.uniform(5, 14))], fill=G(0.75))
    # interior x 1100..2600
    d.rectangle([1100, 0, W, 1160], fill=C(0.5, 0.62, 0.6))
    d.rectangle([1100, 1160, W, H], fill=C(0.36, 0.34, 0.32))
    for x in range(1100, W, 120):
        d.line([(x, 1160), (x - 60, H)], fill=G(0.24), width=2)
    for sy in (640, 820, 1000):                                         # shelves
        d.rectangle([1150, sy, 1940, sy + 14], fill=G(0.22))
        x = 1165
        while x < 1920:
            kind = r.random(); w_ = r.uniform(34, 70); h_ = r.uniform(60, 140)
            if kind < 0.18:
                x += w_ + 10; continue                                  # looted gap
            if kind < 0.5:
                d.rectangle([x, sy - h_, x + w_, sy], fill=[C(0.85, 0.85, 0.82), C(0.8, 0.25, 0.2), C(0.25, 0.45, 0.8), C(0.9, 0.75, 0.2)][int(r.integers(0, 4))])
                d.rectangle([x + 6, sy - h_ * 0.7, x + w_ - 6, sy - h_ * 0.45], fill=C(0.95, 0.95, 0.95))
            elif kind < 0.8:
                d.rounded_rectangle([x, sy - h_ * 0.8, x + w_ * 0.7, sy], 8, fill=C(0.45, 0.65, 0.85))
                d.rectangle([x + w_ * 0.2, sy - h_ * 0.95, x + w_ * 0.5, sy - h_ * 0.8], fill=C(0.15, 0.3, 0.7))
            else:
                d.rectangle([x, sy - 40, x + w_, sy], fill=C(0.92, 0.92, 0.9))
                d.line([(x + w_ / 2, sy - 40), (x + w_ / 2, sy)], fill=C(0.85, 0.15, 0.15), width=8)
                d.line([(x, sy - 20), (x + w_, sy - 20)], fill=C(0.85, 0.15, 0.15), width=8)
            x += w_ + 8
    for px in (1150, 1540, 1930):
        d.rectangle([px, 480, px + 14, 1160], fill=G(0.2))
    for _ in range(14):                                                 # boxes on the floor
        x, y = r.uniform(1150, 1950), r.uniform(1170, 1400)
        d.rectangle([x, y - 40, x + 70, y], fill=C(r.uniform(0.5, 0.7), r.uniform(0.4, 0.55), 0.3))
    d.rectangle([2000, 900, 2560, 1180], fill=C(0.55, 0.38, 0.22))      # counter
    d.rectangle([2000, 890, 2560, 912], fill=C(0.8, 0.8, 0.78))
    d.rectangle([2060, 820, 2190, 890], fill=G(0.2))                    # register
    d.rectangle([2300, 500, 2480, 900], fill=G(0.05))                   # back door (dark)
    d.text((2040, 980), "Rx", font=font(80), fill=C(0.08, 0.4, 0.25))
    return to_arr(im), np.zeros((H, W), np.float32)


GATE = (1000, 760, 200, 240)         # gate x centre, top, width, height
FLOODS = [(880, 712), (1120, 712), (640, 470)]
SUN = (2650, 860)


def set_bridge():
    W, H = 3800, 1700
    a = concrete(H, W, 81, 0.34)
    emis = np.zeros((H, W), np.float32)
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
    sky = yy < 1000
    clouds = fbm(H, W, 5, 6, 82)
    emis[sky] = (0.18 + 0.5 * (yy[sky] / 1000) ** 1.6) * (0.85 + 0.4 * (clouds[sky] - 0.5))
    river = (yy >= 1000) & (yy < 1240) & (xx > 1150)
    mir = np.clip(2000 - yy, 0, 999).astype(int)
    emis[river] = emis[mir[river], xx[river].astype(int)] * 0.55 * (0.8 + 0.4 * np.sin(yy[river] * 0.9) * np.sin(xx[river] * 0.05))
    a[sky] = 0; a[river] = 0.08
    im = to_img(a)
    occ = Image.new("L", (W, H), 0)
    d, o = ImageDraw.Draw(im), ImageDraw.Draw(occ)
    def both(fn, *args, c=0.05, col=None, **kw):
        getattr(d, fn)(*args, fill=col or G(c), **kw); getattr(o, fn)(*args, fill=255, **kw)
    # bridge: deck, towers, cables
    both("rectangle", [1150, 930, W, 985], c=0.07)
    for tx in (1900, 3100):
        both("rectangle", [tx - 40, 330, tx - 8, 1100], c=0.06); both("rectangle", [tx + 8, 330, tx + 40, 1100], c=0.06)
        both("rectangle", [tx - 40, 420, tx + 40, 450], c=0.06); both("rectangle", [tx - 40, 640, tx + 40, 670], c=0.06)
    for (x0, x1) in ((1150, 1900), (1900, 3100), (3100, 3800)):
        pts = []
        for k in range(41):
            u = k / 40
            x = x0 + (x1 - x0) * u
            y = 340 + (590 * (2 * u - 1) ** 2 if (x0, x1) == (1900, 3100) else (590 * u if x0 == 1150 and False else 0))
            if (x0, x1) == (1150, 1900):
                y = 930 - 590 * u ** 1.6
            if (x0, x1) == (3100, 3800):
                y = 340 + 590 * u ** 0.7
            pts.append((x, y))
        both("line", pts, c=0.06, width=6)
        for (x, y) in pts[::2]:
            both("line", [(x, y), (x, 930)], c=0.07, width=2)
    # the far shore skyline
    r = np.random.default_rng(83)
    x = 3200
    while x < W:
        w_, top = r.uniform(80, 200), r.uniform(800, 930)
        both("rectangle", [x, top, x + w_, 1000], c=0.06); x += w_
    # approach road + ruined street on the left
    d.rectangle([0, 1000, 1150, H], fill=G(0.3))
    for lx in range(0, 1150, 200):
        d.polygon([(lx, 1360), (lx + 110, 1360), (lx + 114, 1372), (lx + 4, 1372)], fill=G(0.55))
    x = -20
    while x < 620:
        w_, top = r.uniform(140, 240), r.uniform(380, 640)
        both("rectangle", [x, top, x + w_, 1000], c=0.18)
        for wy in range(int(top) + 40, 960, 110):
            for wx in range(int(x) + 20, int(x + w_) - 40, 70):
                d.rectangle([wx, wy, wx + 36, wy + 60], fill=G(0.04))
        x += w_ + 6
    # checkpoint: containers, gate, wire, watchtower
    gx, gt, gw, gh = GATE
    for (cx0, cy0, cw, ch, cc) in [(620, 820, 320, 180, (0.6, 0.18, 0.12)), (1060, 820, 320, 180, (0.12, 0.3, 0.55)),
                                   (640, 650, 300, 170, (0.2, 0.42, 0.25)), (1080, 650, 300, 170, (0.75, 0.42, 0.1))]:
        both("rectangle", [cx0, cy0, cx0 + cw, cy0 + ch], col=C(*cc))
        for rx in range(int(cx0) + 14, int(cx0 + cw), 22):
            d.line([(rx, cy0 + 8), (rx, cy0 + ch - 8)], fill=C(*(v * 0.7 for v in cc)), width=4)
    d.text((1085, 858), "SAFE ZONE", font=font(54), fill=G(0.8))
    both("rectangle", [gx - gw / 2 - 20, gt - 30, gx + gw / 2 + 20, gt], c=0.2)
    d.rectangle([gx - gw / 2, gt, gx + gw / 2, gt + gh], fill=G(0.03))            # dark gap (doors drawn live)
    o.rectangle([gx - gw / 2 - 20, gt - 30, gx + gw / 2 + 20, 1000], fill=255)
    for (fx, fy) in FLOODS[:2]:
        both("rectangle", [fx - 6, fy, fx + 6, 1000], c=0.15)
        both("rectangle", [fx - 26, fy - 22, fx + 26, fy + 6], c=0.2)
    both("rectangle", [600, 470, 680, 640], c=0.12)                                  # watchtower
    both("polygon", [(580, 470), (700, 470), (640, 420)], c=0.12)
    for k in range(16):                                                              # razor wire on top
        cx = 620 + k * 48
        both("ellipse", [cx - 26, 618, cx + 26, 652], c=0.25, width=3) if False else d.ellipse([cx - 26, 618, cx + 26, 652], outline=G(0.25), width=3)
    for k in range(3):                                                               # soldiers on the wall
        sx = 700 + k * 260
        both("ellipse", [sx - 14, 594, sx + 14, 622], c=0.04); both("rectangle", [sx - 20, 618, sx + 20, 652], c=0.04)
        both("line", [(sx + 14, 630), (sx + 60, 610)], c=0.04, width=6)
    a = to_arr(im)
    emis *= 1 - np.asarray(occ, np.float32) / 255
    return a, emis


ARM_WOUND = (830, 1140)


def set_arm():
    W, H = 1400, 1700
    a = concrete(H, W, 91, 0.26, (1.05, 0.98, 0.88))
    im = to_img(a)
    d = ImageDraw.Draw(im)
    d.rectangle([0, 1250, W, H], fill=G(0.2))
    # forearm: from torn sleeve (bottom left) to the hand (right)
    p0, p1 = np.array([150, 1430.0]), np.array([1260, 930.0])
    v = (p1 - p0) / np.linalg.norm(p1 - p0); n = np.array([-v[1], v[0]])
    wid = lambda u: 150 - 40 * u
    pts = [tuple(p0 + (p1 - p0) * u + n * wid(u)) for u in np.linspace(0, 1, 20)] + \
          [tuple(p0 + (p1 - p0) * u - n * wid(u)) for u in np.linspace(1, 0, 20)]
    d.polygon(pts, fill=C(0.82, 0.6, 0.48))
    for k in range(6):                                                  # volume shading stripe
        u0 = 0.05 + k * 0.16
        q = p0 + (p1 - p0) * u0
        d.line([tuple(q - n * wid(u0) * 0.85), tuple(q - n * wid(u0))], fill=C(0.66, 0.46, 0.36), width=30)
    hc = p1 + v * 70                                                    # hand (fist)
    d.ellipse([hc[0] - 110, hc[1] - 95, hc[0] + 110, hc[1] + 95], fill=C(0.8, 0.58, 0.46))
    for k in range(4):
        d.line([(hc[0] + 40, hc[1] - 70 + k * 42), (hc[0] + 100, hc[1] - 60 + k * 42)], fill=C(0.6, 0.4, 0.32), width=5)
    sl0 = p0 + (p1 - p0) * 0.18                                         # torn sleeve
    sleeve = [tuple(p0 - v * 400 + n * 220), tuple(sl0 + n * 190), tuple(sl0 + n * 120 + v * 40), tuple(sl0 + v * 10),
              tuple(sl0 - n * 90 + v * 50), tuple(sl0 - n * 200), tuple(p0 - v * 400 - n * 230)]
    d.polygon(sleeve, fill=C(0.22, 0.25, 0.15))
    for k in range(5):
        q = sl0 + n * (150 - k * 70)
        d.line([tuple(q), tuple(q + v * 30 - n * 10)], fill=G(0.1), width=6)
    # the bite: two arcs of tooth marks + bruising
    wx, wy = ARM_WOUND
    bruise = Image.new("L", (W, H), 0)
    ImageDraw.Draw(bruise).ellipse([wx - 110, wy - 70, wx + 110, wy + 70], fill=140)
    from PIL import ImageFilter
    bruise = np.asarray(bruise.filter(ImageFilter.GaussianBlur(28)), np.float32) / 255
    arr = to_arr(im) * (1 - bruise[..., None] * np.array([0.3, 0.55, 0.45]))
    im = to_img(arr); d = ImageDraw.Draw(im)
    for side in (-1, 1):
        for k in range(7):
            ang = math.pi * (0.15 + 0.7 * k / 6)
            tx = wx + math.cos(ang) * 75 * (1 if side > 0 else 1)
            ty = wy + side * (math.sin(ang) * 38 + 8)
            d.ellipse([tx - 9, ty - 6, tx + 9, ty + 6], fill=C(0.4, 0.04, 0.05))
    d.line([(wx - 70, wy + 10), (wx + 60, wy - 6)], fill=C(0.5, 0.08, 0.08), width=3)
    return to_arr(im), np.zeros((H, W), np.float32)


SET_BUILDERS = {"tunnel": set_tunnel, "shaft": set_shaft, "street": set_street, "under": set_under,
                "pharmacy": set_pharmacy, "bridge": set_bridge, "arm": set_arm}
_CACHE = os.path.join(ROOT, "build/ep2_sets.npz")


def load_sets():
    src = "".join(inspect.getsource(f) for f in list(SET_BUILDERS.values()) + [fbm, concrete, car])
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


# ----------------------------------------------------------------------------------- light levels
def sky_level(t):
    """Night -> dawn."""
    g0 = S_("GREY")
    if t < g0:
        return 0.55
    v = 0.55 + 0.45 * smooth((t - g0) / 3.0)
    if t >= S_("BRIDGE"):
        v = 1.0 + 0.5 * smooth((t - S_("BRIDGE")) / (S_("MADE") - S_("BRIDGE") + 2.5))
    return v


def flicker(t, seed, rate=1.0):
    v = math.sin(t * 23 * rate + seed) * math.sin(t * 7.1 * rate + seed * 2)
    return 0.15 if v > 0.55 else 1.0


def lid_open(t):
    try:
        return ease_out((t - ev("lid_open")) / 0.9)
    except KeyError:
        return 0.0


# ----------------------------------------------------------------------------------- actors (drawn live)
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


def draw_actors(img, t, x0, y0, glows):
    """Live elements in crop coordinates (x0, y0 = crop origin in set coordinates)."""
    i, k = scene_at(t)
    S = SCRIPT[i]["set"]
    d = ImageDraw.Draw(img)
    for j, sc in enumerate(SCRIPT):
        for a in sc.get("actors", []):
            ta = START[j] + a["t"]
            tb = S_(a["until"]) if "until" in a else START[j] + DUR[j]
            if not (ta <= t < tb) or SCRIPT[i]["set"] != sc["set"]:
                continue
            if a["type"] == "walkers":
                r = np.random.default_rng(a["seed"])
                items = []
                for n in range(a["n"]):
                    x = r.uniform(*a["x"]); yf = r.uniform(*a["y"]); sp = r.uniform(8, 26); face = 1 if r.random() < 0.5 else -1
                    if "advance" in a:
                        face = 1; sp = a["advance"] * r.uniform(0.7, 1.3)
                    x += face * sp * (t - ta)
                    depth = (yf - 1000) / 600
                    items.append((yf, x, depth, face, r.uniform(0, 6), n, sp))
                for (yf, x, depth, face, p0, n, sp) in sorted(items):
                    h = 300 * (0.75 + depth * 0.9)
                    ph = p0 + t * (1.6 + sp * 0.05)
                    zombie(d, x - x0, yf - y0 + abs(math.sin(ph)) * -4, h, ph, face, n, G(0.025))
            elif a["type"] == "feet":
                r = np.random.default_rng(a["seed"])
                for n in range(5):
                    t0 = ta + n * 0.42 + r.uniform(0, 0.2)
                    kk = t - t0
                    dur = r.uniform(2.3, 2.7)
                    if not (0 <= kk < dur):
                        continue
                    sc_ = r.uniform(0.8, 1.35)
                    x = 1150 - (1300 * kk / dur)
                    yf = 1110 + (sc_ - 1) * 90
                    for leg in (0, 1):
                        ph = kk * 4.2 + leg * math.pi
                        lx = x + math.sin(ph) * 55 * sc_ + leg * 30
                        lift = max(0.0, math.sin(ph)) * 10 * sc_
                        col = G(0.03)
                        d.polygon([(lx - 22 * sc_ - x0, 890 - y0), (lx + 22 * sc_ - x0, 890 - y0), (lx + 16 * sc_ - x0, yf - 30 * sc_ - lift - y0),
                                   (lx - 18 * sc_ - x0, yf - 30 * sc_ - lift - y0)], fill=col)
                        d.polygon([(lx - 26 * sc_ - x0, yf - 34 * sc_ - lift - y0), (lx + 20 * sc_ - x0, yf - 34 * sc_ - lift - y0),
                                   (lx + 26 * sc_ - x0, yf - lift - y0), (lx - 70 * sc_ - x0, yf - lift - y0), (lx - 64 * sc_ - x0, yf - 16 * sc_ - lift - y0)], fill=col)
                        for f in range(3):                              # rags
                            fx = lx - 20 * sc_ + f * 16 * sc_
                            d.line([(fx - x0, yf - 80 * sc_ - y0), (fx - 6 - x0, yf - 50 * sc_ - lift - y0)], fill=col, width=3)
            elif a["type"] == "dog":
                mode = a["mode"]
                if mode == "hide":                    # eyes behind the counter
                    kk = t - (START[j] + SCRIPT[j]["events"].get("rustle", 0))
                    if kk > 0:
                        lvl = min(1.0, kk / 0.4) * (0.0 if 0.9 < kk % 2.2 < 1.0 else 1.0)
                        if SCRIPT[i]["id"] == "MOVE":
                            for ex in (2052, 2084):
                                glows.append((ex - x0, 876 - y0, 3.2, lvl * 2.6, (1.0, 0.85, 0.4), 1.6))
                    if SCRIPT[i]["id"] == "DOG":
                        kk = t - ev("dog_out")
                        p = ease_out(kk / 1.2)
                        x = 1960 + 230 * p
                        yf = 1170 + 160 * p
                        wag = math.sin(t * 18) * 30 * smooth((kk - 1.2) / 0.5)
                        ex, ey = dog(d, x - x0, yf - y0, 1.15 + 0.25 * p, 1, kk * 7 * (p < 0.98), wag, C(0.62, 0.45, 0.28))
                        glows.append((ex, ey, 3.5, 1.0, (1.0, 0.85, 0.4), 1.2))
                elif mode == "walk":
                    cx, cy, z, _ = camera(t)
                    x = cx + 90 / z + math.sin(t * 0.7) * 20
                    dog(d, x - x0, 1560 - y0, 1.7, 1, t * 7, math.sin(t * 14) * 18, C(0.62, 0.45, 0.28))
                elif mode == "growl":
                    x = 1170 + 40 * smooth((t - S_("GROWL")) / 1.5)
                    dog(d, x - x0, 1560 - y0, 1.7, -1, 0.0, -25 + math.sin(t * 40) * 2, C(0.62, 0.45, 0.28), growl=True)
    # set-specific live pieces
    if S == "tunnel":                         # ribs rushing past
        vx, vy = TUN_VP
        speed = 2.2
        ph = (t * speed) % 1.0
        for n in range(14):
            depth = n + 1 - ph
            sc_ = 1 / (1 + depth * 0.45)
            c = 0.18 + 0.5 * sc_
            w = max(1, int(16 * sc_))
            d.rectangle([vx - 560 * sc_ - x0, vy - 600 * sc_ - y0, vx + 560 * sc_ - x0, vy + 600 * sc_ - y0], outline=G(c), width=w)
            if n % 3 == 0:                    # caged bulbs, dead
                d.ellipse([vx - 12 * sc_ - x0, vy - 600 * sc_ + 6 * sc_ - y0, vx + 12 * sc_ - x0, vy - 600 * sc_ + 30 * sc_ - y0], fill=G(0.5))
    if S == "shaft":                          # manhole lid slides aside
        ox, oy = SH_O
        p = lid_open(t)
        lx = ox + p * 2.1 * SH_R
        d.ellipse([lx - SH_R - x0, oy - SH_R - y0, lx + SH_R - x0, oy + SH_R - y0], fill=G(0.24))
        for k_ in range(-3, 4):
            d.line([(lx - SH_R * 0.8 - x0, oy + k_ * 26 - y0), (lx + SH_R * 0.8 - x0, oy + k_ * 26 - y0)], fill=G(0.14), width=6)
    if S == "bridge":                         # gate doors + reaching hands
        gx, gt, gw, gh = GATE
        try:
            p = ease_out((t - ev("gate_open")) / 1.2)
        except KeyError:
            p = 0.0
        if t < S_("GATE"):
            p = 0.0
        for side in (-1, 1):
            off = side * p * gw * 0.48
            x_a = gx + (0 if side > 0 else -gw / 2) + off
            d.rectangle([x_a - x0, gt - y0, x_a + gw / 2 - x0, gt + gh - y0], fill=G(0.3))
            for bx in range(int(x_a) + 10, int(x_a + gw / 2), 22):
                d.line([(bx - x0, gt - y0), (bx - x0, gt + gh - y0)], fill=G(0.12), width=6)
        if SCRIPT[i]["id"] == "GATE" and p > 0.05:
            w_open = p * gw * 0.96
            d.rectangle([gx - w_open / 2 - x0, gt - y0, gx + w_open / 2 - x0, gt + gh - y0], fill=C(0.95, 0.85, 0.65))   # lit courtyard
            for n, sx in enumerate((gx - 45, gx + 5, gx + 50)):                                          # people waving us in
                if abs(sx - gx) < w_open / 2:
                    hh = 150 + n * 8
                    d.ellipse([sx - 13 - x0, gt + gh - hh - y0, sx + 13 - x0, gt + gh - hh + 28 - y0], fill=G(0.04))
                    d.polygon([(sx - 22 - x0, gt + gh - hh + 30 - y0), (sx + 22 - x0, gt + gh - hh + 30 - y0), (sx + 18 - x0, gt + gh - y0), (sx - 18 - x0, gt + gh - y0)], fill=G(0.04))
            hk = t - ev("hands")
            if hk > 0:
                q = ease_out(hk / 0.6)
                for n, (hx, hy, ang) in enumerate([(965, 840, -0.35), (1035, 845, 0.35), (1000, 880, 0.05)]):
                    L = (24 + 70 * q) * (1 + n * 0.12)
                    ex, ey = hx + math.sin(ang) * L, hy + math.cos(ang) * L
                    wd = 6 + 4 * q
                    nx, ny = math.cos(ang), -math.sin(ang)
                    d.polygon([(hx - nx * wd * 0.7 - x0, hy - ny * wd * 0.7 - y0), (hx + nx * wd * 0.7 - x0, hy + ny * wd * 0.7 - y0),
                               (ex + nx * wd - x0, ey + ny * wd - y0), (ex - nx * wd - x0, ey - ny * wd - y0)], fill=G(0.04))
                    d.ellipse([ex - wd * 1.3 - x0, ey - wd * 1.1 - y0, ex + wd * 1.3 - x0, ey + wd * 1.5 - y0], fill=G(0.04))
                    for f in range(4):                                                               # spread fingers
                        fa = ang + (f - 1.5) * 0.32
                        d.line([(ex - x0, ey - y0), (ex + math.sin(fa) * wd * 2.6 - x0, ey + math.cos(fa) * wd * 2.6 - y0)], fill=G(0.04), width=max(2, int(wd * 0.5)))

    if S == "arm":                            # glove grabbing the forearm
        try:
            kk = t - ev("grab")
        except KeyError:
            kk = -1
        if kk > 0:
            q = ease_out(kk / 0.45)
            gx_, gy_ = 1020, 1010 - (1 - q) * 380
            col = C(0.06, 0.06, 0.06)
            d.polygon([(gx_ - 150 - x0, gy_ - 420 - y0), (gx_ + 30 - x0, gy_ - 420 - y0), (gx_ + 70 - x0, gy_ - 120 - y0),
                       (gx_ - 120 - x0, gy_ - 90 - y0)], fill=C(0.25, 0.28, 0.18))           # sleeve
            d.ellipse([gx_ - 130 - x0, gy_ - 150 - y0, gx_ + 70 - x0, gy_ + 40 - y0], fill=col)   # back of the hand
            for f in range(4):                                                               # fingers wrapping
                fx = gx_ - 110 + f * 44
                d.rounded_rectangle([fx - x0, gy_ - 20 - y0, fx + 38 - x0, gy_ + 150 + f * 6 - y0], 16, fill=col)
            d.rounded_rectangle([gx_ + 40 - x0, gy_ - 90 - y0, gx_ + 100 - x0, gy_ + 40 - y0], 20, fill=col)


# ----------------------------------------------------------------------------------- frame
def get_crop(arr, x0, y0, cw, ch):
    H, W = arr.shape[:2]
    out = np.zeros((ch, cw) + arr.shape[2:], np.float32)
    sx0, sy0, sx1, sy1 = max(0, x0), max(0, y0), min(W, x0 + cw), min(H, y0 + ch)
    if sx1 > sx0 and sy1 > sy0:
        out[sy0 - y0:sy1 - y0, sx0 - x0:sx1 - x0] = arr[sy0:sy1, sx0:sx1]
    return out


_prev_cam = None


def beam_center(t, pc, cur):
    cx = RW / 2 + math.sin(t * 1.3) * 18 + math.sin(t * 3.1) * 8 + (cur[0] - pc[0]) * FPS * 0.1
    cy = RH / 2 + 60 + math.sin(t * 1.1 + 2) * 16
    i, k = scene_at(t)
    sid = SCRIPT[i]["id"]
    if SCRIPT[i].get("run"):
        cx += math.sin(t * 9) * 50; cy += math.sin(t * 13) * 50
    if sid == "SUPPLY":
        cx += math.sin(k * 3.2) * 90
    if sid in ("MOVE", "DOG"):
        cy += 30
    if sid == "LADDER":
        cy -= 120
    if SCRIPT[i]["set"] == "arm":
        p = project(t, *ARM_WOUND)
        cx, cy = p[0] * RW / OW + math.sin(t * 2) * 10, p[1] * RH / OH
    return cx, cy


def render_scene(t):
    global _prev_cam
    i, k = scene_at(t)
    sc = SCRIPT[i]
    S = sc["set"]
    alb_w, emis_w = SETS[S]
    cx, cy, z, rot = camera(t)
    pc = _prev_cam or (cx, cy)
    _prev_cam = (cx, cy)
    half = math.hypot(RW, RH) / (2 * z) + 8
    x0, y0 = int(cx - half), int(cy - half)
    cw = ch = int(2 * half)
    alb = get_crop(alb_w, x0, y0, cw, ch)
    emis = get_crop(emis_w, x0, y0, cw, ch)
    glows = []           # (x, y, sigma, level, colour, accent weight) in crop coords
    pim = to_img(alb)
    draw_actors(pim, t, x0, y0, glows)
    alb = to_arr(pim)

    # lighting on a half-resolution grid (smooth anyway)
    yy, xx = np.mgrid[0:ch:2, 0:cw:2].astype(np.float32)
    X, Y = xx + x0, yy + y0
    sl = sky_level(t)
    amb = {"tunnel": 0.02, "shaft": 0.03, "street": 0.55, "under": 0.3, "pharmacy": 0.16, "bridge": 0.42, "arm": 0.22}[S]
    if S in ("street", "bridge"):
        amb *= sl
    dawn = float(np.clip((sl - 0.55) / 0.95, 0, 1))
    amb_col = np.array([0.55, 0.72, 1.15], np.float32) * (1 - dawn) + np.array([1.1, 0.88, 0.78], np.float32) * dawn
    L = np.zeros(X.shape + (3,), np.float32) + amb_col * amb
    acc = np.zeros((ch, cw), np.float32)

    def pool(px, py, rad, lvl, col):
        nonlocal L
        d2 = (X - px) ** 2 + (Y - py) ** 2
        L += np.array(col, np.float32) * (lvl * np.exp(-d2 / (2 * rad ** 2)))[..., None]

    if S == "street":
        for n, (lx, ly, mode) in enumerate(STREETLIGHTS):
            lvl = {"on": 1.0, "off": 0.0, "flicker": flicker(t, n, 0.8)}[mode]
            if lvl > 0:
                pool(lx, 1250, 330, 1.35 * lvl, (1.0, 0.62, 0.26))
                pool(lx, ly + 60, 90, 0.8 * lvl, (1.0, 0.66, 0.3))
                glows.append((lx - x0, ly + 2 - y0, 10, 1.6 * lvl, (1.0, 0.7, 0.3), 1.2))
        fl = 0.8 + 0.2 * math.sin(t * 11) * math.sin(t * 4.3)
        pool(FIRE[0], FIRE[1], 140, 0.7 * fl, (1.0, 0.45, 0.15))
        glows.append((FIRE[0] - x0, FIRE[1] - y0, 18, 1.0 * fl, (1.0, 0.45, 0.12), 1.0))
    if S == "under":
        band = np.exp(-((Y - 1020) / 190) ** 2) * (0.7 + 0.3 * np.exp(-((X - 550) / 500) ** 2)) + 0.7 * np.exp(-((Y - 800) / 170) ** 2)
        L += np.array([1.0, 0.66, 0.32], np.float32) * (1.5 * band)[..., None]
    if S == "pharmacy":
        lvl = flicker(t, 3, 0.6)
        pool(CROSS[0], CROSS[1] + 150, 300, 0.9 * lvl, (0.35, 1.0, 0.55))
        glows.append((CROSS[0] - x0, CROSS[1] - y0, 15, 0.9 * lvl, (0.3, 1.0, 0.5), 1.4))
    if S == "shaft":
        p = lid_open(t)
        if p > 0:
            pool(SH_O[0], SH_O[1], 380, 1.3 * p, (0.6, 0.78, 1.2))
            glows.append((SH_O[0] - x0, SH_O[1] - y0, SH_R * 0.9, 1.9 * p, (0.7, 0.82, 1.1), 0.0))
    if S == "bridge":
        for (fx, fy) in FLOODS:
            pool(fx, fy + 300, 280, 0.9, (1.0, 0.92, 0.8))
            glows.append((fx - x0, fy - 8 - y0, 9, 1.8, (1.0, 0.9, 0.7), 1.3))
        try:
            sk = t - ev("sun")
        except KeyError:
            sk = -1
        if sk > 0:
            sy_ = SUN[1] - 140 * ease_out(sk / 3.0)
            glows.append((SUN[0] - x0, sy_ - y0, 24, 2.4 * min(1.0, sk / 0.8), (1.0, 0.75, 0.35), 1.6))
            pool(SUN[0], sy_, 900, 0.5 * min(1.0, sk / 0.8), (1.0, 0.7, 0.4))
    if S == "arm":
        pool(700, 600, 900, 0.5, (1.0, 0.95, 0.85))
    if sc.get("flash"):
        bx, by = beam_center(t, pc, (cx, cy))
        ddx, ddy = bx - RW / 2, by - RH / 2
        c, s_ = math.cos(rot), math.sin(rot)
        wx = cx + (c * ddx - s_ * ddy) / z
        wy = cy + (s_ * ddx + c * ddy) / z
        d2 = (X - wx) ** 2 + (Y - wy) ** 2
        sig = 125 / z
        beam = 1.75 * np.exp(-d2 / (2 * sig ** 2)) + 0.38 * np.exp(-d2 / (2 * (sig * 2.6) ** 2)) + 0.05
        lvl = 1.0
        if sc.get("run"):
            lvl = 1.0 if math.sin(t * 41) > -0.7 else 0.5
        L += np.array([1.0, 0.93, 0.8], np.float32) * (lvl * beam)[..., None]
    L = np.repeat(np.repeat(L, 2, 0), 2, 1)[:ch, :cw]
    hy = np.clip((np.arange(ch, dtype=np.float32) + y0) / 950, 0, 1)[:, None, None]
    top = np.array([0.22, 0.32, 0.8], np.float32) * (1 - dawn) + np.array([0.45, 0.55, 0.95], np.float32) * dawn
    hor = np.array([0.45, 0.42, 0.75], np.float32) * (1 - dawn) + np.array([1.25, 0.62, 0.45], np.float32) * dawn
    sky_col = top + (hor - top) * hy
    img = alb * L + emis[..., None] * sky_col * sl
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
            acc[r0:r1, c0:c1] += g_ * aw
    img = img / (1 + 0.25 * img) * 1.12
    pil = Image.fromarray((np.clip(img, 0, 1) ** (1 / 1.05) * 255).astype(np.uint8))
    c, s_ = math.cos(rot), math.sin(rot)
    a, b_ = c / z, -s_ / z
    d_, e_ = s_ / z, c / z
    cc = cx - x0 - (a * RW / 2 + b_ * RH / 2)
    ff = cy - y0 - (d_ * RW / 2 + e_ * RH / 2)
    tr = (a, b_, cc, d_, e_, ff)
    am = Image.fromarray((np.clip(acc, 0, 1) * 255).astype(np.uint8))
    return (pil.transform((RW, RH), Image.AFFINE, tr, resample=Image.BILINEAR),
            am.transform((RW, RH), Image.AFFINE, tr, resample=Image.BILINEAR))


VIGNETTE = None
_prev_frame = None
_BG, _TX, _AC = (np.array(c, np.float32) / 255 for c in (BG, TEXT, ACCENT))


def post(pil, accm, t, focus=None):
    global VIGNETTE, _prev_frame
    a = np.asarray(pil, np.float32) / 255.0
    if VIGNETTE is None:
        yy, xx = np.mgrid[0:RH, 0:RW].astype(np.float32)
        r = np.sqrt(((xx - RW / 2) / (RW / 2)) ** 2 * 0.8 + ((yy - RH / 2) / (RH / 2)) ** 2)
        VIGNETTE = np.clip(1.15 - 0.55 * r ** 2, 0.15, 1)[..., None]
    a = a * VIGNETTE
    a[..., 0] = np.roll(a[..., 0], 1, 1)
    a[..., 2] = np.roll(a[..., 2], -1, 1)
    i, _ = scene_at(t)
    if _prev_frame is not None:
        m = 0.5 if SCRIPT[i].get("run") else 0.28
        a = a * (1 - m) + _prev_frame * m
    _prev_frame = a.copy()
    r = np.random.default_rng(int(t * 1000))
    noise = r.normal(0, 0.035, (RH // 2, RW // 2)).astype(np.float32)
    noise = np.asarray(Image.fromarray(((noise + 0.5) * 255).clip(0, 255).astype(np.uint8)).resize((RW, RH), Image.BILINEAR), np.float32) / 255 - 0.5
    a = a + noise[..., None] * (0.6 + 0.8 * (1 - a.mean(-1, keepdims=True)))
    if focus is not None:
        fx, fy, fs = focus
        yy, xx = np.mgrid[0:RH, 0:RW].astype(np.float32)
        dd = np.sqrt((xx - fx * RW / OW) ** 2 + (yy - fy * RH / OH) ** 2)
        a = a * (1 - fs * np.clip((dd - 50) / 160, 0, 1))[..., None]
    a = np.clip(a, 0, 1)
    lum = (a @ np.array([0.299, 0.587, 0.114], np.float32))[..., None]
    a = np.clip(lum + (a - lum) * 1.3, 0, 1) ** 0.86          # colour grade: richer colours, gentle lift
    out = _BG + (1.0 - _BG) * a                              # shadows sit in the house navy #0B0F17
    return Image.fromarray((np.clip(out, 0, 1) * 255).astype(np.uint8)).resize((OW, OH), Image.BICUBIC)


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


def overlays(canvas, t):
    i, k = scene_at(t)
    for o in SCRIPT[i].get("overlay", []):
        kk = k - o["t"]
        if kk <= 0:
            continue
        if o["type"] == "minimap":
            p = o["from"] + (o["to"] - o["from"]) * ease_out((kk - 0.5) / 1.4)
            minimap(canvas, kk, p, 12)
        elif o["type"] == "timeline":
            timeline_bar(canvas, kk, o["labels"], o["from"] + (o["to"] - o["from"]) * ease_out((kk - 0.3) / o["dur"]))


def captions(canvas, t):
    i, k = scene_at(t)
    sc = SCRIPT[i]
    e = 0.0
    if sc.get("run"):
        e = 0.5 * abs(math.sin(t * 2 * math.pi * 2.9))
    draw_caption(canvas, sc["text"], sc["key"], k, ANIM[i], KEY_T[i] - START[i], DUR[i], e=e,
                 panic_k=k if sc["id"] == "FOLLOWED" else None, t_abs=t)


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
    hud(base, t, clip_start=4 * 3600 + 2 * 60 + 9)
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
    outdir = os.path.join(ROOT, "build/ep2_stills")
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
    else:
        n = int(round(TOTAL * FPS))
        out = os.path.join(ROOT, "build/ep2_noaudio.mp4")
        p = subprocess.Popen(["ffmpeg", "-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{OW}x{OH}",
                              "-r", str(FPS), "-i", "-", "-c:v", "libx264", "-preset", "medium", "-crf", "18",
                              "-pix_fmt", "yuv420p", out], stdin=subprocess.PIPE)
        for fi in range(n):
            p.stdin.write(render_frame(fi / FPS).tobytes())
            if fi % 60 == 0:
                print(f"frame {fi}/{n}", file=sys.stderr)
        p.stdin.close(); p.wait()
        print("done", out, file=sys.stderr)
