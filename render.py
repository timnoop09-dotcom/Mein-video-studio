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
from components import (BG, TEXT, ACCENT, font, layout, draw_word, callout_label, animated_counter, hud, mix, spring,
                        map_pin, distance_line, distance_meter, timeline_bar)

SCRIPT = json.load(open(os.path.join(ROOT, "script.json")))
VO = json.load(open(os.path.join(ROOT, "assets/voice/durations.json")))
NS = len(SCRIPT)
(FEVER, RISE, OUTBREAK, CITY, BUNKER, RADIO, OUTSIDE, FOUND, DOOR_S, GLASS, SIL, FLASH, SUP, LOCK,
 SCRATCH, ABOVE, OPEN_S, NEVER, INSIDE, HERE,
 # part 2
 OUT_, EMPTY, TRACKS, HATCH, BROKEN, CHOICE, TUNNEL, NOTHING, LIGHT, TALKING, RADIO1, DAWN, SURV, KM,
 BREATH, TURN, RUN, END) = range(38)
VO_OFF = [0.4] + [-0.2] * (NS - 1)     # voice start relative to its scene


VO, KEY_IN_VO = [v["dur"] for v in VO], [v["key_t"] for v in VO]    # written by tts.py
KEY_OFF = [VO_OFF[i] + KEY_IN_VO[i] for i in range(NS)]              # audio-first: key word time in scene
DUR = [max(2.5, v + 0.1) for v in VO]
DUR[0] = VO[0] + 0.4
DUR = [max(d, k + 0.8) for d, k in zip(DUR, KEY_OFF)]   # the highlighted word stays on screen
DUR[HERE] = max(4.7, KEY_OFF[HERE] + 0.8)     # cut to black, a long beat of nothing
DUR[RUN] = max(DUR[RUN], 2.6)
DUR[END] = 3.2
START = np.concatenate([[0], np.cumsum(DUR)])[:-1].tolist()
TOTAL = float(sum(DUR))
VO_START = [START[i] + VO_OFF[i] for i in range(NS)]
KEY_T = [START[i] + KEY_OFF[i] for i in range(NS)]


def ev(name):
    """Absolute time of a named story event from script.json."""
    for i, sc in enumerate(SCRIPT):
        if name in sc.get("events", {}):
            return START[i] + sc["events"][name]
    raise KeyError(name)


BLACK_AT = ev("black")            # final cut to black
PANIC = ev("panic")
BLACK2 = ev("black2")             # part 2 ends


def in_panic(t):
    return PANIC < t < BLACK_AT


def is_black(t):
    return BLACK_AT <= t < START[OUT_] or t >= BLACK2
# caption animation per scene (each sentence gets its own)
ANIM = [18, 19, 2, 15, 16, 13, 17, 0, 1, 14, 3, 4, 5, 6, 10, 11, 7, 12, 8, 9,
        18, 3, 10, 6, 12, 16, 17, 5, 7, 0, 2, 4, 19, 13, 15, 8, 9, 3]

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
WW, WH = 2100, 1700
DOOR_X, DOOR_Y, DOOR_W, DOOR_H = 130, 375, 340, 745
WIN_X, WIN_Y, WIN_W, WIN_H = 95, 70, 150, 115          # inside the door leaf
LAMP = (300, 322)
VENT = (1690, 420)                                     # centre of vent opening
VENT_W, VENT_H = 230, 140
OX = 1000                                              # intro area (cot, radio, tally wall) left of the door
TW, MW = 1100, 1100                                    # part 2: tunnel section, radio/map room section
TX, RX = OX + 2100, OX + 2100 + TW                     # world x where they start
TUN_VP = (TX + 550, 760)                               # tunnel vanishing point (its far end)
MAP_YOU, MAP_SAFE = (RX + 290, 780), (RX + 690, 470)   # positions on the wall map
DIAL2, BULB = (RX + 1000, 902), (RX + 960, 470)
LAMP2 = (650, 455)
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
    # newspaper clippings: what happened
    for (px, py, ang, head, sub) in [(110, 318, -3, "FEVER", "SPREADS"), (335, 330, 2.5, "THE DEAD", "WALK")]:
        paper = Image.new("RGBA", (200, 190), (214, 208, 192, 255))
        pd = ImageDraw.Draw(paper)
        pd.text((12, 8), head, font=font(38), fill=(28, 28, 30))
        pd.text((12, 52), sub, font=font(38), fill=(28, 28, 30))
        pd.rectangle([12, 102, 92, 172], fill=(90, 90, 92))
        for ly in range(104, 176, 12):
            pd.rectangle([102, ly, 188, ly + 5], fill=(150, 146, 136))
        pd.rectangle([80, 0, 120, 10], fill=(200, 196, 160))
        paper = paper.rotate(ang, expand=True, resample=Image.BICUBIC)
        img.paste(paper, (px, py), paper)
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


