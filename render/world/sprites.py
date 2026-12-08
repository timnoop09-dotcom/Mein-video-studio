"""2D sprites drawn at a screen position and scale (pixels per metre): people, cars,
street furniture, trees, grass, animals, birds, props. Silhouettes get a rim light.

All draw functions take a Canvas (frame image + optional alpha/id buffers)."""
import math
import numpy as np
import cv2
from . import kit as K
from .kit import lin

SH = K.SHIFT
SCF = float(1 << SH)


class Canvas:
    """wraps a float image; draws shapes through small local masks"""

    def __init__(self, img, alpha=None):
        self.img = img
        self.alpha = alpha
        self.H, self.W = img.shape[:2]

    def region(self, x0, y0, x1, y1):
        X0, Y0 = max(0, int(math.floor(x0))), max(0, int(math.floor(y0)))
        X1, Y1 = min(self.W, int(math.ceil(x1))), min(self.H, int(math.ceil(y1)))
        if X1 <= X0 or Y1 <= Y0:
            return None
        return X0, Y0, X1, Y1

    def mask(self, bbox, draw):
        """draw(mask, ox, oy) with coordinates offset by (-ox,-oy); returns (mask, region)"""
        r = self.region(*bbox)
        if r is None:
            return None, None
        X0, Y0, X1, Y1 = r
        m = np.zeros((Y1 - Y0, X1 - X0), np.uint8)
        draw(m, X0, Y0)
        return m, r

    def fill(self, m, r, color, opacity=1.0, add=False):
        if m is None:
            return
        X0, Y0, X1, Y1 = r
        a = m.astype(np.float32) * (opacity / 255.0)
        reg = self.img[Y0:Y1, X0:X1]
        col = np.asarray(color, np.float32)
        if add:
            reg += a[..., None] * col
        else:
            reg *= (1 - a)[..., None]
            reg += a[..., None] * col
            if self.alpha is not None:
                ar = self.alpha[Y0:Y1, X0:X1]
                ar += a * (1 - ar)


def O(pts, ox, oy):
    return [(x - ox, y - oy) for x, y in pts]


def rim_fill(cv, m, r, base, rim, side=1, w=2, rim_k=1.0):
    """fill silhouette with base colour and a rim light on one side (side=+1 light from right)"""
    if m is None:
        return
    cv.fill(m, r, base)
    if rim is not None and rim_k > 0:
        M = np.float32([[1, 0, -side * w], [0, 1, w * 0.4]])
        sh = cv2.warpAffine(m, M, (m.shape[1], m.shape[0]))
        edge = cv2.subtract(m, sh)
        edge = cv2.GaussianBlur(edge, (0, 0), 0.7)
        cv.fill(edge, r, np.asarray(rim, np.float32) * rim_k, add=True)


# ============================================================================ people
def gait(ph):
    """joint angles (radians) for a walk cycle phase ph in [0, 2pi)"""
    th_f = 0.42 * math.sin(ph)               # front thigh
    th_b = -th_f
    kn_f = 0.15 + 0.55 * max(0.0, math.sin(ph - 1.2))
    kn_b = 0.15 + 0.55 * max(0.0, math.sin(ph + math.pi - 1.2))
    ar_f = -0.38 * math.sin(ph)
    ar_b = -ar_f
    bob = 0.025 * math.cos(2 * ph)
    return th_f, th_b, kn_f, kn_b, ar_f, ar_b, bob


