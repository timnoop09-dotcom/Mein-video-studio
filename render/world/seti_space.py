"""Space / diagram scenes for "What If We Discovered Alien Life Tomorrow?".

  deep      deep field: countless galaxies
  waves     radio waves from a distant star reaching Earth
  transit   exoplanet: orbit + light curve (system) / starlight through the atmosphere (close)
  spectrum  atmospheric spectrum with absorption lines (chart / scientist at a wall screen)
  pattern   a structured signal: prime-number pulses / a bitmap assembling row by row
  beam      light-speed messages: distance rings (where), reply times (table), round-trip timeline
  alien     speculative: distant system, ring world, collector swarm, lit night side, fictional ship, alien horizon
  globe     Earth at night, the news spreading as arcs between cities
  construct humanity's giant space project above Earth
  microbe   hypothetical microscopic organisms (dark-field look)
  split     microbial life | intelligent civilization
"""
import math
from functools import lru_cache
import numpy as np
import cv2
from . import kit as K, sprites as SP
from .kit import lin, ease, smooth, clamp
from .seti_kit import (text, fill, splat, sun, sphere, starfield, ACC, TXT, BLUE, SCREEN, WARM, rglow, frect, rect,
                       wave_line, night_sky, sky_view, ridge, dish, figure_back, DARK)
from .relativity import ship_rear, surface_tex, bb_rgb


def space_bg(W, H, p, t, dim=0.6, band=0.6, yaw=20.0, pitch=4.0):
    return starfield(W, H, p, t, 0.0, p.get("yaw", yaw), p.get("pitch", pitch), 0, p.get("fov", 60), 0.0, dim, band)


# ============================================================================ deep field
@lru_cache(2)
def deep_plate(W, H, seed=21):
    rng = np.random.default_rng(seed)
    img = np.zeros((H, W, 3), np.float32)
    img += K.noise(H, W, 200, 4, seed)[..., None] * lin("#0b1020") * 0.25
    # many small galaxies
    n = 900
    for i in range(n):
        x, y = rng.random() * W, rng.random() * H
        sz = 1.5 + rng.pareto(2.2) * 2.2
        sz = min(sz, 26)
        e = rng.uniform(0.25, 1.0); ang = rng.uniform(0, 180)
        T = rng.choice([3800, 4800, 6000, 9000]) if rng.random() < 0.7 else 12000
        col = bb_rgb([T])[0] * (0.25 + 0.5 * rng.random()) * (1.0 if sz > 4 else 0.7)
        r = int(sz * 3) + 2
        x0, y0 = int(x) - r, int(y) - r
        if x0 < 0 or y0 < 0 or x0 + 2 * r >= W or y0 + 2 * r >= H:
            continue
        yy, xx = np.mgrid[-r:r, -r:r].astype(np.float32)
        ca, sa = math.cos(math.radians(ang)), math.sin(math.radians(ang))
        u = (xx * ca + yy * sa) / sz; v = (-xx * sa + yy * ca) / (sz * e)
        g = np.exp(-np.sqrt(u * u + v * v) * 2.2)
        img[y0:y0 + 2 * r, x0:x0 + 2 * r] += g[..., None] * col
    # a dozen spirals
    for i in range(14):
        x, y = rng.uniform(0.05, 0.95) * W, rng.uniform(0.08, 0.92) * H
        R = rng.uniform(18, 46)
        ang = rng.uniform(0, math.pi); tilt = rng.uniform(0.35, 0.9)
        th = np.linspace(0, 4.2 * math.pi, 600)
        pts = []
        for arm in (0, math.pi):
            r = R * 0.08 * np.exp(0.22 * th)
            m = r < R
            px = r[m] * np.cos(th[m] + arm); py = r[m] * np.sin(th[m] + arm) * tilt
            pts.append(np.stack([px * math.cos(ang) - py * math.sin(ang), px * math.sin(ang) + py * math.cos(ang)], 1))
        pts = np.concatenate(pts, 0)
        jit = rng.normal(0, R * 0.05, pts.shape)
        em = np.zeros((H, W, 3), np.float32)
        splat(em, x + pts[:, 0] + jit[:, 0], y + pts[:, 1] + jit[:, 1], np.tile(lin("#a8c4ff") * 0.25, (len(pts), 1)))
        img += cv2.GaussianBlur(em, (0, 0), 1.6) * 2.0
        rglow(img, x, y, R * 0.35, lin("#ffe2b0"), 1.6, 1.4)
    # foreground stars with spikes
    for i in range(40):
        x, y = rng.random() * W, rng.random() * H
        b = rng.uniform(0.6, 2.5)
        sun(img, x, y, 1.2, lin("#fff4e0"), b * 0.4, spikes=0.25 if b > 1.8 else 0.0)
    return img


def deep(W, H, p, t, k, info):
    img = deep_plate(W, H).copy()
    tw = 0.95 + 0.05 * math.sin(t * 2)
    return img * tw


# ============================================================================ radio waves
def waves(W, H, p, t, k, info):
    img = space_bg(W, H, p, t, 0.5, 0.5)
    sx, sy = W * 0.13, H * 0.56
    ex, ey = W * 0.86, H * 0.56
    sun(img, sx, sy, 10, lin("#cfe0ff"), 1.3)
    sphere(img, ex, ey, H * 0.075, (-1.0, 0.3, 0.5), "earth", rot=1.2 + t * 0.03, night=0.6)
    em = np.zeros_like(img)
    span = ex - sx
    n = 7
    for i in range(n):
        q = ((t * 0.22 + i / n) % 1.0)
        r = q * span * 1.02
        a = (1 - q) ** 0.6 * min(1.0, q * 8)
        if r < 6:
            continue
        fill(em, lambda m, r=r: cv2.ellipse(m, (int(sx * 8), int(sy * 8)), (int(r * 8), int(r * 8)), 0, -24, 24, 255, 3 * 8, cv2.LINE_AA, 3),
             BLUE * 0.9 * a, add=True)
    img += em
    K.glow(img, em, 6, 0.7)
    # a faint sinusoid riding along the axis
    xs = np.linspace(sx + 30, ex - H * 0.09, 400)
    ys = sy + 8 * np.sin((xs - sx) / 18 - t * 6)
    wave_line(img, np.stack([xs, ys], 1), ACC * 0.5, 2)
    text(info, (sx, sy + 70), "DISTANT STAR", 22, False, "Bold", 3)
    text(info, (ex, ey + H * 0.075 + 34), "EARTH", 22, False, "Bold", 3)
    if p.get("label", True):
        text(info, (W / 2, H * 0.84), p.get("text", "RADIO SIGNALS"), 56, True, "SemiBold", 6)
    return img


