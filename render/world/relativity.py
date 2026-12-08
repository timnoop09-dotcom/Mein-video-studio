"""Scenes for "What If You Traveled at the Speed of Light?".

Every sub is f(W, H, p, t, k, info) -> float linear RGB image. Crisp text labels are not
burnt into the HDR image: subs append them to info["texts"] and the film's overlay pass
draws them in Inter on top (see Film.overlay).

  warp      relativistic star field (aberration + Doppler colour/brightness), optional ship,
            artistic speed streaks, split "at rest | moving" comparison
  cockpit   spacecraft interior: back / side / watch / heart views, window shows warp, earth, system
  lightpath light pulse: beam, earth->moon, sun->earth, circling the earth
  lightclock  two light clocks (at rest vs moving): the moving one ticks slower
  energy    kinetic energy vs speed: the curve runs away to infinity at c
  gauge     speed dial that creeps toward 100 % of c and never gets there
  doppler   wavefronts from a moving source: compressed ahead (blue), stretched behind (red)
  starmap   the Sun's neighbourhood, Alpha Centauri route, travelling ship marker
  system    Alpha Centauri A + B and an (illustrative) planet with an atmosphere
  timeline  arrow of time: the traveller jumps into Earth's future, never the past
  turn      top view of the ship turning around in deep space
  launch    ship leaving Earth (Earth plate from the film's renderer)
  platform  landing platform in a future city (skyline plate from the film's renderer)
"""
import math
from functools import lru_cache
import numpy as np
import cv2
from . import kit as K, sprites as SP
from .kit import lin, ease, smooth, clamp

ACC = lin("#ff9b42")
TXT = lin("#f3efe8")


def text(info, xy, s, size=26, accent=False, weight="Bold", track=2, anchor="mm", a=1.0):
    info.setdefault("texts", []).append(dict(xy=(float(xy[0]), float(xy[1])), text=s, size=size, accent=accent,
                                             weight=weight, track=track, anchor=anchor, a=a))


def fill(img, draw, color, opacity=1.0, add=False):
    H, W = img.shape[:2]
    m = np.zeros((H, W), np.uint8)
    draw(m)
    a = m.astype(np.float32) / 255 * opacity
    if add:
        img += a[..., None] * np.asarray(color, np.float32)
    else:
        img *= (1 - a)[..., None]
        img += a[..., None] * np.asarray(color, np.float32)
    return a


def splat(img, x, y, col):
    """bilinear additive point splat; x, y (N,), col (N,3)"""
    H, W = img.shape[:2]
    x0 = np.floor(x).astype(np.int64); y0 = np.floor(y).astype(np.int64)
    fx = (x - x0).astype(np.float32); fy = (y - y0).astype(np.float32)
    flat = img.reshape(-1, 3)
    for dx, dy, w in ((0, 0, (1 - fx) * (1 - fy)), (1, 0, fx * (1 - fy)), (0, 1, (1 - fx) * fy), (1, 1, fx * fy)):
        xx = x0 + dx; yy = y0 + dy
        ok = (xx >= 0) & (xx < W) & (yy >= 0) & (yy < H)
        idx = (yy[ok] * W + xx[ok])
        for c in range(3):
            np.add.at(flat[:, c], idx, (col[ok, c] * w[ok]))


def bb_rgb(T):
    """approximate (normalised) blackbody colour for temperatures T (K), linear RGB"""
    T = np.clip(np.asarray(T, np.float32), 1000, 60000) / 100.0
    r = np.where(T <= 66, 255.0, 329.7 * (np.maximum(T - 60, 1e-3)) ** -0.1332)
    g = np.where(T <= 66, 99.47 * np.log(T) - 161.1, 288.1 * (np.maximum(T - 60, 1e-3)) ** -0.0755)
    b = np.where(T >= 66, 255.0, np.where(T <= 19, 0.0, 138.5 * np.log(np.maximum(T - 10, 1e-3)) - 305.0))
    c = np.clip(np.stack([r, g, b], -1) / 255.0, 0, 1) ** 2.2
    return c / np.maximum(c.max(-1, keepdims=True), 1e-3)


# ============================================================================ star catalogue
@lru_cache(4)
def catalog(n=14000, seed=11):
    rng = np.random.default_rng(seed)
    v = rng.normal(size=(n, 3))
    # a third of the stars crowd a galactic band (normal tilted ~60 deg to the motion axis)
    nb = np.array([0.0, 0.86, 0.5]); nb /= np.linalg.norm(nb)
    m = rng.random(n) < 0.2
    v[m] -= np.outer(v[m] @ nb, nb) * 0.9
    v /= np.linalg.norm(v, axis=1, keepdims=True)
    b = np.clip(0.13 * (1 + rng.pareto(1.4, n)), 0, 5.0).astype(np.float32)
    T = rng.choice([3300, 4300, 5600, 7000, 9500, 16000], n, p=[.28, .25, .2, .13, .09, .05]).astype(np.float32)
    T *= rng.uniform(0.9, 1.1, n).astype(np.float32)
    return v.astype(np.float32), b, T, nb


@lru_cache(2)
def band_noise():
    """noise in (lat, lon) made seamless across the lon wrap"""
    n = K.noise(256, 512, 40, 5, 77)
    x = np.linspace(0, 1, 512, endpoint=False, dtype=np.float32)[None, :]
    w = np.sin(np.pi * x) ** 2
    return (n * w + np.roll(n, 256, axis=1) * (1 - w)).astype(np.float32)


def basis(yaw, pitch, roll):
    """camera basis in the ship frame (motion along +z); yaw 0 looks forward"""
    y, p, r = math.radians(yaw), math.radians(pitch), math.radians(roll)
    f = np.array([math.sin(y) * math.cos(p), math.sin(p), math.cos(y) * math.cos(p)])
    up0 = np.array([0.0, 1.0, 0.0])
    rt = np.cross(up0, f); rt /= np.linalg.norm(rt)
    up = np.cross(f, rt)
    rr = rt * math.cos(r) + up * math.sin(r); uu = up * math.cos(r) - rt * math.sin(r)
    return f, rr, uu


def aberrate(v, beta):
    """rest-frame directions -> directions seen by an observer moving along +z; Doppler factor D"""
    g = 1.0 / math.sqrt(max(1e-12, 1 - beta * beta))
    z = v[:, 2]
    cz = (z + beta) / (1 + beta * z)
    s0 = np.sqrt(np.maximum(1 - z * z, 1e-9)); s1 = np.sqrt(np.maximum(1 - cz * cz, 0))
    out = np.empty_like(v)
    out[:, 0] = v[:, 0] * s1 / s0; out[:, 1] = v[:, 1] * s1 / s0; out[:, 2] = cz
    D = g * (1 + beta * z)
    return out, D.astype(np.float32)


def vis_gain(D):
    """brightness seen in the visible band: beaming (D^2) with the peak sliding out of view at large D"""
    return np.minimum(D ** 2 * np.exp(-(np.log(D) / 1.55) ** 2), 40.0)


def starfield(W, H, p, t, beta, yaw=0.0, pitch=0.0, roll=0.0, fov=70.0, streak=0.0, dim=1.0, band=1.0, x0=0, w=None):
    """render the relativistic sky into a (H, w) image (w defaults to W)"""
    w = w or W
    img = np.zeros((H, w, 3), np.float32)
    f, r, u = basis(yaw, pitch, roll)
    fpx = (w / 2) / math.tan(math.radians(fov) / 2)
    # --- galactic band background (low res, per pixel inverse aberration)
    if band > 0:
        s = 4
        hh, ww = H // s, w // s
        yy, xx = np.mgrid[0:hh, 0:ww].astype(np.float32)
        X = (xx * s - w / 2) / fpx; Y = -(yy * s - H / 2) / fpx
        d = f[None, None] + X[..., None] * r[None, None] + Y[..., None] * u[None, None]
        d /= np.linalg.norm(d, axis=-1, keepdims=True)
        cz = d[..., 2]
        z = (cz - beta) / (1 - beta * cz)
        s1 = np.sqrt(np.maximum(1 - cz * cz, 1e-9)); s0 = np.sqrt(np.maximum(1 - z * z, 0))
        rest = np.stack([d[..., 0] * s0 / s1, d[..., 1] * s0 / s1, z], -1)
        _, _, _, nb = catalog()
        dn = rest @ nb
        lon = np.arctan2(rest[..., 0], rest[..., 2]); lat = np.arcsin(np.clip(rest[..., 1], -1, 1))
        nz = band_noise()
        ni = ((lat / math.pi + 0.5) * 255).astype(np.int32).clip(0, 255)
        nj = ((lon / (2 * math.pi) + 0.5) * 511).astype(np.int32).clip(0, 511)
        n = nz[ni, nj]
        I = np.exp(-dn * dn / 0.03) * (0.25 + 0.9 * np.clip(n - 0.35, 0, 1) ** 1.3) * 0.09
        g = 1.0 / math.sqrt(max(1e-12, 1 - beta * beta))
        D = 1.0 / (g * (1 - beta * cz))
        I = I * vis_gain(D)
        T = 5200 * D
        col = bb_rgb(T)
        bg = I[..., None] * col * band
        bg += (0.004 + 0.002 * n[..., None]) * lin("#1a2340")  # faint deep-space tint
        img += cv2.resize(bg.astype(np.float32), (w, H), interpolation=cv2.INTER_CUBIC)
    # --- stars
    v, b, T, _ = catalog()
    vo, D = aberrate(v, beta)
    zc = vo @ f
    ok = zc > 0.05
    vo, D, b2, T2 = vo[ok], D[ok], b[ok], T[ok]
    zc = zc[ok]
    sx = w / 2 + (vo @ r) / zc * fpx
    sy = H / 2 - (vo @ u) / zc * fpx
    inside = (sx > -200) & (sx < w + 200) & (sy > -200) & (sy < H + 200)
    sx, sy, D, b2, T2 = sx[inside], sy[inside], D[inside], b2[inside], T2[inside]
    tw = 0.85 + 0.15 * np.sin(t * 3.1 + sx * 0.37 + sy * 0.11)
    br = b2 * vis_gain(D) * tw * dim
    col = bb_rgb(T2 * D) * br[:, None]
    if streak > 0.01:
        # artistic speed lines: radial streaks from the screen centre
        dx = sx - w / 2; dy = sy - H / 2
        L = streak * (0.08 + 0.5 * np.minimum(1.0, np.hypot(dx, dy) / (w * 0.5)))
        S = 14
        for i in range(S):
            q = i / (S - 1)
            wgt = (1 - q) ** 1.4 / S * 3.2
            splat(img, sx - dx * L * q, sy - dy * L * q, col * wgt)
    else:
        splat(img, sx, sy, col)
    # bright stars get a small halo
    hot = br > 0.5
    if hot.any():
        em = np.zeros_like(img)
        splat(em, sx[hot], sy[hot], col[hot])
        K.glow(img, em, 2.2, 1.6)
    return img