def person_side(cv, x, y, s, ph=0.0, facing=1, look=None, h=1.75, build=1.0, coat=0.0, bag=False,
                pose="walk", dissolve=0.0, seed=0):
    """side view person; (x, y) = point between the feet on the ground, s = px per metre."""
    look = look or {}
    base = look.get("base", lin("#14161b"))
    base2 = look.get("base2", base * 0.65)
    rim = look.get("rim", lin("#ffb878") * 1.4)
    rimside = look.get("rimside", facing)
    k = h / 1.75 * s
    th_f, th_b, kn_f, kn_b, ar_f, ar_b, bob = gait(ph) if pose == "walk" else (0.04, -0.04, 0.05, 0.05, 0.08, -0.06, 0.0)
    if pose == "stand":
        bob = 0.004 * math.sin(ph)
    hip = np.array([x, y - (0.93 + bob) * k])
    sho = hip + np.array([0.02 * facing * k, -0.52 * k])
    head = sho + np.array([0.03 * facing * k, -0.2 * k])
    thigh, shin, up, fore = 0.46 * k, 0.47 * k, 0.29 * k, 0.27 * k
    lw = 0.075 * k * build

    def leg(th, kn):
        knee = hip + thigh * np.array([math.sin(th) * facing, math.cos(th)])
        a2 = th - kn
        foot = knee + shin * np.array([math.sin(a2) * facing, math.cos(a2)])
        toe = foot + np.array([0.13 * k * facing, 0])
        return knee, foot, toe

    def arm(a):
        el = sho + up * np.array([math.sin(a) * facing, math.cos(a)])
        a2 = a + 0.35
        hand = el + fore * np.array([math.sin(a2) * facing, math.cos(a2)])
        return el, hand
    bb = (x - 0.8 * k, y - 1.95 * k, x + 0.8 * k, y + 0.08 * k)

    def draw_back(m, ox, oy):
        kn, ft, to = leg(th_b, kn_b)
        K.capsule(m, (hip[0] - ox, hip[1] - oy), (kn[0] - ox, kn[1] - oy), lw * 1.05)
        K.capsule(m, (kn[0] - ox, kn[1] - oy), (ft[0] - ox, ft[1] - oy), lw * 0.85)
        K.capsule(m, (ft[0] - ox, ft[1] - oy), (to[0] - ox, to[1] - oy), lw * 0.6)
        el, hd = arm(ar_b)
        K.capsule(m, (sho[0] - ox, sho[1] - oy), (el[0] - ox, el[1] - oy), lw * 0.7)
        K.capsule(m, (el[0] - ox, el[1] - oy), (hd[0] - ox, hd[1] - oy), lw * 0.6)

    def draw_front(m, ox, oy):
        # torso
        tw = 0.13 * k * build
        tor = [(sho[0] - tw * 0.9, sho[1] + 0.02 * k), (sho[0] + tw * 1.0, sho[1] + 0.02 * k),
               (hip[0] + tw * 0.95, hip[1] + 0.05 * k), (hip[0] - tw * 0.95, hip[1] + 0.05 * k)]
        K.poly(m, O(tor, ox, oy))
        if coat > 0:
            cl = coat * 0.45 * k
            K.poly(m, O([(hip[0] - tw, hip[1] - 0.05 * k), (hip[0] + tw * 1.05, hip[1] - 0.05 * k),
                         (hip[0] + tw * 1.35, hip[1] + cl), (hip[0] - tw * 1.3, hip[1] + cl)], ox, oy))
        # neck + head
        K.capsule(m, (sho[0] - ox, sho[1] - oy), (head[0] - ox, head[1] + 0.06 * k - oy), 0.045 * k)
        K.ellipse(m, (head[0] - ox, head[1] - oy), (0.095 * k, 0.115 * k), 0)
        kn, ft, to = leg(th_f, kn_f)
        K.capsule(m, (hip[0] - ox, hip[1] - oy), (kn[0] - ox, kn[1] - oy), lw * 1.1)
        K.capsule(m, (kn[0] - ox, kn[1] - oy), (ft[0] - ox, ft[1] - oy), lw * 0.9)
        K.capsule(m, (ft[0] - ox, ft[1] - oy), (to[0] - ox, to[1] - oy), lw * 0.62)
        el, hd = arm(ar_f)
        K.capsule(m, (sho[0] - ox, sho[1] - oy), (el[0] - ox, el[1] - oy), lw * 0.72)
        K.capsule(m, (el[0] - ox, el[1] - oy), (hd[0] - ox, hd[1] - oy), lw * 0.62)
        if bag:
            K.poly(m, O([(hd[0] - 0.09 * k, hd[1]), (hd[0] + 0.09 * k, hd[1]), (hd[0] + 0.1 * k, hd[1] + 0.22 * k),
                         (hd[0] - 0.1 * k, hd[1] + 0.22 * k)], ox, oy))
    mb, r = cv.mask(bb, draw_back)
    mf, _ = cv.mask(bb, draw_front)
    if mb is None:
        return
    if dissolve > 0:
        mb, mf = _dissolve(mb, dissolve, seed), _dissolve(mf, dissolve, seed + 1)
    rim_fill(cv, mb, r, base2, rim * 0.5, rimside, max(1, k * 0.012))
    rim_fill(cv, mf, r, base, rim, rimside, max(1, k * 0.014))
    if dissolve > 0:
        _dissolve_glow(cv, mf, r, dissolve, seed)