def draw_tunnel(img):
    """Perspective service tunnel (2D): ribs, converging pipes, darkness towards the far end."""
    a = np.asarray(img, np.float32) / 255.0
    h, w = a.shape[:2]
    vx, vy = TUN_VP[0] - TX, TUN_VP[1]
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    rr = np.maximum(np.abs(xx - vx) / 520, np.abs(yy - vy) / 560)
    inside = rr <= 1
    a = np.where(inside[..., None], a * (0.04 + 0.95 * np.clip(rr, 0, 1) ** 1.3)[..., None], a * 0.35)
    im = Image.fromarray((np.clip(a, 0, 1) * 255).astype(np.uint8))
    d = ImageDraw.Draw(im)
    for i in range(16):                                   # ribs with perspective spacing
        sc = 1 / (1 + i * 0.42)
        c = int(40 + 110 * sc)
        d.rectangle([vx - 520 * sc, vy - 560 * sc, vx + 520 * sc, vy + 560 * sc], outline=(c, c, c - 4), width=max(1, int(9 * sc)))
    for (px, py, wd) in [(-520, -430, 26), (-520, -370, 16), (520, -440, 22), (520, 300, 14)]:   # pipes
        far = 0.04
        d.polygon([(vx + px, vy + py - wd / 2), (vx + px * far, vy + py * far - 1), (vx + px * far, vy + py * far + 1), (vx + px, vy + py + wd / 2)], fill=(105, 106, 104))
    for i in range(10):                                   # rails / floor lines
        x0 = vx + (-300 + i * 66)
        d.line([(x0, vy + 560), (vx + (x0 - vx) * 0.04, vy + 560 * 0.04)], fill=(60, 60, 58), width=2)
    d.rectangle([0, 0, w, vy - 560], fill=(30, 30, 29))
    d.rectangle([0, vy + 560, w, h], fill=(24, 24, 23))
    return im


def draw_maproom(img):
    """Small radio room: survivors' wall map, crate with a radio, a hanging bulb."""
    d = ImageDraw.Draw(img)
    mx0, my0, mx1, my1 = 180, 360, 820, 880
    d.rectangle([mx0 + 8, my0 + 10, mx1 + 8, my1 + 10], fill=(40, 40, 40))
    d.rectangle([mx0, my0, mx1, my1], fill=(206, 202, 188))
    r = np.random.default_rng(23)
    for i in range(7):                                     # city blocks (bottom left)
        for j in range(5):
            x, y = mx0 + 40 + i * 42, my0 + 300 + j * 38
            d.rectangle([x, y, x + 30, y + 26], fill=(165, 161, 148))
    for _ in range(14):                                    # forest (top left)
        x, y = r.uniform(mx0 + 30, mx0 + 260), r.uniform(my0 + 30, my0 + 200)
        d.ellipse([x - 22, y - 18, x + 22, y + 18], fill=(150, 152, 140))
    river = [(mx0, my0 + 250), (mx0 + 180, my0 + 215), (mx0 + 330, my0 + 150), (mx0 + 470, my0 + 125), (mx1, my0 + 60)]
    d.line(river, fill=(110, 112, 118), width=30, joint="curve")
    d.line([(mx0 + 110, my1), (mx0 + 220, my0 + 330), (mx0 + 420, my0 + 230), (mx0 + 510, my0 + 110), (mx0 + 540, my0 + 20)], fill=(90, 90, 92), width=8)
    d.rectangle([mx0 + 490, my0 + 92, mx0 + 545, my0 + 132], fill=(70, 70, 72))      # the bridge
    d.text((mx0 + 50, my1 - 60), "CITY", font=font(30), fill=(60, 60, 62))
    d.text((mx0 + 330, my0 + 30), "NORTH BRIDGE", font=font(26), fill=(60, 60, 62))
    d.text((mx1 - 52, my1 - 70), "N", font=font(40), fill=(60, 60, 62))
    d.polygon([(mx1 - 38, my1 - 110), (mx1 - 50, my1 - 78), (mx1 - 26, my1 - 78)], fill=(60, 60, 62))
    for (x, y) in [(mx0 + 10, my0 + 10), (mx1 - 10, my0 + 10), (mx0 + 10, my1 - 10), (mx1 - 10, my1 - 10)]:
        d.ellipse([x - 7, y - 7, x + 7, y + 7], fill=(90, 90, 90))
    # crate + radio
    d.rectangle([840, 960, 1080, 1120], fill=(112, 88, 62))
    for y in range(980, 1120, 34):
        d.line([(840, y), (1080, y)], fill=(80, 62, 44), width=4)
    d.rectangle([870, 850, 1060, 960], fill=(60, 56, 46))
    for gx in range(885, 960, 11):
        for gy in range(870, 945, 11):
            d.ellipse([gx, gy, gx + 5, gy + 5], fill=(25, 24, 20))
    d.rectangle([965, 880, 1045, 925], fill=(160, 120, 60))
    d.line([(1050, 852), (1090, 690)], fill=(140, 140, 136), width=4)
    # hanging bulb
    bx, by = BULB[0] - RX, BULB[1]
    d.line([(bx, 0), (bx, by - 22)], fill=(30, 30, 30), width=3)
    d.rectangle([bx - 9, by - 30, bx + 9, by - 16], fill=(60, 60, 60))
    d.ellipse([bx - 16, by - 18, bx + 16, by + 20], fill=(220, 215, 200))


_WORLD_CACHE = os.path.join(ROOT, "build/world_cache.npz")