# ============================================================================ ship sprites
def ship_rear(img, x, y, s, t, thrust=1.0, rim=None, bank=0.0, glow=0.0):
    """futuristic ship seen from behind and slightly above, nose toward the horizon"""
    H, W = img.shape[:2]
    rim = lin("#bcd4ff") if rim is None else rim
    ca, sa = math.cos(math.radians(bank)), math.sin(math.radians(bank))

    def P(px, py):
        return (x + (px * ca - py * sa) * s, y + (px * sa + py * ca) * s)

    hull = [P(-0.34, 0.0), P(0.34, 0.0), P(0.16, -0.62), P(0.0, -0.95), P(-0.16, -0.62)]
    wl = [P(-0.3, -0.08), P(-1.25, 0.06), P(-1.18, -0.06), P(-0.22, -0.42)]
    wr = [P(0.3, -0.08), P(1.25, 0.06), P(1.18, -0.06), P(0.22, -0.42)]
    fin = [P(-0.03, -0.3), P(0.03, -0.3), P(0.0, -0.62)]
    base = lin("#59606c") * 0.5
    a = fill(img, lambda m: [K.poly(m, wl), K.poly(m, wr)], base * 0.75)
    # wing panel lines + upper surface sheen
    fill(img, lambda m: [K.poly(m, [P(-0.3, -0.12), P(-1.1, -0.02), P(-0.25, -0.36)]), K.poly(m, [P(0.3, -0.12), P(1.1, -0.02), P(0.25, -0.36)])],
         lin("#8796ad") * 0.22, add=True)
    a = fill(img, lambda m: K.poly(m, hull), base)
    # top-surface light from the bright sky ahead
    fill(img, lambda m: K.poly(m, [P(-0.2, -0.12), P(0.2, -0.12), P(0.1, -0.58), P(0.0, -0.86), P(-0.1, -0.58)]), lin("#9aa8c0") * 0.5)
    fill(img, lambda m: K.line(m, P(0.0, -0.1), P(0.0, -0.86), max(1.0, s * 0.006)), lin("#2a2f38") * 0.6)
    fill(img, lambda m: K.poly(m, fin), lin("#3a4250") * 0.7)
    # rim light on the leading edges
    fill(img, lambda m: [K.polyline(m, [P(-1.18, -0.06), P(-0.22, -0.42), P(0.0, -0.95), P(0.22, -0.42), P(1.18, -0.06)], max(1.5, s * 0.012))],
         rim * 1.4, add=True)
    # cockpit glass
    fill(img, lambda m: K.poly(m, [P(-0.07, -0.66), P(0.07, -0.66), P(0.0, -0.82)]), lin("#9fd0ff") * 0.6, add=True)
    # nav lights
    blink = 1.0 if (t * 1.2) % 1.0 < 0.12 else 0.15
    K.particles(img, [P(-1.22, 0.0), P(1.22, 0.0)], [max(2, s * 0.02)] * 2, [lin("#ff3b30") * 4 * blink, lin("#3bff8a") * 4 * blink])
    # engines
    em = np.zeros_like(img)
    for ex in (-0.2, 0.0, 0.2):
        c = P(ex, -0.02)
        fill(img, lambda m, c=c: K.circle(m, c, s * 0.085), lin("#0b0d12"))
        fill(em, lambda m, c=c: K.circle(m, c, s * 0.065), lin("#9cc8ff") * (2.5 + 2.5 * thrust), add=True)
        fill(em, lambda m, c=c: K.circle(m, c, s * 0.035), lin("#ffffff") * (3 + 4 * thrust), add=True)
    img += em
    K.glow(img, em, s * 0.08, 0.9 * thrust)
    K.glow(img, em, s * 0.25, 0.35 * thrust)
    if glow > 0:  # blue-white relativistic sheen around the hull
        sh = np.zeros_like(img)
        fill(sh, lambda m: [K.poly(m, hull), K.poly(m, wl), K.poly(m, wr)], lin("#cfe3ff") * glow, add=True)
        K.glow(img, sh, s * 0.18, 1.2)
        K.glow(img, sh, s * 0.6, 0.6)
    return a


def ship_top(img, x, y, s, heading, t, thrust=1.0, sun=(-0.6, -0.8)):
    """plan view of the ship (camera above), heading in degrees (0 = pointing right)"""
    ca, sa = math.cos(math.radians(heading)), math.sin(math.radians(heading))

    def P(px, py):
        return (x + (px * ca - py * sa) * s, y + (px * sa + py * ca) * s)

    body = [P(1.0, 0.0), P(0.55, -0.13), P(-0.6, -0.16), P(-0.72, -0.1), P(-0.72, 0.1), P(-0.6, 0.16), P(0.55, 0.13)]
    wings = [[P(0.1, -0.12), P(-0.45, -0.62), P(-0.62, -0.62), P(-0.45, -0.14)],
             [P(0.1, 0.12), P(-0.45, 0.62), P(-0.62, 0.62), P(-0.45, 0.14)]]
    fill(img, lambda m: [K.poly(m, w) for w in wings], lin("#3a414d") * 0.6)
    fill(img, lambda m: K.poly(m, body), lin("#4a5260") * 0.65)
    fill(img, lambda m: K.poly(m, [P(0.9, 0.0), P(0.5, -0.06), P(-0.5, -0.07), P(-0.5, 0.0)]), lin("#8b98ad") * 0.35, add=True)
    fill(img, lambda m: K.poly(m, [P(0.72, 0.0), P(0.5, -0.05), P(0.42, 0.0), P(0.5, 0.05)]), lin("#9fd0ff") * 0.8, add=True)
    fill(img, lambda m: K.polyline(m, body, max(1.2, s * 0.012), closed=True), lin("#bcd4ff") * 0.6, add=True)
    em = np.zeros_like(img)
    for ey in (-0.07, 0.07):
        c = P(-0.74, ey)
        fill(em, lambda m, c=c: K.circle(m, c, s * 0.05), lin("#9cc8ff") * (3 + 3 * thrust), add=True)
    if thrust > 0.02:
        pl = [P(-0.74, -0.07), P(-0.74 - 0.9 * thrust, 0.0), P(-0.74, 0.07)]
        fill(em, lambda m: K.poly(m, pl), lin("#7fb4ff") * 1.5 * thrust, add=True)
    img += em
    K.glow(img, em, s * 0.06, 1.0)
    K.glow(img, em, s * 0.2, 0.4)
    blink = 1.0 if (t * 1.2) % 1.0 < 0.12 else 0.15
    K.particles(img, [P(-0.6, -0.62), P(-0.6, 0.62)], [max(2, s * 0.02)] * 2, [lin("#ff3b30") * 4 * blink, lin("#3bff8a") * 4 * blink])