def person_front(cv, x, y, s, ph=0.0, h=1.75, look=None, build=1.0, away=False, dissolve=0.0, seed=0, pose="walk"):
    """front/back view walker (moving along depth)"""
    look = look or {}
    base = look.get("base", lin("#14161b"))
    rim = look.get("rim", lin("#ffb878") * 1.4)
    k = h / 1.75 * s
    st = math.sin(ph) if pose == "walk" else 0.0
    bob = 0.02 * abs(math.cos(ph)) if pose == "walk" else 0
    hipy = y - (0.93 - bob) * k
    shoy = hipy - 0.5 * k
    hw = 0.17 * k * build
    bb = (x - 0.5 * k, y - 1.9 * k, x + 0.5 * k, y + 0.05 * k)

    def draw(m, ox, oy):
        K.poly(m, O([(x - hw, shoy), (x + hw, shoy), (x + hw * 0.85, hipy + 0.04 * k), (x - hw * 0.85, hipy + 0.04 * k)], ox, oy))
        for side, ss in ((-1, st), (1, -st)):
            lx = x + side * 0.085 * k
            fy = y - max(0, ss) * 0.06 * k
            K.capsule(m, (lx - ox, hipy - oy), (lx + side * 0.01 * k - ox, fy - 0.05 * k - oy), 0.07 * k * build)
            ax = x + side * (hw + 0.03 * k)
            K.capsule(m, (ax - ox, shoy + 0.03 * k - oy), (ax + side * 0.03 * k - ox, shoy + (0.55 + 0.05 * ss) * k - oy), 0.055 * k)
        K.capsule(m, (x - ox, shoy - oy), (x - ox, shoy - 0.12 * k - oy), 0.05 * k)
        K.ellipse(m, (x - ox, shoy - 0.2 * k - oy), (0.095 * k, 0.115 * k))
    m, r = cv.mask(bb, draw)
    if m is None:
        return
    if dissolve > 0:
        m = _dissolve(m, dissolve, seed)
    rim_fill(cv, m, r, base, rim, 1, max(1, k * 0.014))
    if dissolve > 0:
        _dissolve_glow(cv, m, r, dissolve, seed)


def person_seated(cv, x, y, s, t=0.0, facing=1, look=None, eat=True, dissolve=0.0, seed=0, h=1.75, lean=0.0):
    """seated person in profile; (x,y) = seat front edge at seat height"""
    look = look or {}
    base = look.get("base", lin("#1a1716"))
    rim = look.get("rim", lin("#ffb070") * 1.6)
    k = h / 1.75 * s
    hip = np.array([x - 0.18 * facing * k, y - 0.05 * k])
    knee = hip + np.array([0.45 * facing * k, 0.0])
    foot = knee + np.array([0.03 * facing * k, 0.46 * k])
    sho = hip + np.array([(0.06 + lean) * facing * k, -0.5 * k])
    head = sho + np.array([0.05 * facing * k, -0.21 * k])
    lift = 0.5 + 0.5 * math.sin(t * 1.3 + seed) if eat else 0.0
    lift = max(0.0, lift - 0.5) * 2
    el = sho + np.array([0.12 * facing * k, 0.26 * k])
    hand = el + np.array([0.22 * facing * k, (-0.02 - 0.3 * lift) * k])
    bb = (x - 0.7 * k, y - 1.1 * k, x + 0.9 * k, y + 0.6 * k)

    def draw(m, ox, oy):
        tw = 0.12 * k
        K.poly(m, O([(sho[0] - tw, sho[1]), (sho[0] + tw, sho[1]), (hip[0] + tw, hip[1] + 0.06 * k), (hip[0] - tw, hip[1] + 0.06 * k)], ox, oy))
        K.capsule(m, (hip[0] - ox, hip[1] - oy), (knee[0] - ox, knee[1] - oy), 0.085 * k)
        K.capsule(m, (knee[0] - ox, knee[1] - oy), (foot[0] - ox, foot[1] - oy), 0.065 * k)
        K.capsule(m, (sho[0] - ox, sho[1] - oy), (head[0] - ox, head[1] + 0.06 * k - oy), 0.045 * k)
        K.ellipse(m, (head[0] - ox, head[1] - oy), (0.095 * k, 0.115 * k))
        K.capsule(m, (sho[0] - ox, sho[1] + 0.03 * k - oy), (el[0] - ox, el[1] - oy), 0.055 * k)
        K.capsule(m, (el[0] - ox, el[1] - oy), (hand[0] - ox, hand[1] - oy), 0.047 * k)
    m, r = cv.mask(bb, draw)
    if m is None:
        return
    if dissolve > 0:
        m = _dissolve(m, dissolve, seed)
    rim_fill(cv, m, r, base, rim, -facing, max(1, k * 0.016))
    if dissolve > 0:
        _dissolve_glow(cv, m, r, dissolve, seed)


def _dissolve(m, d, seed):
    n = K.noise(m.shape[0], m.shape[1], max(2.0, m.shape[0] / 24), 3, seed + 500)
    keep = (n > d * 1.15).astype(np.float32)
    return (m.astype(np.float32) * keep).astype(np.uint8)


def _dissolve_glow(cv, m, r, d, seed):
    n = K.noise(m.shape[0], m.shape[1], max(2.0, m.shape[0] / 24), 3, seed + 500)
    edge = np.clip(1 - np.abs(n - d * 1.15) * 14, 0, 1) * (n > d * 1.15 - 0.08)
    big = cv2.dilate(m, np.ones((5, 5), np.uint8))
    edge = edge * (big > 0)
    cv.fill((edge * 255).astype(np.uint8), r, lin("#ffc690") * 3.0 * (1 - d) ** 0.5, add=True)