def build_world(part=1):
    h, w = WH, WW + OX + TW + MW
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
    img = Image.fromarray((np.clip(alb[:, OX:OX + WW], 0, 1) * 255).astype(np.uint8))
    tun = draw_tunnel(Image.fromarray((np.clip(alb[:, OX + WW:OX + WW + TW], 0, 1) * 255).astype(np.uint8)))
    room = Image.fromarray((np.clip(alb[:, OX + WW + TW:], 0, 1) * 255).astype(np.uint8))
    draw_maproom(room)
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
    gpts = [(x0 + 4, y1 + 12), (x0 + 120, y1 + 12), (x0 + 70, y1 + 150), (x0 - 46, y1 + 142)]
    if part == 1:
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
    if part == 2:
        part2_changes(d, x0, y1)
    alb = np.concatenate([np.asarray(intro, np.float32), np.asarray(img, np.float32),
                          np.asarray(tun, np.float32), np.asarray(room, np.float32)], 1) / 255.0
    h, w = alb.shape[:2]
    # global grime overlay
    grime = fbm(h, w, 5, 12, 9)
    alb *= (0.75 + 0.45 * grime)[..., None]
    return alb.astype(np.float32)


def part2_changes(d, vx0, vy1):
    """After the attack (old-room coordinates): hatch forced open, chain broken, grate on the floor, drag tracks."""
    hx0, hy0, hx1, hy1 = 1370, 640, 1590, 1120
    d.rectangle([hx0 - 140, hy0 - 14, hx1 + 14, hy1 + 30], fill=(40, 39, 37))
    d.rectangle([hx0 - 14, hy0 - 14, hx1 + 14, hy1], fill=(24, 23, 22))
    d.rectangle([hx0, hy0, hx1, hy1], fill=(5, 5, 5))
    d.polygon([(hx0, hy0), (hx1, hy0), (hx1 - 55, hy0 + 70), (hx0 + 55, hy0 + 70)], fill=(28, 28, 27))
    d.polygon([(hx0, hy0), (hx0 + 55, hy0 + 70), (hx0 + 55, hy1), (hx0, hy1)], fill=(19, 19, 18))
    d.polygon([(hx1, hy0), (hx1 - 55, hy0 + 70), (hx1 - 55, hy1), (hx1, hy1)], fill=(15, 15, 15))
    d.polygon([(hx0 - 14, hy0 - 6), (hx0 - 130, hy0 + 40), (hx0 - 130, hy1 + 24), (hx0 - 14, hy1)], fill=(84, 70, 60))
    for k in range(4):
        ys = hy0 + 70 + k * 110
        d.line([(hx0 - 14, ys), (hx0 - 130, ys + 34)], fill=(58, 48, 40), width=9)
    for k in range(7):                                    # broken chain dangling from the leaf
        cx, cy = hx0 - 60 + k * 3, hy0 + 260 + k * 18
        d.ellipse([cx - 8, cy - 11, cx + 8, cy + 11], outline=(150, 150, 150), width=4)
    for k in range(9):                                    # links scattered on the floor
        cx, cy = hx0 + 30 + k * 17, 1150 + (k % 3) * 9
        d.ellipse([cx - 10, cy - 6, cx + 10, cy + 6], outline=(140, 140, 138), width=4)
    d.rounded_rectangle([hx0 + 70, 1168, hx0 + 118, 1214], 6, fill=(170, 140, 60))    # padlock on the floor
    d.arc([hx0 + 60, 1140, hx0 + 100, 1184], 160, 330, fill=(160, 160, 160), width=6)
    # the vent grate fell; it now lies on the floor
    g = [(vx0 + 30, 1250), (vx0 + 180, 1238), (vx0 + 210, 1276), (vx0 + 50, 1290)]
    d.polygon(g, fill=(30, 30, 30))
    for k in range(1, 9):
        f = k / 9
        a = (g[0][0] + (g[3][0] - g[0][0]) * f, g[0][1] + (g[3][1] - g[0][1]) * f)
        b = (g[1][0] + (g[2][0] - g[1][0]) * f, g[1][1] + (g[2][1] - g[1][1]) * f)
        d.line([a, b], fill=(118, 120, 116), width=4)
    # drag tracks in the dust: from under the vent to the hatch
    rr = np.random.default_rng(31)
    for k in range(22):
        x = 1700 - k * 11 + rr.uniform(-4, 4)
        y = 1185 + k * 3 + rr.uniform(-3, 3)
        d.ellipse([x - 22, y - 7, x + 22, y + 7], fill=(36, 34, 31))
        if k % 3 == 0:                                    # claw marks
            for c in range(3):
                d.line([(x - 10 + c * 9, y - 18), (x - 16 + c * 9, y + 16)], fill=(28, 27, 25), width=3)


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


def _load_worlds():
    import hashlib, inspect
    src = "".join(inspect.getsource(f) for f in (build_world, draw_intro, draw_tunnel, draw_maproom, part2_changes, fbm))
    key = hashlib.md5(src.encode()).hexdigest()
    if os.path.exists(_WORLD_CACHE):
        z = np.load(_WORLD_CACHE)
        if str(z["key"]) == key:
            return z["w1"], z["w2"]
    print("building world...", file=sys.stderr)
    w1, w2 = build_world(1), build_world(2)
    os.makedirs(os.path.dirname(_WORLD_CACHE), exist_ok=True)
    np.savez(_WORLD_CACHE, key=key, w1=w1.astype(np.float16), w2=w2.astype(np.float16))
    return w1, w2


