"""Macro close-ups: grass breaking through a crack, seeds drifting, nest on a ledge, rain inside an
abandoned car, rust spreading, wood rotting, concrete cracked by roots, soil strata with buried
objects, a car swallowed by soil."""
import math
import numpy as np
import cv2
from . import kit as K, sky as S, sprites as SP, buildings as B
from .kit import lin, ease, clamp, smooth
from .street import cached, rain


def push(img, zoom, cx=0.5, cy=0.5, rot=0.0, dx=0.0, dy=0.0):
    H, W = img.shape[:2]
    M = cv2.getRotationMatrix2D((W * cx, H * cy), rot, zoom)
    M[0, 2] += dx; M[1, 2] += dy
    return cv2.warpAffine(img, M, (W, H), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT)


def crack_path(seed, W, H, n=1, branch=3):
    rng = np.random.default_rng(seed)
    paths = []
    for i in range(n):
        x, y = rng.random() * W * 0.2 - 50, H * (0.3 + 0.4 * rng.random())
        a = (rng.random() - 0.5) * 0.6
        pts = [(x, y)]
        while x < W + 60:
            a += (rng.random() - 0.5) * 0.7
            a = max(-0.9, min(0.9, a))
            x += math.cos(a) * 26; y += math.sin(a) * 26
            pts.append((x, y))
            if rng.random() < 0.06 * branch:
                b = []
                bx, by, ba = x, y, a + (rng.random() - 0.5) * 2.4
                for j in range(int(rng.integers(4, 12))):
                    ba += (rng.random() - 0.5) * 0.8
                    bx += math.cos(ba) * 18; by += math.sin(ba) * 18
                    b.append((bx, by))
                paths.append(([(x, y)] + b, 0.45))
        paths.append((pts, 1.0))
    return paths


def surface(W, H, kind, seed):
    def mk():
        n1 = K.noise(H, W, 8, 4, seed); n2 = K.noise(H, W, 70, 4, seed + 1); n3 = K.noise(H, W, 2, 2, seed + 2)
        if kind == "asphalt":
            base = lin("#3a3b3d") * (0.65 + 0.5 * n1[..., None]) * (0.85 + 0.3 * n2[..., None])
            grit = (n3 > 0.72)[..., None] * lin("#8a8680") * 0.3
            return (base + grit).astype(np.float32)
        if kind == "concrete":
            base = lin("#8c8a84") * (0.7 + 0.35 * n1[..., None]) * (0.8 + 0.35 * n2[..., None])
            pits = (n3 < 0.2)[..., None] * -0.04
            return np.maximum(base + pits, 0).astype(np.float32)
        if kind == "soil":
            return (lin("#3a2a1c") * (0.6 + 0.6 * n1[..., None]) * (0.8 + 0.3 * n2[..., None])).astype(np.float32)
        return (lin("#555") * (0.7 + 0.5 * n1[..., None])).astype(np.float32)
    return cached(("surf", W, H, kind, seed), mk).copy()


def grass_blade_field(img, pts, t, grow, col0="#3f6a26", col1="#8ab84a", seed=0, hmax=220, wind=1.0):
    """draw grass blades rooted at pts (list of (x,y)) with growth 0..1"""
    H, W = img.shape[:2]
    rng = np.random.default_rng(seed)
    m_dark = np.zeros((H, W), np.uint8); m_lit = np.zeros((H, W), np.uint8)
    for i, (x, y) in enumerate(pts):
        g = clamp(grow * 1.6 - rng.random() * 0.6)
        if g <= 0:
            continue
        h = hmax * (0.35 + 0.65 * rng.random()) * g
        lean = (rng.random() - 0.5) * 0.9 + 0.12 * math.sin(t * 1.3 * wind + x * 0.01) * wind
        w0 = 3 + rng.random() * 4
        tip = (x + math.sin(lean) * h * 1.1, y - math.cos(lean) * h)
        mid = (x + math.sin(lean) * h * 0.45, y - math.cos(lean * 0.6) * h * 0.55)
        poly = [(x - w0, y), mid, tip, (mid[0] + w0 * 0.8, mid[1]), (x + w0, y)]
        K.poly(m_dark if rng.random() < 0.5 else m_lit, poly)
    for m, c in ((m_dark, col0), (m_lit, col1)):
        a = m.astype(np.float32) / 255
        img[:] = img * (1 - a[..., None]) + a[..., None] * lin(c)


