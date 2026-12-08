"""Interior / close vignettes: family dinner, cockpit, laptop, office chair, falling phone,
factory, control room, supermarket doors, traffic light, airliner, flooded house, fire."""
import math
import numpy as np
import cv2
from . import kit as K, buildings as B, sky as S, sprites as SP
from .kit import lin, ease, smooth, clamp
from .street import cached


def push(img, zoom, cx=0.5, cy=0.5, rot=0.0, shake=(0.0, 0.0)):
    H, W = img.shape[:2]
    if abs(zoom - 1) < 1e-4 and rot == 0 and shake == (0.0, 0.0):
        return img
    M = cv2.getRotationMatrix2D((W * cx, H * cy), rot, zoom)
    M[0, 2] += shake[0]; M[1, 2] += shake[1]
    return cv2.warpAffine(img, M, (W, H), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT)


def night_window_view(w, h, seed=5, lit=0.4, env="night"):
    """small city view seen through a window"""
    def mk():
        img = S.sky(h, w, "citynight" if env == "night" else env, horizon=0.75)
        for i, (fp, hh, sd, fog) in enumerate([(5, 0.55, seed, 0.55), (8, 0.8, seed + 1, 0.25)]):
            m = B.facade_strip(w, int(h * hh), seed=sd, kind="mix", floor_px=fp, ground=False, sides=True)
            rgb, a = B.shade(m, env, lit=lit)
            rgb = rgb * (1 - fog) + a[..., None] * lin("#1a2233") * fog * 0.5
            K.over(img[h - rgb.shape[0]:], rgb, a)
        return img
    return cached(("winview", w, h, seed, round(lit, 2), env), mk).copy()


def rect(m, x0, y0, x1, y1):
    K.poly(m, [(x0, y0), (x1, y0), (x1, y1), (x0, y1)])


def fillm(img, draw, color, opacity=1.0, add=False):
    H, W = img.shape[:2]
    m = np.zeros((H, W), np.uint8)
    draw(m)
    a = m.astype(np.float32) / 255 * opacity
    if add:
        img += a[..., None] * np.asarray(color, np.float32)
    else:
        img *= (1 - a)[..., None]
        img += a[..., None] * np.asarray(color, np.float32)
    return m


def light_cone(img, top, bottom_y, half_w, color, strength=0.5):
    H, W = img.shape[:2]
    m = np.zeros((H, W), np.uint8)
    K.poly(m, [(top[0] - 18, top[1]), (top[0] + 18, top[1]), (top[0] + half_w, bottom_y), (top[0] - half_w, bottom_y)])
    a = cv2.GaussianBlur(m.astype(np.float32) / 255, (0, 0), 25)
    yy = np.linspace(0, 1, H, dtype=np.float32)[:, None]
    img += (a * np.clip(1.2 - (yy * H - top[1]) / max(1, bottom_y - top[1]) * 0.6, 0, 1))[..., None] * np.asarray(color) * strength


def steam(img, x, y, t, scale=1.0, k=0.25):
    rng = np.random.default_rng(2)
    pts, sz, cols, al = [], [], [], []
    for i in range(14):
        life = (t * 0.35 + i / 14) % 1.0
        pts.append((x + math.sin(life * 6 + i) * 10 * scale, y - life * 90 * scale))
        sz.append((5 + life * 14) * scale); cols.append(lin("#ffffff") * k); al.append(math.sin(life * math.pi) * 0.6)
    K.particles(img, pts, sz, cols, al)


def vanish_k(p, t, seed, dur):
    v = p.get("vanish")
    if v is None:
        return 0.0
    off = K.hash01(seed, 31) * 0.35
    return clamp((t - v - off) / dur, 0.0, 1.6)


