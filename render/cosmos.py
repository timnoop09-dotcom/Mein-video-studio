"""Cosmology visuals (numba): galaxy fields / cosmic web, the observable-universe
bubble, cosmic microwave background (sky, shell and map), the Moon.

Camera vectors follow bodies._ray: cam = [f(3), r(3), u(3), tanx, tany]."""
import math
import numpy as np
import numba as nb

from .noise import JIT, hash3, vnoise3, fbm3, ridge3, clamp, smoothstep
from .blackhole import sky_dir
from .bodies import _ray


# --------------------------------------------------------------------------- galaxy catalogue
# columns: 0-2 pos, 3-5 disk normal, 6 radius, 7 type (0 spiral, 1 elliptical), 8 luminosity,
#          9 arm phase, 10 tint (-1 blue .. 1 warm), 11 seed
NG = 12


def make_field(n, L, seed=3, web=True, rmin=0.25, rmax=1.6, sphere=False):
    """n galaxies in a cube of side L (or a ball of radius L/2), clustered along a cosmic web."""
    rng = np.random.default_rng(seed)
    out = np.zeros((n, NG), np.float64)
    m = 0
    while m < n:
        k = (n - m) * 4
        p = rng.uniform(-L / 2, L / 2, (k, 3))
        if sphere:
            p = p[(p ** 2).sum(1) < (L / 2) ** 2]
        if web:
            w = _web_arr(np.ascontiguousarray(p), 5.0 / L)
            keep = rng.random(len(p)) < w
            p = p[keep]
        p = p[: n - m]
        out[m:m + len(p), 0:3] = p
        m += len(p)
    nv = rng.normal(size=(n, 3)); nv /= np.linalg.norm(nv, axis=1, keepdims=True)
    out[:, 3:6] = nv
    out[:, 6] = np.clip(np.exp(rng.normal(math.log((rmin + rmax) / 3.2), 0.45, n)), rmin, rmax)
    out[:, 7] = (rng.random(n) < 0.3).astype(float)
    out[:, 8] = rng.uniform(0.6, 1.3, n)
    out[:, 9] = rng.uniform(0, 2 * math.pi, n)
    out[:, 10] = np.where(out[:, 7] > 0, rng.uniform(0.4, 1.0, n), rng.uniform(-0.8, 0.3, n))
    out[:, 11] = rng.integers(0, 10000, n)
    return out


@nb.njit(**JIT)
def _web(x, y, z):
    r = ridge3(x, y, z, 3, 41)
    return 0.04 + 0.96 * smoothstep(0.42, 0.85, r) ** 2


@nb.njit(**JIT)
def _web_arr(p, s):
    out = np.empty(p.shape[0])
    for i in range(p.shape[0]):
        out[i] = _web(p[i, 0] * s, p[i, 1] * s, p[i, 2] * s)
    return out


@nb.njit(**JIT)
def _gal_color(tint, bulge):
    # warm bulge / elliptical vs blue-white disk
    if bulge:
        return 1.0, 0.82, 0.58
    if tint > 0:
        return 1.0, 0.86 - 0.1 * tint, 0.66 - 0.2 * tint
    w = -tint
    return 0.80 - 0.12 * w, 0.86 - 0.04 * w, 1.0


@nb.njit(**JIT)
def _proj(px, py, pz, cam, W, H):
    z = px * cam[0] + py * cam[1] + pz * cam[2]
    x = px * cam[3] + py * cam[4] + pz * cam[5]
    y = px * cam[6] + py * cam[7] + pz * cam[8]
    if z < 1e-4:
        return -1e9, -1e9, z
    return (x / z / cam[9] + 1) * 0.5 * W, (1 - y / z / cam[10]) * 0.5 * H, z


@nb.njit(**JIT)
def _wrap(v, P):
    return v - P * math.floor(v / P + 0.5)