# ============================================================================ exoplanet transit
def transit(W, H, p, t, k, info):
    mode = p.get("mode", "system")
    if p.get("alt"):
        mode = p.get("alt_mode", mode)
    img = space_bg(W, H, p, t, 0.55, 0.5, yaw=-40)
    if mode == "system":
        cx, cy = W * 0.5, H * 0.46
        rx, ry = W * 0.30, H * 0.085
        ph = p.get("ph0", -0.6) + k * p.get("orbits", 0.9) * 2 * math.pi
        px, py = cx + rx * math.sin(ph), cy + ry * math.cos(ph)
        front = math.cos(ph) > 0
        fill(img, lambda m: cv2.ellipse(m, (int(cx * 8), int(cy * 8)), (int(rx * 8), int(ry * 8)), 0, 0, 360, 255, 2, cv2.LINE_AA, 3), TXT * 0.10, add=True)
        Rp = 16
        if not front:
            sphere(img, px, py, Rp, ((cx - px) / W, 0.2, 0.3), "exo", rot=t * 0.2, atmo=0.6, seed=8)
        sun(img, cx, cy, 34, lin("#ffe0b0"), 1.25)
        dip = 0.0
        if front:
            sphere(img, px, py, Rp, ((cx - px) / W * 2, 0.3, -0.2), "exo", rot=t * 0.2, atmo=0.6, seed=8)
            dip = clamp(1 - abs(px - cx) / 60)
        # light curve
        x0, x1, yb = W * 0.24, W * 0.76, H * 0.83
        fill(img, lambda m: K.line(m, (x0, yb + 40), (x1, yb + 40), 2), TXT * 0.25)
        fill(img, lambda m: K.line(m, (x0, yb - 60), (x0, yb + 40), 2), TXT * 0.25)
        xs = np.linspace(0, 1, 300)
        phs = p.get("ph0", -0.6) + xs * p.get("orbits", 0.9) * 2 * math.pi
        dx = rx * np.sin(phs)
        dd = np.where(np.cos(phs) > 0, np.clip(1 - np.abs(dx) / 60, 0, 1), 0)
        curve = yb - 30 + 34 * smooth_arr(dd)
        nshow = max(2, int(300 * k))
        pts = np.stack([x0 + xs[:nshow] * (x1 - x0), curve[:nshow]], 1)
        wave_line(img, pts, ACC * 1.2, 3, glow=1.0)
        text(info, ((x0 + x1) / 2, yb + 76), "STAR BRIGHTNESS OVER TIME", 20, False, "Bold", 3)
        if dip > 0.2:
            text(info, (cx, cy - 110), "PLANET PASSES IN FRONT", 24, True, "Bold", 3, a=clamp((dip - 0.2) * 3))
        if p.get("label"):
            text(info, (W / 2, H * 0.17 + 0 * k), p["label"], 56, True, "SemiBold", 6)
        return img
    if mode == "planet":   # a lone exoplanet, slowly turning
        R = H * 0.34
        sphere(img, W * 0.5, H * 0.56, R, (0.85, 0.35, 0.45), "exo", rot=0.4 + t * 0.03, atmo=1.2, seed=p.get("seed", 8))
        sun(img, W * 0.92, H * 0.18, 9, lin("#ffe7c0"), 0.8)
        if p.get("label"):
            text(info, (W / 2, H * 0.94), p["label"], 56, True, "SemiBold", 6)
        return img
    # close: starlight filtered through the atmosphere
    scx, scy, SR = W * 0.80, H * 0.55, H * 0.42
    img += K.radial(H, W, scx, scy, SR * 2.6, 2.2)[..., None] * lin("#ffb870") * 0.35
    fill(img, lambda m: K.circle(m, (scx, scy), SR), lin("#ffd9a0") * 2.2)
    n = K.noise(H, W, 18, 3, 33)
    m = np.zeros((H, W), np.uint8); K.circle(m, (scx, scy), SR)
    img += ((m > 0) * (n - 0.5) * 0.6)[..., None] * lin("#ffb060")
    pcx, pcy, PR = W * (0.52 - 0.04 * k), H * 0.53, H * 0.20
    # atmosphere ring
    em = np.zeros_like(img)
    fill(em, lambda m: cv2.circle(m, (int(pcx * 8), int(pcy * 8)), int(PR * 1.05 * 8), 255, int(PR * 0.06 * 8), cv2.LINE_AA, 3), lin("#9cd0ff") * 1.6, add=True)
    img += em; K.glow(img, em, 10, 1.0)
    fill(img, lambda m: K.circle(m, (pcx, pcy), PR), lin("#05070b"))
    # rays through the limb towards a telescope on the left
    tx, ty = W * 0.07, H * 0.55
    em = np.zeros_like(img)
    for i, a in enumerate(np.linspace(0, 2 * math.pi, 18, endpoint=False)):
        lx, ly = pcx + math.cos(a) * PR * 1.05, pcy + math.sin(a) * PR * 1.05
        if lx > pcx + PR * 0.15:
            continue
        q = clamp(k * 2.4 - i * 0.04)
        ex, ey = lx + (tx - lx) * q, ly + (ty - ly) * q
        fill(em, lambda m, lx=lx, ly=ly, ex=ex, ey=ey: K.line(m, (lx, ly), (ex, ey), 2.5), lin("#bfe0ff") * 0.7, add=True)
    img += em; K.glow(img, em, 5, 0.6)
    fill(img, lambda m: K.poly(m, [(tx - 40, ty - 26), (tx + 30, ty - 16), (tx + 30, ty + 16), (tx - 40, ty + 26)]), lin("#262b33"))
    fill(img, lambda m: K.line(m, (tx + 30, ty - 16), (tx + 30, ty + 16), 3), lin("#ffd08a") * 1.2, add=True)
    text(info, (tx + 10, ty + 60), "TELESCOPE", 20, False, "Bold", 3)
    text(info, (pcx, pcy + PR * 1.05 + 70), "EXOPLANET", 22, False, "Bold", 3)
    text(info, (W * 0.34, H * 0.86), "STARLIGHT FILTERED BY THE ATMOSPHERE", 24, True, "Bold", 3, a=clamp(k * 3 - 0.6))
    return img