# ============================================================================ dinner
def dinner(W, H, p, t, k, info):
    img = K.vgrad(H, W, lin("#2a1c16"), lin("#120c0a"))
    # window
    wx0, wy0, wx1, wy1 = 640, 150, 1280, 560
    view = night_window_view(wx1 - wx0, wy1 - wy0, seed=8, lit=p.get("lit", 0.45))
    img[wy0:wy1, wx0:wx1] = view
    fillm(img, lambda m: [rect(m, wx0 - 14, wy0 - 14, wx1 + 14, wy0), rect(m, wx0 - 14, wy1, wx1 + 14, wy1 + 18),
                          rect(m, wx0 - 14, wy0, wx0, wy1), rect(m, wx1, wy0, wx1 + 14, wy1),
                          rect(m, (wx0 + wx1) // 2 - 6, wy0, (wx0 + wx1) // 2 + 6, wy1)], lin("#1b1310"))
    # lamp light on the wall
    img += K.radial(H, W, 960, 330, 900, 2.2)[..., None] * lin("#ffb46a") * 0.35
    # floor
    fillm(img, lambda m: rect(m, 0, 860, W, H), lin("#1d140f"))
    img[860:] *= np.linspace(1.0, 0.55, H - 860, dtype=np.float32)[:, None, None]
    cv = SP.Canvas(img)
    s = 300.0
    vd = p.get("vdur", 0.9)
    # people behind table (front view, torso above table)
    for i, (x, h) in enumerate(((880, 1.62), (1050, 1.35))):
        d = vanish_k(p, t, i + 10, vd)
        if d < 1:
            SP.person_front(cv, x, 860 + 40, s * 0.95, ph=0, h=h, pose="stand", look={"base": lin("#1a1513"), "rim": lin("#ffb070") * 1.8},
                            dissolve=d, seed=i + 10)
            SP.dust_particles(img, x, 880, s * 0.95, d, seed=i + 10)
    # table
    fillm(img, lambda m: rect(m, 520, 636, 1400, 662), lin("#3a2418"))
    cloth = np.zeros((H, W), np.uint8)
    K.poly(cloth, [(530, 650), (1390, 650), (1400, 862), (520, 862)])
    ca = cloth.astype(np.float32) / 255
    shade_v = np.linspace(1.0, 0.45, H, dtype=np.float32)[:, None] ** 0.5
    img[:] = img * (1 - ca[..., None]) + ca[..., None] * lin("#6b4a36") * 0.55 * shade_v[..., None]
    for fx in range(560, 1400, 70):
        fillm(img, lambda m, fx=fx: K.line(m, (fx, 664), (fx - 4, 818), 2), lin("#000000"), 0.18)
        fillm(img, lambda m: rect(m, 520, 636, 1400, 642), lin("#ffcf9a") * 0.5)
    # plates, glasses
    for x in (700, 880, 1050, 1220):
        fillm(img, lambda m, x=x: K.ellipse(m, (x, 634), (55, 7)), lin("#d8d2c8") * 0.55)
        fillm(img, lambda m, x=x: rect(m, x + 62, 596, x + 76, 634), lin("#cfe0f0") * 0.25)
        steam(img, x, 620, t + x, 0.8, 0.18)
    # side people (profile)
    for i, (x, f) in enumerate(((470, 1), (1450, -1))):
        d = vanish_k(p, t, i, vd)
        # chair
        cx = x - 40 * f
        fillm(img, lambda m, cx=cx: [rect(m, cx - 60, 700, cx + 60, 716), rect(m, cx - 60 if f > 0 else cx + 48, 470, cx - 48 if f > 0 else cx + 60, 716),
                                     rect(m, cx - 56, 716, cx - 46, 860), rect(m, cx + 46, 716, cx + 56, 860)], lin("#24160f"))
        if d < 1:
            SP.person_seated(cv, x + 10 * f, 700, s, t=t, facing=f, dissolve=d, seed=i,
                             look={"base": lin("#191412"), "rim": lin("#ffb070") * 2.0})
            SP.dust_particles(img, x, 700, s, d, seed=i)
    # pendant lamp
    fillm(img, lambda m: K.line(m, (960, 0), (960, 300), 3), lin("#0c0806"))
    fillm(img, lambda m: K.poly(m, [(900, 330), (1020, 330), (990, 290), (930, 290)]), lin("#20140e"))
    K.particles(img, [(960, 334)], [16], [lin("#ffd9a0") * 6])
    light_cone(img, (960, 330), 860, 520, lin("#ffc890"), 0.35)
    return push(img, 1.0 + 0.06 * ease(k), 0.5, 0.55)


# ============================================================================ cockpit
def cockpit(W, H, p, t, k, info):
    env = p.get("env", "dusk")
    sky = S.sky(H, W, env, horizon=0.62, t=t, clouds=0.0, sun=(W * 0.72, H * 0.55, 22, 0.8) if env in ("dusk", "golden") else None)
    # cloud deck below, scrolling
    n1 = K.noise(H, W * 2, 160, 5, 41); n2 = K.noise(H, W * 2, 50, 3, 42)
    off = int(t * 140) % W
    d = (n1[:, off:off + W] * 0.8 + n2[:, off:off + W] * 0.25)
    yy = np.linspace(0, 1, H, dtype=np.float32)[:, None]
    c = np.clip((d - 0.45) * 3, 0, 1) * np.clip((yy - 0.5) * 4, 0, 1)
    ccol = lin("#ffcaa0") * 0.9 if env in ("dusk", "golden") else lin("#c8d3dd")
    if env == "storm":
        ccol = lin("#4a525a")
    sky = sky * (1 - c[..., None]) + c[..., None] * ccol * (0.6 + 0.5 * d[..., None])
    if p.get("warn", 0) > 0 and env == "storm":
        if (t * 1.3) % 3.1 < 0.12:
            sky += lin("#c8d8ff") * 0.8
    img = sky
    # cockpit frame (dark), windows
    frame = np.zeros((H, W), np.uint8)
    K.poly(frame, [(0, 0), (W, 0), (W, H), (0, H)])
    holes = np.zeros((H, W), np.uint8)
    K.poly(holes, [(180, 260), (900, 210), (900, 600), (120, 640)])
    K.poly(holes, [(1020, 210), (1740, 260), (1800, 640), (1020, 600)])
    K.poly(holes, [(-40, 300), (110, 290), (60, 640), (-40, 650)])
    K.poly(holes, [(1810, 290), (1960, 300), (1960, 650), (1860, 640)])
    fm = cv2.subtract(frame, holes).astype(np.float32) / 255
    inner = lin("#14171c") * (0.6 + 0.5 * K.noise(H, W, 40, 3, 7))[..., None]
    img = img * (1 - fm[..., None]) + fm[..., None] * inner
    # glare shield + panel
    fillm(img, lambda m: K.poly(m, [(0, 600), (W, 600), (W, 700), (0, 720)]), lin("#0c0e11"))
    fillm(img, lambda m: K.poly(m, [(0, 700), (W, 690), (W, H), (0, H)]), lin("#101317"))
    warn = p.get("warn", 0.0)
    blink = 1.0 if (int(t * 3) % 2 == 0) else 0.25
    for i, x in enumerate((260, 520, 1140, 1400)):
        y0 = 740
        scr = np.zeros((H, W), np.uint8); rect(scr, x, y0, x + 220, y0 + 170)
        a = scr.astype(np.float32) / 255
        if i % 2 == 0:  # PFD: horizon
            roll = 4 * math.sin(t * 0.4) + (12 * math.sin(t * 2.3) * warn)
            hh = np.zeros((H, W), np.uint8)
            cx, cy = x + 110, y0 + 85 + 10 * math.sin(t * 0.3)
            ang = math.radians(roll)
            K.poly(hh, [(cx - 300 * math.cos(ang), cy - 300 * math.sin(ang)), (cx + 300 * math.cos(ang), cy + 300 * math.sin(ang)),
                        (cx + 300 * math.cos(ang), cy + 400), (cx - 300 * math.cos(ang), cy + 400)])
            ground = (hh.astype(np.float32) / 255) * a
            img = img * (1 - a[..., None]) + a[..., None] * lin("#1d4f8a") * 0.9
            img = img * (1 - ground[..., None]) + ground[..., None] * lin("#7a4a22") * 0.9
            fillm(img, lambda m: K.line(m, (cx - 50, cy), (cx + 50, cy), 3), lin("#ffcc33") * 2)
        else:  # ND: dark with arcs
            img = img * (1 - a[..., None]) + a[..., None] * lin("#06080b")
            for r_ in (60, 110, 160):
                fillm(img, lambda m, r_=r_: cv2.ellipse(m, (x + 110, y0 + 170), (r_, r_), 0, 200, 340, 255, 2, cv2.LINE_AA),
                      lin("#e8f0ff") * 0.5)
            fillm(img, lambda m: K.line(m, (x + 110, y0 + 170), (x + 110 + 40 * math.sin(t * 0.2), y0 + 60), 2), lin("#ff4cff") * 1.5)
        if warn > 0:
            fillm(img, lambda m: rect(m, x + 20, y0 + 12, x + 200, y0 + 40), lin("#ff2a1a") * 3 * blink * warn, add=True)
    # small buttons
    rng = np.random.default_rng(3)
    for i in range(80):
        bx, by = rng.integers(40, W - 40), rng.integers(940, 1060)
        col = lin("#ffcf7a") * 1.2 if rng.random() < 0.3 else lin("#2a2e33")
        fillm(img, lambda m, bx=bx, by=by: rect(m, bx, by, bx + 14, by + 8), col)
    if warn > 0:
        for x in (900, 1020):
            K.particles(img, [(x, 650)], [16], [lin("#ff2a1a") * 6 * blink * warn])
        img += K.radial(H, W, W / 2, 660, 1100, 2)[..., None] * lin("#ff2a1a") * 0.12 * blink * warn
    # pilots / seats seen from behind
    cv = SP.Canvas(img)
    for i, x in enumerate((600, 1320)):
        # seat back
        fillm(img, lambda m, x=x: K.poly(m, [(x - 170, H), (x - 150, 760), (x - 120, 700), (x + 120, 700), (x + 150, 760), (x + 170, H)]), lin("#1a1c20"))
        fillm(img, lambda m, x=x: K.poly(m, [(x - 70, 700), (x + 70, 700), (x + 60, 610), (x - 60, 610)]), lin("#1d1f24"))
        d = vanish_k(p, t, i, 0.8) if p.get("pilots", True) else 1.0
        if d < 1:
            def body(m, ox, oy, x=x):
                K.poly(m, [(x - 175 - ox, H - oy), (x - 160 - ox, 760 - oy), (x - 90 - ox, 700 - oy), (x + 90 - ox, 700 - oy),
                           (x + 160 - ox, 760 - oy), (x + 175 - ox, H - oy)])
                K.ellipse(m, (x - ox, 620 - oy), (58, 70))
                K.capsule(m, (x - ox, 690 - oy), (x - ox, 640 - oy), 30)
                cv2.ellipse(m, (int((x - ox) * 8), int((610 - oy) * 8)), (66 * 8, 64 * 8), 0, 180, 360, 255, 9 * 8, cv2.LINE_AA, 3)
                K.ellipse(m, (x - 64 - ox, 625 - oy), (14, 24)); K.ellipse(m, (x + 64 - ox, 625 - oy), (14, 24))
            m, r = cv.mask((x - 200, 520, x + 200, H), body)
            if d > 0:
                m = SP._dissolve(m, d, i + 3)
            SP.rim_fill(cv, m, r, lin("#121418"), lin("#ffcaa0") * 1.2, 1 if i == 0 else -1, 3)
            if d > 0:
                SP._dissolve_glow(cv, m, r, d, i + 3)
                SP.dust_particles(img, x, 900, 340, d, seed=i + 3, n=50)
    # yoke moving by itself (autopilot) when empty
    if not p.get("pilots", True) or p.get("vanish") is not None:
        for x in (600, 1320):
            yo = 6 * math.sin(t * 1.1 + x) * (1 + 3 * warn)
            fillm(img, lambda m, x=x: [rect(m, x - 8, 820 + yo, x + 8, 1000), K.poly(m, [(x - 70, 800 + yo), (x + 70, 800 + yo), (x + 60, 830 + yo), (x - 60, 830 + yo)])],
                  lin("#0c0d10"))
    shake = (0.0, 0.0)
    if warn > 0:
        shake = (3 * math.sin(t * 23) * warn, 4 * math.sin(t * 17.3) * warn)
    return push(img, 1.0 + 0.05 * ease(k), 0.5, 0.5, rot=0.6 * math.sin(t * 0.5) + 2.0 * warn * math.sin(t * 1.7), shake=shake)


# ============================================================================ laptop
def laptop(W, H, p, t, k, info):
    img = K.vgrad(H, W, lin("#07090d"), lin("#0d0f14"))
    # window with city bokeh
    rng = np.random.default_rng(9)
    bok = np.zeros((H, W, 3), np.float32)
    for i in range(60):
        x, y = rng.random() * W, rng.random() * 480
        K.particles(bok, [(x, y)], [8 + rng.random() * 20], [lin("#ffb46a" if rng.random() < 0.7 else "#9fc7ff") * 0.25])
    img += bok
    # desk
    fillm(img, lambda m: K.poly(m, [(0, 760), (W, 740), (W, H), (0, H)]), lin("#1a1410"))
    # laptop (3/4 back view of screen from the side-front)
    sx0, sy0, sx1, sy1 = 900, 380, 1500, 740
    screen = np.zeros((H, W), np.uint8)
    K.poly(screen, [(sx0, sy0 + 30), (sx1, sy0), (sx1, sy1 - 10), (sx0, sy1)])
    sa = screen.astype(np.float32) / 255
    glow = lin("#cfe0ff") * 1.3
    img = img * (1 - sa[..., None]) + sa[..., None] * glow * 0.55
    # text lines
    for i in range(16):
        y = sy0 + 70 + i * 36
        ln = 120 + (K.hash01(i, 5) * 360)
        typed = 1.0 if i < 10 else clamp((t * 1.6 - (i - 10)) * 1.0, 0, 1)
        fillm(img, lambda m, y=y, ln=ln, typed=typed: rect(m, sx0 + 40, y, sx0 + 40 + ln * typed, y + 10), lin("#2a3a55") * 0.9)
    if int(t * 2) % 2 == 0:
        fillm(img, lambda m: rect(m, sx0 + 40 + 200, sy0 + 70 + 10 * 36, sx0 + 46 + 200, sy0 + 70 + 10 * 36 + 18), lin("#2a3a55"))
    fillm(img, lambda m: K.poly(m, [(sx0 - 10, sy1 + 4), (sx1 + 10, sy1 - 6), (sx1 + 140, sy1 + 60), (sx0 - 120, sy1 + 80)]), lin("#2a2c30"))
    img += K.radial(H, W, 1200, 560, 900, 2.0)[..., None] * lin("#9fc0ff") * 0.18
    # coffee mug
    fillm(img, lambda m: [rect(m, 1610, 700, 1690, 790), K.ellipse(m, (1650, 700), (40, 9))], lin("#d8d0c4") * 0.3)
    steam(img, 1650, 690, t, 1.0, 0.12)
    # person (profile) facing the laptop, lit by the screen
    cv = SP.Canvas(img)
    d = vanish_k(p, t, 0, 1.0)
    if d < 1:
        SP.person_seated(cv, 600, 820, 420, t=t, facing=1, eat=False, dissolve=d, seed=4,
                         look={"base": lin("#0c0e12"), "rim": lin("#bcd6ff") * 2.2}, lean=0.12)
        SP.dust_particles(img, 600, 820, 420, d, seed=4, n=50)
        # typing hands
        if d < 0.3:
            for j in range(2):
                hx = 860 + j * 60 + 6 * math.sin(t * 14 + j * 2)
                hy = 742 + 4 * abs(math.sin(t * 11 + j))
                fillm(img, lambda m, hx=hx, hy=hy: K.ellipse(m, (hx, hy), (34, 14)), lin("#0c0e12"))
    return push(img, 1.0 + 0.07 * ease(k), 0.55, 0.55)


# ============================================================================ office chair
def office(W, H, p, t, k, info):
    img = K.vgrad(H, W, lin("#0a0d14"), lin("#06080c"))
    # window wall with skyline
    view = night_window_view(W, 600, seed=21, lit=p.get("lit", 0.35))
    img[60:660] = view
    for x in range(0, W, 320):
        fillm(img, lambda m, x=x: rect(m, x - 8, 40, x + 8, 680), lin("#0b0d12"))
    fillm(img, lambda m: rect(m, 0, 660, W, 690), lin("#0b0d12"))
    fillm(img, lambda m: rect(m, 0, 0, W, 60), lin("#090b10"))
    # floor
    fillm(img, lambda m: K.poly(m, [(0, 760), (W, 760), (W, H), (0, H)]), lin("#121519"))
    img[760:] *= np.linspace(0.8, 1.2, H - 760, dtype=np.float32)[:, None, None]
    # desks with monitors left and right
    for x0, x1 in ((40, 640), (1280, 1880)):
        fillm(img, lambda m, x0=x0, x1=x1: [rect(m, x0, 700, x1, 722), rect(m, x0 + 20, 722, x0 + 34, 900), rect(m, x1 - 34, 722, x1 - 20, 900)],
              lin("#15181c"))
        for mx in (x0 + 80, x0 + 330):
            fillm(img, lambda m, mx=mx: rect(m, mx, 560, mx + 200, 690), lin("#9fc0ff") * 0.6)
            fillm(img, lambda m, mx=mx: rect(m, mx + 90, 690, mx + 110, 700), lin("#0a0b0d"))
            img += K.radial(H, W, mx + 100, 640, 260, 2)[..., None] * lin("#9fc0ff") * 0.1
    # chair spinning (slows down)
    spin = p.get("spin0", 3.5) * (1 - math.exp(-t * 0.45)) / 0.45 * 0.45 + 0.0
    ang = p.get("a0", 0.4) + spin * 1.1
    cx, cy = 960, 900
    col = lin("#0f1013")
    rimc = lin("#9fc0ff") * 1.6
    cv = SP.Canvas(img)
    for i in range(5):
        a = ang * 0.6 + i * 2 * math.pi / 5
        ex, ey = cx + math.cos(a) * 150, cy + 40 + math.sin(a) * 30
        fillm(img, lambda m, ex=ex, ey=ey: [K.line(m, (cx, cy + 30), (ex, ey), 12), K.circle(m, (ex, ey + 10), 12)], col)
    fillm(img, lambda m: rect(m, cx - 12, 720, cx + 12, 900), col)
    fillm(img, lambda m: K.ellipse(m, (cx, 715), (150, 34)), lin("#17181c"))
    bw = 82 * abs(math.cos(ang)) + 16
    bx = cx + 70 * math.sin(ang)
    depth_front = math.cos(ang) > 0

    def back(m, ox, oy):
        K.capsule(m, (cx - ox, 712 - oy), (bx - ox, 640 - oy), 9)
        K.poly(m, [(bx - bw * 0.85 - ox, 650 - oy), (bx + bw * 0.85 - ox, 650 - oy), (bx + bw - ox, 520 - oy), (bx + bw * 0.8 - ox, 430 - oy),
                   (bx - bw * 0.8 - ox, 430 - oy), (bx - bw - ox, 520 - oy)])
        K.ellipse(m, (bx - ox, 432 - oy), (bw * 0.8, 26))
        K.ellipse(m, (bx - ox, 650 - oy), (bw * 0.85, 16))
    m, r = cv.mask((cx - 300, 360, cx + 300, 760), back)
    SP.rim_fill(cv, m, r, lin("#141519") if depth_front else lin("#101114"), rimc, 1, 3)
    for side in (-1, 1):
        axp = cx + side * 120 * abs(math.cos(ang * 0.9 + 0.3)) + 30 * math.sin(ang)
        fillm(img, lambda m, axp=axp: [rect(m, axp - 7, 640, axp + 7, 705), rect(m, axp - 34, 630, axp + 34, 644)], col)
    return push(img, 1.03 + 0.05 * ease(k), 0.5, 0.62)


# ============================================================================ phone
def phone(W, H, p, t, k, info):
    img = K.vgrad(H, W, lin("#0d0f13"), lin("#1a1612"))
    # wooden floor planks in perspective
    for i in range(14):
        y = 380 + i * i * 4.2
        fillm(img, lambda m, y=y: K.line(m, (0, y), (W, y), 2), lin("#0a0807"))
    for i in range(-10, 11):
        fillm(img, lambda m, i=i: K.line(m, (W / 2 + i * 60, 380), (W / 2 + i * 420, H), 2), lin("#0d0a08"), 0.6)
    img *= (0.7 + 0.5 * K.noise(H, W, 30, 3, 51))[..., None]
    img += K.radial(H, W, W * 0.5, 300, 1400, 2)[..., None] * lin("#ffd0a0") * 0.06
    # fall: from above, bounce, settle (k: 0..1)
    tt = t
    T0 = p.get("drop", 0.25)
    if tt < T0:
        y = -200 + (tt / T0) ** 2 * (800 + 200)
        rot = 40 * (tt / T0)
        bounce = 0
    else:
        u = tt - T0
        bounce = abs(math.sin(u * 9)) * math.exp(-u * 6) * 80
        y = 800 - bounce
        rot = 40 + 12 * math.exp(-u * 5) * math.sin(u * 10)
    cx = W * 0.5
    # phone as a squashed rectangle (lying on the floor seen at an angle)
    pw, ph = 170, 330
    flat = 1.0 if tt < T0 else 0.42 + 0.58 * math.exp(-(tt - T0) * 10)
    ang = math.radians(rot)
    pts = np.array([[-pw / 2, -ph / 2], [pw / 2, -ph / 2], [pw / 2, ph / 2], [-pw / 2, ph / 2]])
    R = np.array([[math.cos(ang), -math.sin(ang)], [math.sin(ang), math.cos(ang)]])
    pts = pts @ R.T
    pts[:, 1] *= flat
    pts += [cx, y]
    shadow = np.zeros((H, W), np.uint8)
    K.ellipse(shadow, (cx, 800 + 30), (200 * (1 - bounce / 300), 40))
    img *= (1 - cv2.GaussianBlur(shadow.astype(np.float32) / 255, (0, 0), 14) * 0.6)[..., None]
    fillm(img, lambda m: K.poly(m, pts), lin("#0a0b0d"))
    inner = (pts - [cx, y]) * 0.88 + [cx, y]
    on = 1.0
    pulse = 0.75 + 0.25 * math.sin(t * 6)
    sm = fillm(img, lambda m: K.poly(m, inner), lin("#5a7ab0") * 1.2 * on * pulse)
    # notification bubble + ring glow on the floor
    if tt > T0:
        c = inner.mean(0)
        fillm(img, lambda m: K.ellipse(m, (c[0], c[1] - 40 * flat), (55, 18 * flat + 4)), lin("#ffffff") * 0.9 * pulse)
        img += K.radial(H, W, c[0], c[1], 380, 2.5)[..., None] * lin("#7aa0ff") * 0.25 * pulse
        # vibration rings
        for j in range(2):
            rr = ((t * 1.2 + j * 0.5) % 1.0)
            fillm(img, lambda m, rr=rr: cv2.ellipse(m, (int(c[0] * 8), int(c[1] * 8)), (int((140 + rr * 260) * 8), int((50 + rr * 90) * 8)), 0, 0, 360, 255, 2 * 8, cv2.LINE_AA, 3),
                  lin("#9fc0ff") * 0.6 * (1 - rr), add=True)
    return push(img, 1.02 + 0.06 * ease(k), 0.5, 0.65)


# ============================================================================ factory
def factory(W, H, p, t, k, info):
    fail = p.get("fail", 0.0)
    img = K.vgrad(H, W, lin("#1b2027"), lin("#0d1013"))
    # back wall windows with daylight / skylight beams
    for x in range(80, W, 260):
        fillm(img, lambda m, x=x: rect(m, x, 120, x + 170, 380), lin("#7f97ad") * (0.6 - 0.3 * fail))
        for gx in range(x, x + 171, 42):
            fillm(img, lambda m, gx=gx: rect(m, gx, 120, gx + 4, 380), lin("#1b2027"))
        for gy in range(120, 381, 52):
            fillm(img, lambda m, gy=gy, x=x: rect(m, x, gy, x + 170, gy + 4), lin("#1b2027"))
    # girders
    for x in range(0, W, 260):
        fillm(img, lambda m, x=x: [rect(m, x - 14, 0, x + 14, 700), K.line(m, (x, 60), (x + 260, 200), 8), K.line(m, (x + 260, 60), (x, 200), 8)],
              lin("#14181d"))
    fillm(img, lambda m: rect(m, 0, 40, W, 70), lin("#14181d"))
    # floor
    fillm(img, lambda m: rect(m, 0, 780, W, H), lin("#1d2125"))
    img[780:] *= np.linspace(1.0, 0.6, H - 780, dtype=np.float32)[:, None, None]
    # conveyor
    speed = 160 * (1 - 0.95 * fail)
    fillm(img, lambda m: rect(m, 0, 700, W, 740), lin("#2a2f34"))
    for x in range(-60, W + 60, 60):
        xx = x + (t * speed) % 60
        fillm(img, lambda m, xx=xx: K.circle(m, (xx, 720), 14), lin("#15181b"))
    off = (t * speed) % 300
    for i in range(-1, 8):
        bx = i * 300 + off - 100
        if fail > 0.3:
            bx = i * 300 + (min(t, 1.2) * 160) % 300 - 100 + (i * 18 if bx > 900 else 0)
        fillm(img, lambda m, bx=bx: rect(m, bx, 600, bx + 130, 700), lin("#8a6a46") * 0.9)
        fillm(img, lambda m, bx=bx: rect(m, bx, 640, bx + 130, 650), lin("#6a4f34"))
    # robot arms
    cv = SP.Canvas(img)
    for j, bx in enumerate((420, 960, 1500)):
        stuck = fail > 0.4 and j == 1
        ph = t * (2.2 - 2.0 * fail) + j * 1.3
        if stuck:
            ph = 1.2 + 0.08 * math.sin(t * 30)
        a1 = -1.1 + 0.45 * math.sin(ph)
        a2 = 1.5 + 0.6 * math.sin(ph + 1.0)
        base = (bx, 560)
        j1 = (base[0] + math.cos(a1) * 230, base[1] + math.sin(a1) * 230)
        j2 = (j1[0] + math.cos(a1 + a2) * 200, j1[1] + math.sin(a1 + a2) * 200)

        def arm(m, ox, oy):
            K.poly(m, [(bx - 70 - ox, 700 - oy), (bx + 70 - ox, 700 - oy), (bx + 50 - ox, 590 - oy), (bx - 50 - ox, 590 - oy)])
            K.capsule(m, (base[0] - ox, base[1] - oy), (j1[0] - ox, j1[1] - oy), 30)
            K.capsule(m, (j1[0] - ox, j1[1] - oy), (j2[0] - ox, j2[1] - oy), 22)
            K.circle(m, (j1[0] - ox, j1[1] - oy), 34)
            K.circle(m, (base[0] - ox, base[1] - oy), 40)
            K.poly(m, [(j2[0] - 30 - ox, j2[1] - oy), (j2[0] + 30 - ox, j2[1] - oy), (j2[0] + 24 - ox, j2[1] + 50 - oy), (j2[0] - 24 - ox, j2[1] + 50 - oy)])
        m, r = cv.mask((bx - 520, 0, bx + 520, 720), arm)
        SP.rim_fill(cv, m, r, lin("#d08a2a") * 0.55, lin("#fff0d0") * 0.6, 1, 4)
        # welding sparks
        if (math.sin(ph * 2) > 0.6 and not stuck) or (stuck and fail > 0.5):
            rng = np.random.default_rng(int(t * 30) + j)
            pts = [(j2[0] + (rng.random() - 0.5) * 120, j2[1] + 50 + rng.random() * 120) for _ in range(30)]
            K.particles(img, pts, list(1.5 + rng.random(30) * 2.5), [lin("#ffd27a") * 4] * 30)
            K.particles(img, [(j2[0], j2[1] + 55)], [22], [lin("#bfe0ff") * 3])
    if fail > 0:
        # rotating red beacons + smoke
        for bx in (200, 1720):
            br = 0.5 + 0.5 * math.sin(t * 8)
            K.particles(img, [(bx, 110)], [14], [lin("#ff2a14") * 8 * br * fail])
            img += K.radial(H, W, bx, 110, 700, 2.0)[..., None] * lin("#ff2a14") * 0.18 * br * fail
        sm = K.noise(H, W * 2, 120, 4, 61)
        o2 = int(t * 40) % W
        smoke = np.clip((sm[:, o2:o2 + W] - 0.5) * 2.5, 0, 1) * np.linspace(1, 0, H, dtype=np.float32)[:, None] * 0.6 * fail
        img = img * (1 - smoke[..., None]) + smoke[..., None] * lin("#2a2c30")
    return push(img, 1.0 + 0.05 * ease(k), 0.5, 0.55)


# ============================================================================ control room
def control(W, H, p, t, k, info):
    img = K.vgrad(H, W, lin("#070a10"), lin("#0a0d12"))
    alarm = p.get("alarm", 0.6)
    blink = 0.5 + 0.5 * (int(t * 2.5) % 2)
    # big wall display: grid map
    x0, y0, x1, y1 = 260, 90, 1660, 560
    fillm(img, lambda m: rect(m, x0, y0, x1, y1), lin("#0b1a2a"))
    rng = np.random.default_rng(12)
    nodes = [(x0 + 80 + rng.random() * (x1 - x0 - 160), y0 + 60 + rng.random() * (y1 - y0 - 120)) for _ in range(26)]
    for i, a in enumerate(nodes):
        for j in range(i + 1, len(nodes)):
            b = nodes[j]
            if math.hypot(a[0] - b[0], a[1] - b[1]) < 260:
                bad = K.hash01(i, j) < alarm * 0.6
                col = lin("#ff3a22") * (2.5 * blink) if bad else lin("#7fd0ff") * 1.2
                fillm(img, lambda m, a=a, b=b: K.line(m, a, b, 2), col, add=True)
    for i, a in enumerate(nodes):
        bad = K.hash01(i, 99) < alarm * 0.5
        K.particles(img, [a], [6], [(lin("#ff3a22") * 4 * blink) if bad else lin("#9fe0ff") * 3])
    img += K.radial(H, W, 960, 330, 1100, 2)[..., None] * lin("#4a90d0") * 0.12
    # desks with monitors (rows), empty chairs
    for row, (yb, sc) in enumerate(((760, 0.8), (960, 1.0))):
        fillm(img, lambda m, yb=yb: rect(m, 0, yb - 20, W, yb + 6), lin("#11151b"))
        for i in range(6):
            mx = 120 + i * 300 + row * 60
            bad = K.hash01(i, row) < alarm * 0.5
            col = (lin("#ff3a22") * 0.9 * blink) if bad else lin("#6aa8e8") * 0.7
            fillm(img, lambda m, mx=mx, yb=yb, sc=sc: rect(m, mx, yb - 20 - 130 * sc, mx + 200 * sc, yb - 30), col)
            img += K.radial(H, W, mx + 100 * sc, yb - 90, 200, 2)[..., None] * col * 0.12
        for i in range(5):
            cx = 260 + i * 330 + row * 40
            fillm(img, lambda m, cx=cx, yb=yb, sc=sc: [K.poly(m, [(cx - 50 * sc, yb + 30), (cx + 50 * sc, yb + 30), (cx + 40 * sc, yb - 70 * sc), (cx - 40 * sc, yb - 70 * sc)]),
                                                        rect(m, cx - 5, yb + 30, cx + 5, yb + 110 * sc)], lin("#0a0c10"))
    if alarm > 0:
        img += lin("#ff2a14") * 0.04 * blink * alarm
    return push(img, 1.0 + 0.06 * ease(k), 0.5, 0.45)


# ============================================================================ supermarket doors
def doors(W, H, p, t, k, info):
    img = S.sky(H, W, "blackout", horizon=0.55)
    # building front
    fillm(img, lambda m: rect(m, 0, 160, W, 900), lin("#2a2c30") * 0.35)
    # sign band (unbranded)
    fillm(img, lambda m: rect(m, 300, 200, 1620, 300), lin("#141518"))
    for i in range(8):
        fillm(img, lambda m, i=i: rect(m, 520 + i * 110, 230, 600 + i * 110, 270), lin("#fff1d6") * 2.2)
    # interior (bright) behind glass
    ix0, iy0, ix1, iy1 = 540, 380, 1380, 880
    inner = K.vgrad(iy1 - iy0, ix1 - ix0, lin("#e8ece6") * 1.2, lin("#b8bcb6") * 0.9)
    for sx in range(0, ix1 - ix0, 120):
        inner[120:400, sx + 20:sx + 90] = lin("#7a6a5a") * 0.8
        for sy in range(130, 400, 40):
            inner[sy:sy + 26, sx + 24:sx + 86] = lin(["#c94a3a", "#3a7ac9", "#e0b030", "#4aa060"][(sx // 120 + sy // 40) % 4]) * 0.8
    img[iy0:iy1, ix0:ix1] = inner
    # sliding doors: open/close loop
    cyc = (t % 4.0) / 4.0
    op = smooth(min(1, cyc / 0.25)) * (1 - smooth(max(0, (cyc - 0.6) / 0.25)))
    gap = op * 210
    mid = (ix0 + ix1) / 2
    for side in (-1, 1):
        x_in = mid + side * gap
        x_out = mid + side * (420)
        xa, xb = sorted((x_in, x_in + side * 420))
        gm = fillm(img, lambda m, xa=xa, xb=xb: rect(m, xa, iy0, xb, iy1), lin("#9fc0d0") * 0.12, opacity=0.6)
        fillm(img, lambda m, xa=xa, xb=xb: [rect(m, xa, iy0, xa + 10, iy1), rect(m, xb - 10, iy0, xb, iy1)], lin("#1a1c20"))
    # frame
    fillm(img, lambda m: [rect(m, ix0 - 30, iy0 - 30, ix1 + 30, iy0), rect(m, ix0 - 30, iy0, ix0, iy1), rect(m, ix1, iy0, ix1 + 30, iy1)], lin("#15171a"))
    # light spill on the pavement
    fillm(img, lambda m: rect(m, 0, 880, W, H), lin("#1c1d1f"))
    spill = K.radial(H, W, mid, 900, 900, 1.6) * (np.arange(H)[:, None] > 880)
    img += spill[..., None] * lin("#e8ece6") * 0.25 * (0.6 + 0.4 * op)
    # sensor light
    K.particles(img, [(mid, iy0 - 50)], [6], [lin("#ff3a22") * 4 if op < 0.1 else lin("#2bff8a") * 4])
    return push(img, 1.0 + 0.05 * ease(k), 0.5, 0.6)


# ============================================================================ traffic light close-up
def traffic(W, H, p, t, k, info):
    off_at = p.get("offAt", 0.55)
    on = 1.0 if k < off_at else 0.0
    if abs(k - off_at) < 0.05:
        on = 1.0 if int(t * 24) % 3 else 0.15
    img = K.vgrad(H, W, lin("#04060b"), lin("#090b10"))
    rng = np.random.default_rng(14)
    for i in range(46):
        x, y = rng.random() * W, 380 + rng.random() * 620
        dies = rng.random() < 0.85
        c = lin("#ffb46a" if rng.random() < 0.6 else "#dfe8ff") * 0.10 * (on if dies else 1.0)
        K.particles(img, [(x, y)], [10 + rng.random() * 22], [c])
    cyc = (t % 3.0)
    st = "green" if cyc < 1.4 else ("yellow" if cyc < 1.9 else "red")
    cols = {"red": "#ff2b1a", "yellow": "#ffb31a", "green": "#22e070"}
    x0, y0, w, h = 840, 150, 240, 700
    fillm(img, lambda m: rect(m, 945, y0 + h, 975, H), lin("#101215"))
    fillm(img, lambda m: rect(m, x0, y0, x0 + w, y0 + h), lin("#14161a"))
    fillm(img, lambda m: rect(m, x0, y0, x0 + 6, y0 + h), lin("#3a4048"))
    for i, nm in enumerate(("red", "yellow", "green")):
        cy = y0 + 120 + i * 230
        fillm(img, lambda m, cy=cy: cv2.ellipse(m, (int(960 * 8), int((cy - 6) * 8)), (100 * 8, 100 * 8), 0, 180, 360, 255, -1, cv2.LINE_AA, 3),
              lin("#0a0b0d"))
        lit = (st == nm) * on
        lm = fillm(img, lambda m, cy=cy: K.circle(m, (960, cy + 10), 78), lin(cols[nm]) * (0.05 + 2.2 * lit))
        if lit > 0:
            # lens rings
            for rr in (30, 52, 70):
                fillm(img, lambda m, cy=cy, rr=rr: cv2.circle(m, (960 * 8, int((cy + 10) * 8)), rr * 8, 255, 8, cv2.LINE_AA, 3), lin(cols[nm]) * 1.4)
            img += K.radial(H, W, 960, cy + 10, 330, 2.2)[..., None] * lin(cols[nm]) * 0.5 * lit
    return push(img, 1.0 + 0.08 * ease(k), 0.5, 0.45)


# ============================================================================ airliner
def airliner(W, H, p, t, k, info):
    env = p.get("env", "golden")
    img = S.sky(H, W, env, horizon=0.7, t=t, sun=(W * 0.82, H * 0.32, 24, 1.0) if env != "storm" else None)
    # cloud layers (parallax)
    for li, (yb, sp, dens, sd) in enumerate(((0.62, 30, 0.45, 61), (0.74, 80, 0.5, 62), (0.88, 160, 0.55, 63))):
        n = K.noise(H, W * 2, 140 - li * 30, 5, sd)
        o = int(t * sp) % W
        d = n[:, o:o + W]
        yy = np.linspace(0, 1, H, dtype=np.float32)[:, None]
        c = np.clip((d - dens) * 3, 0, 1) * np.clip((yy - yb) * 6 + 0.5, 0, 1)
        col = (lin("#ffd2aa") if env in ("golden", "dusk") else (lin("#4a5058") if env == "storm" else lin("#e6ecf2")))
        img = img * (1 - c[..., None]) + c[..., None] * col * (0.55 + 0.6 * d[..., None]) * (0.8 + 0.1 * li)
        if li == 0:
            # the plane flies between layers
            plane_layer(img, W, H, t, k, p, env)
    return img


def plane_layer(img, W, H, t, k, p, env):
    cx = W * 0.42 + 40 * math.sin(t * 0.3)
    cy = H * 0.46 + 12 * math.sin(t * 0.5) + p.get("descend", 0) * k * 200
    s = 3.2
    pitch = -2 + p.get("descend", 0) * 6
    body = [(-170, -8), (150, -12), (190, -4), (200, 6), (150, 14), (-160, 14), (-200, 4)]
    tail = [(-150, -10), (-200, -70), (-180, -70), (-120, -10)]
    wing = [(-30, 6), (40, 6), (-60, 60), (-90, 60)]
    ang = math.radians(pitch)
    R = np.array([[math.cos(ang), -math.sin(ang)], [math.sin(ang), math.cos(ang)]])

    def tr(pts):
        return np.array(pts) @ R.T * s + [cx, cy]
    col = lin("#d8dde2") * (0.9 if env != "storm" else 0.5)
    fillm(img, lambda m: K.poly(m, tr(wing)), col * 0.55)
    fillm(img, lambda m: K.poly(m, tr(body)), col)
    fillm(img, lambda m: K.poly(m, tr(tail)), col * 0.85)
    for i in range(16):
        wx = -120 + i * 16
        fillm(img, lambda m, wx=wx: K.ellipse(m, tuple(tr([(wx, -2)])[0]), (5, 6)), lin("#20262c"))
    # cockpit windows dark
    fillm(img, lambda m: K.poly(m, tr([(160, -8), (182, -4), (176, 0), (158, -2)])), lin("#0b0d10"))
    # engine
    fillm(img, lambda m: K.ellipse(m, tuple(tr([(-30, 40)])[0]), (60, 24)), col * 0.6)
    # nav lights
    if int(t * 1.5) % 2 == 0:
        K.particles(img, [tuple(tr([(-195, -70)])[0])], [6], [lin("#ff3a22") * 6])
    # rim/sun glint
    fillm(img, lambda m: K.line(m, tuple(tr([(-160, -10)])[0]), tuple(tr([(150, -13)])[0]), 3), lin("#ffe8c8") * 1.5, add=True)


# ============================================================================ flooded house / fire
def house(W, H, p, t, k, info):
    img = S.sky(H, W, "storm", horizon=0.62, t=t, clouds=0.9, cloud_drift=t * 20, cloud_dark=0.6)
    if (t * 0.9) % 3.7 < 0.1:
        img += lin("#c8d8ff") * 0.6
    fillm(img, lambda m: rect(m, 0, 640, W, H), lin("#1a1d1c"))
    # house
    hc = lin("#5a5650") * 0.5
    fillm(img, lambda m: rect(m, 560, 420, 1360, 820), hc)
    fillm(img, lambda m: K.poly(m, [(520, 430), (960, 220 + 18 * p.get("sag", 1.0)), (1400, 430)]), lin("#2a2624") * 0.6)
    for wx in (640, 860, 1100):
        fillm(img, lambda m, wx=wx: rect(m, wx, 500, wx + 140, 640), lin("#070809"))
        fillm(img, lambda m, wx=wx: [K.line(m, (wx, 500), (wx + 140, 640), 3), K.line(m, (wx + 70, 500), (wx + 70, 640), 4)], lin("#2a2624") * 0.5)
    stain = K.noise(H, W, 30, 4, 77)
    m = np.zeros((H, W), np.uint8); rect(m, 560, 420, 1360, 820)
    img *= (1 - (m > 0)[..., None] * np.clip((stain - 0.5) * 1.5, 0, 0.6)[..., None])
    # overgrown yard
    cv = SP.Canvas(img)
    for i in range(3):
        SP.tree(cv, 200 + i * 700 + (i == 1) * 900, 760, 50, h=8, seed=50 + i, season="summer", env_k=0.45)
    # flood water with reflection
    wy = 760
    refl = cv2.flip(img[wy - (H - wy):wy], 0)
    n = K.noise(H - wy, W, 12, 3, int(t * 3) % 50)
    off = ((n - 0.5) * 12).astype(np.int32)
    xs = np.clip(np.arange(W)[None, :] + off, 0, W - 1)
    refl = refl[np.arange(H - wy)[:, None], xs]
    img[wy:] = refl * 0.35 + lin("#1a2228") * 0.65
    from .street import rain
    rain(img, t, 0.8, W, H, "storm")
    return push(img, 1.0 + 0.05 * ease(k), 0.5, 0.55)


def fire(W, H, p, t, k, info):
    img = S.sky(H, W, "night", horizon=0.7)
    img += K.radial(H, W, 960, 700, 1200, 1.6)[..., None] * lin("#ff6a22") * 0.25
    m = B.facade_strip(W, 760, seed=31, kind="mid", floor_px=60, ground=True, hmin=0.5, hmax=0.9, sides=True)
    rgb, a = B.shade(m, "blackout", lit=0, decay=0.5)
    # burning windows
    fire_m = ((m["wid"] < 0.45) * m["glass"] * (m["ux"] > 0.3) * (m["ux"] < 0.75)).astype(np.float32)
    flick = 0.7 + 0.3 * K.noise(760, W, 6, 2, int(t * 12) % 40)
    rgb += (fire_m * flick * a)[..., None] * lin("#ff6a1a") * 2.2
    K.over(img[H - 760:], rgb, a)
    # flames & smoke above
    n = K.noise(H, W, 40, 4, 90)
    sh = int(t * 120) % H
    nn = np.roll(n, -sh, 0)
    yy = np.linspace(0, 1, H, dtype=np.float32)[:, None]
    xx = np.linspace(0, 1, W, dtype=np.float32)[None, :]
    col_mask = np.exp(-((xx - 0.52) / 0.11) ** 2)
    flame = np.clip((nn - 0.42) * 3.2 * col_mask * np.clip((yy - 0.34) * 3.0, 0, 1) * (yy < 0.62), 0, 1) ** 1.3
    img += flame[..., None] * (lin("#ff5a10") * 2.2 + flame[..., None] ** 2 * lin("#ffd060") * 3)
    smoke = np.clip((np.roll(K.noise(H, W, 90, 4, 91), -int(t * 50) % H, 0) - 0.45) * 2, 0, 1) * col_mask * (yy < 0.45) * 0.8
    img = img * (1 - smoke[..., None]) + smoke[..., None] * lin("#1a1716")
    return push(img, 1.0 + 0.05 * ease(k), 0.5, 0.5)


SUBS = dict(dinner=dinner, cockpit=cockpit, laptop=laptop, office=office, phone=phone, factory=factory,
            control=control, doors=doors, traffic=traffic, airliner=airliner, house=house, fire=fire)


def render(W, H, sub, p, t, k, info):
    return SUBS[sub](W, H, p, t, k, info)
