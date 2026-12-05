"""Procedural deep-space background.

* `build_sky()`  - equirectangular HDR texture (Milky Way band with dust lanes,
  emission nebulae, distant galaxies and one bright "beacon" spiral galaxy used
  for the gravitational-lensing shot). Cached in cache/sky.npy.
* `stars(d, ...)` - resolution independent point stars (hashed cube-map cells),
  so stars stay pin-sharp at any field of view and stretch correctly into arcs
  when lensed.
"""
import math, os
import numpy as np
import numba as nb
from .noise import JIT, hash3, fbm3, ridge3, vnoise3, clamp, smoothstep

SKY_W, SKY_H = 4096, 2048
GAL_N = np.array([0.30, -0.52, 0.80]); GAL_N /= np.linalg.norm(GAL_N)
_t = np.cross(GAL_N, [0, 0, 1.0]); _t /= np.linalg.norm(_t)
GAL_C = np.cos(0.9) * _t + np.sin(0.9) * np.cross(GAL_N, _t)  # galactic centre direction
BEACON = np.array([0.8660254, 0.0, -0.5]); BEACON /= np.linalg.norm(BEACON)

NEBULAE = np.array([  # dir x,y,z, radius(rad), r,g,b, brightness
    [-0.55, 0.62, 0.56, 0.20, 1.00, 0.32, 0.42, 0.10],
    [0.10, 0.95, -0.28, 0.16, 0.35, 0.70, 0.85, 0.07],
    [-0.70, -0.45, 0.55, 0.24, 0.95, 0.45, 0.30, 0.06],
    [0.55, 0.40, 0.73, 0.12, 0.60, 0.40, 1.00, 0.06],
], dtype=np.float64)