def smooth_arr(x):
    x = np.clip(x, 0, 1)
    return x * x * (3 - 2 * x)


# ============================================================================ spectrum
LINES_ = [(0.20, "H2O"), (0.36, "O2"), (0.55, "CH4"), (0.74, "CO2")]


def draw_spectrum(img, info, x0, y0, x1, y1, prog=1.0, doubt=0.0, labels=True, size=1.0):
    w, h = x1 - x0, y1 - y0
    # colour band (visible -> infrared)
    xs = np.linspace(0, 1, int(w))
    hue = np.clip(xs / 0.62, 0, 1)
    rgb = np.stack([np.clip(1.5 - np.abs(hue * 4 - 3.2) , 0, 1), np.clip(1.5 - np.abs(hue * 4 - 2.0), 0, 1), np.clip(1.5 - np.abs(hue * 4 - 0.6), 0, 1)], 1)
    ir = np.clip((xs - 0.62) / 0.38, 0, 1)[:, None]
    rgb = rgb * (1 - ir) + lin("#5a1a10")[None] * ir * (1 - ir * 0.6)
    absn = np.ones_like(xs)
    for c, _ in LINES_:
        absn *= 1 - 0.85 * np.exp(-((xs - c) / 0.012) ** 2)
    band = (rgb * absn[:, None] * 0.9).astype(np.float32)
    by0, by1 = int(y1 - h * 0.22), int(y1)
    img[by0:by1, int(x0):int(x0) + band.shape[0]] = img[by0:by1, int(x0):int(x0) + band.shape[0]] * 0.2 + band[None] * 0.8
    # spectrum curve above
    base = y0 + h * 0.18
    yy = base + (h * 0.45) * (1 - absn) + 6 * np.sin(xs * 70) * 0.3
    n = max(2, int(len(xs) * prog))
    pts = np.stack([x0 + xs[:n] * w, yy[:n]], 1)
    wave_line(img, pts, TXT * 0.9, 3, glow=0.6)
    fill(img, lambda m: K.line(m, (x0, y0 + h * 0.70), (x1, y0 + h * 0.70), 2), TXT * 0.2)
    if labels:
        for c, nm in LINES_:
            if prog < c + 0.03:
                continue
            lx = x0 + c * w
            ly = base + h * 0.45 * 0.85 + 40 * size
            fill(img, lambda m, lx=lx: K.line(m, (lx, base + h * 0.40), (lx, by0 - 8), 2), ACC * 0.8, add=True)
            txt = nm + ("?" if doubt > 0.5 else "")
            text(info, (lx, ly + 24 * size), txt, int(30 * size), True, "Bold", 2)
    text(info, (x0 + 4, by1 + 30 * size), "VISIBLE", int(18 * size), False, "Bold", 3, anchor="lm")
    text(info, (x1 - 4, by1 + 30 * size), "INFRARED", int(18 * size), False, "Bold", 3, anchor="rm")


def spectrum(W, H, p, t, k, info):
    mode = p.get("mode", "chart")
    if p.get("alt"):
        mode = p.get("alt_mode", mode)
    prog = clamp(p.get("p0", 0.0) + k * p.get("speed", 1.6))
    if mode == "screen":
        img = K.vgrad(H, W, lin("#05070b"), lin("#090c12"))
        x0, y0, x1, y1 = 330, 170, 1590, 720
        frect(img, x0 - 10, y0 - 10, x1 + 10, y1 + 10, lin("#07090c"))
        frect(img, x0, y0, x1, y1, lin("#0a1220"))
        rglow(img, 960, 450, 1100, SCREEN, 2.0, 0.12)
        draw_spectrum(img, info, x0 + 60, y0 + 50, x1 - 60, y1 - 90, prog, p.get("doubt", 0.0), True, 0.9)
        # floor reflection + scientist silhouette
        frect(img, 0, 860, W, H, lin("#07090c"))
        cv = SP.Canvas(img)
        SP.person_side(cv, 520 + 30 * ease(k), 1060, 330, ph=t, facing=1, pose="stand",
                       look=dict(base=lin("#07090c"), rim=SCREEN * 2.0))
        fill(img, lambda m: K.capsule(m, (520 + 30 * ease(k) + 40, 1060 - 1.32 * 330), (640 + 30 * ease(k), 1060 - 1.62 * 330 + 14 * math.sin(t * 0.8)), 12), lin("#07090c"))
        if p.get("label"):
            text(info, (W / 2, H * 0.90), p["label"], 46, True, "SemiBold", 5)
        return img
    img = space_bg(W, H, p, t, 0.35, 0.3) * 0.6
    draw_spectrum(img, info, W * 0.12, H * 0.25, W * 0.88, H * 0.74, prog, p.get("doubt", 0.0))
    if p.get("doubt", 0.0) > 0.5:
        for i, s in enumerate(("LIFE?", "VOLCANOES?", "GEOLOGY?")):
            text(info, (W * (0.3 + 0.2 * i), H * 0.86), s, 30, i == 0, "Bold", 3, a=clamp(k * 3 - 0.3 - 0.3 * i))
    elif p.get("label"):
        text(info, (W / 2, H * 0.87), p["label"], 50, True, "SemiBold", 5)
    return img


# ============================================================================ structured pattern
PRIMES = [1, 2, 3, 5, 7, 11, 13]


