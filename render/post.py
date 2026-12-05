"""Film look: bloom, optional diffraction glints, ACES tone mapping, vignette,
subtle chromatic aberration and grain. HDR float32 in, uint8 sRGB out."""
import numpy as np
import cv2

_grain = None
_vig = None


def _vignette(h, w):
    global _vig
    if _vig is None or _vig.shape[:2] != (h, w):
        y, x = np.mgrid[0:h, 0:w].astype(np.float32)
        nx = (x / w - 0.5) * 1.0; ny = (y / h - 0.5) * (h / w)
        r2 = nx * nx + ny * ny
        _vig = (1 - 0.55 * r2 * 2.2).clip(0.35, 1)[..., None].astype(np.float32)
    return _vig


def _grain_tex(h, w, frame):
    global _grain
    if _grain is None:
        rng = np.random.default_rng(3)
        _grain = [rng.normal(0, 1, (h, w)).astype(np.float32) for _ in range(6)]
    return _grain[frame % 6]


def bloom(img, strength=0.07, hot=0.10):
    h, w = img.shape[:2]
    acc = np.zeros((h // 4, w // 4, 3), np.float32)
    lvl = cv2.resize(img, (w // 2, h // 2), interpolation=cv2.INTER_AREA)
    weights = [0.30, 0.28, 0.22, 0.20]
    for i, wt in enumerate(weights):
        lvl = cv2.resize(lvl, (max(lvl.shape[1] // 2, 1), max(lvl.shape[0] // 2, 1)), interpolation=cv2.INTER_AREA)
        b = cv2.GaussianBlur(lvl, (0, 0), 1.6 + i)
        acc += wt * cv2.resize(b, (w // 4, h // 4), interpolation=cv2.INTER_LINEAR)
    # extra halo for very hot pixels
    hotm = np.maximum(img - 1.2, 0)
    hs = cv2.resize(hotm, (w // 4, h // 4), interpolation=cv2.INTER_AREA)
    acc += hot * cv2.GaussianBlur(hs, (0, 0), 6)
    return img + strength * cv2.resize(acc, (w, h), interpolation=cv2.INTER_LINEAR)


def glints(img, amount=0.6):
    """Four-point diffraction spikes on the brightest point sources."""
    h, w = img.shape[:2]
    s = cv2.resize(img, (w // 2, h // 2), interpolation=cv2.INTER_AREA)
    m = np.maximum(s - 1.5, 0)
    L = 41
    k = np.zeros((L, L), np.float32)
    c = L // 2
    fall = np.exp(-np.abs(np.arange(L) - c) / 6.0).astype(np.float32)
    k[c, :] += fall; k[:, c] += fall
    k /= k.sum()
    spk = cv2.filter2D(m, -1, k)
    return img + amount * cv2.resize(spk, (w, h), interpolation=cv2.INTER_LINEAR) * 8


def aces(x):
    a, b, c, d, e = 2.51, 0.03, 2.43, 0.59, 0.14
    return np.clip((x * (a * x + b)) / (x * (c * x + d) + e), 0, 1)


def finish(img, frame=0, exposure=1.0, bloom_k=0.07, glint=0.0, grain=0.018, ca=True, fade=1.0, lift=0.0):
    h, w = img.shape[:2]
    x = bloom(img, bloom_k)
    if glint > 0:
        x = glints(x, glint)
    x *= exposure * fade
    if ca:  # very slight lateral chromatic aberration
        r = cv2.resize(x[:, :, 0], None, fx=1.0015, fy=1.0015, interpolation=cv2.INTER_LINEAR)
        oy = (r.shape[0] - h) // 2; ox = (r.shape[1] - w) // 2
        x[:, :, 0] = r[oy:oy + h, ox:ox + w]
    x = x * _vignette(h, w)
    lum = (0.2126 * x[:, :, 0] + 0.7152 * x[:, :, 1] + 0.0722 * x[:, :, 2])[..., None]
    x = np.maximum(lum + (x - lum) * 1.18, 0)
    x = aces(x)
    x = np.power(x, 1 / 2.2)
    if lift:
        x = x * (1 - lift) + lift
    if grain:
        x = x + grain * _grain_tex(h, w, frame)[..., None] * (0.35 + 0.65 * (1 - x))
    return np.clip(x * 255 + 0.5, 0, 255).astype(np.uint8)
