"""Aerial / elevated skyline shots: rows of buildings at increasing depth with haze,
camera dolly / pan / rise, optional forest canopy, birds, time-lapse and ruins."""
import math
import numpy as np
import cv2
from . import kit as K, buildings as B, sky as S, sprites as SP
from .kit import lin
from .street import cached, q, SKY_FOR

FOGC = {"night": "#151b2a", "blackout": "#070a12", "dusk": "#c08a6c", "dawn": "#d2a88c", "day": "#b8cadb",
        "overcast": "#a3abb2", "storm": "#4e565e", "golden": "#e9bd8e"}
GROUND = {"night": "#0b0d12", "blackout": "#05060a", "dusk": "#2a2522", "dawn": "#3a3430", "day": "#5e625f",
          "overcast": "#4f5452", "storm": "#2a2e31", "golden": "#5a4c3e"}


def canopy_strip(w, h, seed, season="summer", density=1.0, light_left=True):
    """dense forest canopy band (premultiplied rgb, alpha) standing on the bottom edge"""
    rng = np.random.default_rng(seed)
    cols = {"spring": ("#557f33", "#86b24c"), "summer": ("#22401b", "#3f6a2a"), "autumn": ("#7e3c17", "#c47d2a"),
            "winter": ("#3b342c", "#544a3e")}[season]
    c0, c1 = lin(cols[0]), lin(cols[1])
    rgb = np.zeros((h, w, 3), np.float32); a = np.zeros((h, w), np.float32)
    n = int(w * h / 900 * density)
    ys = h - (rng.random(n) ** 1.6) * h * 0.85
    order = np.argsort(ys)
    xs = rng.random(n) * w
    for i in order:
        x, y = xs[i], ys[i]
        r = (8 + rng.random() * 18) * (0.6 + 0.8 * (y / h))
        m = np.zeros((int(r * 2.6) + 2, int(r * 2.6) + 2), np.uint8)
        cx, cy = m.shape[1] / 2, m.shape[0] / 2
        for j in range(4):
            aa = rng.random() * 6.28
            K.ellipse(m, (cx + math.cos(aa) * r * 0.35, cy + math.sin(aa) * r * 0.25), (r * 0.7, r * 0.55), aa * 50)
        x0, y0 = int(x - cx), int(y - cy)
        X0, Y0, X1, Y1 = max(0, x0), max(0, y0), min(w, x0 + m.shape[1]), min(h, y0 + m.shape[0])
        if X1 <= X0 or Y1 <= Y0:
            continue
        mm = m[Y0 - y0:Y1 - y0, X0 - x0:X1 - x0].astype(np.float32) / 255
        yy = np.linspace(0, 1, mm.shape[0], dtype=np.float32)[:, None]
        xx = np.linspace(0, 1, mm.shape[1], dtype=np.float32)[None, :]
        lightk = (1.15 - yy * 0.7) * ((1.1 - xx * 0.4) if light_left else (0.7 + xx * 0.4))
        t_ = rng.random()
        col = (c0 * (1 - t_) + c1 * t_)[None, None] * lightk[..., None]
        reg = rgb[Y0:Y1, X0:X1]; ar = a[Y0:Y1, X0:X1]
        reg *= (1 - mm)[..., None]; reg += mm[..., None] * col
        ar += mm * (1 - ar)
    nz = K.noise(h, w, 3, 2, seed + 3)
    rgb *= (0.75 + 0.5 * nz)[..., None]
    return rgb * 1.0, a


