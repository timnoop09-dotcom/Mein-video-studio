"""One-point perspective engine: textured planes (facades, floors, walls, ceilings) and
billboard sprites in a simple pinhole camera. Used for streets, avenues, corridors,
aisles, data centres, tunnels and runways.

World: x right, y up, z forward. Planes are textured with premultiplied RGBA images and
warped with homographies; each plane is cut into depth segments that sample from a
mip pyramid, which avoids shimmering on far facades."""
import math
import numpy as np
import cv2
from .kit import lin


class Cam:
    def __init__(self, W, H, fov=60.0, x=0.0, y=1.7, z=0.0, yaw_px=0.0, pitch_px=0.0, roll=0.0):
        self.W, self.H = W, H
        self.f = (W / 2) / math.tan(math.radians(fov) / 2)
        self.x, self.y, self.z = x, y, z
        self.ox = W / 2 + yaw_px
        self.oy = H / 2 + pitch_px
        self.roll = roll

    def proj(self, x, y, z):
        d = np.maximum(np.asarray(z, np.float64) - self.z, 1e-3)
        sx = self.ox + self.f * (np.asarray(x) - self.x) / d
        sy = self.oy - self.f * (np.asarray(y) - self.y) / d
        return sx, sy

    def scale(self, z):
        """pixels per world unit at depth z"""
        return self.f / max(z - self.z, 1e-3)

    @property
    def horizon(self):
        return self.oy


class Pyramid:
    def __init__(self, rgb, a):
        self.levels = [(rgb.astype(np.float32), a.astype(np.float32))]
        while min(self.levels[-1][1].shape) > 64 and len(self.levels) < 6:
            r, al = self.levels[-1]
            self.levels.append((cv2.pyrDown(r), cv2.pyrDown(al)))

    def level(self, k):
        k = int(max(0, min(len(self.levels) - 1, k)))
        return self.levels[k], 2 ** k