def dust_particles(img, x, y, s, d, seed=0, n=40):
    """glowing motes rising from a vanishing person; d = dissolve progress (0..1)"""
    if d <= 0 or d >= 1.6:
        return
    rng = np.random.default_rng(seed)
    px = x + (rng.random(n) - 0.5) * 0.6 * s
    py = y - rng.random(n) * 1.8 * s
    life = np.clip(d * 1.4 - rng.random(n) * 0.5, 0, 1)
    py = py - life * (0.4 + rng.random(n)) * s * 0.8
    px = px + np.sin(life * 4 + rng.random(n) * 6) * 0.08 * s
    sizes = np.maximum(0.6, s * 0.006 * (0.6 + rng.random(n)))
    al = np.sin(np.clip(life, 0, 1) * math.pi) * (life > 0)
    cols = [lin("#ffcf9a") * 2.0] * n
    K.particles(img, list(zip(px, py)), sizes, cols, al)


# ============================================================================ cars
CAR_COLS = ["#1c1f24", "#2a2d33", "#5a1e1a", "#1d2a3a", "#c9c6c0", "#3a3c40", "#6b6f73", "#22302a"]


def car_rear(cv, x, y, s, col=None, lights=1.0, brake=0.0, front=False, hazard=0.0, t=0.0, dirt=0.0, env_k=1.0):
    """car seen from behind (or front=True: from the front). (x,y)=ground centre."""
    col = lin(col or "#2a2d33") * env_k
    w, hb, hr = 1.8 * s, 0.75 * s, 1.45 * s
    bb = (x - w * 0.6, y - hr - 4, x + w * 0.6, y + 4)

    def body(m, ox, oy):
        K.poly(m, O([(x - w / 2, y - 0.25 * s), (x + w / 2, y - 0.25 * s), (x + w / 2 * 0.98, y - hb),
                     (x - w / 2 * 0.98, y - hb)], ox, oy))
        K.poly(m, O([(x - w * 0.42, y - hb), (x + w * 0.42, y - hb), (x + w * 0.34, y - hr), (x - w * 0.34, y - hr)], ox, oy))

    def wheels(m, ox, oy):
        for sx_ in (-1, 1):
            K.poly(m, O([(x + sx_ * w * 0.46 - 0.12 * s, y), (x + sx_ * w * 0.46 + 0.12 * s, y),
                         (x + sx_ * w * 0.46 + 0.12 * s, y - 0.3 * s), (x + sx_ * w * 0.46 - 0.12 * s, y - 0.3 * s)], ox, oy))

    def glass(m, ox, oy):
        K.poly(m, O([(x - w * 0.38, y - hb - 0.05 * s), (x + w * 0.38, y - hb - 0.05 * s), (x + w * 0.31, y - hr + 0.07 * s),
                     (x - w * 0.31, y - hr + 0.07 * s)], ox, oy))
    m, r = cv.mask(bb, wheels); cv.fill(m, r, lin("#08090b"))
    m, r = cv.mask(bb, body)
    rim_fill(cv, m, r, col, lin("#9fb3c8") * 0.25 * env_k, 1, max(1, s * 0.02))
    m, r = cv.mask(bb, glass); cv.fill(m, r, lin("#0b0f14") + col * 0.15)
    # lights
    lcol = lin("#fff1d6") * 6 if front else lin("#ff2a14") * (2.0 + 4 * brake)
    for sx_ in (-1, 1):
        def lamp(m, ox, oy, sx_=sx_):
            cx = x + sx_ * w * 0.38
            K.poly(m, O([(cx - 0.17 * s, y - 0.62 * s), (cx + 0.17 * s, y - 0.62 * s), (cx + 0.17 * s, y - 0.5 * s),
                         (cx - 0.17 * s, y - 0.5 * s)], ox, oy))
        m, r = cv.mask(bb, lamp)
        if lights > 0:
            cv.fill(m, r, lcol * lights, add=True)
        else:
            cv.fill(m, r, lin("#3a1410") if not front else lin("#5a5a58"))
        if hazard > 0 and (int(t * 2.4) % 2 == 0):
            cv.fill(m, r, lin("#ff9a2a") * 5 * hazard, add=True)
    if dirt > 0:
        m, r = cv.mask(bb, body)
        if m is not None:
            n = K.noise(m.shape[0], m.shape[1], max(2, s * 0.1), 3, 77)
            dm = (m.astype(np.float32) * np.clip((n - 0.4) * 2 * dirt, 0, 1)).astype(np.uint8)
            cv.fill(dm, r, lin("#4a3a2a") * 0.5)