# ============================================================================ crack with grass
def crack(W, H, p, t, k, info):
    kind = p.get("surface", "asphalt")
    img = surface(W, H, kind, 3)
    grow = p.get("grow", 0.0)
    paths = crack_path(p.get("seed", 5), W, H, 1, 3)
    m = np.zeros((H, W), np.uint8)
    for pts, wk in paths:
        K.polyline(m, pts, (10 if kind == "asphalt" else 7) * wk * (1 + p.get("widen", 0.0)))
    a = m.astype(np.float32) / 255
    edge = cv2.GaussianBlur(a, (0, 0), 6) - a
    img = img * (1 - a[..., None] * 0.92) + a[..., None] * lin("#0b0a09")
    img += np.clip(edge, 0, 1)[..., None] * lin("#b8b2a8") * 0.25
    # soil + moss inside crack
    if grow > 0:
        moss = (np.clip(cv2.GaussianBlur(a, (0, 0), 10) * 2.5 * grow - 0.2, 0, 1) * (K.noise(H, W, 6, 3, 9) > 0.4))[..., None]
        img = img * (1 - moss * 0.8) + moss * 0.8 * lin("#3a5a22")
        rng = np.random.default_rng(4)
        roots = []
        for pts, wk in paths:
            for i in range(0, len(pts) - 1):
                if rng.random() < 0.9 * wk:
                    x = pts[i][0] + (pts[i + 1][0] - pts[i][0]) * rng.random()
                    y = pts[i][1] + (pts[i + 1][1] - pts[i][1]) * rng.random()
                    for j in range(3):
                        roots.append((x + rng.normal() * 6, y + rng.normal() * 4))
        grass_blade_field(img, roots, t, grow, seed=2, hmax=p.get("hmax", 200))
    # light: soft sun
    img *= (0.8 + 0.4 * K.radial(H, W, W * 0.3, H * 0.2, W * 1.1, 1.0))[..., None]
    if p.get("seeds", 0) > 0:
        draw_seeds(img, t, p["seeds"], W, H)
    return push(img, 1.05 + 0.12 * ease(k), 0.5, 0.5, rot=-2 + 3 * k)


def draw_seeds(img, t, n, W, H):
    """dandelion-like seeds drifting on the wind and settling into the crack"""
    cv = SP.Canvas(img)
    for i in range(int(n)):
        ph = K.hash01(i, 3)
        x = ((K.hash01(i, 1) * W * 1.4) + t * (90 + 60 * ph)) % (W + 300) - 150
        y = H * (0.1 + 0.6 * K.hash01(i, 2)) + 40 * math.sin(t * 0.9 + i) + t * 12
        s = 10 + 14 * K.hash01(i, 4)
        m, r = cv.mask((x - 3 * s, y - 3 * s, x + 3 * s, y + 3 * s), lambda mm, ox, oy, x=x, y=y, s=s, i=i: [
            K.line(mm, (x - ox, y - oy), (x - ox, y + 2 * s - oy), 1.2),
            *[K.line(mm, (x - ox, y - oy), (x + math.cos(a) * s - ox, y - abs(math.sin(a)) * s * 0.8 - oy), 1)
              for a in np.linspace(0.2, math.pi - 0.2, 9)]])
        cv.fill(m, r, lin("#f2eee6") * 1.4)
        K.particles(img, [(x, y + 2 * s)], [2.2], [lin("#6a4a2a")])