class Frame:
    def __init__(self, W, H, bg=None):
        self.W, self.H = W, H
        self.img = np.zeros((H, W, 3), np.float32) if bg is None else bg.astype(np.float32).copy()
        self.z = np.full((H, W), 1e9, np.float32)

    def plane(self, cam, pyr, P00, P10, P01, depth_axis="u", segs=6, fog=None, near=0.35, dark=1.0):
        """texture (u right, v down) mapped to P(u,v) = P00 + u (P10-P00) + v (P01-P00).
        depth_axis: texture axis along which depth changes (segmented for mip selection)."""
        P00, P10, P01 = (np.asarray(p, np.float64) for p in (P00, P10, P01))
        tw0, th0 = pyr.levels[0][1].shape[1], pyr.levels[0][1].shape[0]

        def P(u, v):
            return P00 + u * (P10 - P00) + v * (P01 - P00)
        # depth range along the axis
        if depth_axis == "u":
            za, zb = P(0, 0.5)[2], P(1, 0.5)[2]
        else:
            za, zb = P(0.5, 0)[2], P(0.5, 1)[2]
        zmin, zmax = min(za, zb), max(za, zb)
        znear = cam.z + near
        if zmax <= znear:
            return
        lo = max(zmin, znear)
        # geometric segment boundaries in z
        bounds = [lo * (zmax / lo) ** (i / segs) if lo > 0 else lo + (zmax - lo) * i / segs for i in range(segs + 1)]
        for i in range(segs):
            z0, z1 = bounds[i], bounds[i + 1]
            # parameter range for this z range
            t0 = (z0 - za) / (zb - za) if zb != za else 0.0
            t1 = (z1 - za) / (zb - za) if zb != za else 1.0
            t0, t1 = sorted((min(max(t0, 0), 1), min(max(t1, 0), 1)))
            if t1 - t0 < 1e-5:
                continue
            # overlap neighbouring segments slightly to hide seams
            pad = (t1 - t0) * 0.03 + 0.0015
            t0, t1 = max(0.0, t0 - pad), min(1.0, t1 + pad)
            if depth_axis == "u":
                corners_uv = [(t0, 0), (t1, 0), (t1, 1), (t0, 1)]
            else:
                corners_uv = [(0, t0), (1, t0), (1, t1), (0, t1)]
            wp = np.array([P(u, v) for u, v in corners_uv])
            sx, sy = cam.proj(wp[:, 0], wp[:, 1], wp[:, 2])
            dst = np.stack([sx, sy], 1).astype(np.float32)
            x0, y0 = np.floor(dst.min(0)).astype(int); x1, y1 = np.ceil(dst.max(0)).astype(int)
            X0, Y0, X1, Y1 = max(0, x0), max(0, y0), min(self.W, x1), min(self.H, y1)
            if X1 <= X0 or Y1 <= Y0:
                continue
            # mip level: texels per pixel along depth at the segment's near end
            zn = max(z0, znear)
            if depth_axis == "u":
                tex_len = (t1 - t0) * tw0
            else:
                tex_len = (t1 - t0) * th0
            scr_len = max(1.0, float(np.hypot(*(dst[1] - dst[0])) if depth_axis == "u" else np.hypot(*(dst[3] - dst[0]))))
            span_other = float(np.hypot(*(dst[3] - dst[0]))) if depth_axis == "u" else float(np.hypot(*(dst[1] - dst[0])))
            other_tex = th0 if depth_axis == "u" else tw0
            ratio = max(tex_len / scr_len, other_tex / max(span_other, 1.0))
            k = int(max(0, math.floor(math.log2(max(ratio, 1.0)))))
            (rgb, a), s = pyr.level(k)
            th, tw = a.shape
            # source rect in this level
            if depth_axis == "u":
                src = np.float32([[t0 * tw, 0], [t1 * tw, 0], [t1 * tw, th], [t0 * tw, th]])
            else:
                src = np.float32([[0, t0 * th], [tw, t0 * th], [tw, t1 * th], [0, t1 * th]])
            dst2 = dst - np.float32([X0, Y0])
            Hm = cv2.getPerspectiveTransform(src, dst2)
            bw, bh = X1 - X0, Y1 - Y0
            r = cv2.warpPerspective(rgb, Hm, (bw, bh), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_CONSTANT)
            al = cv2.warpPerspective(a, Hm, (bw, bh), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_CONSTANT)
            # per-pixel depth: 1/z is affine in screen space for a plane
            zq = np.array([max(P(u, v)[2] - cam.z, near) for u, v in corners_uv], np.float64)
            A_ = np.c_[dst2.astype(np.float64), np.ones(4)]
            coef, *_ = np.linalg.lstsq(A_, 1.0 / zq, rcond=None)
            gx = np.arange(bw, dtype=np.float32)[None, :] + 0.5
            gy = np.arange(bh, dtype=np.float32)[:, None] + 0.5
            invz = np.maximum(coef[0] * gx + coef[1] * gy + coef[2], 1e-4).astype(np.float32)
            zz = 1.0 / invz
            if fog is not None:
                fz = (1 - np.exp(-zz * fog[0]))[..., None]
                fc = lin(fog[1]) if isinstance(fog[1], str) else np.asarray(fog[1], np.float32)
                r = r * (1 - fz) + al[..., None] * fc * fz
            if dark != 1.0:
                r = r * dark
            reg = self.img[Y0:Y1, X0:X1]
            reg *= (1 - al)[..., None]
            reg += r
            zr = self.z[Y0:Y1, X0:X1]
            m_ = al > 0.5
            zr[m_] = zz[m_] + cam.z

    def over(self, rgb, a):
        self.img *= (1 - a)[..., None]
        self.img += rgb


def fog_amount(z, cam, density):
    return 1 - math.exp(-max(0.0, z - cam.z) * density)
