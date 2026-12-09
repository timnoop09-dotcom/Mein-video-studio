"""Shared drawing helpers for "What If We Discovered Alien Life Tomorrow?" (render/world/seti*.py).

Images are float32 linear RGB (HDR). Crisp labels go to info["texts"] (see relativity.text) and are drawn
in Inter by the film's overlay pass; seti.render() moves them with the camera."""
import math
from functools import lru_cache
import numpy as np
import cv2
from . import kit as K, sprites as SP
from .kit import lin, ease, smooth, clamp
from .relativity import text, splat, sun, sphere, starfield, ACC, TXT  # noqa: F401  (re-exported)

_MASKS = {}


def fill(img, draw, color, opacity=1.0, add=False):
    """draw(mask) with absolute coordinates; colour is applied only inside the drawn bounding box"""
    H, W = img.shape[:2]
    m = _MASKS.get((H, W))
    if m is None:
        m = _MASKS[(H, W)] = np.zeros((H, W), np.uint8)
    else:
        m.fill(0)
    draw(m)
    x, y, w, h = cv2.boundingRect(m)
    if w == 0 or h == 0:
        return None
    a = m[y:y + h, x:x + w].astype(np.float32) * (opacity / 255.0)
    reg = img[y:y + h, x:x + w]
    col = np.asarray(color, np.float32)
    if add:
        reg += a[..., None] * col
    else:
        reg *= (1 - a)[..., None]
        reg += a[..., None] * col
    return a

BLUE = lin("#8fb8ff")
SCREEN = lin("#9cc4ff")
WARM = lin("#ffb46a")


# ----------------------------------------------------------------------------- light
def rglow(img, x, y, r, col, gamma=2.0, gain=1.0):
    """radial glow limited to its bounding box (cheap K.radial)"""
    H, W = img.shape[:2]
    x0, x1 = int(max(0, x - r)), int(min(W, x + r + 1))
    y0, y1 = int(max(0, y - r)), int(min(H, y + r + 1))
    if x1 <= x0 or y1 <= y0:
        return
    yy, xx = np.mgrid[y0:y1, x0:x1].astype(np.float32)
    d = np.sqrt((xx - x) ** 2 + (yy - y) ** 2) / max(r, 1e-3)
    img[y0:y1, x0:x1] += (np.clip(1 - d, 0, 1) ** gamma)[..., None] * np.asarray(col, np.float32) * gain


def rect(m, x0, y0, x1, y1):
    K.poly(m, [(x0, y0), (x1, y0), (x1, y1), (x0, y1)])


def frect(img, x0, y0, x1, y1, col, opacity=1.0, add=False):
    """fast axis-aligned rectangle (integer pixels)"""
    H, W = img.shape[:2]
    X0, X1 = int(max(0, round(x0))), int(min(W, round(x1)))
    Y0, Y1 = int(max(0, round(y0))), int(min(H, round(y1)))
    if X1 <= X0 or Y1 <= Y0:
        return
    c = np.asarray(col, np.float32)
    if add:
        img[Y0:Y1, X0:X1] += c * opacity
    else:
        img[Y0:Y1, X0:X1] = img[Y0:Y1, X0:X1] * (1 - opacity) + c * opacity


def screen_panel(img, x0, y0, x1, y1, col=SCREEN, gain=1.0, bezel=lin("#06080b"), glow=0.25, bw=8):
    """monitor / wall display: bezel, glowing surface, spill light. Returns the inner rect."""
    frect(img, x0 - bw, y0 - bw, x1 + bw, y1 + bw, bezel)
    frect(img, x0, y0, x1, y1, np.asarray(col) * 0.10 * gain)
    if glow > 0:
        cx, cy = (x0 + x1) / 2, (y0 + y1) / 2
        rglow(img, cx, cy, max(x1 - x0, y1 - y0) * 0.9, col, 2.0, glow * gain * 0.35)
    return x0, y0, x1, y1


def wave_line(img, pts, col, w=2.0, add=True, glow=0.0):
    em = np.zeros_like(img) if glow > 0 else img
    fill(em, lambda m: K.polyline(m, pts, w), col, add=add)
    if glow > 0:
        img += em
        K.glow(img, em, glow * 3, 0.8)