# ============================================================================ nest on a ledge
def nest(W, H, p, t, k, info):
    env = p.get("env", "golden")
    img = S.sky(H, W, "golden" if env == "golden" else env, horizon=0.9, clouds=0.4, t=t, cloud_drift=t * 5)
    # distant city haze
    m = B.facade_strip(W, 500, seed=44, kind="mix", floor_px=10, ground=False, sides=True)
    rgb, a = B.shade(m, "day" if env != "dusk" else "dusk", lit=0, veg=p.get("veg", 0.2), decay=0.3)
    fogc = lin("#e2c49a")
    rgb = rgb * 0.35 + a[..., None] * fogc * 0.65
    rgb = cv2.GaussianBlur(rgb, (0, 0), 3); a = cv2.GaussianBlur(a, (0, 0), 3)
    K.over(img[H - 500 - 120:H - 120], rgb, a)
    # building wall + window ledge (close)
    wall = surface(W, H, "concrete", 21)
    wm = np.zeros((H, W), np.uint8)
    K.poly(wm, [(W * 0.55, 0), (W, 0), (W, H), (W * 0.55, H)])
    wa = wm.astype(np.float32) / 255
    img = img * (1 - wa[..., None]) + wa[..., None] * wall * 0.8
    # window recess
    win = np.zeros((H, W), np.uint8)
    K.poly(win, [(W * 0.62, H * 0.05), (W * 0.95, H * 0.05), (W * 0.95, H * 0.62), (W * 0.62, H * 0.62)])
    wn = win.astype(np.float32) / 255
    img = img * (1 - wn[..., None]) + wn[..., None] * lin("#0d0f12")
    # broken glass shards
    sh = np.zeros((H, W), np.uint8)
    K.poly(sh, [(W * 0.62, H * 0.05), (W * 0.72, H * 0.05), (W * 0.66, H * 0.3)])
    K.poly(sh, [(W * 0.95, H * 0.62), (W * 0.84, H * 0.62), (W * 0.95, H * 0.4)])
    img += (sh.astype(np.float32) / 255)[..., None] * lin("#a8c0d0") * 0.25
    # ledge
    lm = np.zeros((H, W), np.uint8)
    K.poly(lm, [(W * 0.38, H * 0.66), (W, H * 0.62), (W, H * 0.72), (W * 0.38, H * 0.74)])
    la = lm.astype(np.float32) / 255
    img = img * (1 - la[..., None]) + la[..., None] * lin("#b8b2a6") * 0.9
    top = np.zeros((H, W), np.uint8)
    K.poly(top, [(W * 0.38, H * 0.66), (W, H * 0.62), (W, H * 0.63), (W * 0.38, H * 0.672)])
    img += (top.astype(np.float32) / 255)[..., None] * lin("#ffd8a8") * 0.6
    # moss/grass on ledge
    pts = [(W * (0.4 + 0.58 * K.hash01(i, 1)), H * (0.665 - 0.04 * K.hash01(i, 1)) + 2) for i in range(60)]
    grass_blade_field(img, pts, t, p.get("veg", 0.5), seed=7, hmax=60)
    # nest
    cx, cy = W * 0.7, H * 0.645
    nm = np.zeros((H, W), np.uint8)
    K.ellipse(nm, (cx, cy), (120, 46))
    na = nm.astype(np.float32) / 255
    twig = K.noise(H, W, 2, 2, 31)
    img = img * (1 - na[..., None]) + na[..., None] * lin("#5a4026") * (0.6 + 0.8 * twig[..., None])
    for i in range(70):
        a0 = K.hash01(i, 1) * math.pi * 2
        l = 40 + 60 * K.hash01(i, 2)
        x0, y0 = cx + math.cos(a0) * 100, cy + math.sin(a0) * 30
        fm = np.zeros((H, W), np.uint8)
    tw = np.zeros((H, W), np.uint8)
    for i in range(70):
        a0 = K.hash01(i, 1) * math.pi * 2
        l = 30 + 50 * K.hash01(i, 2)
        x0, y0 = cx + math.cos(a0) * 105, cy + math.sin(a0) * 36
        K.line(tw, (x0 - l / 2, y0 - (K.hash01(i, 3) - 0.5) * 20), (x0 + l / 2, y0 + (K.hash01(i, 3) - 0.5) * 20), 2)
    ta = tw.astype(np.float32) / 255
    img = img * (1 - ta[..., None]) + ta[..., None] * lin("#8a6a40")
    # chicks + parent
    cv = SP.Canvas(img)
    for j in range(3):
        bx = cx - 50 + j * 45
        by = cy - 20 - 8 * abs(math.sin(t * 6 + j * 2)) * (j != 1)
        m, r = cv.mask((bx - 30, by - 50, bx + 30, by + 10), lambda mm, ox, oy, bx=bx, by=by, j=j: [
            K.ellipse(mm, (bx - ox, by - oy), (20, 18)), K.circle(mm, (bx - ox, by - 22 - oy), 13),
            K.poly(mm, [(bx - 6 - ox, by - 30 - oy), (bx + 6 - ox, by - 30 - oy), (bx - ox, by - 50 - 6 * abs(math.sin(t * 8 + j)) - oy)])])
        cv.fill(m, r, lin("#6a5a48"))
        K.particles(img, [(bx, by - 46)], [3], [lin("#ffb020") * 1.2])
    land = p.get("land", 0.0)
    if land > 0:
        u = clamp(t / 1.8)
        px = cx + 200 - 160 * smooth(u)
        py = cy - 260 + 200 * smooth(u)
        if u < 1:
            SP.bird_fly(cv, px, py, 80, ph=t * 12, col=lin("#1a1612"))
        else:
            SP.bird_perched(cv, cx + 70, cy - 30, 70, facing=-1, t=t, col=lin("#2a2420"), rim=lin("#ffcf8a") * 1.5, peck=0.5)
    else:
        SP.bird_perched(cv, cx + 90, cy - 30, 70, facing=-1, t=t, col=lin("#2a2420"), rim=lin("#ffcf8a") * 1.5, peck=0.3)
    return push(img, 1.7 + 0.15 * ease(k), 0.7, 0.6)