WORLD, WORLD2 = [w.astype(np.float32) for w in _load_worlds()]
DOOR = build_door()
HAND = build_hand()
# shift room coordinates right of the intro area
DOOR_X += OX
LAMP = (LAMP[0] + OX, LAMP[1])
VENT = (VENT[0] + OX, VENT[1])
WW += OX + TW + MW
LAMPS = [LAMP2, LAMP]
MESH = np.zeros((WIN_H, WIN_W), bool)
MESH[::16, :] = True
MESH[:, ::16] = True
MESH[1::16, :] = True

# ----------------------------------------------------------------------------------- events
BANGS = []
t = ev("first_bang")
while t < START[SIL] - 0.15:
    BANGS.append(t)
    if rng.random() < 0.3:
        BANGS.append(t + 0.16)
    gap = rng.uniform(0.38, 0.75) if t < START[GLASS] else rng.uniform(0.28, 0.5)
    t += gap
BANGS.append(START[SIL] - 0.12)                       # last, loudest bang right before silence
BANGS = sorted(set(round(b, 3) for b in BANGS if b < START[SIL]))
BANG_ZOMBIE = [int(rng.integers(0, 3)) for _ in BANGS]
THUD = ev("thud")                      # first distant hit, before anyone is seen


def bang_energy(t, decay=7.0):
    e = 0.0
    for b in BANGS + [THUD]:
        if b <= t < b + 1.0:
            e += math.exp(-(t - b) * decay)
    return e


# ----------------------------------------------------------------------------------- camera
KEYS = sorted((START[i] + (min(k[0], DUR[i] - 0.05) if i >= OUT_ else k[0]), k[1], k[2], k[3], k[4] if len(k) > 4 else 0.0)
              for i, sc in enumerate(SCRIPT) for k in sc["camera"])
# part 2 uses hard cuts: hold the last framing until the next scene's first key
for i in range(OUT_ + 1, NS):
    cam = SCRIPT[i]["camera"]
    if cam and cam[0][0] == 0:
        prev = max((k for k in KEYS if k[0] < START[i]), key=lambda k: k[0])
        if math.hypot(prev[1] - cam[0][1], prev[2] - cam[0][2]) > 300:
            KEYS.append((START[i] - 1e-3, *prev[1:]))
KEYS.sort()
KEYS.append((TOTAL + 1, *KEYS[-1][1:]))


def project(t, wx, wy):
    """World point -> output pixel position for the camera at time t (for callouts)."""
    cx, cy, z, rot = camera(t)
    dx, dy = wx - cx, wy - cy
    c, s_ = math.cos(rot), math.sin(rot)
    return (RW / 2 + z * (c * dx + s_ * dy)) * OW / RW, (RH / 2 + z * (-s_ * dx + c * dy)) * OH / RH


def camera(t):
    for i in range(len(KEYS) - 1):
        t0, *a = KEYS[i]
        t1, *b = KEYS[i + 1]
        if t0 <= t <= t1:
            f = smooth((t - t0) / (t1 - t0))
            cx, cy, z, roll = [a[k] + (b[k] - a[k]) * f for k in range(4)]
            break
    else:
        _, cx, cy, z, roll = KEYS[-1]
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
    elif START[OUT_] <= t < START[TRACKS]:
        amp = 1.3          # dazed, getting up
    elif START[BREATH] <= t < START[RUN]:
        amp = 0.45         # frozen
    if in_panic(t):
        amp = 9.0          # panic
    s = (math.sin(t * 2.1 + 1) * 0.6 + math.sin(t * 3.7 + 2) * 0.3 + math.sin(t * 7.9) * 0.15 + math.sin(t * 13.3 + 4) * 0.08)
    s2 = (math.sin(t * 1.7 + 3) * 0.6 + math.sin(t * 4.3 + 1) * 0.3 + math.sin(t * 9.1 + 2) * 0.15 + math.sin(t * 15.1) * 0.08)
    e = bang_energy(t, 9.0)
    jx = s * 6 * amp + e * 9 * math.sin(t * 90)
    jy = s2 * 6 * amp + e * 12 * math.sin(t * 77 + 1)
    rot = math.radians(s * 0.8 * min(amp, 3) + e * 0.9 * math.sin(t * 60))
    if in_panic(t):   # violent whip
        k = t - START[HERE] - 1.0
        jx += math.sin(k * 31) * 35 + math.sin(k * 17) * 45
        jy += math.sin(k * 23 + 1) * 50 + k * 90
        rot += math.radians(math.sin(k * 19) * 10)
    if START[TUNNEL] <= t < START[TALKING]:      # walking: soft step bob
        ph = (t - START[TUNNEL]) * 2 * math.pi * 1.0
        jy += abs(math.sin(ph)) * 9 / z * 1.3
        jx += math.sin(ph / 2) * 6 / z
        rot += math.radians(math.sin(ph / 2) * 0.8)
    if START[RUN] <= t:                          # running: hard, fast bounce
        ph = (t - START[RUN]) * 2 * math.pi * 3.1
        jy += abs(math.sin(ph)) * 34 / z
        jx += math.sin(ph / 2) * 26 / z + math.sin(t * 23) * 6
        rot += math.radians(math.sin(ph / 2) * 4)
    rot += math.radians(roll)
    return cx + jx, cy + jy, z, rot