# ----------------------------------------------------------------------------- night sky
@lru_cache(12)
def night_sky(W, H, horizon=0.72, seed=3, mw=1.0, angle=-28.0, mw_x=0.55, mw_y=0.42, glow_col="#0e1830", pollution=0.0):
    """starry sky with a Milky Way band (wider than the frame, for pans). Read-only cached plate."""
    W2 = int(W * 1.3)
    hy = int(H * horizon)
    img = K.vgrad(H, W2, lin("#010207"), lin(glow_col), gamma=2.2)
    if pollution > 0:
        yy = np.linspace(0, 1, H, dtype=np.float32)[:, None, None]
        img += np.clip((yy - horizon * 0.6) / (horizon * 0.4), 0, 1) ** 2.5 * lin("#ff9c5a") * 0.05 * pollution
    yy, xx = np.mgrid[0:H, 0:W2].astype(np.float32)
    a = math.radians(angle)
    cx, cy = W2 * mw_x, H * mw_y
    d = (-(xx - cx) * math.sin(a) + (yy - cy) * math.cos(a))          # distance across the band
    along = ((xx - cx) * math.cos(a) + (yy - cy) * math.sin(a))
    n1 = K.noise(H, W2, 90, 6, seed + 1, 0.55)
    n2 = K.noise(H, W2, 26, 4, seed + 2, 0.5)
    wid = H * 0.16 * (1 + 0.35 * (n1 - 0.5))
    band = np.exp(-(d / wid) ** 2)
    core = np.exp(-(along / (W2 * 0.22)) ** 2) * np.exp(-(d / (H * 0.09)) ** 2)
    lanes = np.clip((n2 - 0.42) * 2.6, 0, 1) * np.exp(-(d / (H * 0.05)) ** 2)
    mwI = (band * (0.35 + 0.9 * n1 ** 2) * (1 - 0.75 * lanes) + core * 0.9 * (1 - 0.6 * lanes)) * mw
    col = lin("#a9bde0")[None, None] * (1 - core[..., None]) + lin("#f0d2a8")[None, None] * core[..., None]
    img += mwI[..., None] * col * 0.07
    # stars: denser inside the band
    rng = np.random.default_rng(seed)
    n = int(W2 * H / 260)
    sx = rng.random(n) * W2; sy = rng.random(n) * H
    bi = np.exp(-((-(sx - cx) * math.sin(a) + (sy - cy) * math.cos(a)) / (H * 0.2)) ** 2)
    keep = rng.random(n) < (0.35 + 0.65 * bi)
    sx, sy = sx[keep], sy[keep]
    b = (0.08 * (1 + rng.pareto(1.6, sx.size))).clip(0, 6) * 0.55
    T = rng.choice([3500, 4500, 5600, 6500, 8000, 11000], sx.size, p=[0.12, 0.18, 0.25, 0.2, 0.15, 0.1])
    from .relativity import bb_rgb
    c = bb_rgb(T) * b[:, None]
    splat(img, sx, sy, c)
    hot = b > 0.9
    em = np.zeros_like(img)
    splat(em, sx[hot], sy[hot], c[hot])
    K.glow(img, em, 2.0, 1.4)
    # fade towards the horizon (extinction)
    ext = np.clip((hy - yy) / (H * 0.25), 0, 1) ** 0.8
    img = img * (0.25 + 0.75 * ext[..., None])
    img += np.exp(-((yy - hy) / (H * 0.06)) ** 2)[..., None] * lin(glow_col) * 0.8
    return img.astype(np.float32)


def sky_view(W, H, pan=0.0, **kw):
    """crop of night_sky; pan in [0, 1] slides across the extra width"""
    plate = night_sky(W, H, **kw)
    x = int((plate.shape[1] - W) * clamp(pan))
    return plate[:, x:x + W].copy()