def render_skyline(W, H, p, t, info):
    env = p["env"]
    f = (W / 2) / math.tan(math.radians(p["fov"]) / 2)
    hz = p["horizon"]
    yh = H * hz
    sun = None
    if p.get("sun"):
        sun = (W * p["sun"][0], H * p["sun"][1], p["sun"][3] if len(p["sun"]) > 3 else 28, p["sun"][2])
    img = S.sky(H, W, SKY_FOR[env] if env != "night" or not p.get("starry") else "night", horizon=hz, t=t,
                stars=p.get("stars", 0.0), clouds=p.get("clouds", 0.0), sun=sun, cloud_drift=t * 5,
                cloud_dark=0.6 if env == "storm" else 0.0)
    if p.get("tl_flicker", 0) > 0:
        fl = 0.5 + 0.5 * math.sin(t * 9.0)
        img *= (1 - 0.55 * p["tl_flicker"] * fl)
    # ground
    gcol = lin(GROUND[env])
    yy = np.arange(H, dtype=np.float32)[:, None]
    ch = p["camh"] + p.get("rise", 0.0)
    fogc = lin(FOGC[env])
    dens = p.get("fog", 0.0011)
    zg = f * ch / np.maximum(yy - yh, 0.5)
    fg = (1 - np.exp(-zg * dens))
    gground = gcol[None, :] * (1 - fg) + fogc[None, :] * fg
    if env in ("night",):
        gground = gground + lin("#ff9a52") * 0.05 * p["lit"] * np.exp(-np.abs(yy - yh) / 60.0)
    gm = np.clip((yy - yh) / 2.0, 0, 1)
    img = img * (1 - gm[..., None]) + gm[..., None] * gground[:, None, :]
    dz = p.get("dolly", 0.0)
    pan = p.get("pan", 0.0)
    rows = p["rows"]
    for i, (z0, seed, kind, hmax_m) in enumerate(rows):
        z = z0 - dz
        if z < 30:
            continue
        ppm0 = f / z0
        tw = int(W * 1.9); th = int(min(1600, ppm0 * hmax_m))
        if th < 8:
            continue
        fp = max(3, int(3.3 * ppm0))
        key = ("sky", i, tw, th, seed, kind, env, q(p["lit"], 16), q(p["veg"]), q(p["decay"], 12), q(p["snow"], 12),
               p["season"], q(p.get("ruin", 0), 6), q(p.get("flick", 0) * (t % 1.0 > 0.5), 2), p.get("forest", 0) > 0)

        def make(seed=seed, kind=kind, th=th, tw=tw, fp=fp, z0=z0):
            m = B.facade_strip(tw, th, seed=seed, kind=kind, ground=fp > 14, floor_px=fp, hmin=0.25, hmax=0.98,
                               ruin=q(p.get("ruin", 0), 6), sides=True, density=p.get("density", 1.0))
            rgb, a = B.shade(m, env, lit=p["lit"], veg=p["veg"], decay=p["decay"], snow=p["snow"], season=p["season"],
                             win_gain=1.0)
            fz = 1 - math.exp(-z0 * dens)
            rgb = rgb * (1 - fz) + a[..., None] * fogc * fz
            if env in ("night", "blackout"):
                # haze glow near the ground (street light scatter)
                gl = np.exp(-(1 - np.linspace(0, 1, th, dtype=np.float32)) / 0.18)[:, None] * a
                rgb += gl[..., None] * lin("#ff9a52") * 0.06 * p["lit"] * 2
            return rgb.astype(np.float32), a.astype(np.float32)
        rgb, a = cached(key, make)
        sc = z0 / z
        base_y = yh + f * ch / z
        cx = W / 2 - pan * f / z
        M = np.float32([[sc, 0, cx - sc * tw / 2], [0, sc, base_y - sc * th]])
        r, al = K.warp_layer(rgb, a, M, W, H)
        # ground below this row (streets between blocks, fogged)
        fz = 1 - math.exp(-z * dens)
        gfill = gcol * (1 - fz) + fogc * fz * (0.6 if env in ("night", "blackout") else 0.9)
        if env == "night":
            gfill = gfill + lin("#ff9a52") * 0.03 * p["lit"]
        gm = (yy >= base_y - 1).astype(np.float32)
        img = img * (1 - gm[..., None]) + gm[..., None] * (gfill * 0.6 + 0.4 * gground[:, None, :] * (yy >= base_y - 1)[..., None])
        img = K.over(img, r, al)
        # forest canopy in front of this row
        if p.get("forest", 0) > 0:
            ckey = ("can", i, tw, seed, p["season"], q(p["forest"], 8))

            def mk_can(seed=seed, tw=tw, z0=z0):
                chh = int(min(900, ppm0 * 60 * (0.3 + p["forest"])))
                crgb, ca = canopy_strip(tw, max(8, chh), seed + 50, p["season"], density=0.9 + 0.6 * p["forest"])
                amb = lin(B.ENV[env][0])
                fz0 = 1 - math.exp(-z0 * dens)
                crgb = crgb * amb * 1.1 * (1 - fz0) + ca[..., None] * fogc * fz0
                return crgb.astype(np.float32), ca.astype(np.float32)
            crgb, ca = cached(ckey, mk_can)
            chh = ca.shape[0]
            M2 = np.float32([[sc, 0, cx - sc * tw / 2], [0, sc, base_y + 4 * sc - sc * chh]])
            r2, a2 = K.warp_layer(crgb, ca, M2, W, H)
            img = K.over(img, r2, a2)
    if p.get("birds", 0) > 0:
        cv = SP.Canvas(img)
        rng = np.random.default_rng(4)
        for b in range(int(p["birds"])):
            bx = (rng.random() * W + t * (60 + 40 * rng.random())) % (W + 200) - 100
            by = H * (0.18 + 0.25 * rng.random()) + 10 * math.sin(t + b)
            SP.bird_fly(cv, bx, by, 14 + 10 * rng.random(), ph=t * 9 + b, col=lin("#101216") if env != "night" else lin("#05060a"))
    if p.get("lightning", 0) > 0:
        cyc = t % 3.3
        if cyc < 0.22:
            fl = (1 - cyc / 0.22) * (0.6 + 0.4 * (int(t * 40) % 2))
            img += lin("#c8d4ff") * 0.5 * fl
            rng = np.random.default_rng(int(t / 3.3) + 7)
            x = W * (0.25 + 0.5 * rng.random()); y = 0.0
            m = np.zeros((H, W), np.uint8)
            pts = [(x, y)]
            while y < yh + 40:
                x += (rng.random() - 0.5) * 60; y += 30 + rng.random() * 30
                pts.append((x, y))
            K.polyline(m, pts, 2.5)
            a = cv2.GaussianBlur(m.astype(np.float32) / 255, (0, 0), 1.2)
            img += a[..., None] * lin("#e8eeff") * 8 * fl
            img += cv2.GaussianBlur(a, (0, 0), 18)[..., None] * lin("#9fb0ff") * 3 * fl
    if p.get("god", 0) > 0 and sun is not None:
        S.god_rays(img, sun[0], sun[1], strength=p["god"], length=0.85)
    info["anchors"] = {"center": (W / 2, yh), "tower": (W * 0.55, yh - 200)}
    return img