@nb.njit(**JIT)
def splat_galaxies(img, G, o, cam, period, scale, fogd, fc, rfade, rwidth, outk, zred, bright, t, near):
    """Additive galaxy splats. period>0 tiles the catalogue (infinite field around o).
    scale multiplies all positions about the origin (cosmic expansion). rfade>0 fades
    galaxies farther than rfade from the point fc down to outk (future universe / bubble
    interior). zred tints distant galaxies red."""
    H = img.shape[0]; W = img.shape[1]
    P = period * scale
    for q in range(G.shape[0]):
        px = G[q, 0] * scale - o[0]; py = G[q, 1] * scale - o[1]; pz = G[q, 2] * scale - o[2]
        if period > 0:
            px = _wrap(px, P); py = _wrap(py, P); pz = _wrap(pz, P)
        sx, sy, z = _proj(px, py, pz, cam, W, H)
        if z < near:
            continue
        R = G[q, 6]
        rpx = R / z / cam[9] * 0.5 * W
        m = rpx * 1.7 + 4
        if sx < -m or sy < -m or sx > W + m or sy > H + m:
            continue
        dist = math.sqrt(px * px + py * py + pz * pz)
        att = bright * G[q, 8]
        if fogd > 0:
            att *= math.exp(-dist / fogd)
        if rfade > 0:
            gx = G[q, 0] * scale - fc[0]; gy = G[q, 1] * scale - fc[1]; gz = G[q, 2] * scale - fc[2]
            if period > 0:
                gx = _wrap(gx, P); gy = _wrap(gy, P); gz = _wrap(gz, P)
            dc = math.sqrt(gx * gx + gy * gy + gz * gz)
            att *= outk + (1 - outk) * (1 - smoothstep(rfade, rfade + rwidth, dc))
        if near > 0.05:
            att *= smoothstep(near, near * 2.5, z)
        if att < 1e-5:
            continue
        ell = G[q, 7] > 0.5
        cr, cg, cb = _gal_color(G[q, 10], ell)
        if zred > 0:
            k = clamp(dist * zred, 0.0, 0.85)
            cr = cr * (1 - k) + 1.0 * k; cg = cg * (1 - k) + 0.5 * k; cb = cb * (1 - k) + 0.28 * k
        if rpx < 1.3:
            flux = att * (1.0 if ell else 0.45) * rpx * rpx * 3.0 + att * 0.004
            ix = int(sx); iy = int(sy)
            fx = sx - ix; fy = sy - iy
            for yy in range(iy - 1, iy + 2):
                if yy < 0 or yy >= H:
                    continue
                for xx in range(ix - 1, ix + 2):
                    if xx < 0 or xx >= W:
                        continue
                    d2 = (xx + 0.5 - sx) ** 2 + (yy + 0.5 - sy) ** 2
                    w = math.exp(-d2 / 0.72) * flux * 0.44
                    img[yy, xx, 0] += w * cr; img[yy, xx, 1] += w * cg; img[yy, xx, 2] += w * cb
            continue
        if ell:
            rad = int(min(rpx * 1.7 + 2, 2600))
            ang = G[q, 9]; ca = math.cos(ang); sa = math.sin(ang)
            ratio = 0.55 + 0.4 * abs(G[q, 5])
            for yy in range(max(0, int(sy) - rad), min(H, int(sy) + rad + 1)):
                for xx in range(max(0, int(sx) - rad), min(W, int(sx) + rad + 1)):
                    dx = (xx + 0.5 - sx) / rpx; dy = (yy + 0.5 - sy) / rpx
                    a = ca * dx + sa * dy; b = (-sa * dx + ca * dy) / ratio
                    rr = math.sqrt(a * a + b * b)
                    if rr > 1.6:
                        continue
                    I = (2.2 * math.exp(-(rr / 0.10) ** 0.7) + 0.35 * math.exp(-rr / 0.35)) * (1 - smoothstep(1.0, 1.6, rr))
                    if rpx > 30:
                        sp_ = hash3(xx, yy, 3, 97)
                        I *= 0.75 + 0.5 * sp_
                        I += 1.6 * smoothstep(0.975, 1.0, sp_) * math.exp(-rr / 0.45) * smoothstep(0.08, 0.3, rr)
                    img[yy, xx, 0] += I * att * cr; img[yy, xx, 1] += I * att * cg; img[yy, xx, 2] += I * att * cb
            continue
        # resolved: map pixels back to disk coordinates
        nx = G[q, 3]; ny = G[q, 4]; nz = G[q, 5]
        if abs(nx) < 0.9:
            ax, ay, az = 0.0, -nz, ny
        else:
            ax, ay, az = nz, 0.0, -nx
        an = 1 / math.sqrt(ax * ax + ay * ay + az * az); ax *= an; ay *= an; az *= an
        bx = ny * az - nz * ay; by = nz * ax - nx * az; bz = nx * ay - ny * ax
        s1x, s1y, z1 = _proj(px + ax * R, py + ay * R, pz + az * R, cam, W, H)
        s2x, s2y, z2 = _proj(px + bx * R, py + by * R, pz + bz * R, cam, W, H)
        if z1 < 1e-3 or z2 < 1e-3:
            continue
        Ax = s1x - sx; Ay = s1y - sy; Bx = s2x - sx; By = s2y - sy
        det = Ax * By - Bx * Ay
        nrm = 0.5 * (Ax * Ax + Ay * Ay + Bx * Bx + By * By)
        mind = 0.13 * nrm
        if abs(det) < mind:
            det = mind if det >= 0 else -mind
        rad = int(min(rpx * 1.7 + 2, 2600))
        ph = G[q, 9] + t * 0.004
        sd = int(G[q, 11])
        for yy in range(max(0, int(sy) - rad), min(H, int(sy) + rad + 1)):
            for xx in range(max(0, int(sx) - rad), min(W, int(sx) + rad + 1)):
                dx = xx + 0.5 - sx; dy = yy + 0.5 - sy
                a = (By * dx - Bx * dy) / det
                b = (-Ay * dx + Ax * dy) / det
                rr = math.sqrt(a * a + b * b)
                if rr > 1.6:
                    continue
                if ell:
                    I = 1.5 * math.exp(-(rr / 0.26) ** 0.8) * (1 - smoothstep(1.0, 1.6, rr))
                    img[yy, xx, 0] += I * att * cr; img[yy, xx, 1] += I * att * cg; img[yy, xx, 2] += I * att * cb
                    continue
                th = math.atan2(b, a)
                arm = 0.5 + 0.5 * math.cos(2 * th - 4.6 * math.log(rr + 0.05) + ph)
                arm = arm * arm * arm
                nn = vnoise3(a * 9 + sd, b * 9, 0.5, 77)
                disk = math.exp(-rr / 0.3) * (0.22 + 1.3 * arm * (0.45 + 0.8 * nn)) * (1 - smoothstep(1.0, 1.6, rr))
                dust = 1 - 0.55 * smoothstep(0.55, 0.9, 0.5 + 0.5 * math.cos(2 * th - 4.6 * math.log(rr + 0.05) + ph - 0.6)) * smoothstep(0.08, 0.3, rr)
                bul = 2.4 * math.exp(-rr * rr / 0.010) + 0.5 * math.exp(-rr * rr / 0.05)
                hii = smoothstep(0.93, 1.0, vnoise3(a * 40 + sd, b * 40, 1.5, 79)) * arm * 1.5 * math.exp(-rr / 0.5)
                wr = disk * dust * cr + bul * 1.0 + hii * 1.0
                wg = disk * dust * cg + bul * 0.82 + hii * 0.45
                wb = disk * dust * cb + bul * 0.58 + hii * 0.75
                img[yy, xx, 0] += wr * att; img[yy, xx, 1] += wg * att; img[yy, xx, 2] += wb * att