@nb.njit(parallel=True, **JIT)
def _build(out, gn, gc, neb, beacon, gal):
    H, W = out.shape[0], out.shape[1]
    gb = np.cross(gn, gc)
    for j in nb.prange(H):
        lat = math.pi / 2 - (j + 0.5) / H * math.pi
        cl = math.cos(lat); sl = math.sin(lat)
        for i in range(W):
            lon = (i + 0.5) / W * 2 * math.pi - math.pi
            dx = cl * math.cos(lon); dy = cl * math.sin(lon); dz = sl
            # galactic coordinates
            b = math.asin(clamp(dx * gn[0] + dy * gn[1] + dz * gn[2], -1.0, 1.0))
            lx = dx * gc[0] + dy * gc[1] + dz * gc[2]
            ly = dx * gb[0] + dy * gb[1] + dz * gb[2]
            l = math.atan2(ly, lx)
            n1 = fbm3(dx * 6, dy * 6, dz * 6, 6, 3)
            n2 = fbm3(dx * 14 + 3, dy * 14, dz * 14, 5, 9)
            width = 0.16 + 0.05 * math.cos(l)
            band = math.exp(-(b / width) ** 2) * (0.35 + 0.9 * n1 * n1) * (0.55 + 0.45 * math.cos(l * 0.5) ** 2)
            core = math.exp(-((l / 0.45) ** 2 + (b / 0.16) ** 2))
            dust = math.exp(-((b - 0.01 * math.sin(l * 3)) / 0.045) ** 2) * smoothstep(0.35, 0.75, ridge3(dx * 9, dy * 9, dz * 9, 5, 21))
            dust2 = math.exp(-(b / 0.12) ** 2) * smoothstep(0.55, 0.85, n2) * 0.6
            ext = (1 - 0.88 * dust) * (1 - dust2)
            warm = 0.5 + 0.5 * math.cos(l)
            r = band * (0.70 + 0.30 * warm) + core * 1.05
            g = band * (0.66 + 0.18 * warm) + core * 0.80
            bl = band * (0.78 - 0.10 * warm) + core * 0.55
            r *= ext * 0.045; g *= ext * 0.045; bl *= ext * 0.045
            dens = band * ext + core * 0.6
            # emission nebulae
            for k in range(neb.shape[0]):
                cx = neb[k, 0]; cy = neb[k, 1]; cz = neb[k, 2]
                nn = math.sqrt(cx * cx + cy * cy + cz * cz)
                c = (dx * cx + dy * cy + dz * cz) / nn
                ang = math.acos(clamp(c, -1.0, 1.0))
                if ang < neb[k, 3] * 2.2:
                    f = fbm3(dx * 20 + k * 7, dy * 20, dz * 20, 6, 40 + k)
                    rr = ridge3(dx * 32, dy * 32 + k, dz * 32, 4, 60 + k)
                    m = math.exp(-(ang / neb[k, 3]) ** 2) * smoothstep(0.38, 0.8, f) * (0.5 + rr)
                    r += m * neb[k, 4] * neb[k, 7]; g += m * neb[k, 5] * neb[k, 7]; bl += m * neb[k, 6] * neb[k, 7]
            # distant galaxies
            for k in range(gal.shape[0]):
                c = dx * gal[k, 0] + dy * gal[k, 1] + dz * gal[k, 2]
                if c > 0.9995:
                    ux = dx - gal[k, 0] * c; uy = dy - gal[k, 1] * c; uz = dz - gal[k, 2] * c
                    a1 = ux * gal[k, 3] + uy * gal[k, 4] + uz * gal[k, 5]
                    a2 = ux * gal[k, 6] + uy * gal[k, 7] + uz * gal[k, 8]
                    q = (a1 / gal[k, 9]) ** 2 + (a2 / (gal[k, 9] * gal[k, 10])) ** 2
                    m = math.exp(-q * 2.5) * gal[k, 11]
                    r += m * 1.0; g += m * 0.9; bl += m * 0.82
            # beacon spiral galaxy (lensing demo)
            c = dx * beacon[0] + dy * beacon[1] + dz * beacon[2]
            if c > 0.97:
                bx = beacon
                t1x = -bx[1]; t1y = bx[0]; t1z = 0.0
                tn = math.sqrt(t1x * t1x + t1y * t1y); t1x /= tn; t1y /= tn
                t2x = bx[1] * t1z - bx[2] * t1y; t2y = bx[2] * t1x - bx[0] * t1z; t2z = bx[0] * t1y - bx[1] * t1x
                u1 = dx * t1x + dy * t1y + dz * t1z
                u2 = (dx * t2x + dy * t2y + dz * t2z) / 0.62
                rad = math.sqrt(u1 * u1 + u2 * u2) / 0.06
                th = math.atan2(u2, u1)
                arms = 0.5 + 0.5 * math.cos(2 * th - 4.2 * math.log(rad + 0.05))
                arms = arms ** 3
                nb_ = fbm3(u1 * 160, u2 * 160, 1.0, 4, 77)
                disk = math.exp(-rad * 3.2) * (0.25 + 1.4 * arms * nb_)
                core2 = math.exp(-(rad / 0.08) ** 2) * 3.0
                r += 2.2 * disk * 0.85 + core2 * 1.0
                g += 2.2 * disk * 0.85 + core2 * 0.85
                bl += 2.2 * disk * 1.15 + core2 * 0.65
            floor = 0.0016
            out[j, i, 0] = r + floor * 0.8
            out[j, i, 1] = g + floor * 0.9
            out[j, i, 2] = bl + floor * 1.3
            out[j, i, 3] = dens


def build_sky(cache_dir):
    path = os.path.join(cache_dir, "sky.npy")
    if os.path.exists(path):
        return np.load(path, mmap_mode=None)
    rng = np.random.default_rng(7)
    gal = np.zeros((36, 12))
    for k in range(36):
        d = rng.normal(size=3); d /= np.linalg.norm(d)
        t1 = np.cross(d, rng.normal(size=3)); t1 /= np.linalg.norm(t1)
        t2 = np.cross(d, t1)
        gal[k, 0:3] = d; gal[k, 3:6] = t1; gal[k, 6:9] = t2
        gal[k, 9] = rng.uniform(0.0012, 0.004); gal[k, 10] = rng.uniform(0.25, 1.0)
        gal[k, 11] = rng.uniform(0.15, 0.6)
    out = np.zeros((SKY_H, SKY_W, 4), np.float32)
    _build(out, GAL_N, GAL_C, NEBULAE, BEACON, gal)
    os.makedirs(cache_dir, exist_ok=True)
    np.save(path, out)
    return out