def pattern(W, H, p, t, k, info):
    mode = p.get("mode", "pulses")
    if p.get("alt"):
        mode = p.get("alt_mode", mode)
    img = K.vgrad(H, W, lin("#04060b"), lin("#070a10"))
    img += K.noise(H, W, 3, 1, int(t * 12) % 30)[..., None] * lin("#1a2a44") * 0.06
    if mode == "pulses":
        y = H * 0.56
        x0, x1 = W * 0.08, W * 0.92
        fill(img, lambda m: K.line(m, (x0, y), (x1, y), 2), TXT * 0.25)
        total = sum(PRIMES) * 26 + (len(PRIMES) - 1) * 70
        sc = (x1 - x0) / total
        x = x0
        reveal = clamp(k * p.get("speed", 1.25)) * (x1 - x0) + x0
        em = np.zeros_like(img)
        for g, n in enumerate(PRIMES):
            gx0 = x
            for j in range(n):
                px = x + 13 * sc
                if px < reveal:
                    hgt = H * 0.22 * (0.9 + 0.1 * math.sin(t * 9 + j))
                    fill(em, lambda m, px=px, hgt=hgt: K.line(m, (px, y), (px, y - hgt), max(3, 6 * sc)), ACC * 1.2, add=True)
                x += 26 * sc
            if gx0 + 6 < reveal:
                text(info, ((gx0 + x) / 2, y + 50), str(n), 40, True, "SemiBold", 1, a=clamp((reveal - x) / 80 + 1))
            x += 70 * sc
        # noise floor
        xs = np.linspace(x0, x1, 600)
        nz = y + 3 * np.sin(xs * 0.9 + t * 20) * np.sin(xs * 0.13)
        wave_line(img, np.stack([xs, nz], 1), TXT * 0.25, 1.5)
        img += em; K.glow(img, em, 6, 0.9)
        text(info, (W / 2, H * 0.24), "PULSES PER BURST", 24, False, "Bold", 4)
        if k > 0.75:
            text(info, (W / 2, H * 0.80), "PRIME NUMBERS", 44, True, "SemiBold", 6, a=clamp((k - 0.75) * 6))
        return img
    # bitmap assembling row by row
    cols, rows = 31, 21
    cs = min(W * 0.62 / cols, H * 0.62 / rows)
    gx0, gy0 = W / 2 - cols * cs / 2, H * 0.56 - rows * cs / 2
    rows_on = clamp(k * 1.25) * rows
    cxg, cyg = cols // 2, rows // 2
    for r in range(rows):
        if r > rows_on:
            break
        for c in range(cols):
            dx, dy = abs(c - cxg), abs(r - cyg)
            on = (dx + dy) % 4 == 0 and dx + dy <= 10 or (dy == 0 and dx in PRIMES) or (dx == 0 and dy in PRIMES[:5])
            if not on:
                frect(img, gx0 + c * cs + cs * 0.42, gy0 + r * cs + cs * 0.42, gx0 + c * cs + cs * 0.58, gy0 + r * cs + cs * 0.58, TXT * 0.10)
                continue
            acc = dy == 0 or dx == 0
            frect(img, gx0 + c * cs + 2, gy0 + r * cs + 2, gx0 + (c + 1) * cs - 2, gy0 + (r + 1) * cs - 2, (ACC if acc else TXT) * (1.3 if acc else 0.75))
    # scan line
    sy = gy0 + min(rows_on, rows) * cs
    frect(img, gx0 - 20, sy - 2, gx0 + cols * cs + 20, sy + 2, ACC * 1.5, add=True)
    rglow(img, W / 2, sy, W * 0.4, ACC, 3.0, 0.08)
    text(info, (W / 2, H * 0.17), "DECODED SIGNAL  ·  ILLUSTRATION", 22, False, "Bold", 4)
    return img


