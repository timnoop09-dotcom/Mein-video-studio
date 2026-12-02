"""Found-footage bunker horror short – procedural renderer (Python + NumPy + Pillow -> FFmpeg).

Usage:
    python3 render.py stills      # one still per scene -> build/stills/
    python3 render.py video       # all frames piped to ffmpeg -> build/video_noaudio.mp4
"""
import json, math, os, subprocess, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

ROOT = os.path.dirname(os.path.abspath(__file__))
FPS = 30
RW, RH = 540, 960          # internal render resolution
OW, OH = 1080, 1920        # output resolution
FONT = os.path.join(ROOT, "assets/fonts/Anton.ttf")

# ---- the three colours (one font: Anton) ----
WHITE = (242, 240, 232)
RED = (226, 28, 36)
BLACK = (0, 0, 0)

SCRIPT = json.load(open(os.path.join(ROOT, "script.json")))
VO = json.load(open(os.path.join(ROOT, "assets/voice/durations.json")))
NS = len(SCRIPT)
(OUTBREAK, DEAD, BUNKER, RADIO, OUTSIDE, FOUND, DOOR_S, GLASS, SIL, FLASH, SUP, LOCK,
 SCRATCH, ABOVE, OPEN_S, NEVER, INSIDE, HERE) = range(18)
DUR = [max(2.5, v - 0.3) for v in VO]
DUR[OUTBREAK] = VO[0] + 0.4
DUR[HERE] = 3.9
START = np.concatenate([[0], np.cumsum(DUR)])[:-1].tolist()
TOTAL = float(sum(DUR))
BLACK_AT = START[HERE] + 3.0            # final cut to black
VO_START = [0.4] + [START[i] - 0.2 for i in range(1, NS)]
# caption animation per scene (each sentence gets its own)
ANIM = [2, 15, 16, 13, 17, 0, 1, 14, 3, 4, 5, 6, 10, 11, 7, 12, 8, 9]

rng = np.random.default_rng(7)


# ----------------------------------------------------------------------------------- helpers
def smooth(x):
    x = min(max(x, 0.0), 1.0)
    return x * x * (3 - 2 * x)


def ease_out(x):
    x = min(max(x, 0.0), 1.0)
    return 1 - (1 - x) ** 3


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


def scene_at(t):
    for i in range(len(START) - 1, -1, -1):
        if t >= START[i]:
            return i, t - START[i]
    return 0, t


# ----------------------------------------------------------------------------------- world
WW, WH = 2100, 1300
DOOR_X, DOOR_Y, DOOR_W, DOOR_H = 130, 375, 340, 745
WIN_X, WIN_Y, WIN_W, WIN_H = 95, 70, 150, 115          # inside the door leaf
LAMP = (300, 322)
VENT = (1690, 420)                                     # centre of vent opening
VENT_W, VENT_H = 230, 140
OX = 1000                                              # intro area (cot, radio, tally wall) left of the door
LAMP2 = (560, 470)
DIAL = (800, 812)


