"""Skies for the world scenes: night / dusk / dawn / day / overcast / storm, stars, sun, clouds."""
import math
import numpy as np
import cv2
from .kit import lin, vgrad, noise, mixc, radial, smooth

# (zenith, horizon, ground haze) in sRGB
PRESETS = {
    "night": ("#03050b", "#0d1626", "#1b2233"),
    "citynight": ("#04060d", "#1a1c2a", "#3a2c2a"),     # light-polluted horizon
    "blackout": ("#020309", "#070b16", "#0b0f1a"),
    "dusk": ("#0d1630", "#c2643a", "#ffb070"),
    "dawn": ("#14213f", "#d98a5a", "#ffd2a0"),
    "day": ("#2f6aa8", "#a9c7de", "#dfe8ee"),
    "overcast": ("#59636e", "#9aa3aa", "#b9bec2"),
    "storm": ("#1a1f26", "#3c454e", "#545c63"),
    "golden": ("#3a5a8a", "#e9a160", "#ffd59a"),
}


def mix_preset(a, b, k):
    pa, pb = PRESETS[a], PRESETS[b]
    return tuple(mixc(lin(x), lin(y), k) for x, y in zip(pa, pb))


def sky(h, w, preset="night", horizon=0.62, t=0.0, stars=0.0, clouds=0.0, sun=None, seed=3, blend_to=None, k=0.0,
        cloud_drift=0.0, cloud_dark=0.0):
    """returns linear RGB sky image. horizon = fraction of height where the horizon sits.
    sun: (x, y, radius, intensity) in pixels."""
    if blend_to:
        zen, hor, haze = mix_preset(preset, blend_to, k)
    else:
        zen, hor, haze = (lin(c) for c in PRESETS[preset])
    hy = max(2, int(h * horizon))
    top = vgrad(hy, w, zen, hor, gamma=1.6)
    bot = vgrad(h - hy, w, hor, haze, gamma=0.7) if h - hy > 0 else np.zeros((0, w, 3), np.float32)
    img = np.concatenate([top, bot], 0)
    if stars > 0:
        rng = np.random.default_rng(seed)
        n = int(w * h / 900)
        xs = rng.random(n) * w; ys = rng.random(n) * h * horizon
        b = rng.random(n) ** 6 * 2.2 + 0.05
        tw = 0.75 + 0.25 * np.sin(t * (2 + 3 * rng.random(n)) + rng.random(n) * 6.28)
        fade = np.clip(1 - ys / (h * horizon), 0, 1) ** 0.6
        ix = xs.astype(int); iy = ys.astype(int)
        star = np.zeros((h, w), np.float32)
        np.add.at(star, (iy, ix), b * tw * fade * stars)
        star = cv2.GaussianBlur(star, (0, 0), 0.6) * 2.0
        img += star[..., None] * lin("#dfe6ff")
    if sun is not None:
        sx, sy, sr, si = sun
        g = radial(h, w, sx, sy, sr * 14, 3.0) * 0.55 + radial(h, w, sx, sy, sr * 4, 2.0) * 0.6
        img += g[..., None] * lin("#ffcf96") * si
        disc = radial(h, w, sx, sy, sr, 0.25)
        img += np.clip(disc * 3, 0, 1)[..., None] * lin("#fff3dc") * si * 4
    if clouds > 0:
        n1 = noise(h, w, 300, 6, seed + 11, 0.55)
        n2 = noise(h, w, 70, 4, seed + 12, 0.5)
        sh = int(cloud_drift) % w
        n1 = np.roll(n1, sh, 1); n2 = np.roll(n2, int(cloud_drift * 1.6) % w, 1)
        d = n1 * 0.85 + n2 * 0.15
        c = np.clip((d - 0.6) * 2.4, 0, 1) ** 1.3
        yy = np.linspace(0, 1, h, dtype=np.float32)[:, None]
        # flatten towards the horizon
        c *= np.clip(1.15 - yy / horizon, 0, 1) * (yy < horizon + 0.02)
        c *= clouds
        # self-shadowing: lit tops, darker bellies
        dy = np.roll(d, 6, 0) - d
        lit = np.clip(0.75 + dy * 6, 0.45, 1.25)
        ccol = mixc(hor * 1.1 + 0.015, zen * 0.7, cloud_dark)
        if sun is not None:
            ccol = ccol + lin("#ffcf96") * 0.12 * sun[3]
        col = ccol[None, None, :] * lit[..., None]
        img = img * (1 - c[..., None] * 0.95) + c[..., None] * col
    return img.astype(np.float32)


def god_rays(img, sx, sy, strength=0.4, length=0.9, color="#ffd7a0", occl=None):
    """radial light shafts from (sx,sy); occl: float mask of occluders (1 = blocks light)."""
    h, w = img.shape[:2]
    if occl is None:
        src = np.clip(img.mean(2) - 0.6, 0, None)
    else:
        src = np.clip(1 - occl, 0, 1) * np.clip(img.mean(2), 0, 3)
    small = cv2.resize(src, (w // 4, h // 4), interpolation=cv2.INTER_AREA)
    acc = np.zeros_like(small)
    cx, cy = sx / 4, sy / 4
    n = 24
    for i in range(n):
        s = 1 - length * i / n
        M = np.float32([[s, 0, cx * (1 - s)], [0, s, cy * (1 - s)]])
        acc += cv2.warpAffine(small, M, (small.shape[1], small.shape[0])) * (1 - i / n)
    acc /= n
    rays = cv2.resize(acc, (w, h), interpolation=cv2.INTER_LINEAR)
    img += rays[..., None] * lin(color) * strength
    return img