# ============================================================================ light-speed messages
def beam(W, H, p, t, k, info):
    mode = p.get("mode", "timeline")
    img = space_bg(W, H, p, t, 0.45, 0.45, yaw=50) * 0.75
    if mode == "where":
        z = p.get("zoom_", 1.0)
        cx, cy = W * 0.5, H * 0.60
        sun(img, cx, cy, 6, lin("#ffcf7a"), 0.9)
        text(info, (cx, cy + 34), "EARTH", 20, False, "Bold", 3)
        for i, (r_ly, lab) in enumerate(((10, "10 LY"), (100, "100 LY"), (1000, "1,000 LY"))):
            rr = H * 0.14 * (1 + i * 1.0) * z
            al = clamp(p.get("rings", 1.0) * 3 - i)
            fill(img, lambda m, rr=rr: cv2.ellipse(m, (int(cx * 8), int(cy * 8)), (int(rr * 8), int(rr * 0.5 * 8)), 0, 0, 360, 255, 2, cv2.LINE_AA, 3),
                 TXT * 0.18 * al, add=True)
            text(info, (cx - rr * 0.72, cy + rr * 0.5 * 0.70 + 16), lab, 18, False, "Bold", 2, a=0.7 * al)
        tx, ty = cx + H * 0.50 * z * math.cos(0.75), cy - H * 0.50 * z * 0.5 * math.sin(0.75)
        sun(img, tx, ty, 5, lin("#d8e6ff"), 1.0)
        dash = clamp(p.get("route", 1.0))
        for i in range(0, 24, 2):
            q0, q1 = i / 24, (i + 1) / 24
            if q0 > dash:
                break
            fill(img, lambda m, q0=q0, q1=q1: K.line(m, (cx + (tx - cx) * q0, cy + (ty - cy) * q0), (cx + (tx - cx) * min(q1, dash), cy + (ty - cy) * min(q1, dash)), 3), ACC, add=True)
        text(info, (tx, ty - 34), p.get("target", "THE SIGNAL"), 22, True, "Bold", 3)
        text(info, (tx, ty + 40), p.get("dist", "? LIGHT-YEARS"), 30, True, "SemiBold", 2, a=dash)
        return img
    if mode == "table":
        ex, ey = W * 0.10, H * 0.56
        sphere(img, ex, ey, 46, (0.8, 0.3, 0.5), "earth", rot=t * 0.05)
        text(info, (ex, ey + 80), "EARTH", 20, False, "Bold", 3)
        rows = [(20, "40 YEARS"), (200, "400 YEARS"), (2000, "4,000 YEARS")]
        for i, (ly, rt) in enumerate(rows):
            y = H * (0.36 + 0.17 * i)
            x1 = W * (0.42 + 0.17 * i)
            a = clamp(k * 3.2 - i * 0.9)
            if a <= 0:
                continue
            q = (t * 0.35 + i * 0.3) % 1.0
            fill(img, lambda m, y=y, x1=x1: K.line(m, (ex + 60, ey + (y - ey) * 0.15), (x1, y), 1), TXT * 0.15 * a, add=True)
            beam_dot(img, (ex + 60, ey + (y - ey) * 0.15), (x1, y), q, a)
            sun(img, x1, y, 4, lin("#d8e6ff"), a)
            text(info, (x1 + 30, y - 16), f"{ly:,} LIGHT-YEARS", 22, False, "Bold", 2, anchor="lm", a=a)
            text(info, (x1 + 30, y + 18), f"REPLY AFTER {rt}", 26, True, "Bold", 2, anchor="lm", a=a)
        return img
    # timeline: a round trip to a civilization 2,000 light-years away
    ex, ey = W * 0.12, H * 0.50
    sx, sy = W * 0.88, H * 0.50
    sphere(img, ex, ey, 52, (0.8, 0.3, 0.5), "earth", rot=t * 0.05, night=0.5)
    sun(img, sx, sy, 7, lin("#d8e6ff"), 1.2)
    text(info, (ex, ey + 86), "EARTH", 20, False, "Bold", 3)
    text(info, (sx, sy + 46), "2,000 LIGHT-YEARS AWAY", 20, False, "Bold", 3)
    fill(img, lambda m: K.line(m, (ex + 60, ey), (sx - 14, sy), 1), TXT * 0.15, add=True)
    q = clamp(k * 1.05)
    out = clamp(q * 2); back = clamp(q * 2 - 1)
    if out < 1:
        beam_dot(img, (ex + 60, ey), (sx - 14, sy), out, 1.0, ACC)
    else:
        beam_dot(img, (sx - 14, sy), (ex + 60, ey), back, 1.0, lin("#bfe0ff"))
    year = 2026 + int(round((out + back) * 2000))
    text(info, (W / 2, H * 0.30), f"YEAR {year}", 64, True, "SemiBold", 1)
    xs = [W * 0.2, W * 0.5, W * 0.8]
    labs = [("MESSAGE SENT", "2026"), ("IT ARRIVES", "4026"), ("THE REPLY REACHES US", "6026")]
    fill(img, lambda m: K.line(m, (xs[0], H * 0.76), (xs[2], H * 0.76), 2), TXT * 0.3)
    for i, (x, (a_, b_)) in enumerate(zip(xs, labs)):
        on = (i == 0) or (i == 1 and out >= 1) or (i == 2 and back >= 1)
        fill(img, lambda m, x=x: K.circle(m, (x, H * 0.76), 9), (ACC * 1.4) if on else TXT * 0.3)
        text(info, (x, H * 0.82), a_, 20, False, "Bold", 3, a=1.0 if on else 0.35)
        text(info, (x, H * 0.87), b_, 30, on, "SemiBold", 1, a=1.0 if on else 0.35)
    return img


def beam_dot(img, p0, p1, q, a=1.0, col=None):
    col = ACC if col is None else col
    em = np.zeros_like(img)
    x0, y0 = p0; x1, y1 = p1
    hx, hy = x0 + (x1 - x0) * q, y0 + (y1 - y0) * q
    tq = max(0.0, q - 0.12)
    fill(em, lambda m: K.line(m, (x0 + (x1 - x0) * tq, y0 + (y1 - y0) * tq), (hx, hy), 3), col * 0.8 * a, add=True)
    fill(em, lambda m: K.circle(m, (hx, hy), 6), lin("#ffffff") * 3 * a, add=True)
    img += em
    K.glow(img, em, 8, 1.0)


# ============================================================================ speculative worlds
@lru_cache(4)
def lattice_tex(seed=4):
    """night-side lights of an imagined civilization: a fine geometric lattice following lon/lat"""
    h, w = 512, 1024
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    lon = xx / w * 2 * math.pi; lat = (0.5 - yy / h) * math.pi
    g1 = np.exp(-((np.sin(lon * 18)) / 0.025) ** 2)
    g2 = np.exp(-((np.sin(lat * 14)) / 0.03) ** 2)
    g3 = np.exp(-((np.sin(lon * 9 + lat * 12)) / 0.02) ** 2)
    nodes = np.exp(-((np.sin(lon * 18)) ** 2 + (np.sin(lat * 14)) ** 2) / 0.004)
    rng = np.random.default_rng(seed)
    dots = (rng.random((h, w)) < 0.02) * rng.uniform(0.2, 1.0, (h, w))
    land = cv2.resize((K.noise(256, 512, 60, 6, 8) > 0.53).astype(np.float32), (w, h), interpolation=cv2.INTER_NEAREST)
    pol = np.clip(np.cos(lat), 0, 1) ** 0.5
    return (np.clip(g1 * 0.35 + g2 * 0.35 + g3 * 0.25 + nodes * 1.6 + dots * 0.8, 0, 3) * land * pol).astype(np.float32)


def planet_lights(img, cx, cy, R, light, rot, alive=1.0, seed=8):
    sphere(img, cx, cy, R, light, "exo", rot=rot, atmo=0.9, seed=seed)
    if alive <= 0:
        return
    H, W = img.shape[:2]
    x0, x1 = int(max(0, cx - R)), int(min(W, cx + R + 1))
    y0, y1 = int(max(0, cy - R)), int(min(H, cy + R + 1))
    yy, xx = np.mgrid[y0:y1, x0:x1].astype(np.float32)
    X = (xx - cx) / R; Y = (yy - cy) / R
    rr = X * X + Y * Y
    Z = np.sqrt(np.clip(1 - rr, 0, 1))
    L = np.array(light, np.float32); L /= np.linalg.norm(L)
    ndl = X * L[0] - Y * L[1] + Z * L[2]
    lon = (np.arctan2(X, Z) + rot) % (2 * math.pi); lat = np.arcsin(np.clip(-Y, -1, 1))
    tex = lattice_tex()
    ti = ((0.5 - lat / math.pi) * 511).astype(np.int32).clip(0, 511)
    tj = (lon / (2 * math.pi) * 1023).astype(np.int32).clip(0, 1023)
    em = tex[ti, tj] * np.clip(-ndl * 3, 0, 1) * (rr < 1) * Z ** 0.5
    e3 = np.zeros((y1 - y0, x1 - x0, 3), np.float32)
    e3 += em[..., None] * lin("#ffd9a0") * 0.7 * alive
    img[y0:y1, x0:x1] += e3
    tmp = np.zeros_like(img); tmp[y0:y1, x0:x1] = e3
    K.glow(img, tmp, 4, 0.8)