def draw_intro(img):
    d = ImageDraw.Draw(img)
    r = np.random.default_rng(17)
    # tally marks: 41 days scratched into the wall
    n = 0
    for g in range(9):
        gx, gy = 90 + (g % 5) * 92, 540 + (g // 5) * 120
        for k in range(5):
            if n >= 41:
                break
            if k < 4:
                x = gx + k * 16 + r.uniform(-2, 2)
                d.line([(x, gy + r.uniform(-4, 4)), (x + r.uniform(-4, 4), gy + 80 + r.uniform(-4, 4))], fill=(205, 198, 186), width=5)
            else:
                d.line([(gx - 8, gy + 62), (gx + 64, gy + 14)], fill=(205, 198, 186), width=5)
            n += 1
    # photo taped to the wall
    d.rectangle([660, 560, 760, 690], fill=(190, 185, 170))
    d.rectangle([670, 570, 750, 650], fill=(70, 75, 80))
    for (px, py, rr_) in [(690, 610, 14), (725, 605, 12)]:
        d.ellipse([px - rr_, py - rr_, px + rr_, py + rr_], fill=(150, 130, 115))
        d.rectangle([px - rr_ - 4, py + rr_, px + rr_ + 4, 650], fill=(95, 90, 110))
    d.rectangle([690, 552, 740, 566], fill=(210, 205, 170))
    # cot with sleeping bag
    d.rectangle([60, 1000, 520, 1016], fill=(60, 62, 58))
    for lx in (70, 500):
        d.rectangle([lx, 1000, lx + 12, 1120], fill=(50, 52, 50))
    d.rounded_rectangle([70, 935, 512, 1004], 26, fill=(72, 82, 56))
    d.line([(120, 960), (480, 958)], fill=(52, 60, 40), width=4)
    d.rounded_rectangle([80, 915, 190, 960], 18, fill=(150, 145, 130))
    # table + radio
    d.rectangle([590, 880, 910, 896], fill=(92, 70, 48))
    for lx in (600, 892):
        d.rectangle([lx, 896, lx + 12, 1120], fill=(70, 54, 38))
    d.rectangle([640, 760, 870, 880], fill=(58, 54, 44))
    d.rectangle([640, 760, 870, 770], fill=(80, 76, 64))
    for gx in range(660, 745, 12):
        for gy in range(785, 865, 12):
            d.ellipse([gx, gy, gx + 6, gy + 6], fill=(25, 24, 20))
    d.rectangle([760, 795, 845, 830], fill=(160, 120, 60))
    d.line([(800, 797), (806, 828)], fill=(40, 20, 10), width=3)
    for kx in (775, 830):
        d.ellipse([kx - 11, 845, kx + 11, 867], fill=(30, 30, 28))
    d.line([(860, 762), (930, 560)], fill=(140, 140, 136), width=4)
    # wall-mounted emergency lamp
    lx, ly = LAMP2
    d.rectangle([lx - 30, ly - 34, lx + 30, ly - 26], fill=(40, 38, 36))
    d.ellipse([lx - 24, ly - 26, lx + 24, ly + 20], fill=(200, 190, 185))
    for k in range(-22, 23, 11):
        d.line([(lx + k, ly - 26), (lx + k, ly + 18)], fill=(35, 33, 30), width=3)
    # jerry cans / boots on floor
    d.rectangle([930, 1010, 990, 1120], fill=(70, 80, 50))


def build_world():
    h, w = WH, WW + OX
    n1 = fbm(h, w, 7, 6, 1)
    n2 = fbm(h, w, 5, 30, 2, 0.6)
    n3 = fbm(h, w, 4, 3, 3)
    g = 0.40 + 0.22 * (n1 - 0.5) + 0.14 * (n2 - 0.5)
    # formwork panels
    yy, xx = np.mgrid[0:h, 0:w]
    seam = ((yy % 170) < 3) | ((xx % 260) < 3)
    g = np.where(seam, g * 0.62, g)
    # tie holes
    holes = ((yy % 170 - 85) ** 2 + (xx % 260 - 130) ** 2) < 30
    g = np.where(holes, g * 0.35, g)
    # water stains – vertical streaks
    streak = fbm(1, w, 6, 40, 4)[0]
    stain = np.clip((streak - 0.55) * 3, 0, 1)[None, :] * np.clip((yy - 300) / 600.0, 0, 1) * (0.5 + n3)
    g = g * (1 - 0.35 * stain)
    alb = np.stack([g * 1.02, g * 1.0, g * 0.95], -1)
    # ceiling and floor
    ceil = yy < 300
    alb[ceil] *= 0.55
    alb[(yy >= 288) & (yy < 300)] *= 0.4
    floor = yy > 1120
    alb[floor] = alb[floor] * 0.7
    alb[(yy > 1120) & (yy < 1128)] *= 0.3
    intro = Image.fromarray((np.clip(alb[:, :OX], 0, 1) * 255).astype(np.uint8))
    draw_intro(intro)
    img = Image.fromarray((np.clip(alb[:, OX:], 0, 1) * 255).astype(np.uint8))
    w = WW
    d = ImageDraw.Draw(img)
    r = np.random.default_rng(11)
    # cracks
    for _ in range(26):
        x, y = r.uniform(0, w), r.uniform(300, 1120)
        pts = [(x, y)]
        ang = r.uniform(0, 2 * math.pi)
        for _ in range(r.integers(6, 18)):
            ang += r.normal(0, 0.6)
            x += math.cos(ang) * r.uniform(6, 22)
            y += math.sin(ang) * r.uniform(6, 22)
            pts.append((x, y))
        d.line(pts, fill=(38, 36, 34), width=int(r.integers(1, 3)))
    # door recess + caution stripes
    d.rectangle([DOOR_X - 22, DOOR_Y - 18, DOOR_X + DOOR_W + 22, 1120], fill=(20, 19, 18))
    for side in (DOOR_X - 48, DOOR_X + DOOR_W + 22):
        for k in range(0, 760, 52):
            y0 = DOOR_Y - 18 + k
            d.polygon([(side, y0), (side + 26, y0 - 26), (side + 26, y0), (side, y0 + 26)], fill=(150, 120, 30))
        d.rectangle([side, DOOR_Y - 18, side + 26, 1120], outline=(30, 28, 24), width=2)
    # emergency lamp
    lx, ly = LAMP
    d.rectangle([lx - 34, ly - 22, lx + 34, ly - 14], fill=(40, 38, 36))
    d.ellipse([lx - 26, ly - 18, lx + 26, ly + 22], fill=(200, 190, 185))
    for k in range(-24, 25, 12):
        d.line([(lx + k, ly - 18), (lx + k, ly + 20)], fill=(35, 33, 30), width=3)
    # pipes
    d.rectangle([560, 318, w, 348], fill=(70, 72, 70))
    d.rectangle([560, 340, w, 348], fill=(40, 41, 40))
    for x in range(620, w, 210):
        d.rectangle([x, 312, x + 14, 354], fill=(45, 45, 44))
    d.rectangle([1960, 300, 1990, 1120], fill=(66, 66, 64))
    # shelving with supplies
    sx0, sx1 = 740, 1200
    for py in (700, 885, 1065):
        d.rectangle([sx0, py, sx1, py + 12], fill=(70, 72, 74))
    for px in (sx0, sx0 + 225, sx1 - 12):
        d.rectangle([px, 540, px + 12, 1120], fill=(58, 60, 62))
    def can(x, y, cw=44, ch=60, col=(120, 118, 105)):
        d.rectangle([x, y - ch, x + cw, y], fill=col)
        d.rectangle([x, y - ch * 0.7, x + cw, y - ch * 0.3], fill=tuple(int(c * 0.6) for c in col))
        d.line([(x + 6, y - ch), (x + 6, y)], fill=tuple(min(255, int(c * 1.4)) for c in col), width=4)
    x = sx0 + 18
    while x < sx1 - 50:
        can(x, 700, col=(int(r.uniform(100, 140)), int(r.uniform(100, 130)), int(r.uniform(85, 110))))
        x += 50
    # water jugs
    for k in range(5):
        xj = sx0 + 20 + k * 88
        d.rounded_rectangle([xj, 885 - 150, xj + 74, 885], 14, fill=(120, 150, 165))
        d.rectangle([xj + 26, 885 - 172, xj + 48, 885 - 150], fill=(60, 80, 140))
        d.line([(xj + 12, 885 - 140), (xj + 12, 885 - 10)], fill=(190, 210, 220), width=5)
    # ration boxes
    for k in range(4):
        xb = sx0 + 20 + k * 108
        hb = int(r.uniform(110, 160))
        d.rectangle([xb, 1065 - hb, xb + 96, 1065], fill=(122, 92, 58))
        d.rectangle([xb, 1065 - hb + 20, xb + 96, 1065 - hb + 36], fill=(80, 60, 38))
        d.line([(xb + 48, 1065 - hb), (xb + 48, 1065)], fill=(95, 72, 44), width=3)
    # sandbags near floor
    for k in range(6):
        xs = 1210 + (k % 3) * 70 + (k // 3) * 35
        ys = 1120 - (k // 3) * 46
        d.ellipse([xs, ys - 52, xs + 96, ys], fill=(92, 86, 70), outline=(50, 46, 38), width=3)
    # side hatch, chained + padlock
    hx0, hy0, hx1, hy1 = 1370, 640, 1590, 1120
    d.rectangle([hx0 - 14, hy0 - 14, hx1 + 14, hy1], fill=(24, 23, 22))
    d.rectangle([hx0, hy0, hx1, hy1], fill=(84, 70, 60))
    for yy_ in range(hy0 + 30, hy1, 90):
        d.rectangle([hx0, yy_, hx1, yy_ + 8], fill=(60, 50, 42))
    for k in range(14):  # chain
        cx = hx0 + 10 + k * 16
        cy = hy0 + 200 + k * 10
        d.ellipse([cx - 10, cy - 6, cx + 10, cy + 6], outline=(150, 150, 150), width=4)
    for k in range(14):
        cx = hx0 + 10 + k * 16
        cy = hy0 + 340 - k * 10
        d.ellipse([cx - 10, cy - 6, cx + 10, cy + 6], outline=(140, 140, 138), width=4)
    d.rounded_rectangle([hx0 + 92, hy0 + 262, hx0 + 140, hy0 + 312], 6, fill=(170, 140, 60))
    d.arc([hx0 + 98, hy0 + 236, hx0 + 134, hy0 + 280], 180, 360, fill=(160, 160, 160), width=6)
    # vent opening (dark shaft with perspective) and hanging grate
    vx, vy = VENT
    x0, y0, x1, y1 = vx - VENT_W // 2, vy - VENT_H // 2, vx + VENT_W // 2, vy + VENT_H // 2
    d.rectangle([x0 - 14, y0 - 14, x1 + 14, y1 + 14], fill=(95, 96, 94))
    d.rectangle([x0, y0, x1, y1], fill=(14, 14, 14))
    ix0, iy0, ix1, iy1 = x0 + 50, y0 + 32, x1 - 50, y1 - 32
    d.polygon([(x0, y0), (x1, y0), (ix1, iy0), (ix0, iy0)], fill=(34, 34, 33))
    d.polygon([(x0, y1), (x1, y1), (ix1, iy1), (ix0, iy1)], fill=(22, 22, 21))
    d.polygon([(x0, y0), (ix0, iy0), (ix0, iy1), (x0, y1)], fill=(27, 27, 26))
    d.polygon([(x1, y0), (ix1, iy0), (ix1, iy1), (x1, y1)], fill=(26, 26, 25))
    d.rectangle([ix0, iy0, ix1, iy1], fill=(3, 3, 3))
    # screws holes
    for (sx, sy) in [(x0 - 7, y0 - 7), (x1 + 7, y0 - 7), (x0 - 7, y1 + 7), (x1 + 7, y1 + 7)]:
        d.ellipse([sx - 4, sy - 4, sx + 4, sy + 4], fill=(20, 20, 20))
    # grate hanging from bottom-left hinge (swung down)
    gpts = [(x0, y1 + 10), (x0 + 60, y1 + 10), (x0 + 30, y1 + 10 + 225), (x0 - 30, y1 + 10 + 215)]
    gpts = [(x0 + 4, y1 + 12), (x0 + 120, y1 + 12), (x0 + 70, y1 + 150), (x0 - 46, y1 + 142)]
    d.polygon(gpts, fill=(28, 28, 28))
    for k in range(1, 12):
        f = k / 12
        a = (gpts[0][0] + (gpts[3][0] - gpts[0][0]) * f + 6, gpts[0][1] + (gpts[3][1] - gpts[0][1]) * f)
        b = (gpts[1][0] + (gpts[2][0] - gpts[1][0]) * f - 6, gpts[1][1] + (gpts[2][1] - gpts[1][1]) * f)
        d.line([a, b], fill=(120, 122, 118), width=5)
        d.line([(a[0], a[1] + 4), (b[0], b[1] + 4)], fill=(55, 55, 54), width=2)
    d.line(gpts + [gpts[0]], fill=(90, 92, 90), width=7)
    d.ellipse([x0 - 4, y1 + 4, x0 + 12, y1 + 20], fill=(150, 150, 150))   # hinge
    # rust drips under vent
    for k in range(8):
        xr = x0 + 70 + k * 18
        d.line([(xr + 40, y1 + 14), (xr + 40 + r.uniform(-3, 3), y1 + 14 + r.uniform(15, 60))], fill=(70, 45, 30), width=2)
    alb = np.concatenate([np.asarray(intro, np.float32), np.asarray(img, np.float32)], 1) / 255.0
    h, w = alb.shape[:2]
    # global grime overlay
    grime = fbm(h, w, 5, 12, 9)
    alb *= (0.75 + 0.45 * grime)[..., None]
    return alb.astype(np.float32)


def build_door():
    h, w = DOOR_H, DOOR_W
    n = fbm(h, w, 6, 5, 21)
    n2 = fbm(h, w, 5, 25, 22)
    rust = np.clip((n - 0.42) * 3.0 + (n2 - 0.5), 0, 1)[..., None]
    steel = np.array([0.30, 0.31, 0.32])
    rustc = np.array([0.42, 0.22, 0.12])
    alb = steel * (1 - rust) + rustc * rust
    alb = alb * (0.7 + 0.5 * n2[..., None])
    img = Image.fromarray((np.clip(alb, 0, 1) * 255).astype(np.uint8))
    d = ImageDraw.Draw(img)
    d.rectangle([0, 0, w - 1, h - 1], outline=(25, 22, 20), width=10)
    for y in (300, 520):
        d.rectangle([12, y, w - 12, y + 24], fill=(70, 52, 40))
        d.line([(12, y + 24), (w - 12, y + 24)], fill=(25, 20, 16), width=4)
    for x in range(26, w, 40):
        for y in (22, h - 22, 312, 532):
            d.ellipse([x - 6, y - 6, x + 6, y + 6], fill=(105, 90, 80), outline=(30, 25, 20))
    for y in range(60, h - 40, 60):
        for x in (22, w - 22):
            d.ellipse([x - 6, y - 6, x + 6, y + 6], fill=(105, 90, 80), outline=(30, 25, 20))
    # wheel handle
    cx, cy = w // 2, 420
    d.ellipse([cx - 70, cy - 70, cx + 70, cy + 70], outline=(130, 120, 110), width=12)
    for a in range(0, 360, 60):
        d.line([(cx, cy), (cx + 70 * math.cos(math.radians(a)), cy + 70 * math.sin(math.radians(a)))], fill=(120, 110, 100), width=10)
    d.ellipse([cx - 16, cy - 16, cx + 16, cy + 16], fill=(90, 80, 70))
    # window frame
    d.rectangle([WIN_X - 14, WIN_Y - 14, WIN_X + WIN_W + 14, WIN_Y + WIN_H + 14], fill=(40, 36, 33))
    for x in range(WIN_X - 7, WIN_X + WIN_W + 12, 22):
        for y in (WIN_Y - 7, WIN_Y + WIN_H + 7):
            d.ellipse([x - 4, y - 4, x + 4, y + 4], fill=(110, 100, 90))
    a = np.asarray(img, np.float32) / 255.0
    return a.astype(np.float32)


def build_hand():
    W_, H_ = 520, 820
    img = Image.new("RGBA", (W_, H_), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    skin = (182, 186, 168, 255)
    dark = (96, 92, 82, 255)
    # tattered sleeve / forearm from the shaft (top)
    d.polygon([(195, 0), (325, 0), (318, 320), (205, 320)], fill=(160, 165, 148, 255))
    rag = [(178, 0), (342, 0), (340, 150)]
    rr = np.random.default_rng(8)
    for k in range(9):
        x = 340 - (k + 1) * 160 / 9
        rag.append((x, 150 + rr.uniform(-10, 70) * (1 if k % 2 else 0.3)))
    rag.append((180, 140))
    d.polygon(rag, fill=(38, 34, 30, 255))
    # palm
    d.ellipse([150, 280, 370, 520], fill=skin)
    # fingers: (base x, base y, angle deg, length)
    fingers = [(178, 470, 112, 250), (225, 500, 98, 300), (282, 502, 84, 310), (334, 478, 68, 255)]
    for bx, by, ang, ln in fingers:
        a = math.radians(ang)
        pts = [(bx, by)]
        for k in range(1, 4):
            bend = math.radians(6 * k)
            pts.append((pts[-1][0] + math.cos(a + bend * (1 if ang < 90 else -1)) * ln / 3,
                        pts[-1][1] + math.sin(a + bend * (1 if ang < 90 else -1)) * ln / 3))
        for k in range(3):
            wdt = 40 - k * 8
            d.line([pts[k], pts[k + 1]], fill=skin, width=wdt)
            d.ellipse([pts[k + 1][0] - wdt / 2, pts[k + 1][1] - wdt / 2, pts[k + 1][0] + wdt / 2, pts[k + 1][1] + wdt / 2], fill=skin)
        tx, ty = pts[-1]
        d.ellipse([tx - 11, ty - 4, tx + 11, ty + 18], fill=(70, 62, 48, 255))   # cracked nail
        for k in (1, 2):
            jx, jy = pts[k]
            d.arc([jx - 16, jy - 8, jx + 16, jy + 8], 200, 340, fill=dark, width=3)
    # thumb
    d.line([(345, 390), (420, 440), (470, 500)], fill=skin, width=44)
    d.ellipse([450, 480, 492, 522], fill=skin)
    d.ellipse([462, 500, 486, 524], fill=(70, 62, 48, 255))
    a = np.asarray(img, np.float32) / 255.0
    rgb, al = a[..., :3], a[..., 3:]
    n = fbm(H_, W_, 6, 8, 31)
    n2 = fbm(H_, W_, 4, 30, 32)
    rot = np.clip((n - 0.55) * 4, 0, 1)[..., None]
    rgb = rgb * (0.78 + 0.4 * n2[..., None])
    rgb = rgb * (1 - rot) + np.array([0.33, 0.30, 0.24]) * rot
    # veins
    vimg = Image.new("L", (W_, H_), 0)
    vd = ImageDraw.Draw(vimg)
    r = np.random.default_rng(5)
    for _ in range(18):
        x, y = r.uniform(170, 350), r.uniform(150, 480)
        pts = [(x, y)]
        for _ in range(8):
            x += r.normal(0, 8); y += r.uniform(6, 16)
            pts.append((x, y))
        vd.line(pts, fill=200, width=3)
    vimg = vimg.filter(ImageFilter.GaussianBlur(1.2))
    v = (np.asarray(vimg, np.float32) / 255.0)[..., None]
    rgb = rgb * (1 - 0.5 * v) + np.array([0.28, 0.24, 0.32]) * 0.5 * v
    ab = np.asarray(Image.fromarray((al[..., 0] * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(14)), np.float32)[..., None] / 255.0
    rgb = rgb * (0.35 + 0.65 * np.clip((ab - 0.35) * 2.2, 0, 1))      # rounded volume, darker edges
    fade = np.clip(np.linspace(-0.3, 1.6, H_), 0, 1)[:, None, None]
    al = al * fade                          # arm dissolves into the dark shaft
    rgb = rgb * 0.72
    out = np.concatenate([rgb, al], -1)
    im = Image.fromarray((np.clip(out, 0, 1) * 255).astype(np.uint8), "RGBA").filter(ImageFilter.GaussianBlur(1.0))
    return im


print("building world...", file=sys.stderr)
WORLD = build_world()
DOOR = build_door()
HAND = build_hand()
# shift room coordinates right of the intro area
DOOR_X += OX
LAMP = (LAMP[0] + OX, LAMP[1])
VENT = (VENT[0] + OX, VENT[1])
WW += OX
LAMPS = [LAMP2, LAMP]
MESH = np.zeros((WIN_H, WIN_W), bool)
MESH[::16, :] = True
MESH[:, ::16] = True
MESH[1::16, :] = True

# ----------------------------------------------------------------------------------- events
BANGS = []
t = START[FOUND] + 0.45
while t < START[SIL] - 0.15:
    BANGS.append(t)
    if rng.random() < 0.3:
        BANGS.append(t + 0.16)
    gap = rng.uniform(0.38, 0.75) if t < START[GLASS] else rng.uniform(0.28, 0.5)
    t += gap
BANGS.append(START[SIL] - 0.12)                       # last, loudest bang right before silence
BANGS = sorted(set(round(b, 3) for b in BANGS if b < START[SIL]))
BANG_ZOMBIE = [int(rng.integers(0, 3)) for _ in BANGS]
THUD = START[OUTSIDE] + 1.15          # first distant hit, before anyone is seen


def bang_energy(t, decay=7.0):
    e = 0.0
    for b in BANGS + [THUD]:
        if b <= t < b + 1.0:
            e += math.exp(-(t - b) * decay)
    return e


# ----------------------------------------------------------------------------------- camera
KEYS = [  # t, cx, cy, zoom
    (0.0, 300, 640, 1.35),                                   # tally marks on the wall
    (START[DEAD] - 0.3, 330, 650, 1.28),
    (START[DEAD] + 2.2, 300, 780, 1.05),                    # down to the cot
    (START[BUNKER] + 0.3, 330, 760, 1.0),
    (START[RADIO] - 0.2, 720, 720, 1.0),                    # photo + radio
    (START[RADIO] + 0.6, 790, 800, 1.45),                   # push in on the radio
    (START[OUTSIDE] + 1.25, 780, 790, 1.4),
    (START[OUTSIDE] + 2.3, OX + 300, 560, 0.95),            # whip to the door
    (START[SIL], OX + 300, 545, 1.08),
    (START[FLASH] + 0.6, OX + 300, 545, 1.12),
    (START[SUP], OX + 960, 740, 1.05),
    (START[LOCK] - 0.2, OX + 1080, 730, 1.07),
    (START[LOCK] + 0.6, OX + 1470, 820, 1.02),
    (START[SCRATCH] + 0.4, OX + 1420, 760, 1.04),
    (START[SCRATCH] + 1.4, OX + 1250, 700, 1.06),           # where is that sound?
    (START[SCRATCH] + 2.4, OX + 1360, 640, 1.06),
    (START[ABOVE] + 0.5, OX + 1300, 600, 1.05),
    (START[ABOVE] + 2.2, OX + 1330, 370, 1.05),             # tilt up to the ceiling pipe
    (START[OPEN_S] + 0.9, OX + 1690, 560, 1.06),            # beam lands on the vent
    (START[NEVER], OX + 1690, 530, 1.12),
    (START[INSIDE], OX + 1690, 500, 1.3),
    (START[HERE], OX + 1690, 480, 1.55),
    (START[HERE] + 1.4, OX + 1690, 470, 1.85),
    (TOTAL, OX + 1690, 470, 1.85),
]


def camera(t):
    for i in range(len(KEYS) - 1):
        t0, *a = KEYS[i]
        t1, *b = KEYS[i + 1]
        if t0 <= t <= t1:
            f = smooth((t - t0) / (t1 - t0))
            cx, cy, z = [a[k] + (b[k] - a[k]) * f for k in range(3)]
            break
    else:
        _, cx, cy, z = KEYS[-1]
    # handheld tremble
    amp = 1.0
    if t < START[FOUND]:
        amp = 0.7          # tired, calm
    elif t < START[SIL]:
        amp = 1.4
    elif t < START[FLASH]:
        amp = 0.9          # holding breath
    elif START[SCRATCH] < t < START[OPEN_S]:
        amp = 1.25
    elif START[OPEN_S] + 0.9 < t < START[HERE]:
        amp = 0.55         # flashlight freezes on vent
    if t > START[HERE] + 1.0:
        amp = 9.0          # panic
    s = (math.sin(t * 2.1 + 1) * 0.6 + math.sin(t * 3.7 + 2) * 0.3 + math.sin(t * 7.9) * 0.15 + math.sin(t * 13.3 + 4) * 0.08)
    s2 = (math.sin(t * 1.7 + 3) * 0.6 + math.sin(t * 4.3 + 1) * 0.3 + math.sin(t * 9.1 + 2) * 0.15 + math.sin(t * 15.1) * 0.08)
    e = bang_energy(t, 9.0)
    jx = s * 6 * amp + e * 9 * math.sin(t * 90)
    jy = s2 * 6 * amp + e * 12 * math.sin(t * 77 + 1)
    rot = math.radians(s * 0.8 * min(amp, 3) + e * 0.9 * math.sin(t * 60))
    if t > START[HERE] + 1.0:   # violent whip
        k = t - START[HERE] - 1.0
        jx += math.sin(k * 31) * 35 + math.sin(k * 17) * 45
        jy += math.sin(k * 23 + 1) * 50 + k * 90
        rot += math.radians(math.sin(k * 19) * 10)
    return cx + jx, cy + jy, z, rot


# ----------------------------------------------------------------------------------- lighting
def red_level(t):
    """Emergency red light intensity."""
    if t < 0.0:
        return 0.0
    if t < START[SIL] + 2.0:
        base = 1.0
        if START[RADIO] + 1.6 < t < START[RADIO] + 1.75:
            base = 0.45     # the lights stutter
        base -= 0.35 * min(1.0, bang_energy(t, 18.0))     # dips on impact
        base *= 0.92 + 0.08 * math.sin(t * 37) * math.sin(t * 11)
        return base
    k = t - (START[SIL] + 2.0)
    seq = [(0.0, 1.0), (0.12, 0.1), (0.2, 0.9), (0.34, 0.05), (0.5, 0.6), (0.56, 0.0)]
    v = 0.0
    for tt, vv in seq:
        if k >= tt:
            v = vv
    return v


def dial_level(t):
    """Radio dial glow: alive, then it fades out ("went quiet")."""
    if t > START[SIL]:
        return 0.0
    v = 0.8 + 0.2 * math.sin(t * 23) * math.sin(t * 7)
    k = t - (START[RADIO] + 1.2)
    if k > 0:
        v *= max(0.0, 1 - k / 1.3) * (0.3 if int(k * 14) % 3 == 0 else 1)
    return max(v, 0.06) if t < START[OUTSIDE] else 0.06


def flash_level(t):
    on = START[FLASH] + 0.25
    if t < on:
        return 0.0
    k = t - on
    if k < 0.25:
        return [0.0, 0.8, 0.1, 1.0, 0.3, 1.0][min(5, int(k / 0.045))]
    v = 1.0
    if START[HERE] + 1.0 < t:
        v = 1.0 if math.sin(t * 45) > -0.6 else 0.35       # panic flicker
    return v


def beam_screen(t, cam_prev, cam_now):
    cx = RW / 2 + math.sin(t * 1.3) * 18 + math.sin(t * 3.1) * 8
    cy = RH / 2 + 40 + math.sin(t * 1.1 + 2) * 16
    if START[SUP] < t < START[OPEN_S] + 0.9:      # scanning: beam leads the pan
        cx += (cam_now[0] - cam_prev[0]) * FPS * 0.12
        cy += math.sin(t * 2.4) * 40
    if START[SCRATCH] < t < START[ABOVE]:          # nervous darting
        cx += math.sin(t * 5.3) * 70
        cy += math.sin(t * 4.1 + 1) * 50
    if START[OPEN_S] + 0.9 <= t < START[HERE] + 1.0:   # frozen on the vent
        cx = RW / 2 + math.sin(t * 9) * 2.5
        cy = RH / 2 - 10 + math.sin(t * 7) * 2.5
    if t >= START[HERE] + 1.0:
        k = t - START[HERE] - 1.0
        cx += math.sin(k * 25) * 220
        cy += math.cos(k * 19) * 260
    return cx, cy


# ----------------------------------------------------------------------------------- dynamic pieces
def window_content(t):
    """120x95 view through the reinforced glass (emissive)."""
    S = 2
    w, h = WIN_W * S, WIN_H * S
    yy = np.linspace(0, 1, h)[:, None]
    bg = np.array([0.30, 0.34, 0.31]) * (1.15 - 0.6 * yy)[..., None] * np.ones((1, w, 1))
    img = Image.fromarray((np.clip(bg, 0, 1) * 255).astype(np.uint8))
    d = ImageDraw.Draw(img)
    present = 1.0
    if t < START[FOUND] + 0.35:
        present = 0.0
        k = (t - START[OUTSIDE] - 2.2) / 1.3
        if 0 < k < 1:                     # something walks past the glass
            x = (-0.4 + 1.8 * k) * w
            d.ellipse([x - 26, h * 0.45, x + 26, h * 0.45 + 64], fill=(10, 11, 10))
            d.ellipse([x - 62, h * 0.45 + 50, x + 62, h * 1.3], fill=(10, 11, 10))
    elif t > START[SIL]:
        present = 1.0 - smooth((t - START[SIL] - 0.5) / 1.2)   # they withdraw in silence
    if present > 0.01:
        zs = [(-0.05, 0.9, 1.1), (0.45, 1.3, 0.95), (0.95, 0.7, 1.15)]
        for zi, (bx, sp, sc) in enumerate(zs):
            e = 0.0
            for b, zid in zip(BANGS, BANG_ZOMBIE):
                if zid == zi and b <= t < b + 0.6:
                    e = max(e, math.exp(-(t - b) * 6))
            x = (bx + 0.12 * math.sin(t * sp + zi)) * w
            dy = (1 - present) * h * 1.2
            hs = 0.55 * w * sc * (1 + 0.25 * e)
            hx, hy = x, h * 0.55 + dy - e * 10
            col = (8, 9, 8)
            d.ellipse([hx - hs * 0.38, hy - hs * 0.5, hx + hs * 0.38, hy + hs * 0.45], fill=col)
            d.ellipse([hx - hs * 0.9, hy + hs * 0.35, hx + hs * 0.9, hy + hs * 1.6], fill=col)
            if e > 0.15:   # palm slapping the glass
                px = hx + (0.5 if zi != 2 else -0.5) * hs * 0.8
                py = hy - hs * 0.1
                ps = hs * 0.33 * (1 + 0.3 * e)
                d.ellipse([px - ps, py - ps * 0.8, px + ps, py + ps], fill=(4, 4, 4))
                for f in range(4):
                    fx = px - ps * 0.75 + f * ps * 0.5
                    d.line([(fx, py - ps * 0.5), (fx + (f - 1.5) * 4, py - ps * 2.0)], fill=(4, 4, 4), width=int(ps * 0.32))
    # crack appears in scene 3 (glass)
    if t > START[GLASS] + 1.3:
        cx, cy = w * 0.62, h * 0.4
        r = np.random.default_rng(3)
        for k in range(7):
            a = k * 0.9 + 0.3
            pts = [(cx, cy)]
            for _ in range(5):
                a += r.normal(0, 0.3)
                pts.append((pts[-1][0] + math.cos(a) * 18, pts[-1][1] + math.sin(a) * 18))
            d.line(pts, fill=(200, 205, 200), width=2)
    a = np.asarray(img, np.float32) / 255.0
    a = np.asarray(Image.fromarray((a * 255).astype(np.uint8)).resize((WIN_W, WIN_H), Image.BILINEAR), np.float32) / 255.0
    return a


MOTES = np.stack([rng.uniform(0, WW, 2600), rng.uniform(260, 1150, 2600), rng.uniform(0, 6.28, 2600), rng.uniform(0.4, 1.0, 2600)], 1)
DUST = []
for b in BANGS:
    n = 70
    DUST.append((b, rng.uniform(DOOR_X - 90, DOOR_X + 430, n), rng.uniform(300, 330, n), rng.uniform(40, 220, n), rng.uniform(-20, 20, n)))
DUST.append((THUD, rng.uniform(400, 1300, 160), rng.uniform(300, 330, 160), rng.uniform(40, 220, 160), rng.uniform(-20, 20, 160)))
for k in range(10):     # grit trickling from the ceiling while it scratches
    tt_ = START[SCRATCH] + k * 0.55
    DUST.append((tt_, rng.uniform(VENT[0] - 420, VENT[0] - 60, 25), rng.uniform(300, 320, 25), rng.uniform(30, 90, 25), rng.uniform(-8, 8, 25)))


def get_crop(x0, y0, cw, ch):
    out = np.zeros((ch, cw, 3), np.float32)
    sx0, sy0 = max(0, x0), max(0, y0)
    sx1, sy1 = min(WW, x0 + cw), min(WH, y0 + ch)
    if sx1 > sx0 and sy1 > sy0:
        out[sy0 - y0:sy1 - y0, sx0 - x0:sx1 - x0] = WORLD[sy0:sy1, sx0:sx1]
    return out


def paste(dst, src, x, y, alpha=None):
    """Paste src (h,w,3) onto dst at integer x,y (crop coordinates)."""
    h, w = src.shape[:2]
    H, W = dst.shape[:2]
    ax0, ay0 = max(0, x), max(0, y)
    ax1, ay1 = min(W, x + w), min(H, y + h)
    if ax1 <= ax0 or ay1 <= ay0:
        return
    s = src[ay0 - y:ay1 - y, ax0 - x:ax1 - x]
    if alpha is None:
        dst[ay0:ay1, ax0:ax1] = s
    else:
        a = alpha[ay0 - y:ay1 - y, ax0 - x:ax1 - x]
        dst[ay0:ay1, ax0:ax1] = dst[ay0:ay1, ax0:ax1] * (1 - a) + s * a


# ----------------------------------------------------------------------------------- frame
_prev_cam = None


def render_scene(t):
    global _prev_cam
    cx, cy, z, rot = camera(t)
    pc = _prev_cam or (cx, cy)
    _prev_cam = (cx, cy)
    half = math.hypot(RW, RH) / (2 * z) + 8
    x0, y0 = int(cx - half), int(cy - half)
    cw = ch = int(2 * half)
    alb = get_crop(x0, y0, cw, ch)
    yy, xx = np.mgrid[0:ch, 0:cw].astype(np.float32)
    X, Y = xx + x0, yy + y0

    # ---- door (shakes on impact)
    e = bang_energy(t, 10.0)
    dox = int(round(e * 5 * math.sin(t * 83)))
    doy = int(round(e * 3 * math.sin(t * 61 + 1)))
    door = DOOR.copy()
    dx, dy = DOOR_X + dox - x0, DOOR_Y + doy - y0
    if -DOOR_W < dx < cw and -DOOR_H < dy < ch:
        paste(alb, door, dx, dy)

    # ---- dust motes (lit only where light falls)
    mx = MOTES[:, 0] + np.sin(t * 0.3 + MOTES[:, 2]) * 30
    my = MOTES[:, 1] + ((t * 14 * MOTES[:, 3]) % 900)
    my = np.where(my > 1150, my - 890, my)
    pts = [(mx, my, MOTES[:, 3] * 1.6)]
    for (b, px, py, vy, vx) in DUST:
        if b <= t < b + 4:
            k = t - b
            pts.append((px + vx * k + dox, py + vy * k + 140 * k * k, np.full(px.shape, 2.2)))
    for px, py, br in pts:
        ix, iy = (px - x0).astype(int), (py - y0).astype(int)
        m = (ix >= 0) & (iy >= 0) & (ix < cw - 1) & (iy < ch - 1)
        ix, iy, br = ix[m], iy[m], br[m]
        alb[iy, ix] = np.maximum(alb[iy, ix], br[:, None])
        alb[iy + 1, ix] = np.maximum(alb[iy + 1, ix], br[:, None] * 0.6)
    # falling grit streams from ceiling during banging
    if t < START[SIL] + 0.6:
        for k, sx in enumerate((DOOR_X + 20, DOOR_X + 250, DOOR_X + 340)):
            amt = min(1.0, bang_energy(t, 2.0)) * (0.6 + 0.4 * math.sin(k + t))
            if amt > 0.05:
                c = int(sx - x0)
                if 0 <= c < cw - 2:
                    r0 = max(0, 300 - y0)
                    col = (np.random.default_rng(int(t * 30) + k).random(ch - r0) < 0.25 * amt)
                    alb[r0:, c][col] = 1.2

    # ---- hand + eyes (vent)
    vx, vy = VENT
    hand_t = t - (START[HERE] + 0.15)
    if hand_t > 0:
        s = 0.2 + 0.75 * ease_out(hand_t / 0.6)
        if hand_t > 0.85:
            s += 1.1 * ease_out((hand_t - 0.85) / 0.35) + 0.6 * max(0, hand_t - 1.2)
        hw, hh = int(HAND.width * s * 0.42), int(HAND.height * s * 0.42)
        him = HAND.resize((max(2, hw), max(2, hh)), Image.BILINEAR)
        ha = np.asarray(him, np.float32) / 255.0
        hx = int(vx - hw / 2 - x0 + math.sin(t * 13) * 6 * s)
        hy = int(vy - 20 - y0 - hh * 0.18)
        paste(alb, ha[..., :3] * 1.15, hx, hy, ha[..., 3:])

    # ---- light
    L = np.zeros_like(alb) + np.array([0.012, 0.013, 0.016], np.float32)
    rl = red_level(t)
    if rl > 0:
        red = np.array([1.0, 0.10, 0.07], np.float32)
        acc = 0.20
        for (lx_, ly_) in LAMPS:
            d2 = ((X - lx_) ** 2 + (Y - ly_ - 40) ** 2)
            acc = acc + 1.35 * np.exp(-d2 / (2 * 330 ** 2)) + 0.6 * np.exp(-d2 / (2 * 90 ** 2))
        L += red * (rl * acc)[..., None]
    dl = dial_level(t)
    if dl > 0:
        d2 = (X - DIAL[0]) ** 2 + (Y - DIAL[1]) ** 2
        L += np.array([1.0, 0.62, 0.25], np.float32) * (dl * 0.9 * np.exp(-d2 / (2 * 120 ** 2)))[..., None]
    fl = flash_level(t)
    bx, by = beam_screen(t, pc, (cx, cy))
    if fl > 0:
        # screen -> world
        ddx, ddy = bx - RW / 2, by - RH / 2
        c, s_ = math.cos(rot), math.sin(rot)
        wx = cx + (c * ddx - s_ * ddy) / z
        wy = cy + (s_ * ddx + c * ddy) / z
        d2 = (X - wx) ** 2 + (Y - wy) ** 2
        sig = 125 / z
        beam = 1.75 * np.exp(-d2 / (2 * sig ** 2)) + 0.38 * np.exp(-d2 / (2 * (sig * 2.6) ** 2)) + 0.05
        ring = 0.18 * np.exp(-((np.sqrt(d2) - sig * 1.5) ** 2) / (2 * (sig * 0.18) ** 2))
        L += np.array([1.0, 0.93, 0.80], np.float32) * (fl * (beam + ring))[..., None]
    img = alb * L

    # ---- emissive: window, lamp glow, eyes
    wx0, wy0 = DOOR_X + dox + WIN_X - x0, DOOR_Y + doy + WIN_Y - y0
    if -WIN_W < wx0 < cw and -WIN_H < wy0 < ch:
        wc = window_content(t)
        brightness = 0.9 if t < START[FLASH] + 0.2 else 0.25
        wc = wc * brightness + np.array([0.25, 0.02, 0.02]) * rl * 0.35
        mesh = np.where(MESH[..., None], 0.05, 1.0)
        paste(img, wc * mesh, wx0, wy0)
    if rl > 0:
        for (lx_, ly_) in LAMPS:
            d2 = (X - lx_) ** 2 + (Y - ly_) ** 2
            img += np.array([1.0, 0.18, 0.12], np.float32) * (rl * (1.2 * np.exp(-d2 / (2 * 22 ** 2)) + 0.35 * np.exp(-d2 / (2 * 70 ** 2))))[..., None]
    if dl > 0:
        d2 = ((X - DIAL[0]) / 2.2) ** 2 + (Y - DIAL[1]) ** 2
        img += np.array([1.0, 0.65, 0.25], np.float32) * (dl * (0.9 * np.exp(-d2 / (2 * 16 ** 2))))[..., None]
    eyes_on = START[INSIDE] + 0.45
    if t > eyes_on and t < START[HERE] + 1.0:
        k = t - eyes_on
        lvl = min(1.0, k / 0.35)
        if 1.35 < k < 1.47:
            lvl = 0.0          # blink
        ex = vx - x0 + math.sin(t * 0.8) * 4
        ey = vy - y0 + 2
        for sx in (-17, 17):
            d2 = (xx - (ex + sx)) ** 2 + (yy - ey) ** 2
            img += np.array([1.0, 0.86, 0.35], np.float32) * (lvl * (2.2 * np.exp(-d2 / (2 * 3.2 ** 2)) + 0.45 * np.exp(-d2 / (2 * 12 ** 2))))[..., None]

    img = img / (1 + 0.25 * img) * 1.12
    u8 = (np.clip(img, 0, 1) ** (1 / 1.05) * 255).astype(np.uint8)
    pil = Image.fromarray(u8)
    # camera transform
    c, s_ = math.cos(rot), math.sin(rot)
    a, b_ = c / z, -s_ / z
    d_, e_ = s_ / z, c / z
    cc = cx - x0 - (a * RW / 2 + b_ * RH / 2)
    ff = cy - y0 - (d_ * RW / 2 + e_ * RH / 2)
    return pil.transform((RW, RH), Image.AFFINE, (a, b_, cc, d_, e_, ff), resample=Image.BILINEAR)


# ----------------------------------------------------------------------------------- post + HUD + captions
VIGNETTE = None
_prev_frame = None


def post(pil, t):
    global VIGNETTE, _prev_frame
    a = np.asarray(pil, np.float32) / 255.0
    if VIGNETTE is None:
        yy, xx = np.mgrid[0:RH, 0:RW].astype(np.float32)
        r = np.sqrt(((xx - RW / 2) / (RW / 2)) ** 2 * 0.8 + ((yy - RH / 2) / (RH / 2)) ** 2)
        VIGNETTE = np.clip(1.15 - 0.55 * r ** 2, 0.15, 1)[..., None]
    a = a * VIGNETTE
    # chromatic aberration (lens fringe)
    a[..., 0] = np.roll(a[..., 0], 1, 1)
    a[..., 2] = np.roll(a[..., 2], -1, 1)
    # motion blur / phone smear
    if _prev_frame is not None:
        mix = 0.55 if t > START[HERE] + 1.0 else 0.28
        a = a * (1 - mix) + _prev_frame * mix
    _prev_frame = a.copy()
    # sensor noise
    r = np.random.default_rng(int(t * 1000))
    noise = r.normal(0, 0.035, (RH // 2, RW // 2)).astype(np.float32)
    noise = np.asarray(Image.fromarray(((noise + 0.5) * 255).clip(0, 255).astype(np.uint8)).resize((RW, RH), Image.BILINEAR), np.float32) / 255 - 0.5
    a = a + noise[..., None] * (0.6 + 0.8 * (1 - a.mean(-1, keepdims=True)))
    # panic glitch: horizontal tearing + exposure spikes
    if START[HERE] + 1.0 < t < BLACK_AT:
        for _ in range(6):
            y0 = int(r.integers(0, RH - 60)); hgt = int(r.integers(10, 60))
            a[y0:y0 + hgt] = np.roll(a[y0:y0 + hgt], int(r.integers(-60, 60)), 1)
        if r.random() < 0.25:
            a = a * 1.8
    img = Image.fromarray((np.clip(a, 0, 1) * 255).astype(np.uint8)).resize((OW, OH), Image.BICUBIC)
    return img


_font_cache = {}


def font(sz):
    if sz not in _font_cache:
        _font_cache[sz] = ImageFont.truetype(FONT, sz)
    return _font_cache[sz]


def layout(words, maxw=960, start=150):
    sz = start
    while sz > 60:
        f = font(sz)
        space = f.getlength(" ")
        lines, cur, cw = [], [], 0
        for wd in words:
            wl = f.getlength(wd)
            if cur and cw + space + wl > maxw:
                lines.append(cur); cur, cw = [], 0
            cur.append(wd); cw += (space if len(cur) > 1 else 0) + wl
        lines.append(cur)
        if len(lines) <= 3 and all(f.getlength(" ".join(l)) <= maxw for l in lines):
            break
        sz -= 6
    f = font(sz)
    lh = int(sz * 1.12)
    boxes = []
    for li, l in enumerate(lines):
        total = f.getlength(" ".join(l))
        x = (OW - total) / 2
        for wd in l:
            boxes.append((wd, x, li * lh))
            x += f.getlength(wd + " ")
    return f, sz, boxes, len(lines) * lh


def draw_word(canvas, f, sz, word, x, y, color, alpha=1.0, scale=1.0, stroke=None):
    """Render one word into its own layer (white/red fill, black stroke + shadow) and alpha-composite."""
    stroke = stroke or max(6, sz // 14)
    w = int(f.getlength(word)) + stroke * 4 + 20
    h = int(sz * 1.5) + stroke * 4
    lay = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    d = ImageDraw.Draw(lay)
    sh = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    ImageDraw.Draw(sh).text((stroke * 2 + 6, stroke * 2 + 8), word, font=f, fill=BLACK + (200,), stroke_width=stroke + 4, stroke_fill=BLACK + (200,))
    sh = sh.filter(ImageFilter.GaussianBlur(10))
    lay = Image.alpha_composite(sh, lay)
    d = ImageDraw.Draw(lay)
    d.text((stroke * 2, stroke * 2), word, font=f, fill=color + (255,), stroke_width=stroke, stroke_fill=BLACK + (255,))
    if scale != 1.0:
        lay = lay.resize((max(1, int(w * scale)), max(1, int(h * scale))), Image.BICUBIC)
    if alpha < 1.0:
        al = lay.getchannel("A").point(lambda v: int(v * max(0.0, alpha)))
        lay.putalpha(al)
    cx = x + (w - stroke * 4 - 20) / 2
    cy = y + h / 2
    canvas.alpha_composite(lay, (int(cx - lay.width / 2 + stroke * 0), int(cy - lay.height / 2)))


def captions(canvas, t):
    i, k = scene_at(t)
    if t >= BLACK_AT:
        return
    sc = SCRIPT[i]
    words = sc["text"].upper().split()
    keyw = sc["key"].upper()
    f, sz, boxes, block_h = layout(words)
    top = 300
    # darken top area so text stays readable
    grad = Image.new("L", (1, 760))
    for y in range(760):
        grad.putpixel((0, y), int(150 * (1 - y / 760) ** 1.4))
    shade = Image.new("RGBA", (OW, 760), BLACK + (0,))
    shade.putalpha(grad.resize((OW, 760)))
    canvas.alpha_composite(shade, (0, 0))
    r = np.random.default_rng(int(t * 60))
    n = len(boxes)
    for j, (wd, x, y) in enumerate(boxes):
        is_key = keyw in wd.strip(".,!?'").replace("’", "'") or wd.strip(".,!?") == keyw
        col = RED if is_key else WHITE
        X, Y, alpha, scale = x, top + y, 1.0, 1.0
        a = ANIM[i]
        if a == 0:      # words pop in one by one
            p = (k - 0.15 - j * 0.16) / 0.22
            alpha = min(1, max(0, p)); scale = 1.5 - 0.5 * ease_out(p)
            if is_key and k > 1.2:
                scale *= 1 + 0.06 * math.sin(k * 12)
        elif a == 1:    # slams down from above, jolts with every impact
            p = ease_out((k - 0.1) / 0.3)
            Y -= (1 - p) * 260; alpha = min(1, p * 2)
            e = bang_energy(t, 10)
            X += e * 14 * math.sin(t * 80 + j); Y += e * 10 * math.sin(t * 70 + j)
        elif a == 2:    # typewriter letter by letter
            chars_before = sum(len(b[0]) + 1 for b in boxes[:j])
            shown = int((k - 0.1) * 26) - chars_before
            if shown <= 0:
                continue
            wd = wd[:shown]
            e = bang_energy(t, 10)
            X += e * 8 * math.sin(t * 90 + j)
        elif a == 3:    # slow, quiet fade – key word last
            d0 = 0.15 + j * 0.25 + (0.5 if is_key else 0)
            alpha = smooth((k - d0) / 0.7)
            scale = 1.0 + 0.08 * (1 - smooth((k - d0) / 1.5))
        elif a == 4:    # flickers on like a faulty bulb
            on = (k > 0.25 and (k > 0.75 or r.random() < 0.55))
            if not on:
                continue
            if is_key and k > 0.75:
                scale = 1 + 0.04 * math.sin(k * 8)
        elif a == 5:    # each word lands when the beam hits something
            d0 = 0.2 + j * 0.45
            p = (k - d0) / 0.18
            if p <= 0:
                continue
            alpha = min(1, p); scale = 1.25 - 0.25 * ease_out(p)
        elif a == 6:    # slides in from the left, locks into place
            p = ease_out((k - 0.1 - j * 0.07) / 0.35)
            X -= (1 - p) * 900; alpha = min(1, p * 1.5)
            if is_key and k > 0.9:
                X += 6 * math.sin((k - 0.9) * 50) * math.exp(-(k - 0.9) * 6)
        elif a == 7:    # creeping zoom; key word swells
            p = ease_out((k - 0.1 - j * 0.1) / 0.4)
            alpha = min(1, p * 1.5)
            if is_key:
                scale = 0.6 + 0.5 * ease_out((k - 0.8) / 0.8)
                alpha = min(1, max(0, (k - 0.8) / 0.25))
        elif a == 8:    # glitch jitter
            p = (k - 0.1 - j * 0.1) / 0.2
            if p <= 0:
                continue
            if r.random() < 0.3:
                X += r.uniform(-25, 25); Y += r.uniform(-8, 8)
            if r.random() < 0.08:
                continue
        elif a == 9:    # violent shake, grows, cut
            p = ease_out((k - 0.1) / 0.2)
            alpha = min(1, p * 2)
            sh = 4 + (28 if k > 1.15 else 0)
            X += r.uniform(-sh, sh); Y += r.uniform(-sh, sh)
            scale = 0.85 + 0.15 * p + (0.12 if is_key and k > 0.3 else 0)
        elif a == 10:   # shivers up from below, never quite settles
            p = ease_out((k - 0.1 - j * 0.12) / 0.4)
            Y += (1 - p) * 120; alpha = min(1, p * 1.4)
            X += r.uniform(-3, 3); Y += r.uniform(-3, 3)
        elif a == 11:   # sinks in from above (we look up)
            p = ease_out((k - 0.15 - j * 0.15) / 0.6)
            Y -= (1 - p) * 180; alpha = p
        elif a == 12:   # one word at a time, hard cuts; key word pulses
            if k < 0.15 + j * 0.3:
                continue
            if is_key:
                scale = 1.0 + 0.035 * math.sin(k * 10)
        elif a == 13:   # tuning in: jittery static that settles
            p = smooth((k - 0.1 - j * 0.12) / 0.6)
            if p <= 0 or (p < 1 and r.random() < 0.35 * (1 - p)):
                continue
            X += (1 - p) * r.uniform(-40, 40)
        elif a == 14:   # every impact on the door knocks the next word in
            hits = sum(1 for b in BANGS if START[i] <= b <= t)
            if j >= hits + 1:
                continue
            last = max([b for b in BANGS if b <= t] + [START[i]])
            if j == hits:
                q = ease_out((t - last) / 0.15)
                scale = 1.3 - 0.3 * q
        elif a == 15:   # appears and slowly sinks, heavy
            p = smooth((k - 0.1 - j * 0.18) / 0.6)
            alpha = p; Y += 20 * smooth(k / DUR[i]) - (1 - p) * 30
        elif a == 16:   # whole line pushes in slowly
            p = ease_out((k - 0.1) / 0.5)
            alpha = p; scale = 0.82 + 0.18 * p + 0.03 * smooth(k / DUR[i])
            X = OW / 2 + (X + f.getlength(wd) / 2 - OW / 2) * scale - f.getlength(wd) / 2
        elif a == 17:   # whispered: wide tracking that slowly tightens
            p = ease_out((k - 0.1) / 1.4)
            alpha = min(1, (k - 0.1) / 0.5) if k > 0.1 else 0
            cxw = X + f.getlength(wd) / 2
            X += (cxw - OW / 2) * 0.35 * (1 - p)
            if is_key:
                alpha = min(1, max(0, (k - 0.9) / 0.4))
        draw_word(canvas, f, sz, wd, X, Y, col, alpha, scale)


def hud(canvas, t):
    d = ImageDraw.Draw(canvas)
    f = font(46)
    if int(t * 2) % 2 == 0:
        d.ellipse([70, 108, 104, 142], fill=RED + (255,), outline=BLACK + (255,), width=3)
    d.text((118, 96), "REC", font=f, fill=WHITE + (255,), stroke_width=3, stroke_fill=BLACK + (255,))
    secs = int(t) + 2 * 3600 + 13 * 60 + 41   # clip recorded at 02:13:41
    tc = f"{secs // 3600:02d}:{secs // 60 % 60:02d}:{secs % 60:02d}"
    tw = f.getlength(tc)
    d.text((OW - 70 - tw, 96), tc, font=f, fill=WHITE + (255,), stroke_width=3, stroke_fill=BLACK + (255,))
    # viewfinder corners
    L, m = 70, 50
    for (x, y, sx, sy) in [(m, 190, 1, 1), (OW - m, 190, -1, 1), (m, OH - m - 60, 1, -1), (OW - m, OH - m - 60, -1, -1)]:
        d.line([(x, y), (x + L * sx, y)], fill=WHITE + (200,), width=4)
        d.line([(x, y), (x, y + L * sy)], fill=WHITE + (200,), width=4)
    # battery – low
    bx, by = OW - 160, OH - 150
    d.rectangle([bx, by, bx + 80, by + 36], outline=WHITE + (255,), width=4)
    d.rectangle([bx + 80, by + 10, bx + 88, by + 26], fill=WHITE + (255,))
    d.rectangle([bx + 7, by + 7, bx + 20, by + 29], fill=RED + (255,))


def render_frame(t):
    if t >= BLACK_AT:
        return Image.new("RGB", (OW, OH), BLACK)
    base = post(render_scene(t), t).convert("RGBA")
    if t < 0.6:   # camera app starting up
        fade = smooth(t / 0.6)
        base = Image.blend(Image.new("RGBA", base.size, BLACK + (255,)), base, fade)
    hud(base, t)
    captions(base, t)
    return base.convert("RGB")


# ----------------------------------------------------------------------------------- main
if __name__ == "__main__":
    mode = sys.argv[1] if len(sys.argv) > 1 else "stills"
    if mode == "stills":
        os.makedirs(os.path.join(ROOT, "build/stills"), exist_ok=True)
        for i in range(NS):
            tt = START[i] + DUR[i] * 0.8
            _prev_cam = None; _prev_frame = None
            render_scene(tt - 1 / FPS)  # prime previous camera
            _prev_frame = None
            render_frame(tt).save(os.path.join(ROOT, f"build/stills/scene{i + 1:02d}.jpg"), quality=88)
            print("still", i + 1, round(tt, 2), file=sys.stderr)
    elif mode == "at":
        tt = float(sys.argv[2])
        render_frame(tt).save(os.path.join(ROOT, f"build/stills/t_{tt:.2f}.jpg"), quality=88)
    else:
        n = int(round(TOTAL * FPS))
        out = os.path.join(ROOT, "build/video_noaudio.mp4")
        p = subprocess.Popen(["ffmpeg", "-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{OW}x{OH}",
                              "-r", str(FPS), "-i", "-", "-c:v", "libx264", "-preset", "medium", "-crf", "18",
                              "-pix_fmt", "yuv420p", out], stdin=subprocess.PIPE)
        for fi in range(n):
            tt = fi / FPS
            p.stdin.write(render_frame(tt).tobytes())
            if fi % 60 == 0:
                print(f"frame {fi}/{n}", file=sys.stderr)
        p.stdin.close(); p.wait()
        print("done", out, file=sys.stderr)