def car_side(cv, x, y, s, facing=1, col=None, lights=0.0, wheel_rot=0.0, rust=0.0, moss=0.0, buried=0.0, env_k=1.0,
             look_rim=None, glass_col=None):
    """side view sedan, (x,y) = ground point under the car centre"""
    col = lin(col or "#5a1e1a") * env_k
    L = 4.6 * s
    f = facing

    def P_(u, v):  # u along car (-0.5 rear .. 0.5 front), v height in metres
        return (x + u * L * f, y - v * s)
    body = [P_(-0.5, 0.35), P_(-0.49, 0.78), P_(-0.36, 0.86), P_(-0.22, 1.38), P_(0.16, 1.4), P_(0.3, 0.9),
            P_(0.49, 0.8), P_(0.5, 0.5), P_(0.48, 0.3), P_(-0.48, 0.3)]
    win = [P_(-0.19, 0.9), P_(-0.16, 1.3), P_(0.13, 1.32), P_(0.25, 0.9)]
    bb = (x - L * 0.6, y - 1.6 * s, x + L * 0.6, y + 2)

    def db(m, ox, oy):
        K.poly(m, O(body, ox, oy))
    m, r = cv.mask(bb, db)
    rim_fill(cv, m, r, col, look_rim if look_rim is not None else lin("#c8d4e0") * 0.3 * env_k, -1, max(1, s * 0.03))
    if rust > 0 and m is not None:
        n = K.noise(m.shape[0], m.shape[1], max(2, s * 0.25), 4, 12)
        rm = (m.astype(np.float32) * np.clip((rust * 1.3 - n) * 4, 0, 1)).astype(np.uint8)
        cv.fill(rm, r, lin("#6a3418") * env_k * (0.6 + 0.6 * K.noise(m.shape[0], m.shape[1], 3, 2, 13))[..., None].mean())
    m, r = cv.mask(bb, lambda mm, ox, oy: K.poly(mm, O(win, ox, oy)))
    cv.fill(m, r, glass_col if glass_col is not None else lin("#141c24") * env_k)
    for u in (-0.32, 0.32):
        c = P_(u, 0.33)
        m, r = cv.mask(bb, lambda mm, ox, oy, c=c: K.circle(mm, (c[0] - ox, c[1] - oy), 0.33 * s))
        cv.fill(m, r, lin("#0a0a0c"))
        m, r = cv.mask(bb, lambda mm, ox, oy, c=c: K.circle(mm, (c[0] - ox, c[1] - oy), 0.17 * s))
        cv.fill(m, r, lin("#55585c") * env_k * (1 - rust * 0.6))
    if lights > 0:
        c = P_(0.49, 0.62)
        m, r = cv.mask(bb, lambda mm, ox, oy: K.ellipse(mm, (c[0] - ox, c[1] - oy), (0.06 * s, 0.07 * s)))
        cv.fill(m, r, lin("#fff1d6") * 5 * lights, add=True)
    if moss > 0 and True:
        m, r = cv.mask(bb, db)
        if m is not None:
            n = K.noise(m.shape[0], m.shape[1], max(2, s * 0.12), 4, 21)
            yy = np.linspace(0, 1, m.shape[0], dtype=np.float32)[:, None]
            cover = np.clip((moss * 1.4 - n * 0.8 - (1 - yy) * 0.5) * 5, 0, 1)
            cv.fill((m * cover).astype(np.uint8), r, lin("#3c5a26") * env_k * 0.9)


# ============================================================================ street furniture
def traffic_light(cv, x, y, s, state="green", on=1.0, env_k=1.0, t=0.0, pole_h=3.2):
    pole = lin("#15171a") * env_k
    bb = (x - 0.5 * s, y - (pole_h + 1.2) * s, x + 0.5 * s, y + 2)
    m, r = cv.mask(bb, lambda mm, ox, oy: K.line(mm, (x - ox, y - oy), (x - ox, y - pole_h * s - oy), max(1, 0.12 * s)))
    cv.fill(m, r, pole)
    bx0, by0 = x - 0.18 * s, y - (pole_h + 1.05) * s
    m, r = cv.mask(bb, lambda mm, ox, oy: K.poly(mm, O([(bx0, by0), (bx0 + 0.36 * s, by0), (bx0 + 0.36 * s, by0 + 1.0 * s),
                                                         (bx0, by0 + 1.0 * s)], ox, oy)))
    cv.fill(m, r, lin("#0e1013") * env_k)
    cols = {"red": "#ff2b1a", "yellow": "#ffb31a", "green": "#2bff8a"}
    for i, nm in enumerate(("red", "yellow", "green")):
        cy = by0 + (0.18 + i * 0.32) * s
        m, r = cv.mask(bb, lambda mm, ox, oy, cy=cy: K.circle(mm, (x - ox, cy - oy), 0.11 * s))
        if state == nm and on > 0:
            cv.fill(m, r, lin(cols[nm]) * 7 * on, add=True)
        else:
            cv.fill(m, r, lin(cols[nm]) * 0.04 * env_k)
    if on > 0 and state in cols:
        cy = by0 + (0.18 + ("red", "yellow", "green").index(state) * 0.32) * s
        K.particles(cv.img, [(x, cy)], [0.35 * s], [lin(cols[state]) * 0.5 * on])