# ============================================================================ warp
def warp(W, H, p, t, k, info):
    beta = p.get("beta", 0.0)
    yaw, pitch, roll = p.get("yaw", 0.0), p.get("pitch", 0.0), p.get("roll", 0.0)
    fov = p.get("fov", 70.0)
    if p.get("alt"):
        roll += 8; fov *= 0.82; yaw += 6
    roll += 1.2 * math.sin(t * 0.4)
    if p.get("split"):
        b1 = p.get("beta2", 0.9)
        L = starfield(W, H, p, t, 0.0, yaw, pitch, roll, fov, 0.0, w=W // 2)
        R = starfield(W, H, p, t, b1, yaw, pitch, roll, fov, 0.0, w=W - W // 2)
        img = np.concatenate([L, R], 1)
        fill(img, lambda m: K.line(m, (W / 2, 0), (W / 2, H), 3), ACC * 0.9)
        text(info, (W * 0.25, H * 0.80), "AT REST", 30, False)
        text(info, (W * 0.75, H * 0.80), f"AT {int(round(b1 * 100))}% OF LIGHT SPEED", 30, True)
        text(info, (W * 0.25, H * 0.85), "stars spread across the whole sky", 22, False, "Medium", 1)
        text(info, (W * 0.75, H * 0.85), "crowded forward · shifted to blue", 22, False, "Medium", 1)
        return img
    img = starfield(W, H, p, t, beta, yaw, pitch, roll, fov, p.get("streak", 0.0), p.get("dim", 1.0), p.get("band", 1.0))
    if p.get("tunnel", 0) > 0:  # bright forward glow (aberrated + blueshifted sky ahead)
        f, r, u = basis(yaw, pitch, roll)
        fpx = (W / 2) / math.tan(math.radians(fov) / 2)
        if f[2] > 0.2:
            cx = W / 2 - (np.array([0, 0, 1.0]) @ r) / f[2] * fpx
            cy = H / 2 + (np.array([0, 0, 1.0]) @ u) / f[2] * fpx
            tn = p["tunnel"]
            img += K.radial(H, W, cx, cy, W * 0.22, 2.2)[..., None] * lin("#cfe0ff") * 0.6 * tn
            img += K.radial(H, W, cx, cy, W * 0.07, 2.0)[..., None] * lin("#ffffff") * 1.6 * tn
    if p.get("ship"):
        sx, sy = p.get("shipx", 0.5) * W, p.get("shipy", 0.72) * H
        sx += 6 * math.sin(t * 0.9); sy += 5 * math.sin(t * 1.3 + 1)
        a = ship_rear(img, sx, sy, p.get("ships", 260), t, p.get("thrust", 1.0), bank=p.get("bank", 0.0) + 2 * math.sin(t * 0.5),
                      glow=p.get("glow", 0.0))
        info["anchors"] = {"ship": (sx, sy - p.get("ships", 260) * 0.5)}
    if p.get("top"):
        ship_top(img, p.get("shipx", 0.5) * W, p.get("shipy", 0.5) * H, p.get("ships", 300), p.get("heading", 0.0), t,
                 p.get("thrust", 1.0))
    if p.get("flash", 0) > 0:
        img += lin("#e8f0ff") * p["flash"]
    info["bloom"] = p.get("bloom", 0.1)
    return img


def turn(W, H, p, t, k, info):
    """ship turning around in deep space, seen from above"""
    img = starfield(W, H, p, t, 0.0, 0, 0, 0, 60, 0.0, 0.8, 0.8)
    img = cv2.warpAffine(img, cv2.getRotationMatrix2D((W / 2, H / 2), 6 * k, 1.0 + 0.04 * k), (W, H), borderMode=cv2.BORDER_REFLECT)
    hd = p.get("heading", 0.0)
    x = W * (0.5 + 0.06 * math.cos(math.radians(hd + 90)))
    y = H * (0.55 + 0.05 * math.sin(math.radians(hd + 90)))
    ship_top(img, x, y, p.get("ships", 330), hd, t, p.get("thrust", 0.7))
    info["bloom"] = 0.1
    return img


# ============================================================================ planets (2D shaded spheres)
def sphere(img, cx, cy, R, light, kind="earth", rot=0.0, atmo=1.0, night=0.0, seed=3):
    """shaded planet with procedural surface; light = (lx, ly, lz) screen-space direction"""
    H, W = img.shape[:2]
    x0, x1 = int(max(0, cx - R * 1.1)), int(min(W, cx + R * 1.1 + 1))
    y0, y1 = int(max(0, cy - R * 1.1)), int(min(H, cy + R * 1.1 + 1))
    if x1 <= x0 or y1 <= y0:
        return
    yy, xx = np.mgrid[y0:y1, x0:x1].astype(np.float32)
    X = (xx - cx) / R; Y = (yy - cy) / R
    rr = X * X + Y * Y
    inside = rr < 1
    Z = np.sqrt(np.clip(1 - rr, 0, 1))
    L = np.array(light, np.float32); L /= np.linalg.norm(L)
    ndl = X * L[0] - Y * L[1] + Z * L[2]
    diff = np.clip(ndl, 0, 1)
    # surface lookup in (lon, lat)
    lon = (np.arctan2(X, Z) + rot) % (2 * math.pi); lat = np.arcsin(np.clip(-Y, -1, 1))
    nz = surface_tex(kind, seed)
    hh, ww = nz.shape[:2]
    ti = ((0.5 - lat / math.pi) * (hh - 1)).astype(np.int32).clip(0, hh - 1)
    tj = (lon / (2 * math.pi) * (ww - 1)).astype(np.int32).clip(0, ww - 1)
    alb = nz[ti, tj]
    col = alb * (0.03 + 1.1 * diff[..., None])
    if night > 0:
        city = city_tex(seed)[ti, tj]
        col += (city * np.clip(-ndl * 4, 0, 1))[..., None] * lin("#ffb766") * night
    a = np.clip((1 - rr) * R * 0.5, 0, 1) * inside
    reg = img[y0:y1, x0:x1]
    reg *= (1 - a)[..., None]
    reg += col * a[..., None]
    if atmo > 0:  # rim glow
        d = np.sqrt(rr)
        rim = np.exp(-((d - 1.0) / 0.035) ** 2) * np.clip(ndl + 0.35, 0, 1)
        reg += rim[..., None] * lin("#7fb0ff") * 1.4 * atmo
        reg += (inside * (1 - Z) ** 3 * np.clip(ndl + 0.2, 0, 1))[..., None] * lin("#9cc4ff") * 0.5 * atmo


@lru_cache(8)
def surface_tex(kind, seed):
    n = K.noise(256, 512, 60, 6, seed); c = K.noise(256, 512, 22, 4, seed + 9)
    lat = np.abs(np.linspace(-1, 1, 256))[:, None]
    if kind == "earth":
        land = np.clip((n - 0.51) * 14, 0, 1)[..., None]
        ocean = lin("#0b2a55") * (0.7 + 0.5 * n[..., None])
        ground = np.where((lat > 0.8)[..., None], lin("#e8eef2"), lin("#5b6b3a") * (0.7 + 0.6 * c[..., None]))
        base = land * ground + (1 - land) * ocean
        clouds = np.clip((K.noise(256, 512, 30, 5, seed + 3) - 0.5) * 2.5, 0, 1)[..., None]
        return (base * (1 - clouds * 0.85) + lin("#f2f4f7") * clouds * 0.85).astype(np.float32)
    if kind == "exo":  # teal oceans, rust continents, cloud bands
        land = np.clip((n - 0.53) * 14, 0, 1)[..., None]
        base = land * lin("#7a4a2e") * (0.6 + 0.6 * c[..., None]) + (1 - land) * lin("#0f4a5a") * (0.7 + 0.5 * n[..., None])
        bands = (0.5 + 0.5 * np.sin(np.linspace(0, 1, 256)[:, None] * 40 + c * 6)) * np.clip((K.noise(256, 512, 26, 4, seed + 5) - 0.45) * 2.4, 0, 1)
        return (base * (1 - bands[..., None] * 0.8) + lin("#f3ead8") * bands[..., None] * 0.8).astype(np.float32)
    if kind == "moon":
        return (lin("#8a8782") * (0.55 + 0.7 * n[..., None]) * (0.8 + 0.4 * c[..., None])).astype(np.float32)
    return np.ones((256, 512, 3), np.float32) * 0.5


@lru_cache(4)
def city_tex(seed):
    rng = np.random.default_rng(seed + 21)
    dots = (rng.random((256, 512)) < 0.05) * rng.uniform(0.3, 1.0, (256, 512))
    cl = K.noise(256, 512, 14, 3, seed + 22) > 0.55
    land = K.noise(256, 512, 60, 6, seed) > 0.53
    return (dots * cl * land).astype(np.float32)


def sun(img, x, y, r, col, gain=1.0, spikes=0.0):
    H, W = img.shape[:2]
    img += K.radial(H, W, x, y, r * 9, 3.0)[..., None] * col * 0.35 * gain
    img += K.radial(H, W, x, y, r * 2.6, 2.0)[..., None] * col * 1.2 * gain
    fill(img, lambda m: K.circle(m, (x, y), r), lin("#ffffff") * 3 * gain, add=True)
    if spikes > 0:
        for ang in (0, 90):
            dx, dy = math.cos(math.radians(ang)), math.sin(math.radians(ang))
            fill(img, lambda m: K.line(m, (x - dx * r * 14, y - dy * r * 14), (x + dx * r * 14, y + dy * r * 14), max(1, r * 0.25)),
                 col * spikes * gain, add=True)


# ============================================================================ light paths
def beam_pulse(img, p0, p1, q, col, length=0.25, width=6.0, gain=1.0):
    """bright pulse at fraction q along p0->p1 with a fading trail"""
    em = np.zeros_like(img)
    x0, y0 = p0; x1, y1 = p1
    hx, hy = x0 + (x1 - x0) * q, y0 + (y1 - y0) * q
    qa = max(0.0, q - length)
    tx, ty = x0 + (x1 - x0) * qa, y0 + (y1 - y0) * qa
    n = 24
    for i in range(n):
        s = i / (n - 1)
        a = s ** 2
        px0, py0 = tx + (hx - tx) * (i / n), ty + (hy - ty) * (i / n)
        px1, py1 = tx + (hx - tx) * ((i + 1) / n), ty + (hy - ty) * ((i + 1) / n)
        fill(em, lambda m: K.line(m, (px0, py0), (px1, py1), width * (0.3 + 0.7 * s)), col * a * gain, add=True)
    fill(em, lambda m: K.circle(m, (hx, hy), width * 1.4), lin("#ffffff") * 4 * gain, add=True)
    img += em
    K.glow(img, em, width * 2, 1.2)
    K.glow(img, em, width * 7, 0.5)
    return hx, hy


def lightpath(W, H, p, t, k, info):
    mode = p.get("mode", "beam")
    img = starfield(W, H, p, t, 0.0, p.get("yaw", 10), p.get("pitch", 4), 0, 60, 0.0, 0.55, 0.6)
    yel = lin("#fff1c9")
    if mode == "beam":
        y = H * 0.55 + 40 * math.sin(k * 2.0)
        # dust haze the beam lights up
        q = (p.get("q0", 0.0) + k * p.get("speed", 1.6)) % 1.25
        hx, hy = beam_pulse(img, (-200, y + 60), (W + 200, y - 60), min(q, 1.0), yel, 0.55, 7.0, 1.3)
        img += K.radial(H, W, hx, hy, W * 0.35, 2.0)[..., None] * lin("#3b4f7a") * 0.12
        return img
    if mode == "moon":
        ex, mx, cy = W * 0.18, W * 0.86, H * 0.56
        sphere(img, ex, cy, H * 0.17, (-0.8, 0.3, 0.6), "earth", rot=t * 0.05, night=0.6)
        sphere(img, mx, cy, H * 0.046, (-0.8, 0.3, 0.6), "moon", atmo=0.0, seed=5)
        cyc = 1.28 / p.get("slow", 0.5)  # displayed travel time (real 1.28 s)
        tl = (t % (cyc + 1.0))
        q = clamp(tl / cyc)
        fill(img, lambda m: K.line(m, (ex + H * 0.18, cy + 120), (mx, cy + 120), 2), TXT * 0.25)
        for xx in (ex + H * 0.18, mx):
            fill(img, lambda m, xx=xx: K.line(m, (xx, cy + 108), (xx, cy + 132), 2), TXT * 0.35)
        if q < 1.0 or tl < cyc + 0.6:
            beam_pulse(img, (ex + H * 0.17, cy), (mx - H * 0.05, cy), q, yel, 0.35, 5.0)
        text(info, ((ex + mx) / 2, cy + 160), "384,400 KM", 26)
        text(info, (ex, cy + H * 0.23), "EARTH", 24); text(info, (mx, cy + H * 0.1), "MOON", 24)
        text(info, ((ex + mx) / 2, H * 0.24), f"{q * 1.28:.2f} S", 64, True, "SemiBold", 1)
        text(info, ((ex + mx) / 2, H * 0.31), "LIGHT TRAVEL TIME", 22, False, "Bold", 4)
        return img
    if mode == "sun":
        sx, ex, cy = W * 0.12, W * 0.84, H * 0.56
        sun(img, sx, cy, H * 0.09, lin("#ffcf7a"), 1.4)
        sphere(img, ex, cy, H * 0.035, (-1, 0, 0.25), "earth", rot=t * 0.1)
        q = clamp(ease(k * 1.15))
        beam_pulse(img, (sx + H * 0.1, cy), (ex - H * 0.04, cy), q, yel, 0.5, 6.0)
        fill(img, lambda m: K.line(m, (sx + H * 0.1, cy + 120), (ex, cy + 120), 2), TXT * 0.25)
        secs = q * 499.0
        text(info, ((sx + ex) / 2, cy + 160), "≈ 150 MILLION KM", 26)
        text(info, (ex, cy + H * 0.09), "EARTH", 24); text(info, (sx, cy + H * 0.2), "SUN", 24)
        text(info, ((sx + ex) / 2, H * 0.24), f"{int(secs // 60)} MIN {int(secs % 60):02d} S", 64, True, "SemiBold", 1)
        text(info, ((sx + ex) / 2, H * 0.31), "LIGHT TRAVEL TIME  ·  SPED UP", 22, False, "Bold", 4)
        return img
    if mode == "circle":
        cx, cy, R = W * 0.5, H * 0.58, H * 0.25
        sphere(img, cx, cy, R, (-0.6, 0.4, 0.7), "earth", rot=0.3 + t * 0.03, night=0.5)
        laps = 7.5 * ease(k)
        em = np.zeros_like(img)
        Rr = R * 1.18
        ang = laps * 2 * math.pi - math.pi / 2
        n = 40
        for i in range(n):
            a0 = ang - (i + 1) * 0.06; a1 = ang - i * 0.06
            w = (1 - i / n) ** 1.5
            fill(em, lambda m: K.line(m, (cx + Rr * math.cos(a0), cy + Rr * math.sin(a0)), (cx + Rr * math.cos(a1), cy + Rr * math.sin(a1)),
                                      7 * (0.4 + 0.6 * w)), yel * w * 1.5, add=True)
        fill(em, lambda m: K.circle(m, (cx + Rr * math.cos(ang), cy + Rr * math.sin(ang)), 9), lin("#ffffff") * 4, add=True)
        img += em
        K.glow(img, em, 12, 1.2); K.glow(img, em, 40, 0.4)
        fill(img, lambda m: cv2.circle(m, (int(cx * 8), int(cy * 8)), int(Rr * 8), 255, 2, cv2.LINE_AA, 3), TXT * 0.12, add=True)
        text(info, (W * 0.84, H * 0.45), f"{laps:.1f}", 72, True, "SemiBold", 1)
        text(info, (W * 0.84, H * 0.52), "TIMES AROUND EARTH", 20, False, "Bold", 3)
        text(info, (W * 0.16, H * 0.45), f"{ease(k):.2f} S", 72, False, "SemiBold", 1)
        text(info, (W * 0.16, H * 0.52), "ELAPSED  ·  SLOW MOTION", 20, False, "Bold", 3)
        return img
    return img


# ============================================================================ light clock
def lightclock(W, H, p, t, k, info):
    img = np.zeros((H, W, 3), np.float32)
    img += K.vgrad(H, W, lin("#0a0d16"), lin("#05060a"))
    beta = p.get("beta", 0.8)
    g = 1 / math.sqrt(1 - beta * beta)
    L = H * 0.36                       # mirror separation in px
    per = 1.1                          # seconds per tick at rest (display)
    tt = t * 1.0
    yt, yb = H * 0.33, H * 0.33 + L
    em = np.zeros_like(img)
    # --- at rest (left)
    xl = W * 0.24
    for yy in (yt, yb):
        fill(img, lambda m, yy=yy: K.line(m, (xl - 90, yy), (xl + 90, yy), 6), TXT * 0.7)
    ph = (tt / per) % 2.0
    py = yb - L * (ph if ph < 1 else 2 - ph)
    fill(em, lambda m: K.circle(m, (xl, py), 9), lin("#fff1c9") * 4, add=True)
    fill(img, lambda m: K.line(m, (xl, yt), (xl, yb), 2), lin("#fff1c9") * 0.25, add=True)
    ticks_rest = int(tt / per)
    # --- moving (right): clock slides to the right, photon follows the diagonal
    span = W * 0.42
    x_start = W * 0.52
    tm = tt / g                         # its own time
    php = (tm / per) % 2.0
    xc = x_start + (span * ((t * 0.12) % 1.0))
    for yy in (yt, yb):
        fill(img, lambda m, yy=yy: K.line(m, (xc - 90, yy), (xc + 90, yy), 6), ACC * 0.9)
    pyr = yb - L * (php if php < 1 else 2 - php)
    fill(em, lambda m: K.circle(m, (xc, pyr), 9), lin("#fff1c9") * 4, add=True)
    # zig-zag trail of the photon (path seen from outside)
    n = 60
    pts = []
    for i in range(n):
        s = tt - i * 0.04
        if s < 0:
            break
        ph_i = (s / g / per) % 2.0
        xi = x_start + span * ((s * 0.12) % 1.0)
        if xi > xc + 1:
            break
        pts.append((xi, yb - L * (ph_i if ph_i < 1 else 2 - ph_i), 1 - i / n))
    for (x0, y0, a0), (x1, y1, _) in zip(pts[:-1], pts[1:]):
        fill(em, lambda m: K.line(m, (x0, y0), (x1, y1), 3), lin("#fff1c9") * a0 * 1.2, add=True)
    img += em
    K.glow(img, em, 8, 1.0); K.glow(img, em, 26, 0.35)
    text(info, (xl, H * 0.24), "CLOCK AT REST", 28)
    text(info, (W * 0.73, H * 0.24), f"CLOCK MOVING AT {int(beta * 100)}% OF c", 28, True)
    text(info, (xl, H * 0.80), f"TICKS: {ticks_rest}", 34, False, "SemiBold", 1)
    text(info, (W * 0.73, H * 0.80), f"TICKS: {int(tm / per)}", 34, True, "SemiBold", 1)
    text(info, (W * 0.5, H * 0.88), "light must travel a longer, slanted path  →  each tick takes longer", 22, False, "Medium", 1)
    return img


# ============================================================================ energy curve
def energy(W, H, p, t, k, info):
    img = K.vgrad(H, W, lin("#090c14"), lin("#04050a"))
    x0, x1, y0, y1 = W * 0.16, W * 0.80, H * 0.82, H * 0.24
    beta = p.get("beta", 0.9)
    ymax = 9.0
    def X(b): return x0 + (x1 - x0) * b
    def Y(e): return y0 - (y0 - y1) * min(e, ymax * 1.08) / ymax
    fill(img, lambda m: [K.line(m, (x0, y0), (x1 + 40, y0), 3), K.line(m, (x0, y0), (x0, y1 - 30), 3)], TXT * 0.45)
    # asymptote at c
    for i in range(24):
        ya = y0 - i * (y0 - y1 + 30) / 24
        if i % 2 == 0:
            fill(img, lambda m, ya=ya: K.line(m, (X(1.0), ya), (X(1.0), ya - (y0 - y1 + 30) / 24), 3), ACC * 0.8)
    bs = np.linspace(0, 0.9985, 400)
    e = 1 / np.sqrt(1 - bs ** 2) - 1
    pts = [(X(b), Y(v)) for b, v in zip(bs, e) if v <= ymax * 1.08]
    em = np.zeros_like(img)
    fill(em, lambda m: K.polyline(m, pts, 5), lin("#9cc8ff") * 1.3, add=True)
    # moving dot
    eb = 1 / math.sqrt(1 - beta ** 2) - 1
    dx, dy = X(beta), Y(eb)
    fill(em, lambda m: K.circle(m, (dx, max(dy, y1 - 20)), 12), lin("#ffffff") * 3, add=True)
    img += em
    K.glow(img, em, 10, 0.8); K.glow(img, em, 30, 0.3)
    for b, lab in ((0.0, "0"), (0.5, "50%"), (0.9, "90%")):
        text(info, (X(b), y0 + 34), lab, 22, False, "Bold", 2)
    text(info, (X(1.0), y0 + 34), "100%  =  c", 22, True, "Bold", 2)
    text(info, ((x0 + x1) / 2, y0 + 80), "SPEED  (FRACTION OF THE SPEED OF LIGHT)", 22, False, "Bold", 3)
    text(info, (x0 - 10, y1 - 60), "ENERGY NEEDED", 22, False, "Bold", 3, "lm")
    text(info, (X(1.0) + 30, y1 + 10), "→ ∞", 40, True, "SemiBold", 1, "lm")
    pct = beta * 100
    lab = f"{pct:.0f}%" if pct < 99 else (f"{pct:.1f}%" if pct < 99.95 else f"{pct:.2f}%")
    gam = 1 / math.sqrt(1 - beta ** 2)
    text(info, (W * 0.90, H * 0.40), lab, 60, True, "SemiBold", 1)
    text(info, (W * 0.90, H * 0.47), f"ENERGY × {gam - 1:,.1f}", 22, False, "Bold", 2)
    text(info, (W * 0.90, H * 0.51), "vs. rest energy mc²", 18, False, "Medium", 1)
    return img


# ============================================================================ gauge
def gauge(W, H, p, t, k, info):
    img = starfield(W, H, p, t, 0.0, 20, 5, 0, 60, 0.0, 0.35, 0.4)
    img *= 0.6
    cx, cy, R = W * 0.5, H * 0.66, H * 0.40
    nines = p.get("nines", 1.0)            # 1 -> 90 %, 2 -> 99 %, 3 -> 99.9 % ...
    frac = 1 - 10 ** (-nines)
    a0, a1 = 200, 340                       # degrees, cv2 convention (clockwise from +x)
    em = np.zeros_like(img)
    fill(img, lambda m: cv2.ellipse(m, (int(cx * 8), int(cy * 8)), (int(R * 8), int(R * 8)), 0, a0, a1, 255, 14, cv2.LINE_AA, 3), TXT * 0.12)
    # visual position: compress the last nines so the needle crawls but never touches the end
    vis = 0.86 + 0.13 * (1 - math.exp(-(nines - 1) * 0.9)) if nines > 1 else 0.86 * (1 - 10 ** (-nines)) / 0.9
    ae = a0 + (a1 - a0) * vis
    fill(em, lambda m: cv2.ellipse(m, (int(cx * 8), int(cy * 8)), (int(R * 8), int(R * 8)), 0, a0, ae, 255, 14, cv2.LINE_AA, 3),
         lin("#9cc8ff") * 1.6, add=True)
    for i in range(11):
        a = math.radians(a0 + (a1 - a0) * i / 10)
        r0, r1 = R - 34, R - (60 if i % 5 == 0 else 46)
        fill(img, lambda m, a=a: K.line(m, (cx + r0 * math.cos(a), cy + r0 * math.sin(a)), (cx + r1 * math.cos(a), cy + r1 * math.sin(a)), 3), TXT * 0.5)
    ae_r = math.radians(a1)
    fill(img, lambda m: K.line(m, (cx + (R - 30) * math.cos(ae_r), cy + (R - 30) * math.sin(ae_r)),
                               (cx + (R + 30) * math.cos(ae_r), cy + (R + 30) * math.sin(ae_r)), 6), ACC * 1.2)
    a = math.radians(ae)
    fill(em, lambda m: K.line(m, (cx + R * 0.62 * math.cos(a), cy + R * 0.62 * math.sin(a)),
                              (cx + (R - 70) * math.cos(a), cy + (R - 70) * math.sin(a)), 7), lin("#ffffff") * 1.6, add=True)
    img += em
    K.glow(img, em, 12, 0.8); K.glow(img, em, 40, 0.35 + 0.2 * p.get("strain", 0.0))
    pct = frac * 100
    d = max(0, int(math.ceil(nines)) - 2)
    lab = f"{pct:.{d}f}%" if d > 0 else f"{pct:.0f}%"
    # show the true value with enough decimals but never 100
    lab = lab if not lab.startswith("100") else f"{pct:.{d + 1}f}%"
    text(info, (cx, cy - R * 0.18), lab, 96, True, "SemiBold", 1)
    text(info, (cx, cy + R * 0.06), "OF THE SPEED OF LIGHT", 22, False, "Bold", 4)
    text(info, (cx + (R + 40) * math.cos(ae_r) + 10, cy + (R + 40) * math.sin(ae_r) - 26), "c", 36, True, "SemiBold", 0)
    return img


# ============================================================================ doppler wavefronts
def doppler(W, H, p, t, k, info):
    img = K.vgrad(H, W, lin("#080b14"), lin("#04050a"))
    beta = p.get("beta", 0.55)
    cy = H * 0.56
    v = 260.0 * beta                         # px/s of the source; waves expand at 260 px/s
    c = 260.0
    xs = W * 0.25 + v * t
    xs = W * 0.25 + (v * t) % (W * 0.4)
    tcyc = ((v * t) % (W * 0.4)) / v
    em = np.zeros_like(img)
    period = 0.55
    n = int(tcyc / period) + 1
    for i in range(n):
        te = i * period
        age = tcyc - te
        if age <= 0:
            continue
        ex = W * 0.25 + v * te
        r = c * age
        if r > W:
            continue
        seg = 72
        for j in range(seg):
            a0 = 2 * math.pi * j / seg; a1 = 2 * math.pi * (j + 1) / seg
            am = (a0 + a1) / 2
            cs = math.cos(am)
            # Doppler factor for an emitter moving along +x, as seen at this angle
            col = lin("#6fa8ff") * max(0, cs) + lin("#ff5a4a") * max(0, -cs) + lin("#e8e8e8") * (1 - abs(cs)) * 0.6
            fade = max(0.0, 1 - r / (W * 0.9))
            fill(em, lambda m, a0=a0, a1=a1, ex=ex, r=r: K.line(m, (ex + r * math.cos(a0), cy + r * math.sin(a0)),
                                                                 (ex + r * math.cos(a1), cy + r * math.sin(a1)), 3),
                 col * fade * 1.2, add=True)
    fill(em, lambda m: K.circle(m, (xs, cy), 14), lin("#ffffff") * 3, add=True)
    fill(em, lambda m: K.line(m, (xs + 26, cy), (xs + 90, cy), 4), ACC * 2, add=True)
    fill(em, lambda m: K.poly(m, [(xs + 104, cy), (xs + 86, cy - 12), (xs + 86, cy + 12)]), ACC * 2, add=True)
    img += em
    K.glow(img, em, 6, 0.8); K.glow(img, em, 20, 0.3)
    text(info, (W * 0.86, H * 0.30), "AHEAD", 30, True)
    text(info, (W * 0.86, H * 0.35), "waves squeezed  →  bluer", 22, False, "Medium", 1)
    text(info, (W * 0.13, H * 0.30), "BEHIND", 30, False)
    text(info, (W * 0.13, H * 0.35), "waves stretched  →  redder", 22, False, "Medium", 1)
    return img


# ============================================================================ star map
NEIGHBOURS = [  # (name, distance ly, angle deg on the map, label)
    ("ALPHA CENTAURI", 4.37, 0.0, True),
    ("BARNARD'S STAR", 5.96, 118.0, False),
    ("WOLF 359", 7.86, 205.0, False),
    ("SIRIUS", 8.60, 292.0, False),
    ("LALANDE 21185", 8.31, 160.0, False),
]


def starmap(W, H, p, t, k, info):
    img = starfield(W, H, p, t, 0.0, 30, -10, 0, 60, 0.0, 0.45, 0.5)
    img *= 0.7
    zoom = p.get("zoom", 1.0)
    if p.get("alt"):
        zoom *= 1.12
    cx, cy = W * p.get("cx", 0.42), H * 0.58
    sc = H * 0.075 * zoom                   # px per light-year
    rings = p.get("rings", 1.0)
    for r_ly in (5, 10):
        rr = r_ly * sc
        fill(img, lambda m, rr=rr: cv2.ellipse(m, (int(cx * 8), int(cy * 8)), (int(rr * 8), int(rr * 8 * 0.55)), 0, 0, 360, 255, 2, cv2.LINE_AA, 3),
             TXT * 0.16 * rings, add=True)
        text(info, (cx + rr * 0.72, cy - rr * 0.55 * 0.7 - 12), f"{r_ly} LY", 18, False, "Bold", 2, a=0.6 * rings)
    sun(img, cx, cy, 7, lin("#ffcf7a"), 0.9)
    text(info, (cx, cy + 38), "SUN", 22)
    tgt = None
    for name, d, ang, main in NEIGHBOURS:
        a = math.radians(ang)
        x = cx + d * sc * math.cos(a); y = cy - d * sc * math.sin(a) * 0.55
        if main:
            tgt = (x, y)
        sun(img, x, y, 5 if main else 3, lin("#ffe3b0") if main else lin("#cfe0ff"), 0.9 if main else 0.5)
        if main or p.get("names", True):
            text(info, (x, y + (34 if main else 26)), name, 22 if main else 17, main, "Bold", 2, a=1.0 if main else 0.7)
    route = p.get("route", 0.0)
    if route > 0 and tgt is not None:
        n = 30
        for i in range(n):
            if i % 2:
                continue
            q0, q1 = i / n, (i + 1) / n
            if q0 > route:
                break
            fill(img, lambda m, q0=q0, q1=q1: K.line(m, (cx + (tgt[0] - cx) * q0, cy + (tgt[1] - cy) * q0),
                                                     (cx + (tgt[0] - cx) * min(q1, route), cy + (tgt[1] - cy) * min(q1, route)), 3), ACC * 1.1, add=True)
        if route > 0.98:
            text(info, ((cx + tgt[0]) / 2, (cy + tgt[1]) / 2 - 34), "4.37 LIGHT-YEARS", 26, True)
    trav = p.get("travel", -1.0)
    if trav >= 0 and tgt is not None:
        x = cx + (tgt[0] - cx) * trav; y = cy + (tgt[1] - cy) * trav
        em = np.zeros_like(img)
        fill(em, lambda m: K.poly(m, [(x + 14, y), (x - 8, y - 8), (x - 4, y), (x - 8, y + 8)]), lin("#ffffff") * 2.5, add=True)
        img += em; K.glow(img, em, 8, 1.0)
    return img


# ============================================================================ alpha centauri system
def system(W, H, p, t, k, info):
    mode = p.get("mode", "close")
    if p.get("alt"):
        mode = {"far": "close", "close": "orbit", "orbit": "close"}.get(mode, mode)
    img = starfield(W, H, p, t, 0.0, -30, 8, 0, 60, 0.0, 0.7, 0.9)
    if mode == "far":
        z = 1 + 0.25 * ease(k)
        x, y = W * 0.55, H * 0.42
        sun(img, x, y, 4 * z, lin("#fff0c8"), 1.3, 0.6)
        sun(img, x + 14 * z, y + 4 * z, 3 * z, lin("#ffc890"), 0.9, 0.3)
        if p.get("ship", 1):
            ship_rear(img, W * 0.5, H * (0.86 - 0.04 * k), 230 - 30 * k, t, 0.6)
        return img
    # two suns
    ax, ay = W * (0.66 - 0.03 * k), H * 0.30
    sun(img, ax, ay, 22, lin("#fff0c8"), 1.4)
    sun(img, ax + 170, ay - 40, 13, lin("#ffbf80"), 1.0)
    if mode == "close":
        R = W * 0.62
        sphere(img, W * 0.24, H * 0.62 + R, R, (0.75, 0.55, 0.35), "exo", rot=0.6 + t * 0.01, atmo=1.0, seed=8)
        if p.get("ship", 1):
            ship_top(img, W * (0.42 + 0.1 * k), H * (0.48 - 0.04 * k), 90, -20, t, 0.5)
    else:  # orbit: small planet crossing in front of the suns' light
        q = (k * 0.6 + 0.2)
        R = H * 0.16
        sphere(img, W * (0.2 + 0.5 * q), H * 0.62, R, ((ax - W * 0.3) / W, 0.6, 0.4), "exo", rot=t * 0.05, atmo=1.0, seed=8)
        fill(img, lambda m: cv2.ellipse(m, (int(ax * 8), int((H * 0.62 + 40) * 8)), (int(W * 0.42 * 8), int(H * 0.11 * 8)), -4, 0, 360, 255, 2, cv2.LINE_AA, 3),
             TXT * 0.12, add=True)
    return img


# ============================================================================ timeline
def timeline(W, H, p, t, k, info):
    img = starfield(W, H, p, t, 0.0, 60, 10, 0, 60, 0.0, 0.35, 0.4) * 0.6
    y = H * 0.58
    x0, x1 = W * 0.1, W * 0.9
    fill(img, lambda m: K.line(m, (x0, y), (x1, y), 4), TXT * 0.5)
    fill(img, lambda m: K.poly(m, [(x1 + 26, y), (x1 - 4, y - 16), (x1 - 4, y + 16)]), TXT * 0.5)
    now = W * 0.36
    jump = p.get("jump", 1.0)
    fut = now + (W * 0.38) * ease(jump)
    for x in (now,):
        fill(img, lambda m: K.line(m, (x, y - 24), (x, y + 24), 4), TXT * 0.8)
    em = np.zeros_like(img)
    if jump > 0.01:
        # arc of the traveller's jump into the future
        pts = [(now + (fut - now) * s, y - 150 * math.sin(math.pi * s)) for s in np.linspace(0, 1, 40)]
        fill(em, lambda m: K.polyline(m, pts, 4), ACC * 1.4, add=True)
        fill(em, lambda m: K.circle(m, (fut, y), 12), ACC * 3, add=True)
    img += em
    K.glow(img, em, 10, 0.8)
    # crossed-out arrow to the past
    if p.get("past", 1.0) > 0:
        pa = p.get("past", 1.0)
        px = now - W * 0.16
        pts = [(now - (now - px) * s, y + 120 * math.sin(math.pi * s)) for s in np.linspace(0, 1, 30)]
        fill(img, lambda m: K.polyline(m, pts, 3), TXT * 0.35 * pa, add=True)
        cxp, cyp = (now + px) / 2, y + 120
        fill(img, lambda m: [K.line(m, (cxp - 22, cyp - 22), (cxp + 22, cyp + 22), 6), K.line(m, (cxp - 22, cyp + 22), (cxp + 22, cyp - 22), 6)],
             lin("#ff5a4a") * 1.4 * pa, add=True)
        text(info, (cxp, cyp + 52), "NO WAY BACK", 22, False, "Bold", 3, a=pa)
    text(info, (x0 + 40, y - 46), "PAST", 26, False, "Bold", 4)
    text(info, (now, y + 52), "DEPARTURE", 22, False, "Bold", 3)
    text(info, (x1 - 60, y - 46), "FUTURE", 26, True, "Bold", 4)
    if jump > 0.5:
        text(info, (fut, y + 52), p.get("label", "YOU RETURN HERE"), 22, True, "Bold", 3, a=clamp((jump - 0.5) * 3))
    return img


# ============================================================================ launch
def launch(W, H, p, t, k, info):
    film = info["film"]
    two = lambda v: list(v) if isinstance(v, (list, tuple)) else [v, v]  # values arrive already interpolated
    spec = dict(kind="earth", light=two(p.get("light", 0.9)), pull=two(p.get("pull", 1.2)), spin=two(p.get("spin", 30)))
    sh = info["sh"]
    img = film._earth(spec, sh, info["tabs"], k, info)
    q = ease(k)
    x = W * (p.get("x0", 0.5) + (p.get("x1", 0.62) - p.get("x0", 0.5)) * q)
    y = H * (p.get("y0", 0.62) + (p.get("y1", 0.30) - p.get("y0", 0.62)) * q)
    s = p.get("s0", 180) + (p.get("s1", 60) - p.get("s0", 180)) * q
    ship_rear(img, x, y, s, t, 1.0 + 0.5 * q)
    info["exposure"] = 1.0
    return img


# ============================================================================ cockpit
def cockpit(W, H, p, t, k, info):
    view = p.get("view", "back")
    if p.get("alt"):
        view = p.get("alt_view", {"back": "side", "side": "back", "watch": "heart", "heart": "watch"}.get(view, view))
    beta = p.get("beta", 0.0)
    win = p.get("window", "warp")
    if view == "watch":
        return watch(W, H, p, t, k, info)
    if view == "heart":
        return heart(W, H, p, t, k, info)
    # --- outside view
    if win == "warp":
        out = starfield(W, H, p, t, beta, 0, 2, 0, 80, p.get("streak", 0.0), 1.0, 1.0)
        if p.get("tunnel", 0) > 0:
            out += K.radial(H, W, W * 0.5, H * 0.38, W * 0.2, 2.2)[..., None] * lin("#cfe0ff") * 0.5 * p["tunnel"]
    elif win == "earth":
        out = starfield(W, H, p, t, 0.0, 0, 2, 0, 80, 0.0, 0.8, 0.6)
        sphere(out, W * 0.70, H * 0.38, H * (0.14 + 0.06 * k), (-0.7, 0.4, 0.6), "earth", rot=t * 0.03, night=0.8)
    else:  # system
        out = starfield(W, H, p, t, 0.0, -30, 8, 0, 70, 0.0, 0.7, 0.9)
        sun(out, W * 0.62, H * 0.28, 16, lin("#fff0c8"), 1.3)
        sun(out, W * 0.62 + 120, H * 0.25, 10, lin("#ffbf80"), 0.9)
        sphere(out, W * 0.40, H * 0.45, H * (0.13 + 0.03 * k), (0.8, 0.5, 0.4), "exo", rot=t * 0.02, seed=8)
    img = out
    blue = lin("#4fa3ff")
    if view == "back":
        # window frame
        frame = np.zeros((H, W), np.uint8)
        K.poly(frame, [(0, 0), (W, 0), (W, H), (0, H)])
        hole = np.zeros((H, W), np.uint8)
        K.poly(hole, [(W * 0.12, H * 0.10), (W * 0.88, H * 0.10), (W * 0.96, H * 0.64), (W * 0.04, H * 0.64)])
        fm = cv2.subtract(frame, hole).astype(np.float32) / 255
        inner = lin("#0d1118") * (0.6 + 0.6 * K.noise(H, W, 50, 3, 9))[..., None]
        img = img * (1 - fm[..., None]) + fm[..., None] * inner
        fill(img, lambda m: K.line(m, (W * 0.5, H * 0.10), (W * 0.5, H * 0.64), 14), lin("#0b0e14"))
        # console
        fill(img, lambda m: K.poly(m, [(0, H * 0.64), (W, H * 0.64), (W, H), (0, H)]), lin("#0a0d12"))
        img += K.radial(H, W, W * 0.5, H * 0.8, W * 0.6, 2.0)[..., None] * blue * 0.05
        for i, (x0_, w_) in enumerate(((0.10, 0.2), (0.40, 0.2), (0.70, 0.2))):
            xa, xb = W * x0_, W * (x0_ + w_)
            ya, yb = H * 0.69, H * 0.86
            a = fill(img, lambda m: K.poly(m, [(xa, ya), (xb, ya), (xb, yb), (xa, yb)]), lin("#061428"))
            # screen content: grid + curve
            for j in range(5):
                yy = ya + (yb - ya) * (j + 0.5) / 5
                fill(img, lambda m, yy=yy: K.line(m, (xa + 10, yy), (xb - 10, yy), 1), blue * 0.25, add=True)
            pts = [(xa + 12 + (xb - xa - 24) * s, yb - 14 - (yb - ya - 30) * (s ** (2 + i)) * (0.5 + 0.5 * beta)) for s in np.linspace(0, 1, 30)]
            fill(img, lambda m: K.polyline(m, pts, 3), blue * 1.4, add=True)
            img += K.radial(H, W, (xa + xb) / 2, (ya + yb) / 2, W * 0.16, 2.0)[..., None] * blue * 0.10
        text(info, (W * 0.50, H * 0.725), p.get("readout", f"VELOCITY  {beta * 100:.1f}% c"), 26, True, "SemiBold", 2)
        # buttons
        rng = np.random.default_rng(4)
        for i in range(70):
            bx, by = rng.integers(30, W - 30), rng.integers(int(H * 0.89), H - 20)
            col = blue * 1.2 if rng.random() < 0.35 else lin("#ffcf7a") * 0.9 if rng.random() < 0.15 else lin("#1d222b")
            fill(img, lambda m, bx=bx, by=by: K.poly(m, [(bx, by), (bx + 14, by), (bx + 14, by + 7), (bx, by + 7)]), col)
        # astronaut seen from behind (helmet + shoulders), left of centre
        astronaut_back(img, W * p.get("ax", 0.24), H * 0.86, H * 0.50, t, blue)
        return push(img, 1.0 + 0.04 * ease(k), 0.45, 0.5)
    # --- side: close profile, visor reflects screens + stars
    hole = np.zeros((H, W), np.uint8)
    K.poly(hole, [(W * 0.0, H * 0.12), (W * 0.52, H * 0.08), (W * 0.56, H * 0.70), (W * 0.0, H * 0.74)])
    a = hole.astype(np.float32) / 255
    interior = lin("#0c1017") * (0.6 + 0.5 * K.noise(H, W, 40, 3, 13))[..., None]
    img = img * a[..., None] + interior * (1 - a[..., None])
    img += K.radial(H, W, W * 0.9, H * 0.95, W * 0.5, 1.8)[..., None] * blue * 0.18
    astronaut_side(img, W * 0.70, H * 0.55, H * 0.40, t, blue, out)
    return push(img, 1.0 + 0.05 * ease(k), 0.6, 0.5)


def push(img, zoom, cx=0.5, cy=0.5):
    H, W = img.shape[:2]
    M = cv2.getRotationMatrix2D((W * cx, H * cy), 0.0, zoom)
    return cv2.warpAffine(img, M, (W, H), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT)


SUIT = lin("#c9ccd2")


def astronaut_back(img, x, y, s, t, blue):
    """helmet and shoulders from behind; lit by the window (rim) and the blue screens (below)"""
    br = 1 + 0.004 * math.sin(t * 1.6)   # breathing
    hx, hy, hr = x, y - s * 0.62 * br, s * 0.27
    # seat
    fill(img, lambda m: K.poly(m, [(x - s * 0.6, H_(img)), (x - s * 0.55, y - s * 0.38), (x + s * 0.55, y - s * 0.38), (x + s * 0.6, H_(img))]), lin("#14171d"))
    a = fill(img, lambda m: [K.poly(m, [(x - s * 0.62, H_(img)), (x - s * 0.6, y - s * 0.22), (x - s * 0.36, y - s * 0.4 * br),
                                     (x + s * 0.36, y - s * 0.4 * br), (x + s * 0.6, y - s * 0.22), (x + s * 0.62, H_(img))]),
                             K.circle(m, (hx, hy), hr)], lin("#14171d"))
    # rim light from the window (top edges) and blue from below
    rim = np.zeros(img.shape[:2], np.uint8)
    cv2.ellipse(rim, (int(hx * 8), int(hy * 8)), (int(hr * 8), int(hr * 8)), 0, 200, 340, 255, int(3 * 8), cv2.LINE_AA, 3)
    K.line(rim, (x - s * 0.36, y - s * 0.4 * br), (x - s * 0.6, y - s * 0.22), 2.5)
    K.line(rim, (x + s * 0.36, y - s * 0.4 * br), (x + s * 0.6, y - s * 0.22), 2.5)
    img += cv2.GaussianBlur(rim.astype(np.float32) / 255, (0, 0), 2.5)[..., None] * lin("#e8f0ff") * 0.45
    img += (a * K.radial(*img.shape[:2], x, y + s * 0.3, s * 0.9, 1.5))[..., None] * blue * 0.10
    # soft shading on the helmet shell (lit from the window above-right)
    img += (a * K.radial(*img.shape[:2], hx + hr * 0.35, hy - hr * 0.45, hr * 0.9, 2.2))[..., None] * lin("#cfd8e8") * 0.10
    # helmet details: neck ring, backpack edge
    fill(img, lambda m: cv2.ellipse(m, (int(hx * 8), int((hy + hr * 0.92) * 8)), (int(hr * 0.9 * 8), int(hr * 0.22 * 8)), 0, 0, 360, 255, 3 * 8, cv2.LINE_AA, 3),
         lin("#5a6170") * 0.12, add=True)


def H_(img):
    return img.shape[0] + 5


def astronaut_side(img, x, y, s, t, blue, outside):
    """profile of a helmeted head looking left out of the window"""
    br = 1 + 0.006 * math.sin(t * 1.6)
    hr = s * 0.55
    hx, hy = x, y - s * 0.1 * br
    Hh, Ww = img.shape[:2]
    # shoulders / suit
    a = fill(img, lambda m: K.poly(m, [(hx - hr * 0.7, Hh + 5), (hx - hr * 0.8, hy + hr * 1.05), (hx + hr * 1.3, hy + hr * 0.95), (hx + hr * 1.9, Hh + 5)]),
             lin("#161a21"))
    img += (a * K.radial(Hh, Ww, hx - hr, hy + hr * 1.2, hr * 2.0, 1.5))[..., None] * blue * 0.18
    # helmet shell, shaded: bright toward the window (left), dark at the back
    ha = fill(img, lambda m: K.circle(m, (hx, hy), hr), lin("#1b1f27"))
    img += (ha * K.radial(Hh, Ww, hx - hr * 0.5, hy - hr * 0.5, hr * 1.4, 1.6))[..., None] * lin("#aeb9cc") * 0.22
    # visor (dark glass on the left/front)
    vis = np.zeros((Hh, Ww), np.uint8)
    cv2.ellipse(vis, (int((hx - hr * 0.18) * 8), int(hy * 8)), (int(hr * 0.78 * 8), int(hr * 0.66 * 8)), 0, 100, 260, 255, -1, cv2.LINE_AA, 3)
    va = vis.astype(np.float32) / 255
    refl = cv2.resize(outside, (Ww, Hh))[:, ::-1] * 0.35
    img *= (1 - va)[..., None]
    img += va[..., None] * (lin("#04060a") + refl)
    # screen reflections on the visor (blue rectangles)
    for i in range(3):
        yy = hy - hr * 0.35 + i * hr * 0.28
        fill(img, lambda m, yy=yy: K.poly(m, [(hx - hr * 0.85, yy), (hx - hr * 0.55, yy - 6), (hx - hr * 0.55, yy + hr * 0.14), (hx - hr * 0.85, yy + hr * 0.2)]),
             blue * (0.5 + 0.2 * math.sin(t * 2 + i)), add=True)
    # specular streak and rim
    fill(img, lambda m: cv2.ellipse(m, (int((hx - hr * 0.18) * 8), int(hy * 8)), (int(hr * 0.7 * 8), int(hr * 0.58 * 8)), 0, 200, 235, 255, 4 * 8, cv2.LINE_AA, 3),
         lin("#ffffff") * 0.7, add=True)
    rim = np.zeros((Hh, Ww), np.uint8)
    cv2.ellipse(rim, (int(hx * 8), int(hy * 8)), (int(hr * 8), int(hr * 8)), 0, 150, 300, 255, 5 * 8, cv2.LINE_AA, 3)
    img += cv2.GaussianBlur(rim.astype(np.float32) / 255, (0, 0), 2.5)[..., None] * lin("#dfe8ff") * 0.8
    img += K.radial(Hh, Ww, hx - hr * 0.6, hy + hr * 0.4, hr * 1.2, 2.0)[..., None] * blue * 0.25


def watch(W, H, p, t, k, info):
    img = K.vgrad(H, W, lin("#0b111c"), lin("#05070b"))
    blue = lin("#4fa3ff")
    img += K.radial(H, W, W * 0.3, H * 0.2, W * 0.6, 1.6)[..., None] * blue * 0.12
    # sleeve (diagonal suit arm)
    ang = -12 + 2 * math.sin(t * 0.5)
    ca, sa = math.cos(math.radians(ang)), math.sin(math.radians(ang))
    cx, cy = W * 0.52, H * 0.58

    def P(u, v):
        return (cx + u * ca - v * sa, cy + u * sa + v * ca)

    a = fill(img, lambda m: K.poly(m, [P(-W, -150), P(W, -150), P(W, 150), P(-W, 150)]), SUIT * 0.18)
    for u in (-520, 380):
        fill(img, lambda m, u=u: K.poly(m, [P(u, -150), P(u + 40, -150), P(u + 40, 150), P(u, 150)]), SUIT * 0.10)
    img += (a * np.clip(1 - np.abs(np.mgrid[0:H, 0:W][0] - (cy - 120)) / 160, 0, 1))[..., None] * lin("#dfe8ff") * 0.08
    # watch body + face
    R = 190
    fill(img, lambda m: K.poly(m, [P(-120, -170), P(120, -170), P(120, 170), P(-120, 170)]), lin("#15181e"))
    fill(img, lambda m: K.circle(m, P(0, 0), R), lin("#20242c"))
    fill(img, lambda m: K.circle(m, P(0, 0), R - 18), lin("#04060a"))
    for i in range(60):
        a_ = math.radians(i * 6)
        r0 = R - 30; r1 = R - (52 if i % 5 == 0 else 40)
        fill(img, lambda m, a_=a_, r0=r0, r1=r1: K.line(m, P(r0 * math.sin(a_), -r0 * math.cos(a_)), P(r1 * math.sin(a_), -r1 * math.cos(a_)), 3 if i % 5 == 0 else 1.5),
             TXT * (0.8 if i % 5 == 0 else 0.4))
    sec = (t + p.get("t0", 12.0))
    a_ = math.radians((int(sec * 1)) * 6 + 6 * ease(min(1, (sec % 1) * 6)))
    em = np.zeros_like(img)
    fill(em, lambda m: K.line(m, P(-30 * math.sin(a_), 30 * math.cos(a_)), P((R - 40) * math.sin(a_), -(R - 40) * math.cos(a_)), 4), ACC * 1.6, add=True)
    am = math.radians(214); ah = math.radians(310)
    fill(img, lambda m: K.line(m, P(0, 0), P((R - 70) * math.sin(am), -(R - 70) * math.cos(am)), 7), TXT * 0.85)
    fill(img, lambda m: K.line(m, P(0, 0), P((R - 110) * math.sin(ah), -(R - 110) * math.cos(ah)), 9), TXT * 0.85)
    fill(img, lambda m: K.circle(m, P(0, 0), 10), ACC)
    img += em
    K.glow(img, em, 6, 0.6)
    # crystal highlight
    fill(img, lambda m: cv2.ellipse(m, (int(P(0, 0)[0] * 8), int(P(0, 0)[1] * 8)), (int((R - 30) * 8), int((R - 30) * 8)), ang, 200, 250, 255, 6 * 8, cv2.LINE_AA, 3),
         lin("#ffffff") * 0.25, add=True)
    s = int(sec)
    text(info, (W * 0.84, H * 0.40), f"00:00:{s % 60:02d}", 52, False, "SemiBold", 1)
    text(info, (W * 0.84, H * 0.46), "ABOARD  ·  TICKING NORMALLY", 18, False, "Bold", 3)
    return push(img, 1.0 + 0.06 * ease(k), 0.5, 0.55)


def heart(W, H, p, t, k, info):
    img = K.vgrad(H, W, lin("#071021"), lin("#03060c"))
    blue = lin("#4fa3ff")
    x0, x1, y0, y1 = W * 0.08, W * 0.92, H * 0.30, H * 0.78
    fill(img, lambda m: K.poly(m, [(x0, y0), (x1, y0), (x1, y1), (x0, y1)]), lin("#04101f"))
    for j in range(9):
        xx = x0 + (x1 - x0) * j / 8
        fill(img, lambda m, xx=xx: K.line(m, (xx, y0), (xx, y1), 1), blue * 0.12, add=True)
    for j in range(5):
        yy = y0 + (y1 - y0) * j / 4
        fill(img, lambda m, yy=yy: K.line(m, (x0, yy), (x1, yy), 1), blue * 0.12, add=True)
    bpm = 72.0
    per = 60 / bpm
    span = 3.2                                 # seconds shown across the screen
    cy = (y0 + y1) / 2
    n = 500
    pts = []
    head = (t % span) / span
    for i in range(n):
        s = i / (n - 1)
        tt = t - (head - s) * span if s <= head else t - (head - s + 1) * span
        ph = (tt % per) / per
        v = 0.0
        v += 0.12 * math.exp(-((ph - 0.12) / 0.03) ** 2)
        v -= 0.15 * math.exp(-((ph - 0.27) / 0.012) ** 2)
        v += 1.0 * math.exp(-((ph - 0.30) / 0.012) ** 2)
        v -= 0.25 * math.exp(-((ph - 0.33) / 0.012) ** 2)
        v += 0.22 * math.exp(-((ph - 0.55) / 0.05) ** 2)
        pts.append((x0 + (x1 - x0) * s, cy - v * (y1 - y0) * 0.38))
    em = np.zeros_like(img)
    hi = int(head * (n - 1))
    for i in range(n - 1):
        if hi < i < hi + 18:
            continue
        age = (head - i / (n - 1)) % 1.0
        fill(em, lambda m, i=i: K.line(m, pts[i], pts[i + 1], 3), lin("#5fffb0") * (1.6 * (1 - age) ** 0.8 + 0.1), add=True)
    img += em
    K.glow(img, em, 6, 0.8)
    text(info, (W * 0.80, H * 0.20), f"{int(bpm)} BPM", 56, True, "SemiBold", 1)
    text(info, (W * 0.20, H * 0.20), "HEART RATE  ·  CREW 01", 22, False, "Bold", 3)
    return push(img, 1.0 + 0.05 * ease(k), 0.5, 0.5)


# ============================================================================ landing platform
def platform(W, H, p, t, k, info):
    film = info["film"]
    sk = dict(kind="skyline", env=p.get("env", "golden"), lit=p.get("lit", 0.2), dolly=p.get("dolly", [300, 340]),
              pan=p.get("pan", [-10, 4]), sun=[0.78, 0.3, 1.0, 24], fog=0.0004, clouds=0.3)
    img = film._skyline(sk, info["sh"], info["tabs"], k, info)
    # flying vehicles with light trails
    rng = np.random.default_rng(6)
    em = np.zeros_like(img)
    for i in range(7):
        y = H * rng.uniform(0.12, 0.42); sp = rng.uniform(40, 120) * (1 if rng.random() < 0.5 else -1)
        x = (rng.uniform(0, W) + sp * t) % (W + 200) - 100
        fill(em, lambda m, x=x, y=y, sp=sp: K.line(m, (x, y), (x - sp * 0.6, y), 2), lin("#ffd8a0") * 0.8, add=True)
        fill(em, lambda m, x=x, y=y: K.circle(m, (x, y), 3), lin("#ffffff") * 2.5, add=True)
    img += em
    K.glow(img, em, 4, 0.8)
    # deck
    dk = lin("#1b1e24")
    fill(img, lambda m: K.poly(m, [(-10, H * 0.70), (W + 10, H * 0.66), (W + 10, H + 10), (-10, H + 10)]), dk)
    img += K.vgrad(H, W, lin("#000000"), lin("#ffb070") * 0.05)
    fill(img, lambda m: K.line(m, (-10, H * 0.70), (W + 10, H * 0.66), 3), lin("#ffcfa0") * 0.8, add=True)
    for i in range(8):  # deck guide lights
        x = W * (0.08 + 0.12 * i)
        yy = H * 0.70 - (H * 0.04) * x / W + 30
        K.particles(img, [(x, yy)], [5], [lin("#7fd0ff") * 3 * (0.6 + 0.4 * math.sin(t * 3 + i))])
    # railing
    for i in range(30):
        x = W * i / 29
        yy = H * 0.70 - (H * 0.04) * x / W
        fill(img, lambda m, x=x, yy=yy: K.line(m, (x, yy), (x, yy - 60), 3), lin("#0c0e12"))
    fill(img, lambda m: K.line(m, (-10, H * 0.70 - 60), (W + 10, H * 0.66 - 60), 4), lin("#0c0e12"))
    # landed ship (plan-ish side silhouette, left)
    sx, sy = W * 0.20, H * 0.86
    fill(img, lambda m: K.poly(m, [(sx - 330, sy), (sx + 260, sy - 20), (sx + 360, sy - 90), (sx + 120, sy - 160), (sx - 300, sy - 150), (sx - 380, sy - 60)]),
         lin("#262b34") * 0.6)
    fill(img, lambda m: K.line(m, (sx - 300, sy - 150), (sx + 120, sy - 160), 4), lin("#ffd0a0") * 1.0, add=True)
    fill(img, lambda m: K.poly(m, [(sx + 40, sy - 20), (sx + 150, sy - 30), (sx + 220, sy + 40), (sx + 60, sy + 50)]), lin("#30353f") * 0.6)
    # astronaut walking out + a few people waiting at the railing
    cv = SP.Canvas(img)
    wx = W * (0.36 + 0.22 * ease(k))
    SP.person_side(cv, wx, H * 0.95, 175, ph=t * 1.6, facing=1, look=dict(base=SUIT * 0.32, base2=SUIT * 0.22, rim=lin("#ffd8b0") * 1.5))
    fill(img, lambda m: K.circle(m, (wx + 4, H * 0.95 - 1.66 * 175), 0.16 * 175), SUIT * 0.32)
    fill(img, lambda m: cv2.ellipse(m, (int((wx + 12) * 8), int((H * 0.95 - 1.66 * 175) * 8)), (int(0.1 * 175 * 8), int(0.08 * 175 * 8)), 0, 0, 360, 255, -1, cv2.LINE_AA, 3),
         lin("#ffcf8a") * 0.6)
    for i, (px, ph) in enumerate(((0.70, 0.0), (0.76, 1.3), (0.83, 2.2), (0.88, 0.7))):
        SP.person_side(cv, W * px, H * 0.80, 120, ph=ph, facing=-1, look=None)
    info["exposure"] = info.get("exposure", 1.0)
    return img


SUBS = dict(warp=warp, turn=turn, lightpath=lightpath, lightclock=lightclock, energy=energy, gauge=gauge, doppler=doppler,
            starmap=starmap, system=system, timeline=timeline, launch=launch, cockpit=cockpit, platform=platform)


def render(W, H, sub, p, t, k, info):
    return SUBS[sub](W, H, p, t, k, info)