# ----------------------------------------------------------------------------------- lighting
def red_level(t):
    """Emergency red light intensity."""
    if t < 0.0:
        return 0.0
    if t < ev("lights_die"):
        base = 1.0
        if ev("lights_stutter") < t < ev("lights_stutter") + 0.15:
            base = 0.45     # the lights stutter
        base -= 0.35 * min(1.0, bang_energy(t, 18.0))     # dips on impact
        base *= 0.92 + 0.08 * math.sin(t * 37) * math.sin(t * 11)
        return base
    k = t - ev("lights_die")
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
    on = ev("flash_on")
    if t < on:
        return 0.0
    k = t - on
    if k < 0.25:
        return [0.0, 0.8, 0.1, 1.0, 0.3, 1.0][min(5, int(k / 0.045))]
    v = 1.0
    if in_panic(t) or t >= START[RUN]:
        v = 1.0 if math.sin(t * 45) > -0.6 else 0.35       # panic flicker
    k = t - START[OUT_]
    if 0 <= k < 1.0:                                    # it fell; the battery contact flickers
        v *= 0.55 + 0.45 * (math.sin(k * 40) > -0.3)
    return v


def tunnel_light(t):
    """Warm light at the far end of the tunnel (the radio room)."""
    if not (START[LIGHT] <= t < START[TALKING]):
        return 0.0
    k = t - ev("tunnel_light")
    if k < 0:
        return 0.0
    return min(1.0, k / 0.5) * (0.85 + 0.15 * math.sin(t * 17) * math.sin(t * 5))


def room_lamp(t):
    """Hanging bulb in the radio room; it stutters when the breathing starts."""
    if not (START[TALKING] <= t < START[RUN]):
        return 0.0
    v = 0.9 + 0.1 * math.sin(t * 13) * math.sin(t * 3.3)
    k = t - ev("lamp_flicker")
    if k > 0:
        v *= 0.25 if (math.sin(k * 23) * math.sin(k * 7.3) > 0.35) else 1.0
        v *= 1 - 0.35 * smooth(k / 3.0)
    return v


def dial2_level(t):
    if not (START[TALKING] <= t < START[RUN]):
        return 0.0
    return 0.85 + 0.15 * math.sin(t * 29) * math.sin(t * 9)


def shadow_level(t):
    """Someone stands behind him: a head-and-shoulders shadow rises over the map."""
    if not (START[BREATH] <= t < START[RUN]):
        return 0.0, 0.0
    k = t - ev("shadow")
    rise = smooth(k / 1.6)
    grow = smooth((t - ev("shadow_grow")) / 1.6)
    return rise, grow


def beam_screen(t, cam_prev, cam_now):
    cx = RW / 2 + math.sin(t * 1.3) * 18 + math.sin(t * 3.1) * 8
    cy = RH / 2 + 40 + math.sin(t * 1.1 + 2) * 16
    if START[SUP] < t < START[OPEN_S] + 0.9:      # scanning: beam leads the pan
        cx += (cam_now[0] - cam_prev[0]) * FPS * 0.12
        cy += math.sin(t * 2.4) * 40
    if START[SCRATCH] < t < START[ABOVE]:          # nervous darting
        cx += math.sin(t * 5.3) * 70
        cy += math.sin(t * 4.1 + 1) * 50
    if START[OPEN_S] + 0.9 <= t < PANIC:   # frozen on the vent
        cx = RW / 2 + math.sin(t * 9) * 2.5
        cy = RH / 2 - 10 + math.sin(t * 7) * 2.5
    if in_panic(t):
        k = t - START[HERE] - 1.0
        cx += math.sin(k * 25) * 220
        cy += math.cos(k * 19) * 260
    if t >= START[RUN]:
        cx += math.sin(t * 7) * 60
        cy += math.sin(t * 11) * 70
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
        k = (t - ev("shadow_pass")) / 1.3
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