# --------------------------------------------------------------------------- CMB
@nb.njit(**JIT)
def cmb_val(x, y, z):
    v = (fbm3(x * 2.6 + 11, y * 2.6, z * 2.6, 3, 61) - 0.5) * 1.1
    v += (fbm3(x * 9 + 5, y * 9, z * 9, 3, 63) - 0.5) * 0.9
    v += (vnoise3(x * 30, y * 30, z * 30, 65) - 0.5) * 0.35
    return clamp(v * 1.9, -1.0, 1.0)


@nb.njit(**JIT)
def cmb_color(v):
    """Illustrative map palette: deep blue - white - orange (matches the accent colour)."""
    if v < 0:
        k = -v
        return 0.92 - 0.82 * k, 0.95 - 0.70 * k, 1.0 - 0.12 * k
    k = v
    return 1.0, 0.95 - 0.48 * k, 0.92 - 0.82 * k


@nb.njit(parallel=True, **JIT)
def render_shells(img, cam, o, centers, radii, opac, rot, glow):
    """Translucent spherical shells (observable-universe bubbles) with a CMB texture."""
    H = img.shape[0]; W = img.shape[1]
    cr_ = math.cos(rot); sr_ = math.sin(rot)
    for j in nb.prange(H):
        for i in range(W):
            dx, dy, dz = _ray(cam, W, H, i, j)
            ar = 0.0; ag = 0.0; ab = 0.0
            for s in range(centers.shape[0]):
                cx = o[0] - centers[s, 0]; cy = o[1] - centers[s, 1]; cz = o[2] - centers[s, 2]
                R = radii[s]
                b = dx * cx + dy * cy + dz * cz
                cc = cx * cx + cy * cy + cz * cz - R * R
                disc = b * b - cc
                dmin = math.sqrt(max(cx * cx + cy * cy + cz * cz - b * b, 0.0))
                if dmin > R and b < 0:
                    hal = math.exp(-(dmin - R) / (0.035 * R)) * glow * opac[s] * 0.6
                    ar += hal * 1.0; ag += hal * 0.62; ab += hal * 0.30
                if disc <= 0:
                    continue
                sq = math.sqrt(disc)
                for side in range(2):
                    tt = -b - sq if side == 0 else -b + sq
                    if tt <= 0:
                        continue
                    hx = (cx + dx * tt) / R; hy = (cy + dy * tt) / R; hz = (cz + dz * tt) / R
                    mu = abs(hx * dx + hy * dy + hz * dz)
                    fr = 1 - mu
                    w = opac[s] * (0.025 + 0.75 * fr ** 3.2) * (1.0 if side == 0 else 0.5)
                    qx = cr_ * hx - sr_ * hy; qy = sr_ * hx + cr_ * hy
                    v = cmb_val(qx + s * 3.1, qy, hz)
                    r, g, bb = cmb_color(v)
                    ar += w * r; ag += w * g; ab += w * bb
            img[j, i, 0] += ar; img[j, i, 1] += ag; img[j, i, 2] += ab