@lru_cache(32)
def _profile(w, seed, scale, octv=4):
    rng = np.random.default_rng(seed)
    x = np.arange(w, dtype=np.float32)
    out = np.zeros(w, np.float32); amp = 1.0; tot = 0.0; s = scale
    for _ in range(octv):
        n = int(w / s) + 3
        g = rng.random(n).astype(np.float32)
        out += amp * np.interp(x / s, np.arange(n), g)
        tot += amp; amp *= 0.5; s = max(2.0, s / 2.2)
    return out / tot


def ridge(img, y0, amp, scale, seed, col, rim=None, rim_w=2.0, sharp=1.0, xoff=0.0):
    """filled terrain silhouette below a noisy profile; returns the profile (y per column)"""
    H, W = img.shape[:2]
    pw = W + int(abs(xoff)) + 4
    pr = _profile(pw, seed, float(scale))
    pr = pr[int(abs(xoff)) if xoff >= 0 else 0:][:W]
    if sharp != 1.0:
        pr = np.abs(pr - 0.5) * 2 if sharp < 0 else pr ** sharp
    ys = y0 - amp * pr
    yy = np.arange(H, dtype=np.float32)[:, None]
    a = np.clip(yy - ys[None, :] + 0.5, 0, 1)
    img *= (1 - a)[..., None]
    img += a[..., None] * np.asarray(col, np.float32)
    if rim is not None:
        e = np.exp(-((yy - ys[None, :] - rim_w) / rim_w) ** 2) * a
        img += e[..., None] * np.asarray(rim, np.float32)
    return ys


# ----------------------------------------------------------------------------- radio telescope
def dish(img, x, y_ground, R, tilt=-25.0, face=0.55, col=None, rim=None, t=0.0, beacon=True, tower=1.0, shadow=None):
    """radio dish on an alt-az mount. (x, y_ground): base of the tower; R: dish radius (px);
    tilt: pointing direction from vertical (deg, + to the right); face: how much of the concave face shows."""
    col = lin("#9aa3b0") * 0.55 if col is None else np.asarray(col, np.float32)
    rim = lin("#d8e4ff") * 0.9 if rim is None else rim
    a = math.radians(tilt)
    d = np.array([math.sin(a), -math.cos(a)])          # pointing direction (screen)
    pp = np.array([d[1] * -1, d[0]])                    # perpendicular (rim axis)
    pp = np.array([-d[1], d[0]])
    hub = np.array([x, y_ground - R * 1.15 * tower])
    C = hub + d * R * 0.32
    dark = col * 0.35
    # tower / alidade
    tw = R * 0.42
    fill(img, lambda m: K.poly(m, [(x - tw, y_ground), (x + tw, y_ground), (x + tw * 0.45, hub[1] + R * 0.1), (x - tw * 0.45, hub[1] + R * 0.1)]), dark)
    fill(img, lambda m: K.poly(m, [(x - tw * 1.25, y_ground), (x + tw * 1.25, y_ground), (x + tw * 1.1, y_ground - R * 0.12), (x - tw * 1.1, y_ground - R * 0.12)]), dark * 0.8)
    for s in (-1, 1):  # yoke arms
        fill(img, lambda m, s=s: K.line(m, (x + s * tw * 0.4, hub[1] + R * 0.12), tuple(hub + pp * s * R * 0.42), max(2, R * 0.06)), dark * 1.1)
    fill(img, lambda m: K.line(m, (x + tw * 0.45, hub[1] + R * 0.1), (x + tw, y_ground), max(1, R * 0.015)), rim * 0.15, add=True)
    # back shell (paraboloid seen obliquely)
    back = C - d * R * 0.30
    fill(img, lambda m: [K.ellipse(m, tuple(back), (R * 0.55, R * 0.32), math.degrees(math.atan2(pp[1], pp[0]))),
                         K.poly(m, [tuple(C + pp * R), tuple(back + pp * R * 0.5), tuple(back - pp * R * 0.5), tuple(C - pp * R)])], dark * 0.9)
    ang = math.degrees(math.atan2(pp[1], pp[0]))
    # concave face: gradient from the lit upper edge to the shadowed lower edge
    H, W = img.shape[:2]
    bb = (C[0] - R * 1.1, C[1] - R * 1.1, C[0] + R * 1.1, C[1] + R * 1.1)
    cv = SP.Canvas(img)
    m, r = cv.mask(bb, lambda m, ox, oy: K.ellipse(m, (C[0] - ox, C[1] - oy), (R, R * face), ang))
    if m is not None:
        X0, Y0, X1, Y1 = r
        yy, xx = np.mgrid[Y0:Y1, X0:X1].astype(np.float32)
        u = ((xx - C[0]) * d[0] + (yy - C[1]) * d[1]) / max(R * face, 1)       # -1 (near) .. 1 (far)
        v = ((xx - C[0]) * pp[0] + (yy - C[1]) * pp[1]) / R
        shade = 0.45 + 0.45 * np.clip(u, -1, 1) - 0.12 * v
        ring = 0.9 + 0.1 * np.cos(np.sqrt(u * u + v * v) * 18)
        a_ = m.astype(np.float32) / 255
        reg = img[Y0:Y1, X0:X1]
        reg *= (1 - a_)[..., None]
        reg += (a_ * shade * ring)[..., None] * col * 1.6
        # rim highlight
        e = cv2.subtract(m, cv2.erode(m, np.ones((3, 3), np.uint8), iterations=max(1, int(R * 0.02))))
        reg += (e.astype(np.float32) / 255 * 0.8)[..., None] * rim
    # feed legs + receiver at the focus
    F = C + d * R * 0.78
    for q in (-0.92, 0.92):
        fill(img, lambda m, q=q: K.line(m, tuple(C + pp * R * q), tuple(F), max(1.5, R * 0.025)), dark * 1.4)
    fill(img, lambda m: K.line(m, tuple(C - d * R * face * 0.9), tuple(F), max(1.5, R * 0.025)), dark * 1.4)
    fill(img, lambda m: K.circle(m, tuple(F), max(2, R * 0.07)), dark * 1.6)
    if beacon:
        on = 0.5 + 0.5 * math.sin(t * 3.2 + x * 0.01)
        K.particles(img, [tuple(F - d * R * 0.08)], [max(2.0, R * 0.025)], [lin("#ff3020") * 6 * on])
    return F