def get_crop(x0, y0, cw, ch, world):
    out = np.zeros((ch, cw, 3), np.float32)
    sx0, sy0 = max(0, x0), max(0, y0)
    sx1, sy1 = min(WW, x0 + cw), min(WH, y0 + ch)
    if sx1 > sx0 and sy1 > sy0:
        out[sy0 - y0:sy1 - y0, sx0 - x0:sx1 - x0] = world[sy0:sy1, sx0:sx1]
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
    alb = get_crop(x0, y0, cw, ch, WORLD2 if t >= START[OUT_] else WORLD)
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
    hand_t = t - ev("hand")
    if hand_t > 0 and t < START[OUT_]:
        s = 0.2 + 0.75 * ease_out(hand_t / 0.6)
        if hand_t > 0.85:
            s += 0.45 * ease_out((hand_t - 0.85) / 0.4) + 0.25 * max(0, hand_t - 1.25)
        hw, hh = int(HAND.width * s * 0.42), int(HAND.height * s * 0.42)
        him = HAND.resize((max(2, hw), max(2, hh)), Image.BILINEAR)
        ha = np.asarray(him, np.float32) / 255.0
        hx = int(vx - hw / 2 - x0 + math.sin(t * 13) * 6 * s)
        hy = int(vy - 20 - y0 - hh * 0.18)
        paste(alb, ha[..., :3] * 1.15, hx, hy, ha[..., 3:])

    # ---- the shadow behind him (darkens the wall/map)
    rise, grow = shadow_level(t)
    if rise > 0:
        sc_ = 1.0 + 0.9 * grow
        hx_, hy_ = MAP_YOU[0] + 230, 1000 - 330 * rise * sc_
        head = ((X - hx_) / (70 * sc_)) ** 2 + ((Y - hy_) / (88 * sc_)) ** 2
        body = ((X - hx_) / (230 * sc_)) ** 2 + ((Y - (hy_ + 300 * sc_)) / (230 * sc_)) ** 2
        neck = (np.abs(X - hx_) < 42 * sc_) & (Y > hy_) & (Y < hy_ + 150 * sc_)
        m = np.clip((1.25 - np.minimum(head, body)) * 3, 0, 1)
        m = np.maximum(m, neck.astype(np.float32))
        alb *= (1 - 0.88 * rise * m)[..., None]

    # ---- light
    L = np.zeros_like(alb) + np.array([0.012, 0.013, 0.016], np.float32)
    rlamp = room_lamp(t)
    if rlamp > 0:
        d2 = (X - BULB[0]) ** 2 + (Y - BULB[1] - 60) ** 2
        L += np.array([1.0, 0.78, 0.5], np.float32) * (rlamp * (0.12 + 0.5 * np.exp(-d2 / (2 * 420 ** 2))))[..., None]
    tl = tunnel_light(t)
    if tl > 0:
        d2 = (X - TUN_VP[0]) ** 2 + (Y - TUN_VP[1]) ** 2
        L += np.array([1.0, 0.75, 0.45], np.float32) * (tl * 0.7 * np.exp(-d2 / (2 * 160 ** 2)))[..., None]
    d2l = dial2_level(t)
    if d2l > 0:
        d2 = (X - DIAL2[0]) ** 2 + (Y - DIAL2[1]) ** 2
        L += np.array([1.0, 0.62, 0.25], np.float32) * (d2l * 0.8 * np.exp(-d2 / (2 * 110 ** 2)))[..., None]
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
    acc = np.zeros(alb.shape[:2], np.float32)      # where the accent colour may appear: light sources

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
            g_ = rl * (1.2 * np.exp(-d2 / (2 * 22 ** 2)) + 0.35 * np.exp(-d2 / (2 * 70 ** 2)))
            img += np.array([1.0, 0.18, 0.12], np.float32) * g_[..., None]
            acc += g_
    if dl > 0:
        d2 = ((X - DIAL[0]) / 2.2) ** 2 + (Y - DIAL[1]) ** 2
        g_ = dl * (0.9 * np.exp(-d2 / (2 * 16 ** 2)))
        img += np.array([1.0, 0.65, 0.25], np.float32) * g_[..., None]
        acc += g_ * 1.4
    if tl > 0:      # the light at the end of the tunnel
        d2 = (X - TUN_VP[0]) ** 2 + (Y - TUN_VP[1]) ** 2
        g_ = tl * (1.6 * np.exp(-d2 / (2 * 9 ** 2)) + 0.5 * np.exp(-d2 / (2 * 30 ** 2)))
        img += np.array([1.0, 0.8, 0.5], np.float32) * g_[..., None]
        acc += g_ * 1.3
    if rlamp > 0:   # bulb
        d2 = (X - BULB[0]) ** 2 + (Y - BULB[1]) ** 2
        g_ = rlamp * (1.4 * np.exp(-d2 / (2 * 16 ** 2)) + 0.3 * np.exp(-d2 / (2 * 60 ** 2)))
        img += np.array([1.0, 0.85, 0.6], np.float32) * g_[..., None]
        acc += g_
    if d2l > 0:     # radio dial
        d2 = ((X - DIAL2[0]) / 2.2) ** 2 + (Y - DIAL2[1]) ** 2
        g_ = d2l * (0.9 * np.exp(-d2 / (2 * 14 ** 2)))
        img += np.array([1.0, 0.65, 0.25], np.float32) * g_[..., None]
        acc += g_ * 1.4
    eyes_on = ev("eyes_on")
    if t > eyes_on and t < PANIC:
        k = t - eyes_on
        lvl = min(1.0, k / 0.35)
        if 1.35 < k < 1.47:
            lvl = 0.0          # blink
        ex = vx - x0 + math.sin(t * 0.8) * 4
        ey = vy - y0 + 2
        for sx in (-17, 17):
            d2 = (xx - (ex + sx)) ** 2 + (yy - ey) ** 2
            g_ = lvl * (2.2 * np.exp(-d2 / (2 * 3.2 ** 2)) + 0.45 * np.exp(-d2 / (2 * 12 ** 2)))
            img += np.array([1.0, 0.86, 0.35], np.float32) * g_[..., None]
            acc += g_ * 1.5

    img = img / (1 + 0.25 * img) * 1.12
    u8 = (np.clip(img, 0, 1) ** (1 / 1.05) * 255).astype(np.uint8)
    pil = Image.fromarray(u8)
    # camera transform
    c, s_ = math.cos(rot), math.sin(rot)
    a, b_ = c / z, -s_ / z
    d_, e_ = s_ / z, c / z
    cc = cx - x0 - (a * RW / 2 + b_ * RH / 2)
    ff = cy - y0 - (d_ * RW / 2 + e_ * RH / 2)
    am = Image.fromarray((np.clip(acc, 0, 1) * 255).astype(np.uint8))
    tr = (a, b_, cc, d_, e_, ff)
    return (pil.transform((RW, RH), Image.AFFINE, tr, resample=Image.BILINEAR),
            am.transform((RW, RH), Image.AFFINE, tr, resample=Image.BILINEAR))


