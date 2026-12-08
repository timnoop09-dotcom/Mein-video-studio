"""2.5D drawing kit for the 'world' scenes (cities, people, nature).

Everything is drawn into linear-light float32 RGB images (the film's post pipeline
applies bloom, ACES and gamma afterwards). Antialiased shapes are rasterised as
uint8 masks with cv2 LINE_AA and blended in float.
"""
import math
from functools import lru_cache
import numpy as np
import cv2

SHIFT = 3                    # sub-pixel precision for cv2 drawing
SC = float(1 << SHIFT)


def lin(c):
    """sRGB (0-255 tuple or '#rrggbb') -> linear float RGB."""
    if isinstance(c, str):
        c = tuple(int(c[i:i + 2], 16) for i in (1, 3, 5))
    return np.array([(v / 255.0) ** 2.2 for v in c], np.float32)


def mixc(a, b, k):
    return np.asarray(a, np.float32) * (1 - k) + np.asarray(b, np.float32) * k


def clamp(x, a=0.0, b=1.0):
    return max(a, min(b, x))


def smooth(x):
    x = clamp(x)
    return x * x * (3 - 2 * x)


def ease(x):
    x = clamp(x)
    return 1 - (1 - x) ** 3


def ease_io(x):
    x = clamp(x)
    return x * x * (3 - 2 * x)


# ----------------------------------------------------------------------------- masks
def _pts(pts):
    return np.round(np.asarray(pts, np.float64) * SC).astype(np.int32).reshape(-1, 1, 2)


def poly(mask, pts, val=255):
    cv2.fillPoly(mask, [_pts(pts)], val, cv2.LINE_AA, SHIFT)


def polys(mask, list_of_pts, val=255):
    if list_of_pts:
        cv2.fillPoly(mask, [_pts(p) for p in list_of_pts], val, cv2.LINE_AA, SHIFT)


def line(mask, p0, p1, w, val=255):
    cv2.line(mask, tuple(int(round(v * SC)) for v in p0), tuple(int(round(v * SC)) for v in p1), val,
             max(1, int(round(w))), cv2.LINE_AA, SHIFT)


def polyline(mask, pts, w, val=255, closed=False):
    cv2.polylines(mask, [_pts(pts)], closed, val, max(1, int(round(w))), cv2.LINE_AA, SHIFT)


def ellipse(mask, c, ax, ang=0.0, val=255):
    cv2.ellipse(mask, (int(round(c[0] * SC)), int(round(c[1] * SC))),
                (max(1, int(round(ax[0] * SC))), max(1, int(round(ax[1] * SC)))), ang, 0, 360, val, -1, cv2.LINE_AA, SHIFT)


def circle(mask, c, r, val=255):
    ellipse(mask, c, (r, r), 0, val)


def capsule(mask, p0, p1, r, val=255):
    """thick limb with round caps"""
    line(mask, p0, p1, 2 * r, val)
    circle(mask, p0, r, val); circle(mask, p1, r, val)


def new_mask(h, w):
    return np.zeros((h, w), np.uint8)


def m2a(mask):
    return mask.astype(np.float32) * (1.0 / 255.0)


def blend(img, a, color, opacity=1.0):
    """img = img*(1-a) + color*a ; a is float mask (h,w) or uint8"""
    if a.dtype == np.uint8:
        a = m2a(a)
    a = a * opacity
    col = np.asarray(color, np.float32)
    if col.ndim == 1:
        img *= (1 - a)[..., None]
        img += a[..., None] * col
    else:
        img[:] = img * (1 - a)[..., None] + col * a[..., None]
    return img


def add(img, a, color, gain=1.0):
    if a.dtype == np.uint8:
        a = m2a(a)
    img += (a * gain)[..., None] * np.asarray(color, np.float32)
    return img


def glow(img, emis, sigma, gain=1.0):
    """add a soft halo of an emission image"""
    g = cv2.GaussianBlur(emis, (0, 0), sigma)
    img += g * gain
    return img


def vgrad(h, w, top, bottom, gamma=1.0):
    t = np.linspace(0, 1, h, dtype=np.float32)[:, None, None] ** gamma
    g = np.asarray(top, np.float32) * (1 - t) + np.asarray(bottom, np.float32) * t
    return np.broadcast_to(g, (h, w, 3)).copy()


def radial(h, w, cx, cy, r, gamma=2.0):
    y, x = np.mgrid[0:h, 0:w].astype(np.float32)
    d = np.sqrt((x - cx) ** 2 + (y - cy) ** 2) / r
    return np.clip(1 - d, 0, 1) ** gamma