# ----------------------------------------------------------------------------- people helpers
DARK = lin("#0d1015")


def figure_back(cv, x, y, s, h=1.75, arms=0.0, ph=0.0, look=None, phone=0.0, hands_head=0.0, seed=0):
    """standing person seen from behind (crowds). arms: 0 down .. 1 raised; phone: glowing phone held up."""
    look = look or {}
    base = look.get("base", DARK)
    rim = look.get("rim", lin("#9fc0ff") * 1.2)
    SP.person_front(cv, x, y, s, ph=0.0, h=h, look=dict(base=base, rim=rim), pose="stand", seed=seed)
    k = h / 1.75 * s
    shy = y - 1.43 * k
    img = cv.img
    if arms > 0.01:
        bob = 0.06 * math.sin(ph) * arms
        for side in (-1, 1):
            sx = x + side * 0.19 * k
            ex = sx + side * (0.12 + 0.08 * arms) * k
            ey = shy - (0.05 + 0.3 * arms + bob) * k
            hx = ex + side * 0.02 * k
            hy = ey - (0.06 + 0.28 * arms) * k
            _cap(cv, base, ((sx, shy + 0.02 * k), (ex, ey), 0.052 * k), ((ex, ey), (hx, hy), 0.045 * k))
    if hands_head > 0.01:
        for side in (-1, 1):
            sx = x + side * 0.19 * k
            ex = x + side * 0.26 * k
            ey = shy - 0.12 * k
            hx = x + side * 0.09 * k
            hy = shy - 0.30 * k
            _cap(cv, base, ((sx, shy + 0.02 * k), (ex, ey), 0.05 * k), ((ex, ey), (hx, hy), 0.044 * k), opacity=hands_head)
    if phone > 0.01:
        px, py = x + 0.12 * k, shy + 0.05 * k
        _cap(cv, base, ((x + 0.17 * k, shy + 0.05 * k), (px, py - 0.05 * k), 0.045 * k))
        frect(img, px - 0.035 * k, py - 0.13 * k, px + 0.035 * k, py - 0.01 * k, SCREEN * 1.6 * phone)
        rglow(img, px, py - 0.07 * k, 0.4 * k, SCREEN, 2.0, 0.25 * phone)