def street_lamp(cv, x, y, s, on=1.0, side=1, env_k=1.0, h=6.5):
    pole = lin("#16181b") * env_k
    top = (x, y - h * s)
    arm = (x + side * 1.4 * s, y - (h + 0.15) * s)
    bb = (x - 2 * s, y - (h + 1) * s, x + 2 * s, y + 2)

    def d(m, ox, oy):
        K.line(m, (x - ox, y - oy), (top[0] - ox, top[1] - oy), max(1, 0.14 * s))
        K.line(m, (top[0] - ox, top[1] - oy), (arm[0] - ox, arm[1] - oy), max(1, 0.09 * s))
        K.ellipse(m, (arm[0] - ox, arm[1] + 0.06 * s - oy), (0.32 * s, 0.09 * s))
    m, r = cv.mask(bb, d)
    cv.fill(m, r, pole)
    if on > 0:
        K.particles(cv.img, [(arm[0], arm[1] + 0.15 * s)], [0.25 * s], [lin("#ffc27a") * 4 * on])
        K.particles(cv.img, [(arm[0], arm[1] + 0.4 * s)], [1.6 * s], [lin("#ffb060") * 0.25 * on])


# ============================================================================ vegetation
def tree(cv, x, y, s, h=8.0, seed=0, season="summer", density=1.0, env_k=1.0, light=None, sway=0.0, snow=0.0,
         dark=1.0):
    """branching tree with clustered foliage. light: key colour for lit side."""
    rng = np.random.default_rng(abs(int(seed)) + 1)
    bark = lin("#2b2119") * env_k * dark
    leaf_cols = {"spring": ("#6c9a3c", "#93bf55"), "summer": ("#2f5222", "#4c7a32"), "autumn": ("#9a4a1e", "#d1902e"),
                 "winter": None}[season]
    light = lin("#ffe2b0") if light is None else light
    segs, blobs = [], []

    def grow(p, ang, ln, wdt, depth):
        q = (p[0] + math.cos(ang) * ln, p[1] - math.sin(ang) * ln)
        segs.append((p, q, wdt))
        if depth == 0 or ln < 0.4:
            blobs.append(q)
            return
        n = 2 if rng.random() < 0.7 else 3
        for i in range(n):
            da = (rng.random() - 0.5) * 1.1 + (i - (n - 1) / 2) * 0.55
            grow(q, ang + da + sway * 0.05 * depth, ln * rng.uniform(0.62, 0.8), wdt * 0.68, depth - 1)
    trunk = h * 0.38
    grow((0.0, 0.0), math.pi / 2 + (rng.random() - 0.5) * 0.1, trunk, h * 0.045, 4)
    sc = s
    pts = [(x + a[0] * sc, y + a[1] * sc) for a, b, w in segs]
    bb = (x - h * 0.7 * s, y - h * 1.15 * s, x + h * 0.7 * s, y + 2)

    def db(m, ox, oy):
        for a, b, w in segs:
            K.line(m, (x + a[0] * sc - ox, y + a[1] * sc - oy), (x + b[0] * sc - ox, y + b[1] * sc - oy), max(1, w * sc))
    m, r = cv.mask(bb, db)
    cv.fill(m, r, bark)
    if leaf_cols is None:
        if snow > 0:
            m2, r2 = cv.mask(bb, db)
            if m2 is not None:
                sh = np.roll(m2, -1, 0)
                cv.fill(cv2.subtract(m2, sh), r2, lin("#e8eef4") * env_k * snow)
        return
    c0, c1 = lin(leaf_cols[0]), lin(leaf_cols[1])
    rad = h * 0.16 * s
    for i, (bx, by) in enumerate(blobs):
        if rng.random() > density:
            continue
        cx, cy = x + bx * sc, y + by * sc
        rr = rad * rng.uniform(0.7, 1.3)

        def dl(m, ox, oy, cx=cx, cy=cy, rr=rr):
            for j in range(5):
                a = rng.random() * 6.28
                K.ellipse(m, (cx + math.cos(a) * rr * 0.5 - ox, cy + math.sin(a) * rr * 0.35 - oy), (rr * 0.65, rr * 0.5), a * 30)
        bbl = (cx - rr * 1.4, cy - rr * 1.2, cx + rr * 1.4, cy + rr * 1.2)
        m, r = cv.mask(bbl, dl)
        if m is None:
            continue
        n = K.noise(m.shape[0], m.shape[1], max(2, rr / 6), 3, abs(seed) * 7 + i)
        yy = np.linspace(0, 1, m.shape[0], dtype=np.float32)[:, None]
        shade = np.clip(0.35 + 0.8 * (1 - yy) * 0.6 + 0.5 * n - 0.25, 0.1, 1.3)
        col = (c0[None, None] * (1 - n[..., None]) + c1[None, None] * n[..., None]) * shade[..., None] * env_k * dark
        col = col * (0.55 + 0.45 * light / max(light.max(), 1e-3))
        X0, Y0, X1, Y1 = r
        a = m.astype(np.float32) / 255.0
        reg = cv.img[Y0:Y1, X0:X1]
        reg *= (1 - a)[..., None]
        reg += a[..., None] * col
        if cv.alpha is not None:
            cv.alpha[Y0:Y1, X0:X1] += a * (1 - cv.alpha[Y0:Y1, X0:X1])