def ring_band(img, cx, cy, rx, ry, ang, width, col, half, t, lights=True):
    """artificial ring around a planet; half='back' draws the far arc, 'front' the near arc"""
    a0, a1 = (180, 360) if half == "back" else (0, 180)
    fill(img, lambda m: cv2.ellipse(m, (int(cx * 8), int(cy * 8)), (int(rx * 8), int(ry * 8)), ang, a0, a1, 255, int(width * 8), cv2.LINE_AA, 3), col)
    fill(img, lambda m: cv2.ellipse(m, (int(cx * 8), int(cy * 8)), (int((rx + width * 0.45) * 8), int((ry + width * 0.12) * 8)), ang, a0, a1, 255, 8, cv2.LINE_AA, 3),
         lin("#ffe2c0") * 0.9, add=True)
    if lights:
        em = np.zeros_like(img)
        ca, sa = math.cos(math.radians(ang)), math.sin(math.radians(ang))
        for i in range(60):
            th = math.radians(a0 + (a1 - a0) * ((i + t * 0.6) % 60) / 60)
            x = rx * math.cos(th); y = ry * math.sin(th)
            px, py = cx + x * ca - y * sa, cy + x * sa + y * ca
            K.particles(em, [(px, py)], [2.0], [lin("#9fe0ff") * (2.5 if i % 5 == 0 else 1.0)])
        img += em


def alien(W, H, p, t, k, info):
    mode = p.get("mode", "far")
    if p.get("alt"):
        mode = p.get("alt_mode", mode)
    if mode == "surface":
        return alien_surface(W, H, p, t, k, info)
    img = space_bg(W, H, p, t, 0.6, 0.6, yaw=p.get("yaw", -70), pitch=10)
    if mode == "far":
        x, y = W * 0.58, H * 0.46
        sun(img, x, y, 7, lin("#fff0d0"), 1.5)
        ph = 0.8 + k * 0.6
        px, py = x + W * 0.16 * math.cos(ph), y + H * 0.05 * math.sin(ph)
        fill(img, lambda m: cv2.ellipse(m, (int(x * 8), int(y * 8)), (int(W * 0.16 * 8), int(H * 0.05 * 8)), 0, 0, 360, 255, 2, cv2.LINE_AA, 3), TXT * 0.09, add=True)
        sphere(img, px, py, 7, ((x - px) / W * 4, 0.1, 0.4), "exo", rot=t * 0.1, atmo=0.8, seed=8)
        rglow(img, px, py, 40, lin("#9cd0ff"), 2.0, 0.15)
        return img
    if mode == "ring":
        cx, cy, R = W * 0.5, H * 0.56, H * 0.27
        ang = -14
        sun(img, W * 0.05, H * 0.15, 10, lin("#fff0d0"), 1.2)
        ring_band(img, cx, cy, R * 1.85, R * 0.36, ang, 7, lin("#3a3f48"), "back", t)
        planet_lights(img, cx, cy, R, (-0.9, 0.35, 0.35), 0.8 + t * 0.02, p.get("alive", 1.0))
        ring_band(img, cx, cy, R * 1.85, R * 0.36, ang, 7, lin("#3a3f48"), "front", t)
        for i in range(5):  # stations
            th = t * 0.12 + i * 1.3
            x = cx + R * 2.3 * math.cos(th); y = cy + R * 0.5 * math.sin(th) - 30
            K.particles(img, [(x, y)], [3.0], [lin("#ffffff") * 3])
        return img
    if mode == "lights":
        R = H * 0.62
        planet_lights(img, W * 0.42, H * 0.95, R, (1.0, 0.45, -0.45), 1.4 + t * 0.012, p.get("alive", 1.0))
        return img
    if mode == "swarm":
        cx, cy = W * 0.5, H * 0.5
        img += K.radial(H, W, cx, cy, H * 0.9, 2.4)[..., None] * lin("#ffb060") * 0.35
        sun(img, cx, cy, 46, lin("#ffe0a0"), 1.6)
        rng = np.random.default_rng(5)
        panels, edges = [], []
        for ring in range(5):
            rx = H * (0.22 + 0.08 * ring); ry = rx * rng.uniform(0.25, 0.5)
            tilt = rng.uniform(-30, 30)
            ca, sa = math.cos(math.radians(tilt)), math.sin(math.radians(tilt))
            n = 26 + ring * 6
            for i in range(n):
                th = 2 * math.pi * i / n + t * (0.10 - ring * 0.012) + ring
                x, y = rx * math.cos(th), ry * math.sin(th)
                px, py = cx + x * ca - y * sa, cy + x * sa + y * ca
                if math.sin(th) < 0 and math.hypot(px - cx, py - cy) < 52:
                    continue
                s_ = 7 + 3 * math.sin(th)
                panels.append([(px - s_, py - s_ * 0.6), (px + s_, py - s_ * 0.6), (px + s_, py + s_ * 0.6), (px - s_, py + s_ * 0.6)])
                edges.append(((px - s_, py - s_ * 0.6), (px + s_, py - s_ * 0.6)))
        fill(img, lambda m: K.polys(m, panels), lin("#14161b"))
        fill(img, lambda m: [K.line(m, a, b, 1.5) for a, b in edges], lin("#ffd8a0") * 0.9, add=True)
        return img
    if mode == "approach":
        R = H * (0.55 + 0.12 * ease(k))
        sphere(img, W * 0.30, H * 0.95, R, (0.8, 0.55, 0.3), "exo", rot=0.9 + t * 0.01, atmo=1.2, seed=12)
        sun(img, W * 0.86, H * 0.16, 9, lin("#fff0d0"), 1.0)
        q = ease(k)
        ship_rear(img, W * (0.66 - 0.16 * q), H * (0.70 - 0.22 * q), 210 - 130 * q, t, 0.8)
        return img
    return img