@nb.njit(**JIT)
def sky_sample(sky, dx, dy, dz):
    """Bilinear equirect lookup. Returns r, g, b, star density."""
    H = sky.shape[0]; W = sky.shape[1]
    lon = math.atan2(dy, dx)
    lat = math.asin(clamp(dz, -1.0, 1.0))
    x = (lon + math.pi) / (2 * math.pi) * W - 0.5
    y = (math.pi / 2 - lat) / math.pi * H - 0.5
    x0 = int(math.floor(x)); y0 = int(math.floor(y))
    fx = x - x0; fy = y - y0
    y0c = min(max(y0, 0), H - 1); y1c = min(max(y0 + 1, 0), H - 1)
    x0w = x0 % W; x1w = (x0 + 1) % W
    r = 0.0; g = 0.0; b = 0.0; d = 0.0
    for c in range(4):
        v = (sky[y0c, x0w, c] * (1 - fx) + sky[y0c, x1w, c] * fx) * (1 - fy) + \
            (sky[y1c, x0w, c] * (1 - fx) + sky[y1c, x1w, c] * fx) * fy
        if c == 0: r = v
        elif c == 1: g = v
        elif c == 2: b = v
        else: d = v
    return r, g, b, d


@nb.njit(**JIT)
def star_color(t):
    if t < 0.3:
        k = t / 0.3
        return 1.0, 0.62 + 0.23 * k, 0.38 + 0.30 * k
    if t < 0.65:
        k = (t - 0.3) / 0.35
        return 1.0, 0.85 + 0.12 * k, 0.68 + 0.26 * k
    k = (t - 0.65) / 0.35
    return 1.0 - 0.28 * k, 0.97 - 0.15 * k, 0.94 + 0.06 * k


@nb.njit(**JIT)
def _layer(dx, dy, dz, N, seed, density, sigma, s0, lum_a, lum_b, lum_p):
    ax = abs(dx); ay = abs(dy); az = abs(dz)
    if ax >= ay and ax >= az:
        face = 0 if dx > 0 else 1; m = ax; u = dy / m; v = dz / m
    elif ay >= az:
        face = 2 if dy > 0 else 3; m = ay; u = dx / m; v = dz / m
    else:
        face = 4 if dz > 0 else 5; m = az; u = dx / m; v = dy / m
    fu = (u + 1) * 0.5 * N; fv = (v + 1) * 0.5 * N
    iu = int(fu); iv = int(fv)
    r = 0.0; g = 0.0; b = 0.0
    inv2s = 1.0 / (2 * sigma * sigma)
    norm = (s0 / sigma) ** 2
    for du in range(-1, 2):
        for dv in range(-1, 2):
            cu = iu + du; cv = iv + dv
            if cu < 0 or cv < 0 or cu >= N or cv >= N:
                continue
            h0 = hash3(cu, cv, face, seed)
            if h0 > density:
                continue
            su = (cu + hash3(cu, cv, face, seed + 1)) / N * 2 - 1
            sv = (cv + hash3(cu, cv, face, seed + 2)) / N * 2 - 1
            # star direction on the same face
            if face < 2:
                sx = 1.0 if face == 0 else -1.0; sy = su; sz = sv
            elif face < 4:
                sy = 1.0 if face == 2 else -1.0; sx = su; sz = sv
            else:
                sz = 1.0 if face == 4 else -1.0; sx = su; sy = sv
            sn = 1.0 / math.sqrt(sx * sx + sy * sy + sz * sz)
            ex = dx - sx * sn; ey = dy - sy * sn; ez = dz - sz * sn
            d2 = ex * ex + ey * ey + ez * ez
            if d2 * inv2s > 9:
                continue
            hl = hash3(cu, cv, face, seed + 3)
            L = lum_a + lum_b * hl ** lum_p
            w = L * math.exp(-d2 * inv2s) * norm
            cr, cg, cb = star_color(hash3(cu, cv, face, seed + 4))
            r += w * cr; g += w * cg; b += w * cb
    return r, g, b


@nb.njit(**JIT)
def stars(dx, dy, dz, pix, mag, dens):
    """Point stars. pix = angular pixel size, mag >= 1 = local minification of the image."""
    s0 = 0.62 * pix
    sig = s0 * mag
    dd = min(dens * 1.8, 1.0)
    r, g, b = _layer(dx, dy, dz, 1400, 11, 0.012 + 0.10 * dd, sig, s0, 0.02, 0.7, 8.0)
    r2, g2, b2 = _layer(dx, dy, dz, 220, 23, 0.40, max(sig, 0.8 * pix), max(s0, 0.8 * pix), 0.12, 7.0, 7.0)
    r3, g3, b3 = _layer(dx, dy, dz, 3200, 37, 0.03 + 0.30 * dd, sig, s0, 0.004, 0.03, 4.0)
    return r + r2 + r3, g + g2 + g3, b + b2 + b3