def grass_tufts(cv, pts, s_list, h=0.35, col="#4c7a32", env_k=1.0, t=0.0, seed=0, season="summer", grow=1.0):
    rng = np.random.default_rng(seed)
    cols = {"spring": ("#5f8f38", "#8ab84c"), "summer": ("#33572a", "#5a8a3a"), "autumn": ("#7a6a2a", "#a8823a"),
            "winter": ("#5a5040", "#6e6252")}[season]
    c0, c1 = lin(cols[0]) * env_k, lin(cols[1]) * env_k
    for (x, y), s in zip(pts, s_list):
        hh = h * s * grow * rng.uniform(0.6, 1.3)
        if hh < 1.5:
            continue
        nb = 7
        bb = (x - hh, y - hh * 1.2, x + hh, y + 2)

        def d(m, ox, oy):
            for i in range(nb):
                a = (i / (nb - 1) - 0.5) * 1.3 + math.sin(t * 1.5 + x * 0.05 + i) * 0.06
                L = hh * rng.uniform(0.6, 1.0)
                tip = (x + math.sin(a) * L, y - math.cos(a) * L)
                K.poly(m, O([(x - 0.035 * hh + i * 0.01 * hh, y), (x + 0.035 * hh + i * 0.01 * hh, y), tip], ox, oy))
        m, r = cv.mask(bb, d)
        if m is None:
            continue
        cv.fill(m, r, c0 * 0.8 + (c1 - c0) * rng.random())


# ============================================================================ animals
def deer(cv, x, y, s, ph=0.0, facing=1, walk=1.0, head_down=0.0, env_k=1.0, rim=None, antlers=True, t=0.0):
    """side view deer, (x,y) ground under the body centre"""
    col = lin("#5a3a24") * env_k
    rim = rim if rim is not None else lin("#ffd6a0") * 0.6 * env_k
    f = facing
    bh = 0.95 * s           # belly height
    bl = 1.25 * s
    bb = (x - 1.6 * s, y - 2.2 * s, x + 1.6 * s, y + 2)
    nod = 0.05 * math.sin(t * 1.7) if walk < 0.5 else 0.0
    hd = head_down + nod

    def d(m, ox, oy):
        # body
        K.ellipse(m, (x - ox, y - bh - 0.18 * s - oy), (bl * 0.5, 0.27 * s), 0)
        # neck + head
        nb = (x + f * bl * 0.38, y - bh - 0.25 * s)
        hpos = (nb[0] + f * (0.3 + 0.25 * hd) * s, nb[1] - (0.62 - 1.2 * hd) * s)
        K.capsule(m, (nb[0] - ox, nb[1] - oy), (hpos[0] - ox, hpos[1] + 0.05 * s - oy), 0.12 * s)
        K.ellipse(m, (hpos[0] + f * 0.12 * s - ox, hpos[1] - oy), (0.2 * s, 0.09 * s), -25 * f * (1 - hd))
        K.poly(m, O([(hpos[0] - f * 0.02 * s, hpos[1] - 0.06 * s), (hpos[0] - f * 0.16 * s, hpos[1] - 0.24 * s),
                     (hpos[0] - f * 0.06 * s, hpos[1] - 0.05 * s)], ox, oy))
        if antlers:
            for k_ in (0, 1):
                a0 = (hpos[0] - f * 0.02 * s, hpos[1] - 0.07 * s)
                a1 = (a0[0] - f * (0.12 + 0.08 * k_) * s, a0[1] - 0.42 * s)
                K.line(m, (a0[0] - ox, a0[1] - oy), (a1[0] - ox, a1[1] - oy), max(1, 0.025 * s))
                K.line(m, ((a0[0] + a1[0]) / 2 - ox, (a0[1] + a1[1]) / 2 - oy), ((a0[0] + a1[0]) / 2 + f * 0.12 * s - ox, (a0[1] + a1[1]) / 2 - 0.15 * s - oy), max(1, 0.02 * s))
        # tail
        K.ellipse(m, (x - f * bl * 0.5 - ox, y - bh - 0.32 * s - oy), (0.07 * s, 0.1 * s))
        # legs
        for i, (lx, phase) in enumerate(((0.36, 0.0), (0.26, math.pi), (-0.34, math.pi * 0.5), (-0.42, math.pi * 1.5))):
            a = 0.35 * math.sin(ph + phase) * walk
            top = (x + f * lx * bl, y - bh)
            knee = (top[0] + f * math.sin(a) * 0.45 * s, top[1] + math.cos(a) * 0.45 * s)
            a2 = a - 0.5 * max(0, math.sin(ph + phase - 1)) * walk
            hoof = (knee[0] + f * math.sin(a2) * 0.5 * s, min(y, knee[1] + math.cos(a2) * 0.5 * s))
            K.capsule(m, (top[0] - ox, top[1] - oy), (knee[0] - ox, knee[1] - oy), 0.06 * s)
            K.capsule(m, (knee[0] - ox, knee[1] - oy), (hoof[0] - ox, hoof[1] - oy), 0.035 * s)
    m, r = cv.mask(bb, d)
    rim_fill(cv, m, r, col, rim, f, max(1, s * 0.03))