# ----------------------------------------------------------------------------- noise
@lru_cache(64)
def _noise_cached(h, w, scale, octaves, seed, persist):
    rng = np.random.default_rng(seed)
    out = np.zeros((h, w), np.float32)
    amp, tot, s = 1.0, 0.0, scale
    for o in range(octaves):
        gh, gw = max(2, int(h / s) + 2), max(2, int(w / s) + 2)
        g = rng.random((gh, gw)).astype(np.float32)
        up = cv2.resize(g, (int(gw * s), int(gh * s)), interpolation=cv2.INTER_CUBIC)[:h, :w]
        if up.shape != (h, w):
            up = cv2.resize(g, (w, h), interpolation=cv2.INTER_CUBIC)
        out += amp * up
        tot += amp
        amp *= persist
        s = max(1.0, s / 2.0)
    out /= tot
    lo, hi = np.percentile(out, 1), np.percentile(out, 99)
    return np.clip((out - lo) / (hi - lo + 1e-6), 0, 1)


def noise(h, w, scale=64.0, octaves=4, seed=0, persist=0.5):
    """fractal value noise in [0,1], cached (treat as read-only)"""
    return _noise_cached(int(h), int(w), float(scale), int(octaves), int(seed), float(persist))


def hash01(*v):
    h = 2166136261
    for x in v:
        h ^= (int(x) & 0xFFFFFFFF)
        h = (h * 16777619) & 0xFFFFFFFF
    h ^= h >> 13
    h = (h * 1274126177) & 0xFFFFFFFF
    return (h & 0xFFFFFF) / 16777216.0


# ----------------------------------------------------------------------------- layers
class Layer:
    """premultiplied RGBA float layer (rgb already multiplied by alpha)"""

    def __init__(self, h, w):
        self.rgb = np.zeros((h, w, 3), np.float32)
        self.a = np.zeros((h, w), np.float32)

    def paint(self, mask, color, opacity=1.0):
        a = (m2a(mask) if mask.dtype == np.uint8 else mask) * opacity
        col = np.asarray(color, np.float32)
        if col.ndim == 1:
            self.rgb = self.rgb * (1 - a)[..., None] + a[..., None] * col
        else:
            self.rgb = self.rgb * (1 - a)[..., None] + a[..., None] * col
        self.a = self.a + a * (1 - self.a)
        return self

    def over(self, img):
        img *= (1 - self.a)[..., None]
        img += self.rgb
        return img


def over(img, rgb, a):
    """composite premultiplied rgb/alpha onto img"""
    img *= (1 - a)[..., None]
    img += rgb
    return img


def warp_layer(rgb, a, M, W, H):
    """affine warp of a premultiplied layer to the frame"""
    r = cv2.warpAffine(rgb, M, (W, H), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_CONSTANT)
    al = cv2.warpAffine(a, M, (W, H), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_CONSTANT)
    return r, al


def cam_affine(zoom, cx, cy, px, py, W, H, rot=0.0, src_w=None, src_h=None):
    """matrix mapping a plate (centre at its middle) to the frame: zoom about frame centre,
    then pan (px, py in frame pixels)."""
    sw = src_w or W; sh = src_h or H
    c, s = math.cos(math.radians(rot)) * zoom, math.sin(math.radians(rot)) * zoom
    # plate centre -> frame centre + pan
    tx = W / 2 + px - (c * sw / 2 - s * sh / 2)
    ty = H / 2 + py - (s * sw / 2 + c * sh / 2)
    return np.float32([[c, -s, tx], [s, c, ty]])


def depth_fog(img, a_fog, color):
    return blend(img, a_fog, color)


def blur(img, sigma):
    if sigma <= 0.05:
        return img
    return cv2.GaussianBlur(img, (0, 0), sigma)


def particles(img, pts, sizes, colors, alphas=None):
    """soft round particles (additive)"""
    H, W = img.shape[:2]
    for i, (x, y) in enumerate(pts):
        r = sizes[i]
        if x < -r * 3 or y < -r * 3 or x > W + r * 3 or y > H + r * 3:
            continue
        x0, x1 = int(max(0, x - 3 * r)), int(min(W, x + 3 * r + 1))
        y0, y1 = int(max(0, y - 3 * r)), int(min(H, y + 3 * r + 1))
        if x1 <= x0 or y1 <= y0:
            continue
        yy, xx = np.mgrid[y0:y1, x0:x1].astype(np.float32)
        g = np.exp(-((xx - x) ** 2 + (yy - y) ** 2) / (2 * r * r))
        al = 1.0 if alphas is None else alphas[i]
        img[y0:y1, x0:x1] += g[..., None] * np.asarray(colors[i], np.float32) * al
    return img