# ----------------------------------------------------------------------------------- post + HUD + captions
VIGNETTE = None
_prev_frame = None


_BG = np.array(BG, np.float32) / 255
_TX = np.array(TEXT, np.float32) / 255
_AC = np.array(ACCENT, np.float32) / 255


def post(pil, accm, t, focus=None):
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
        mix = 0.55 if (in_panic(t) or t >= START[RUN]) else 0.28
        a = a * (1 - mix) + _prev_frame * mix
    _prev_frame = a.copy()
    # sensor noise
    r = np.random.default_rng(int(t * 1000))
    noise = r.normal(0, 0.035, (RH // 2, RW // 2)).astype(np.float32)
    noise = np.asarray(Image.fromarray(((noise + 0.5) * 255).clip(0, 255).astype(np.uint8)).resize((RW, RH), Image.BILINEAR), np.float32) / 255 - 0.5
    a = a + noise[..., None] * (0.6 + 0.8 * (1 - a.mean(-1, keepdims=True)))
    # panic glitch: horizontal tearing + exposure spikes
    if PANIC < t < BLACK_AT:
        for _ in range(6):
            y0 = int(r.integers(0, RH - 60)); hgt = int(r.integers(10, 60))
            a[y0:y0 + hgt] = np.roll(a[y0:y0 + hgt], int(r.integers(-60, 60)), 1)
        if r.random() < 0.25:
            a = a * 1.8
    # depth: darken everything but the subject while a callout is active
    if focus is not None:
        fx, fy, fs = focus
        yy, xx = np.mgrid[0:RH, 0:RW].astype(np.float32)
        dd = np.sqrt((xx - fx * RW / OW) ** 2 + (yy - fy * RH / OH) ** 2)
        a = a * (1 - fs * np.clip((dd - 50) / 160, 0, 1))[..., None]
    # three-colour grade: luminance -> BG..TEXT ramp, light sources -> ACCENT
    v = np.clip(0.55 * a.max(-1) + 0.45 * (a @ np.array([0.299, 0.587, 0.114], np.float32)), 0, 1) ** 0.85
    out = _BG + (_TX - _BG) * v[..., None]
    am = np.asarray(accm, np.float32) / 255.0
    w = np.clip(am * 1.6, 0, 1)[..., None] * np.clip(v * 1.8, 0, 1)[..., None]
    out = out * (1 - w) + _AC * w
    img = Image.fromarray((np.clip(out, 0, 1) * 255).astype(np.uint8)).resize((OW, OH), Image.BICUBIC)
    return img


def captions(canvas, t):
    i, k = scene_at(t)
    if is_black(t) and i != END:
        return
    sc = SCRIPT[i]
    words = sc["text"].upper().split()
    keyw = sc["key"].upper()
    f, sz, boxes, block_h = layout(words)
    top = 290
    # darken the top so the sentence always reads (BG colour)
    grad = Image.linear_gradient("L").resize((OW, 780)).point(lambda v: int(170 * (1 - v / 255) ** 1.4))
    shade = Image.new("RGBA", (OW, 780), BG + (0,))
    shade.putalpha(grad)
    canvas.alpha_composite(shade, (0, 0))
    # audio-first highlight: key word turns ACCENT exactly when it is spoken
    kq = ease_out((t - KEY_T[i]) / 0.25)
    kbump = math.sin(math.pi * min(1.0, max(0.0, (t - KEY_T[i]) / 0.4)))
    char_pos = 0
    for j, (wd, x, y) in enumerate(boxes):
        is_key = wd.strip(".,!?").replace("’", "'") == keyw or keyw in wd.strip(".,!?'")
        col = mix(TEXT, ACCENT, kq) if is_key else TEXT
        X, Y, alpha, scale, reveal = x, top + y, 1.0, 1.0, 1.0
        a = ANIM[i]
        if a == 0:      # words pop in one by one (spring)
            p = (k - 0.15 - j * 0.16) / 0.35
            alpha = smooth(p * 2); scale = 0.6 + 0.4 * spring(p)
        elif a == 1:    # drops in from above, jolts with every impact
            p = ease_out((k - 0.1) / 0.4)
            Y -= (1 - p) * 220; alpha = smooth(p * 2)
            e = bang_energy(t, 10)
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
            env = 14 * math.exp(-max(0, k - 0.15) * 4) + 26 * (math.exp(-max(0, t - PANIC) * 2.2) if t > PANIC else 0)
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
            hits = sum(1 for b in BANGS if START[i] <= b <= t)
            if j >= hits + 1:
                continue
            last = max([b for b in BANGS if b <= t] + [START[i]])
            if j == hits:
                q = ease_out((t - last) / 0.2)
                scale = 1.3 - 0.3 * q; alpha = smooth(q * 2)
        elif a == 15:   # appears and slowly sinks, heavy
            p = smooth((k - 0.1 - j * 0.18) / 0.6)
            alpha = p; Y += 20 * smooth(k / DUR[i]) - (1 - p) * 30
        elif a == 16:   # whole line pushes in slowly
            p = ease_out((k - 0.1) / 0.5)
            alpha = p; scale = 0.82 + 0.18 * p + 0.03 * smooth(k / DUR[i])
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


def callout_state(t):
    """Active callout of the current scene -> (k, target_px, label, value) or None."""
    i, _ = scene_at(t)
    c = SCRIPT[i].get("callout")
    if not c or is_black(t):
        return None
    k = t - (START[i] + c["t"])
    if k <= 0:
        return None
    value = animated_counter(k, c["from"], c["to"]) if c.get("type") == "counter" else None
    return k, project(t, *c["target"]), c["label"], value


def overlays(canvas, t):
    """Infographic overlays from script.json ("overlay"): pins, route line, distance meter, timeline bar."""
    for i, sc in enumerate(SCRIPT):
        for o in sc.get("overlay", []):
            t0 = START[i] + o["t"]
            t1 = START[o["until"]] if "until" in o else START[i] + o["end"] if "end" in o else START[i] + DUR[i]
            if not (t0 <= t < t1):
                continue
            # a newer item of the same kind replaces an older one (meter, timeline)
            if o["type"] in ("meter", "timeline") and any(
                    START[j] + p["t"] <= t for j in range(i + 1, NS) for p in SCRIPT[j].get("overlay", []) if p["type"] == o["type"]):
                continue
            k = t - t0
            if o["type"] == "pin":
                map_pin(canvas, k, project(t, *o["world"]), o["label"])
            elif o["type"] == "distance":
                val = animated_counter(k - 0.3, o["from"], o["to"], 1.5)
                distance_line(canvas, k, project(t, *o["a"]), project(t, *o["b"]), f"{val} {o['unit']}")
            elif o["type"] == "meter":
                val = animated_counter(k, o["from"], o["to"], o["dur"])
                distance_meter(canvas, k + (9 if o["from"] > 0 else 0), val, o["unit"], o["label"], min(1.0, val / 100))
            elif o["type"] == "timeline":
                timeline_bar(canvas, k, o["labels"], ease_out((k - 0.3) / o["dur"]))


def render_frame(t):
    i, _ = scene_at(t)
    if is_black(t):
        base = Image.new("RGBA", (OW, OH), BG + (255,))
        if i == END:
            captions(base, t)
        return base.convert("RGB")
    cs = callout_state(t)
    focus = (cs[1][0], cs[1][1], 0.45 * ease_out(cs[0] / 0.6)) if cs else None
    pil, accm = render_scene(t)
    base = post(pil, accm, t, focus).convert("RGBA")
    if t < 0.6:   # camera app starting up
        base = Image.blend(Image.new("RGBA", base.size, BG + (255,)), base, smooth(t / 0.6))
    k2 = t - START[OUT_]
    if 0 <= k2 < 1.6:   # waking up: eyes open slowly
        base = Image.blend(Image.new("RGBA", base.size, BG + (255,)), base, smooth(k2 / 1.6) * (0.75 + 0.25 * math.sin(k2 * 9)) if k2 < 1.2 else smooth(k2 / 1.6))
    hud(base, t)
    overlays(base, t)
    if cs:
        callout_label(base, cs[0], cs[1], cs[2], cs[3])
    captions(base, t)
    return base.convert("RGB")


def pacing_report():
    """Rule 2: something new every 2–3 s. Lists the event times per scene and the largest gap."""
    bad = 0
    lines = []
    for i, sc in enumerate(SCRIPT):
        s0, s1 = START[i], START[i] + DUR[i]
        evs = {s0: "cut", KEY_T[i]: "key word"}
        for (kt, *_r) in KEYS:
            if s0 < kt < s1:
                evs[kt] = "camera move"
        if "callout" in sc:
            evs[s0 + sc["callout"]["t"]] = "callout"
        for o in sc.get("overlay", []):
            evs[s0 + o["t"] + (0.3 if o["type"] == "distance" else 0)] = o["type"]
            if o["type"] in ("meter", "distance"):
                evs[s0 + o["t"] + o.get("dur", 1.5)] = o["type"] + " done"
        for n, v in sc.get("events", {}).items():
            evs[s0 + v] = n
        for b in BANGS:
            if s0 < b < s1:
                evs[b] = "impact"
        ts = sorted(t_ for t_ in evs if s0 <= t_ <= s1) + [s1]
        gap = max(b - a for a, b in zip(ts, ts[1:]))
        bad += gap > 3.0
        lines.append((i, s0, DUR[i], gap, ", ".join(f"{evs[t_]}@{t_ - s0:.1f}" for t_ in sorted(evs) if s0 <= t_ <= s1)))
    return lines, bad


# ----------------------------------------------------------------------------------- main
if __name__ == "__main__":
    mode = sys.argv[1] if len(sys.argv) > 1 else "stills"
    if mode == "stills":
        os.makedirs(os.path.join(ROOT, "build/stills"), exist_ok=True)
        for i in range(NS):
            tt = START[i] + DUR[i] - 0.12          # end of scene: everything revealed
            _prev_cam = None; _prev_frame = None
            render_scene(tt - 1 / FPS)  # prime previous camera
            _prev_frame = None
            _prev_frame = None
            render_frame(tt).save(os.path.join(ROOT, f"build/stills/scene{i + 1:02d}.jpg"), quality=88)
            print("still", i + 1, round(tt, 2), file=sys.stderr)
    elif mode == "pacing":
        lines, bad = pacing_report()
        for i, s0, d, gap, desc in lines:
            print(f"{i + 1:2d} {s0:5.1f}s dur {d:.1f}s  max gap {gap:.1f}s  {'OK' if gap <= 3 else 'TOO LONG'}  | {desc}")
        print("scenes over 3 s without a new event:", bad)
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