@nb.njit(parallel=True, **JIT)
def render_cmb_sky(img, cam, fog, stretch, t, P, sky, starsk):
    """Inside view toward the horizon. fog 1 = opaque glowing primordial plasma, 0 = clear.
    stretch 0 = hot visible glow, 1 = redshifted to (invisible) microwaves shown as false-colour map."""
    H = img.shape[0]; W = img.shape[1]
    for j in nb.prange(H):
        for i in range(W):
            dx, dy, dz = _ray(cam, W, H, i, j)
            r, g, b = 0.0, 0.0, 0.0
            if starsk > 0:
                r, g, b = sky_dir(sky, dx, dy, dz, P[9], 1.0, P)
                r *= starsk; g *= starsk; b *= starsk
            v = cmb_val(dx, dy, dz)
            # hot glow (visible) -> deep red -> false-colour map
            hot = 1.0 - stretch
            lum = 0.30 + 0.22 * v
            gr = lum * (1.0 * hot + 0.5 * (1 - hot)); gg = lum * (0.55 * hot + 0.06 * (1 - hot)); gb = lum * (0.22 * hot + 0.02 * (1 - hot))
            gk = 1.0 - smoothstep(0.5, 0.95, stretch)
            mr, mg, mb = cmb_color(v)
            mk = smoothstep(0.75, 1.0, stretch)
            br = 0.22 + 0.78 * (1 - fog)
            r += (gr * gk * 1.6 + mr * mk * 0.55) * br
            g += (gg * gk * 1.6 + mg * mk * 0.55) * br
            b += (gb * gk * 1.6 + mb * mk * 0.55) * br
            if fog > 0:
                # volumetric plasma in front of the horizon
                f = fbm3(dx * 3 + t * 0.05, dy * 3, dz * 3 - t * 0.04, 5, 71)
                f2 = fbm3(dx * 11 - t * 0.12, dy * 11, dz * 11, 3, 73)
                dens = fog * (0.8 + 0.5 * (f - 0.5) + 0.2 * (f2 - 0.5))
                a = clamp(dens, 0.0, 1.0)
                e = 0.03 + 1.7 * f ** 4.0 + 0.25 * f2 * f2
                r = r * (1 - a) + a * 0.80 * e; g = g * (1 - a) + a * 0.30 * e; b = b * (1 - a) + a * 0.08 * e
            img[j, i, 0] = r; img[j, i, 1] = g; img[j, i, 2] = b


