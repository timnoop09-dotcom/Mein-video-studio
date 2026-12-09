"""Dispatcher for "What If We Discovered Alien Life Tomorrow?" scenes (seti_space.py, seti_world.py).

Every sub draws a still composition; this module adds the camera (slow push/pan, values animated by
the shot's [from, to] lists) and moves the subs' crisp labels (info["texts"]) along with the image.
The second half of an auto-split shot (alt) gets its own framing."""
import numpy as np
import cv2
from . import kit as K
from .seti_space import SUBS as SPACE
from .seti_world import SUBS as WORLD
from .seti_kit import reflect_text

SUBS = dict(SPACE, **WORLD)


def render(W, H, sub, p, t, k, info):
    n0 = len(info.get("texts", []))
    img = SUBS[sub](W, H, p, t, k, info)
    ek = K.ease_io(k)
    z = p.get("zoom", 1.0 + 0.06 * ek)
    cx, cy = p.get("cx", 0.5), p.get("cy", 0.5)
    dx, dy = p.get("dx", 0.0), p.get("dy", 0.0)
    rot = p.get("rot", 0.0)
    if p.get("alt") and p.get("altCam", True):
        h = K.hash01(sum(map(ord, sub)) + int(1000 * cx), 7)
        z *= 1.12
        cx = 0.5 + (cx - 0.5) + (h - 0.5) * 0.3
        rot += (h - 0.5) * 2.0
    if abs(z - 1) < 1e-4 and dx == 0 and dy == 0 and rot == 0:
        return img
    M = cv2.getRotationMatrix2D((W * cx, H * cy), rot, z)
    M[0, 2] += dx * W; M[1, 2] += dy * H
    img = cv2.warpAffine(img, M, (W, H), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT)
    reflect_text(info, n0, M, z)
    return img