# ============================================================================ rain on a windshield of an abandoned car
def carrain(W, H, p, t, k, info):
    env = p.get("env", "overcast")
    # outside: blurred overgrown street
    out = S.sky(H, W, "overcast" if env != "storm" else "storm", horizon=0.55, clouds=0.8, t=t, cloud_drift=t * 8,
                cloud_dark=0.4)
    m = B.facade_strip(W, 560, seed=13, kind="mid", floor_px=24, ground=True, sides=True)
    rgb, a = B.shade(m, "overcast", lit=0, veg=p.get("veg", 0.5), decay=0.5)
    K.over(out[H - 560 - 260:H - 260], rgb, a)
    out[H - 260:] = lin("#2a2c2a") * (0.7 + 0.5 * K.noise(260, W, 20, 3, 4)[..., None])
    out = cv2.GaussianBlur(out, (0, 0), 6)
    img = out.copy()
    # raindrops on the glass: refracted blobs
    rng = np.random.default_rng(int(t * 2) % 7 + 11)
    drops = np.zeros((H, W), np.float32)
    rng2 = np.random.default_rng(3)
    for i in range(420):
        x, y = rng2.random() * W, rng2.random() * H * 0.72
        r = 3 + rng2.random() ** 3 * 16
        slide = 0.0
        if r > 10:
            slide = (t * (40 + 60 * rng2.random()) + rng2.random() * 300) % (H * 0.8)
        cv2.circle(drops, (int(x), int((y + slide) % (H * 0.72))), int(r), 1.0, -1, cv2.LINE_AA)
        if r > 10:
            cv2.line(drops, (int(x), int((y + slide) % (H * 0.72))), (int(x), int((y + slide - 3 * r) % (H * 0.72))), 0.5, max(1, int(r / 3)), cv2.LINE_AA)
    # refraction: show a flipped, shifted version inside drops
    flip = cv2.flip(out, -1)
    img = img * (1 - drops[..., None] * 0.7) + drops[..., None] * 0.7 * (flip * 1.15 + 0.02)
    hl = cv2.GaussianBlur(drops, (0, 0), 2) - cv2.GaussianBlur(drops, (0, 0), 5)
    img += np.clip(hl, 0, 1)[..., None] * lin("#ffffff") * 0.6
    if p.get("storm", 0) > 0 and (t % 4.1) < 0.12:
        img += lin("#c8d8ff") * 0.6
    # car interior frame: A-pillars, dashboard, steering wheel, moss
    fm = np.zeros((H, W), np.uint8)
    K.poly(fm, [(0, 0), (260, 0), (120, H), (0, H)])
    K.poly(fm, [(W, 0), (W - 260, 0), (W - 120, H), (W, H)])
    K.poly(fm, [(0, 0), (W, 0), (W, 70), (0, 90)])
    K.poly(fm, [(0, H * 0.74), (W, H * 0.7), (W, H), (0, H)])
    fa = fm.astype(np.float32) / 255
    dash = lin("#16171a") * (0.7 + 0.5 * K.noise(H, W, 30, 3, 51)[..., None])
    img = img * (1 - fa[..., None]) + fa[..., None] * dash
    veg = p.get("veg", 0.2)
    if veg > 0:
        mm = np.clip((K.noise(H, W, 14, 4, 52) - (0.72 - veg * 0.3)) * 5, 0, 1) * fa * (np.arange(H)[:, None] > H * 0.7)
        leaf = K.noise(H, W, 4, 2, 53)
        img = img * (1 - mm[..., None]) + mm[..., None] * (lin("#2a4a1e") * (1 - leaf[..., None]) + lin("#5a8a32") * leaf[..., None]) * 0.8
    sw = np.zeros((H, W), np.uint8)
    cv2.ellipse(sw, (int(W * 0.28 * 8), int(H * 1.02 * 8)), (300 * 8, 210 * 8), 0, 196, 344, 255, 22 * 8, cv2.LINE_AA, 3)
    sa = sw.astype(np.float32) / 255
    img = img * (1 - sa[..., None]) + sa[..., None] * lin("#0c0c0e")
    # dead dashboard: one faint warning light
    return push(img, 1.02 + 0.05 * ease(k), 0.5, 0.45)