def alien_surface(W, H, p, t, k, info):
    img = sky_view(W, H, pan=0.3 + 0.1 * k, horizon=0.74, seed=17, mw=0.7, angle=20, glow_col="#1c1430")
    # giant ringed planet and two moons
    gx, gy, GR = W * 0.70, H * 0.30, H * 0.20
    ring_band(img, gx, gy, GR * 1.9, GR * 0.30, -18, 10, lin("#6b5a4a") * 0.6, "back", t, lights=False)
    sphere(img, gx, gy, GR, (-0.8, 0.4, 0.4), "exo", rot=2.2, atmo=0.8, seed=31)
    ring_band(img, gx, gy, GR * 1.9, GR * 0.30, -18, 10, lin("#6b5a4a") * 0.6, "front", t, lights=False)
    sphere(img, W * 0.22, H * 0.20, 22, (-0.5, 0.3, 0.8), "moon", atmo=0.0, seed=4)
    sphere(img, W * 0.31, H * 0.13, 11, (-0.5, 0.3, 0.8), "moon", atmo=0.0, seed=6)
    ridge(img, H * 0.80, H * 0.10, 260, 41, lin("#120d14"), rim=lin("#6a4a7a") * 0.3)
    ys = ridge(img, H * 0.95, H * 0.12, 160, 42, lin("#07060a"), rim=lin("#9a6a8a") * 0.25)
    # their observatory: a slender dish on a spire, pointed at the sky
    x = int(W * 0.24)
    base = float(ys[x])
    fill(img, lambda m: K.poly(m, [(x - 14, base + 4), (x + 14, base + 4), (x + 4, base - H * 0.36), (x - 4, base - H * 0.36)]), lin("#0a080d"))
    dish(img, x, base - H * 0.33, 70, tilt=28, face=0.45, col=lin("#4a4652") * 0.6, rim=lin("#d0b0ff") * 0.6, t=t, tower=0.2)
    K.particles(img, [(x, base - H * 0.36)], [3.0], [lin("#9fe0ff") * 4 * (0.6 + 0.4 * math.sin(t * 2))])
    return img


# ============================================================================ Earth: the news spreads
def globe(W, H, p, t, k, info):
    img = space_bg(W, H, p, t, 0.5, 0.5, yaw=10)
    cx, cy, R = W * 0.5, H * 0.56, H * 0.40
    sphere(img, cx, cy, R, (0.75, 0.25, 0.6), "earth", rot=2.4 + t * 0.01, night=1.0, seed=3)
    rng = np.random.default_rng(p.get("seed", 3))
    src = (cx - R * 0.35, cy - R * 0.15)
    em = np.zeros_like(img)
    for i in range(16):
        a = rng.uniform(0, 2 * math.pi); rr = R * math.sqrt(rng.uniform(0.05, 0.85))
        dst = (cx + rr * math.cos(a), cy + rr * math.sin(a) * 0.9)
        start = i * 0.045
        q = clamp((k - start) * 3.0)
        if q <= 0:
            continue
        mx, my = (src[0] + dst[0]) / 2, (src[1] + dst[1]) / 2
        nx, ny = mx - cx, my - cy
        lift = 1 + 0.35 * math.hypot(dst[0] - src[0], dst[1] - src[1]) / R
        cxp, cyp = cx + nx * lift, cy + ny * lift
        s = np.linspace(0, q, 40)
        bx = (1 - s) ** 2 * src[0] + 2 * (1 - s) * s * cxp + s ** 2 * dst[0]
        by = (1 - s) ** 2 * src[1] + 2 * (1 - s) * s * cyp + s ** 2 * dst[1]
        fill(em, lambda m, bx=bx, by=by: K.polyline(m, np.stack([bx, by], 1), 2.5), ACC * 0.9, add=True)
        if q >= 1:
            rp = ((t * 0.8 + i * 0.37) % 1.0)
            fill(em, lambda m, dst=dst, rp=rp: cv2.circle(m, (int(dst[0] * 8), int(dst[1] * 8)), int((4 + rp * 26) * 8), 255, 2 * 8, cv2.LINE_AA, 3), ACC * (1 - rp) * 1.2, add=True)
            K.particles(em, [dst], [3.0], [lin("#ffffff") * 2.5])
    K.particles(em, [src], [5.0], [lin("#ffffff") * 4])
    img += em
    K.glow(img, em, 6, 0.9)
    return img