def _cap(cv, col, *caps, opacity=1.0):
    """capsules drawn through a local mask (cheap for small limbs)"""
    xs = [c[0][0] for c in caps] + [c[1][0] for c in caps]
    ys = [c[0][1] for c in caps] + [c[1][1] for c in caps]
    r = max(c[2] for c in caps) + 2
    bb = (min(xs) - r, min(ys) - r, max(xs) + r, max(ys) + r)

    def d(m, ox, oy):
        for p0, p1, w in caps:
            K.capsule(m, (p0[0] - ox, p0[1] - oy), (p1[0] - ox, p1[1] - oy), w)
    m, rr = cv.mask(bb, d)
    cv.fill(m, rr, col, opacity)


def head_profile(img, x, y, s, facing=1, look_up=0.0, jaw=0.0, base=None, rim=None, eye=0.6, glasses=False):
    """close-up head-and-shoulders silhouette in profile. (x, y) = base of the neck, s = px per metre."""
    base = DARK if base is None else base
    rim = SCREEN * 1.8 if rim is None else rim
    f = facing
    k = s
    a = math.radians(-12 * look_up)

    def R(px, py):  # rotate head points about the neck
        px, py = px * f, py
        return (x + (px * math.cos(a) - py * math.sin(a) * f) * k, y + (px * math.sin(a) * f + py * math.cos(a)) * k)
    head = [(-0.10, -0.06), (-0.12, -0.16), (-0.11, -0.25), (-0.06, -0.31), (0.02, -0.33), (0.08, -0.30), (0.105, -0.24),
            (0.11, -0.205), (0.135, -0.17), (0.115, -0.155), (0.12, -0.135), (0.11 + 0.01 * jaw, -0.12),
            (0.115 + 0.01 * jaw, -0.105 + 0.02 * jaw), (0.10, -0.09 + 0.03 * jaw), (0.085, -0.06 + 0.035 * jaw),
            (0.04, -0.045 + 0.03 * jaw), (0.02, -0.02), (0.03, 0.05), (-0.07, 0.05)]
    pts = [R(px, py) for px, py in head]
    cv = SP.Canvas(img)
    bb = (x - 0.5 * k, y - 0.5 * k, x + 0.5 * k, y + 0.6 * k)

    def draw(m, ox, oy):
        K.poly(m, [(px - ox, py - oy) for px, py in pts])
        # shoulders / torso
        K.poly(m, [(x - 0.30 * k * f - ox, y + 0.62 * k - oy), (x - 0.24 * k * f - ox, y + 0.10 * k - oy), (x - 0.06 * k * f - ox, y - 0.0 * k - oy),
                   (x + 0.06 * k * f - ox, y + 0.02 * k - oy), (x + 0.22 * k * f - ox, y + 0.16 * k - oy), (x + 0.30 * k * f - ox, y + 0.62 * k - oy)])
    m, r = cv.mask(bb, draw)
    if m is None:
        return
    SP.rim_fill(cv, m, r, base, rim, f, max(2, k * 0.006))
    ex, ey = R(0.07, -0.205)
    K.particles(img, [(ex, ey)], [max(1.2, k * 0.004)], [rim * 0.8 * eye])
    if glasses:
        fill(img, lambda m: K.line(m, R(0.03, -0.21), R(0.11, -0.205), max(1, k * 0.004)), rim * 0.5, add=True)


def reflect_text(info, n0, M, z):
    """apply a 2x3 affine M (and size scale z) to the labels added since index n0"""
    tx = info.get("texts", [])
    for d in tx[n0:]:
        x, y = d["xy"]
        d["xy"] = (M[0, 0] * x + M[0, 1] * y + M[0, 2], M[1, 0] * x + M[1, 1] * y + M[1, 2])
        d["size"] = max(8, int(round(d["size"] * z)))