@nb.njit(parallel=True, **JIT)
def render_mollweide(img, cx, cy, A, alpha, rot):
    """Iconic oval all-sky map of the CMB (illustration). A = half width in px."""
    H = img.shape[0]; W = img.shape[1]
    B = A / 2
    for j in nb.prange(H):
        for i in range(W):
            x = (i + 0.5 - cx) / A; y = -(j + 0.5 - cy) / B
            e = x * x + y * y
            if e > 1.004:
                continue
            edge = 1 - smoothstep(0.985, 1.004, e)
            th = math.asin(clamp(y, -1.0, 1.0))
            lat = math.asin(clamp((2 * th + math.sin(2 * th)) / math.pi, -1.0, 1.0))
            ct = math.cos(th)
            lon = math.pi * x / ct if ct > 1e-4 else 0.0
            if abs(lon) > math.pi:
                continue
            lon += rot
            dx = math.cos(lat) * math.cos(lon); dy = math.cos(lat) * math.sin(lon); dz = math.sin(lat)
            v = cmb_val(dx, dy, dz)
            r, g, b = cmb_color(v)
            a = alpha * edge
            img[j, i, 0] = img[j, i, 0] * (1 - a) + r * 0.9 * a
            img[j, i, 1] = img[j, i, 1] * (1 - a) + g * 0.9 * a
            img[j, i, 2] = img[j, i, 2] * (1 - a) + b * 0.9 * a


# --------------------------------------------------------------------------- Moon
@nb.njit(**JIT)
def _craters(x, y, z):
    """Height field of overlapping bowl craters with raised rims (3 scales)."""
    h = 0.0
    sc = 5.0; amp = 1.0; sd = 201
    for lvl in range(3):
        px = x * sc; py = y * sc; pz = z * sc
        ix = math.floor(px); iy = math.floor(py); iz = math.floor(pz)
        for a in range(-1, 2):
            for b in range(-1, 2):
                for c in range(-1, 2):
                    cx = ix + a; cy = iy + b; cz = iz + c
                    if hash3(int(cx), int(cy), int(cz), sd + 7) > 0.55:
                        continue
                    ox = cx + hash3(int(cx), int(cy), int(cz), sd)
                    oy = cy + hash3(int(cx), int(cy), int(cz), sd + 1)
                    oz = cz + hash3(int(cx), int(cy), int(cz), sd + 2)
                    rad = 0.18 + 0.32 * hash3(int(cx), int(cy), int(cz), sd + 3)
                    d = math.sqrt((px - ox) ** 2 + (py - oy) ** 2 + (pz - oz) ** 2) / rad
                    if d < 1.6:
                        bowl = (d * d - 1.0) * (1 - smoothstep(0.85, 1.0, d))
                        rim = 0.35 * math.exp(-((d - 1.0) / 0.18) ** 2)
                        h += amp * (bowl * 0.6 + rim)
        sc *= 2.3; amp *= 0.45; sd += 17
    return h