# ============================================================================ humanity's space project
def construct(W, H, p, t, k, info):
    img = space_bg(W, H, p, t, 0.6, 0.5, yaw=-20)
    sphere(img, W * 0.5, H * 1.75, H * 1.1, (0.3, 0.75, 0.55), "earth", rot=0.8 + t * 0.004, night=0.4, seed=3)
    cx, cy = W * 0.5, H * 0.40
    prog = clamp(p.get("p0", 0.55) + k * 0.35)
    # ring truss
    rx, ry = W * 0.27, H * 0.13
    n = 64
    segs = {True: [], False: []}
    for i in range(n):
        if i / n > prog:
            break
        a0 = 2 * math.pi * i / n; a1 = 2 * math.pi * (i + 1) / n
        p0 = (cx + rx * math.cos(a0), cy + ry * math.sin(a0)); p1 = (cx + rx * math.cos(a1), cy + ry * math.sin(a1))
        q0 = (p0[0], p0[1] - 26); q1 = (p1[0], p1[1] - 26)
        segs[math.sin((a0 + a1) / 2) > 0].append((p0, p1, q0, q1))
    for near in (False, True):
        c = lin("#8a929e") * (0.9 if near else 0.45)
        fill(img, lambda m, near=near: [[K.line(m, p0, p1, 3), K.line(m, q0, q1, 3), K.line(m, p0, q1, 1.5), K.line(m, p0, q0, 2)]
                                        for p0, p1, q0, q1 in segs[near]], c)
    # hexagonal mirror segments assembling in the middle
    hexes = []
    for r in range(-2, 3):
        for q in range(-3, 4):
            x = cx + (q + 0.5 * (r % 2)) * 64; y = cy - 13 + r * 26
            if abs(q) + abs(r) <= 4:
                hexes.append((x, y))
    nh = int(len(hexes) * clamp(prog * 1.1))
    hp = [[(x + 30 * math.cos(math.radians(60 * j)), y + 13 * math.sin(math.radians(60 * j))) for j in range(6)] for x, y in hexes[:nh]]
    fill(img, lambda m: K.polys(m, hp), lin("#c9a050") * (0.75 + 0.1 * math.sin(t)))
    fill(img, lambda m: [K.polyline(m, q, 1.5, closed=True) for q in hp], lin("#ffe0a0") * 0.6, add=True)
    # solar wings
    for s in (-1, 1):
        x0 = cx + s * (rx + 30)
        fill(img, lambda m, x0=x0: K.poly(m, [(x0, cy - 60), (x0 + s * 260, cy - 90), (x0 + s * 260, cy + 10), (x0, cy + 30)]), lin("#1c2a4a"))
        for j in range(1, 8):
            xx = x0 + s * 260 * j / 8
            fill(img, lambda m, xx=xx: K.line(m, (xx, cy - 60 - 30 * j / 8), (xx, cy + 30 - 20 * j / 8), 1), lin("#6a8ad0") * 0.4, add=True)
    # drones carrying segments
    for i in range(6):
        th = t * 0.35 + i * 1.05
        x = cx + rx * 1.15 * math.cos(th); y = cy + ry * 1.3 * math.sin(th) - 40
        fill(img, lambda m, x=x, y=y: K.poly(m, [(x - 8, y - 4), (x + 8, y - 4), (x + 8, y + 4), (x - 8, y + 4)]), lin("#9aa3b0"))
        K.particles(img, [(x - 10, y)], [2.0], [lin("#9fe0ff") * 3 * (0.5 + 0.5 * math.sin(t * 6 + i))])
    return img


# ============================================================================ hypothetical microbes
@lru_cache(2)
def microbe_bg(W, H):
    img = K.vgrad(H, W, lin("#03110f"), lin("#020807"))
    img += K.noise(H, W, 120, 4, 61)[..., None] * lin("#0d3a33") * 0.25
    rng = np.random.default_rng(6)
    for i in range(160):  # specks
        K.particles(img, [(rng.random() * W, rng.random() * H)], [rng.uniform(1, 3)], [lin("#5ad0b0") * rng.uniform(0.05, 0.3)])
    return img


def microbe(W, H, p, t, k, info, cx0=0.5):
    img = microbe_bg(W, H).copy()
    rng = np.random.default_rng(p.get("seed", 9))
    em = np.zeros_like(img)
    for i in range(9):
        x = W * rng.uniform(0.1, 0.9) + 30 * math.sin(t * 0.3 + i)
        y = H * rng.uniform(0.15, 0.85) + 20 * math.cos(t * 0.25 + i * 2)
        L = rng.uniform(60, 150) * (1.4 if i == 0 else 1.0)
        if i == 0:
            x, y = W * cx0 + 20 * math.sin(t * 0.3), H * 0.52
        ang = rng.uniform(0, 180) + t * 4 * (1 if i % 2 else -1)
        e = rng.uniform(0.3, 0.55)
        col = lin("#7ff0d0") if i % 3 else lin("#ffcf80")
        fill(img, lambda m, x=x, y=y, L=L, ang=ang, e=e: K.ellipse(m, (x, y), (L, L * e), ang), col * 0.10)
        fill(em, lambda m, x=x, y=y, L=L, ang=ang, e=e: cv2.ellipse(m, (int(x * 8), int(y * 8)), (int(L * 8), int(L * e * 8)), ang, 0, 360, 255, int(3 * 8), cv2.LINE_AA, 3),
             col * 0.9, add=True)
        for j in range(7):  # granules
            gx = x + math.cos(math.radians(ang)) * L * rng.uniform(-0.6, 0.6)
            gy = y + math.sin(math.radians(ang)) * L * rng.uniform(-0.6, 0.6) + rng.uniform(-0.3, 0.3) * L * e
            K.particles(em, [(gx, gy)], [rng.uniform(2, 5)], [col * 0.6])
        # flagellum
        ca, sa = math.cos(math.radians(ang)), math.sin(math.radians(ang))
        bx, by = x - ca * L, y - sa * L
        ss = np.linspace(0, 1, 30)
        fx = bx - ca * ss * L * 0.9 - sa * np.sin(ss * 9 - t * 8) * 10
        fy = by - sa * ss * L * 0.9 + ca * np.sin(ss * 9 - t * 8) * 10
        fill(em, lambda m, fx=fx, fy=fy: K.polyline(m, np.stack([fx, fy], 1), 2), col * 0.5, add=True)
    img += em
    K.glow(img, em, 6, 0.8)
    # circular microscope field
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
    r = np.sqrt((xx - W / 2) ** 2 + (yy - H / 2) ** 2) / (H * 0.62)
    img *= np.clip((1.0 - r) * 10, 0, 1)[..., None] ** 0.8
    return img


def split(W, H, p, t, k, info):
    left = microbe(W, H, p, t, k, info, cx0=0.25)
    img = space_bg(W, H, p, t, 0.6, 0.6, yaw=-70, pitch=10)
    planet_lights(img, W * 0.76, H * 0.56, H * 0.30, (1.0, 0.4, -0.2), 0.8 + t * 0.02, 1.0)
    xs = int(W * 0.5)
    img[:, :xs] = left[:, :xs]
    frect(img, xs - 3, 0, xs + 3, H, ACC * 1.2)
    text(info, (W * 0.25, H * 0.82), "MICROBIAL LIFE", 34, False, "SemiBold", 4)
    text(info, (W * 0.75, H * 0.82), "INTELLIGENT CIVILIZATION", 34, True, "SemiBold", 4)
    return img


SUBS = dict(deep=deep, waves=waves, transit=transit, spectrum=spectrum, pattern=pattern, beam=beam, alien=alien,
            globe=globe, construct=construct, microbe=microbe, split=split)