# ============================================================================ rust spreading
def rust(W, H, p, t, k, info):
    r = p.get("rust", 0.5)
    base = lin(p.get("paint", "#6a1a1a"))
    n1 = K.noise(H, W, 60, 5, 61); n2 = K.noise(H, W, 6, 3, 62); n3 = K.noise(H, W, 2, 2, 63)
    paint = base * (0.85 + 0.25 * n2[..., None])
    # car body panel highlight
    yy = np.linspace(0, 1, H, dtype=np.float32)[:, None, None]
    paint = paint * (0.6 + 0.6 * np.exp(-((yy - 0.35) / 0.12) ** 2)) + lin("#ffffff") * 0.15 * np.exp(-((yy - 0.33) / 0.02) ** 2)
    front = n1 * 0.55 + 0.15 * n2 + 0.45 * yy[..., 0] ** 1.5 + 0.12 * (n3 > 0.8)
    rm = np.clip((front - (1.0 - r * 0.8)) * 7, 0, 1)
    ring = np.clip(1 - np.abs(front - (1.0 - r * 0.8)) * 20, 0, 1)
    rustc = lin("#7a3a14") * (0.5 + 0.8 * n3[..., None]) * (0.7 + 0.4 * n2[..., None])
    rustc = rustc * (1 - (n3 > 0.75)[..., None] * 0.5)
    img = paint * (1 - rm[..., None]) + rm[..., None] * rustc
    img += ring[..., None] * lin("#c8a070") * 0.25  # bubbled paint edge
    # holes where rust is deepest
    hole = np.clip((front - (1.0 - r * 0.8) - 0.25) * 10, 0, 1)
    img = img * (1 - hole[..., None]) + hole[..., None] * lin("#050404")
    # panel gap + handle
    gm = np.zeros((H, W), np.uint8)
    K.line(gm, (W * 0.62, 0), (W * 0.6, H), 4)
    img *= (1 - gm.astype(np.float32)[..., None] / 255 * 0.9)
    img *= (0.7 + 0.5 * K.radial(H, W, W * 0.4, H * 0.3, W, 1.0))[..., None]
    return push(img, 1.03 + 0.08 * ease(k), 0.45, 0.45, rot=1.5 * k)