@nb.njit(parallel=True, **JIT)
def render_moon(img, cam, o, lx, ly, lz, P, sky, earthshine, style):
    """Moon (radius 1) at the origin seen from o, lit from direction l."""
    H = img.shape[0]; W = img.shape[1]
    for j in nb.prange(H):
        for i in range(W):
            dx, dy, dz = _ray(cam, W, H, i, j)
            r, g, b = sky_dir(sky, dx, dy, dz, P[9], 1.0, P)
            bq = o[0] * dx + o[1] * dy + o[2] * dz
            cc = o[0] * o[0] + o[1] * o[1] + o[2] * o[2] - 1.0
            disc = bq * bq - cc
            if disc > 0:
                tt = -bq - math.sqrt(disc)
                nx = o[0] + dx * tt; ny = o[1] + dy * tt; nz = o[2] + dz * tt
                if style == 1:
                    # Neptune: banded blue gas giant with a soft limb
                    lat = nz + 0.08 * (fbm3(nx * 3, ny * 3, nz * 3, 4, 87) - 0.5)
                    band = 0.5 + 0.5 * math.sin(lat * 14.0 + 2 * fbm3(nx * 2, ny * 2, nz * 6, 3, 89))
                    ndl = max(0.0, nx * lx + ny * ly + nz * lz)
                    mu = max(1e-3, -(nx * dx + ny * dy + nz * dz))
                    v = ndl ** 0.9 * (0.85 + 0.15 * band) * (0.55 + 0.45 * mu ** 0.3)
                    edge = smoothstep(0.0, 0.02, disc)
                    r = r * (1 - edge) + v * 0.20 * edge
                    g = g * (1 - edge) + v * 0.42 * edge
                    b = b * (1 - edge) + v * 0.95 * edge
                    img[j, i, 0] = r; img[j, i, 1] = g; img[j, i, 2] = b
                    continue
                # maria + craters
                mar = smoothstep(0.45, 0.62, fbm3(nx * 1.6 + 3, ny * 1.6, nz * 1.6, 4, 81))
                alb = 0.36 - 0.17 * mar + 0.06 * (fbm3(nx * 9, ny * 9, nz * 9, 3, 83) - 0.5)
                # bump from crater bowls and rims
                e = 0.003
                h0 = _craters(nx, ny, nz)
                gx = (_craters(nx + e, ny, nz) - h0) / e
                gy = (_craters(nx, ny + e, nz) - h0) / e
                gz = (_craters(nx, ny, nz + e) - h0) / e
                alb += 0.04 * clamp(h0, -1.0, 1.0)
                bx = nx - 0.0022 * gx; by = ny - 0.0022 * gy; bz = nz - 0.0022 * gz
                bn = 1 / math.sqrt(bx * bx + by * by + bz * bz)
                ndl = max(0.0, (bx * lx + by * ly + bz * lz) * bn)
                # Lommel-Seeliger-ish lunar reflectance
                mu0 = ndl; mu = max(1e-3, -(nx * dx + ny * dy + nz * dz))
                lsr = 2 * mu0 / (mu0 + mu + 1e-4)
                v = alb * lsr * 1.25 + earthshine * alb * 0.04
                edge = smoothstep(0.0, 0.02, disc)
                r = r * (1 - edge) + v * 1.0 * edge
                g = g * (1 - edge) + v * 0.97 * edge
                b = b * (1 - edge) + v * 0.92 * edge
            img[j, i, 0] = r; img[j, i, 1] = g; img[j, i, 2] = b


# --------------------------------------------------------------------------- balloon (closed universe analogy)
def balloon_points(n, seed=5):
    rng = np.random.default_rng(seed)
    v = rng.normal(size=(n, 3)); v /= np.linalg.norm(v, axis=1, keepdims=True)
    return v


@nb.njit(parallel=True, **JIT)
def render_balloon(img, cam, o, R, t, glowk):
    """Glassy sphere of radius R (the 'balloon'): fresnel rim + faint surface sheen."""
    H = img.shape[0]; W = img.shape[1]
    for j in nb.prange(H):
        for i in range(W):
            dx, dy, dz = _ray(cam, W, H, i, j)
            b = o[0] * dx + o[1] * dy + o[2] * dz
            cc = o[0] * o[0] + o[1] * o[1] + o[2] * o[2] - R * R
            disc = b * b - cc
            dmin = math.sqrt(max(o[0] * o[0] + o[1] * o[1] + o[2] * o[2] - b * b, 0.0))
            add = 0.0
            if dmin > R:
                add = math.exp(-(dmin - R) / (0.04 * R)) * 0.25 * glowk
            if disc > 0:
                tt = -b - math.sqrt(disc)
                nx = (o[0] + dx * tt) / R; ny = (o[1] + dy * tt) / R; nz = (o[2] + dz * tt) / R
                mu = abs(nx * dx + ny * dy + nz * dz)
                add += (0.02 + 0.30 * (1 - mu) ** 3) * glowk
                add += 0.02 * fbm3(nx * 3, ny * 3, nz * 3, 3, 91) * glowk
            img[j, i, 0] += add * 0.55; img[j, i, 1] += add * 0.62; img[j, i, 2] += add * 0.85