def dog(cv, x, y, s, ph=0.0, facing=1, walk=1.0, col="#3a2e24", env_k=1.0, rim=None, sniff=0.0):
    col = lin(col) * env_k
    rim = rim if rim is not None else lin("#ffd6a0") * 0.5 * env_k
    f = facing
    bh = 0.42 * s; bl = 0.75 * s
    bb = (x - 1.0 * s, y - 1.0 * s, x + 1.0 * s, y + 2)

    def d(m, ox, oy):
        K.ellipse(m, (x - ox, y - bh - 0.1 * s - oy), (bl * 0.5, 0.15 * s))
        hb = (x + f * bl * 0.42, y - bh - 0.12 * s)
        hp = (hb[0] + f * 0.14 * s, hb[1] - (0.22 - 0.35 * sniff) * s)
        K.capsule(m, (hb[0] - ox, hb[1] - oy), (hp[0] - ox, hp[1] - oy), 0.08 * s)
        K.ellipse(m, (hp[0] + f * 0.09 * s - ox, hp[1] - oy), (0.15 * s, 0.075 * s), 10 * f * sniff)
        K.poly(m, O([(hp[0] - f * 0.03 * s, hp[1] - 0.04 * s), (hp[0] - f * 0.07 * s, hp[1] - 0.17 * s), (hp[0] + f * 0.03 * s, hp[1] - 0.06 * s)], ox, oy))
        tb = (x - f * bl * 0.48, y - bh - 0.15 * s)
        K.line(m, (tb[0] - ox, tb[1] - oy), (tb[0] - f * 0.2 * s - ox, tb[1] - 0.18 * s + 0.03 * s * math.sin(ph * 2) - oy), max(1, 0.04 * s))
        for lx, phase in ((0.33, 0), (0.22, math.pi), (-0.3, math.pi / 2), (-0.38, 3 * math.pi / 2)):
            a = 0.45 * math.sin(ph + phase) * walk
            top = (x + f * lx * bl, y - bh)
            foot = (top[0] + f * math.sin(a) * bh, min(y, top[1] + math.cos(a) * bh))
            K.capsule(m, (top[0] - ox, top[1] - oy), (foot[0] - ox, foot[1] - oy), 0.035 * s)
    m, r = cv.mask(bb, d)
    rim_fill(cv, m, r, col, rim, f, max(1, s * 0.025))


def bird_fly(cv, x, y, s, ph=0.0, col=None):
    col = col if col is not None else lin("#101216")
    up = math.sin(ph)
    w = 0.45 * s

    def d(m, ox, oy):
        K.polyline(m, O([(x - w, y - up * w * 0.6), (x - w * 0.35, y - up * w * 0.15 - 0.05 * s), (x, y),
                          (x + w * 0.35, y - up * w * 0.15 - 0.05 * s), (x + w, y - up * w * 0.6)], ox, oy), max(1, 0.06 * s))
        K.ellipse(m, (x - ox, y + 0.02 * s - oy), (0.09 * s, 0.05 * s))
    m, r = cv.mask((x - w - 3, y - w - 3, x + w + 3, y + w + 3), d)
    cv.fill(m, r, col)


def bird_perched(cv, x, y, s, facing=1, t=0.0, col=None, rim=None, peck=0.0):
    col = col if col is not None else lin("#3c3f45")
    f = facing
    bob = max(0.0, math.sin(t * 2.3)) ** 8 * peck

    def d(m, ox, oy):
        K.ellipse(m, (x - ox, y - 0.13 * s - oy), (0.17 * s, 0.11 * s), -15 * f)
        hp = (x + f * 0.14 * s, y - (0.27 - 0.12 * bob) * s)
        K.circle(m, (hp[0] - ox, hp[1] - oy), 0.07 * s)
        K.poly(m, O([(hp[0] + f * 0.05 * s, hp[1] - 0.015 * s), (hp[0] + f * 0.13 * s, hp[1] + 0.01 * s), (hp[0] + f * 0.05 * s, hp[1] + 0.025 * s)], ox, oy))
        K.poly(m, O([(x - f * 0.12 * s, y - 0.15 * s), (x - f * 0.3 * s, y - 0.08 * s), (x - f * 0.12 * s, y - 0.09 * s)], ox, oy))
        K.line(m, (x - ox, y - 0.03 * s - oy), (x - ox, y - oy), max(1, 0.02 * s))
    m, r = cv.mask((x - 0.4 * s, y - 0.45 * s, x + 0.4 * s, y + 2), d)
    rim_fill(cv, m, r, col, rim if rim is not None else lin("#ffe0b0") * 0.4, f, max(1, s * 0.02))