# ============================================================================ wood rotting
def wood(W, H, p, t, k, info):
    rot = p.get("rot", 0.5)
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
    n = K.noise(H, W, 40, 3, 71)
    grain = np.sin((yy + n * 60) / 7.0) * 0.5 + 0.5
    plank = (yy // 180) % 2
    base = lin("#7a5232") * (0.65 + 0.35 * grain[..., None]) * (0.85 + 0.15 * plank[..., None])
    gap = ((yy % 180) < 6)
    base[gap] = lin("#0b0805")
    dark = np.clip((K.noise(H, W, 90, 4, 72) - (0.8 - rot * 0.6)) * 3, 0, 1)
    base = base * (1 - dark[..., None] * 0.75)
    # cracks along grain
    cr = (np.abs(np.sin((yy + n * 60) / 7.0 * 0.5 + 1)) < 0.04 * rot) & (K.noise(H, W, 50, 3, 73) > 0.5)
    base[cr] *= 0.2
    # moss + fungus
    moss = np.clip((K.noise(H, W, 30, 4, 74) - (0.92 - rot * 0.35)) * 4, 0, 1) * np.clip((yy / H - 0.3) * 2, 0, 1)
    leaf = K.noise(H, W, 3, 2, 75)
    base = base * (1 - moss[..., None]) + moss[..., None] * (lin("#3a5a1e") * (1 - leaf[..., None]) + lin("#7aa03a") * leaf[..., None])
    img = base.astype(np.float32)
    if rot > 0.4:
        cv = SP.Canvas(img)
        rng = np.random.default_rng(7)
        for i in range(int(14 * (rot - 0.3))):
            x, y = rng.random() * W, rng.random() * H
            r_ = 20 + 30 * rng.random()
            m, rr = cv.mask((x - r_, y - r_, x + r_, y + r_), lambda mm, ox, oy, x=x, y=y, r_=r_: [K.ellipse(mm, (x - ox, y - oy), (r_, r_ * 0.45)),
                                                                                                  K.line(mm, (x - ox, y - oy), (x - ox, y + r_ * 0.6 - oy), r_ * 0.15)])
            SP.rim_fill(cv, m, rr, lin("#c8a878") * 0.7, lin("#fff0d0") * 0.5, 1, 2)
    img *= (0.65 + 0.5 * K.radial(H, W, W * 0.5, H * 0.3, W, 1.0))[..., None]
    return push(img, 1.03 + 0.08 * ease(k), 0.5, 0.5, dx=-30 * k)


# ============================================================================ concrete with roots
def concrete(W, H, p, t, k, info):
    rootk = p.get("roots", 0.5)
    img = surface(W, H, "concrete", 81)
    # formwork lines
    for x in range(0, W, 320):
        cv2.line(img, (x, 0), (x, H), tuple(float(c) * 0.75 for c in lin("#8c8a84")), 2)
    paths = crack_path(17, W, H, 1, 4)
    m = np.zeros((H, W), np.uint8)
    for pts, wk in paths:
        K.polyline(m, pts, (6 + 30 * rootk) * wk)
    a = m.astype(np.float32) / 255
    img = img * (1 - a[..., None]) + a[..., None] * lin("#090807")
    edge = np.clip(cv2.GaussianBlur(a, (0, 0), 8) - a, 0, 1)
    img += edge[..., None] * lin("#d8d2c8") * 0.25
    # roots inside the crack
    rm = np.zeros((H, W), np.uint8)
    for pts, wk in paths:
        n = int(len(pts) * min(1, rootk * 1.4))
        if n >= 2:
            K.polyline(rm, pts[:n], max(2, 22 * rootk * wk))
    ra = rm.astype(np.float32) / 255
    bark = lin("#5a4030") * (0.6 + 0.6 * K.noise(H, W, 4, 3, 82)[..., None])
    hl = np.clip(cv2.GaussianBlur(ra, (0, 0), 3) - cv2.GaussianBlur(ra, (0, 0), 1) * 0.6, 0, 1)
    img = img * (1 - ra[..., None]) + ra[..., None] * bark
    img += hl[..., None] * lin("#e8c8a0") * 0.15
    # spalling chunks
    img *= (0.7 + 0.45 * K.radial(H, W, W * 0.35, H * 0.25, W * 1.1, 1.0))[..., None]
    return push(img, 1.03 + 0.1 * ease(k), 0.5, 0.5)


# ============================================================================ soil strata
LAYERS = [("#4a6a2a", 0.06), ("#3b2a1c", 0.16), ("#5a4028", 0.16), ("#6a5a42", 0.18), ("#4a4038", 0.2), ("#7a6a58", 0.24)]


def strata(W, H, p, t, k, info):
    depth = p.get("depth", 0.0)  # camera scroll 0..1 (fraction of the column)
    total = H * 2.6
    off = depth * (total - H)
    yy = np.arange(H, dtype=np.float32)[:, None] + off
    xs = np.arange(W, dtype=np.float32)[None, :]
    img = np.zeros((H, W, 3), np.float32)
    acc = 0.0
    bounds = []
    for i, (c, frac) in enumerate(LAYERS):
        y0 = acc * total; acc += frac; y1 = acc * total
        wav = 18 * np.sin(xs / (190 + i * 40) + i) + 10 * np.sin(xs / 61 + i * 2)
        m = ((yy >= y0 + (wav if i else 0)) & (yy < y1 + wav)).astype(np.float32)
        n = K.noise(H, W, 6 + i * 2, 3, 90 + i)
        img += m[..., None] * lin(c) * (0.7 + 0.5 * n[..., None])
        bounds.append((y0, y1))
    # pebbles
    rng = np.random.default_rng(91)
    for i in range(260):
        x, y = rng.random() * W, rng.random() * total - off
        if -20 < y < H + 20:
            r = 3 + rng.random() * 9
            cv2.ellipse(img, (int(x), int(y)), (int(r * 1.4), int(r)), rng.random() * 180, 0, 360,
                        tuple(float(v) for v in lin("#8a8070") * (0.5 + 0.5 * rng.random())), -1, cv2.LINE_AA)
    # grass + surface on top
    if off < 200:
        sy = -off
        img[: max(0, int(sy))] = S.sky(H, W, "day", horizon=0.95)[: max(0, int(sy))] if sy > 0 else img[:0]
        pts = [(x, sy + total * 0.0 + 4) for x in np.linspace(0, W, 220)]
        grass_blade_field(img, pts, t, 1.0, seed=4, hmax=70)
    # buried objects
    objs = p.get("objects", ["bottle", "glass", "ceramic", "can"])
    pos = {"bottle": (0.24, 0.30), "glass": (0.68, 0.36), "ceramic": (0.42, 0.43), "can": (0.75, 0.55), "phone": (0.5, 0.36),
           "brick": (0.16, 0.62)}
    anchors = {}
    for o in objs:
        fx, fy = pos[o]
        x, y = W * fx, fy * total - off
        if not (-200 < y < H + 200):
            continue
        anchors[o] = (x, y)
        draw_object(img, o, x, y)
    # roots reaching down
    rm = np.zeros((H, W), np.uint8)
    rng = np.random.default_rng(92)
    for i in range(10):
        x = rng.random() * W; y = -off + 20
        pts = [(x, y)]
        for j in range(30):
            x += (rng.random() - 0.5) * 30; y += 14 + rng.random() * 10
            pts.append((x, y))
        K.polyline(rm, pts, 3)
    ra = rm.astype(np.float32) / 255
    img = img * (1 - ra[..., None] * 0.8) + ra[..., None] * 0.8 * lin("#2a1c12")
    img *= (0.75 + 0.4 * K.radial(H, W, W * 0.5, H * 0.4, W, 1.0))[..., None]
    info["anchors"] = dict(anchors, center=(W / 2, H / 2))
    return img


def draw_object(img, o, x, y):
    H, W = img.shape[:2]
    cv = SP.Canvas(img)
    if o == "bottle":
        m, r = cv.mask((x - 140, y - 60, x + 140, y + 60), lambda mm, ox, oy: [
            K.poly(mm, [(x - 110 - ox, y - 32 - oy), (x + 40 - ox, y - 32 - oy), (x + 80 - ox, y - 14 - oy), (x + 120 - ox, y - 12 - oy),
                        (x + 120 - ox, y + 12 - oy), (x + 80 - ox, y + 14 - oy), (x + 40 - ox, y + 32 - oy), (x - 110 - ox, y + 32 - oy)])])
        SP.rim_fill(cv, m, r, lin("#6aa0c8") * 0.55, lin("#e8f4ff") * 1.2, 1, 3)
        K.particles(img, [(x - 40, y - 18)], [6], [lin("#ffffff") * 0.6])
    elif o == "glass":
        for j in range(4):
            a = j * 1.3
            pts = [(x + math.cos(a) * 40 + dx, y + math.sin(a) * 25 + dy) for dx, dy in ((-30, -10), (20, -24), (34, 12), (-10, 20))]
            m, r = cv.mask((x - 120, y - 90, x + 120, y + 90), lambda mm, ox, oy, pts=pts: K.poly(mm, [(a_ - ox, b_ - oy) for a_, b_ in pts]))
            SP.rim_fill(cv, m, r, lin("#3a7a4a") * 0.6, lin("#d8ffe0") * 1.2, 1, 2)
    elif o == "ceramic":
        outer = [(x + math.cos(a) * 110, y + math.sin(a) * 62) for a in np.linspace(math.radians(195), math.radians(345), 20)]
        inner = [(x + math.cos(a) * 82, y + 12 + math.sin(a) * 38) for a in np.linspace(math.radians(345), math.radians(195), 20)]
        shard = outer + [(x + 96, y - 6), (x + 70, y + 4)] + inner + [(x - 80, y + 6), (x - 100, y - 2)]
        m, r = cv.mask((x - 130, y - 90, x + 130, y + 60), lambda mm, ox, oy: K.poly(mm, [(a_ - ox, b_ - oy) for a_, b_ in shard]))
        SP.rim_fill(cv, m, r, lin("#d8cfc0") * 0.75, lin("#ffffff"), 1, 3)
        band = [(x + math.cos(a) * 100, y + 4 + math.sin(a) * 54) for a in np.linspace(math.radians(205), math.radians(335), 16)]
        m2, r2 = cv.mask((x - 130, y - 90, x + 130, y + 60), lambda mm, ox, oy: K.polyline(mm, [(a_ - ox, b_ - oy) for a_, b_ in band], 6))
        cv.fill(m2, r2, lin("#2a5aa0") * 0.8)
    elif o == "can":
        m, r = cv.mask((x - 80, y - 60, x + 80, y + 60), lambda mm, ox, oy: K.poly(mm, [(x - 60 - ox, y - 40 - oy), (x + 50 - ox, y - 30 - oy),
                                                                                       (x + 56 - ox, y + 36 - oy), (x - 54 - ox, y + 42 - oy)]))
        rr = K.noise(int(r[3] - r[1]), int(r[2] - r[0]), 4, 3, 95) if m is not None else None
        SP.rim_fill(cv, m, r, lin("#7a3a14") * 0.6, lin("#ffb070") * 0.6, 1, 2)
    elif o == "phone":
        m, r = cv.mask((x - 60, y - 100, x + 60, y + 100), lambda mm, ox, oy: K.poly(mm, [(x - 40 - ox, y - 80 - oy), (x + 46 - ox, y - 72 - oy),
                                                                                         (x + 40 - ox, y + 80 - oy), (x - 46 - ox, y + 72 - oy)]))
        SP.rim_fill(cv, m, r, lin("#14161a"), lin("#9ab0c8") * 0.8, 1, 2)
    elif o == "brick":
        m, r = cv.mask((x - 90, y - 40, x + 90, y + 40), lambda mm, ox, oy: K.poly(mm, [(x - 80 - ox, y - 30 - oy), (x + 80 - ox, y - 26 - oy),
                                                                                       (x + 78 - ox, y + 30 - oy), (x - 82 - ox, y + 26 - oy)]))
        SP.rim_fill(cv, m, r, lin("#8a3a24") * 0.7, lin("#ffb08a") * 0.5, 1, 2)


# ============================================================================ car under soil
def buriedcar(W, H, p, t, k, info):
    env = p.get("env", "day")
    bur = p.get("buried", 0.5)
    img = S.sky(H, W, env, horizon=0.5, clouds=0.4, t=t, cloud_drift=t * 4)
    cv = SP.Canvas(img)
    for i, x in enumerate((140, 460, 1500, 1800)):
        SP.tree(cv, x, H * 0.62, 34, h=12, seed=60 + i, season="summer", env_k=0.85)
    gl = int(H * 0.7)
    img[gl:] = lin("#4a6a2a") * (0.6 + 0.6 * K.noise(H - gl, W, 10, 3, 101)[..., None])
    cy = gl + 170 * bur
    SP.car_side(cv, W * 0.52, cy, 170, facing=1, col=SP.CAR_COLS[2], rust=min(1, 0.4 + bur), moss=min(1, bur * 1.2), env_k=0.8)
    sm = np.zeros((H, W), np.uint8)
    xs = np.arange(0, W + 20, 20)
    prof = [(x, gl + 10 * math.sin(x / 70.0) + 6 * K.hash01(x, 3) - 30 * math.exp(-((x - W * 0.52) / 300) ** 2) * bur) for x in xs]
    K.poly(sm, prof + [(W, H), (0, H)])
    sa = sm.astype(np.float32) / 255
    ground = lin("#3f5a26") * (0.55 + 0.6 * K.noise(H, W, 10, 3, 104)[..., None])
    img = img * (1 - sa[..., None]) + sa[..., None] * ground
    pts_g = [(x, gl + 10 * math.sin(x / 70.0) + 6 * K.hash01(int(x), 3) - 30 * math.exp(-((x - W * 0.52) / 300) ** 2) * bur)
             for x in np.linspace(0, W, 300)]
    grass_blade_field(img, pts_g, t, 1.0, seed=9, hmax=45)
    pts2 = [(K.hash01(i, 7) * W, gl + 40 + K.hash01(i, 8) * (H - gl - 40)) for i in range(200)]
    grass_blade_field(img, pts2, t, 1.0, seed=10, hmax=70)
    info["anchors"] = {"center": (W * 0.52, cy - 80)}
    return push(img, 1.0 + 0.06 * ease(k), 0.5, 0.6)


SUBS = dict(crack=crack, nest=nest, carrain=carrain, rust=rust, wood=wood, concrete=concrete, strata=strata, buriedcar=buriedcar)


def render(W, H, sub, p, t, k, info):
    return SUBS[sub](W, H, p, t, k, info)
