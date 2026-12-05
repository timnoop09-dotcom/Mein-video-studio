"""Ray-marched 3D models: the astronaut (identical in every shot), the friend's
spacecraft and the tidal-force test body.

Models are lists of signed-distance primitives built per frame in Python (so the
pose can animate). The numba kernel culls primitives per ray with bounding
spheres, marches the surface, and shades with
  * image-based diffuse light (9-coefficient spherical harmonics of the real
    lensed environment: accretion disk, stars, black hole),
  * a soft-shadowed key light from the brightest part of the environment,
  * mirror reflections on the gold visor that call the same light-bending
    renderer, so the visor shows the true lensed black hole.
"""
import math
import numpy as np
import numba as nb
from .noise import JIT, vnoise3, fbm3, ridge3, clamp, smoothstep
from .blackhole import shade_dir

CAPSULE, RBOX, SPHERE, TORUS = 0, 1, 2, 3
M_FABRIC, M_SHELL, M_HELMET, M_RING, M_GLOVE, M_BOOT, M_BOX, M_FLAGARM = 0, 1, 2, 3, 4, 5, 6, 11
M_GOLD, M_CWHITE, M_PANEL, M_DARK, M_CERAMIC, M_MARK = 20, 21, 22, 23, 30, 31
SOFT = {M_FABRIC, M_GLOVE, M_BOOT, M_FLAGARM}
NCOL = 16


def _prim(t, m, a, b=(0, 0, 0), r=0.0, R=0.0):
    a = np.asarray(a, float); b = np.asarray(b, float)
    row = np.zeros(NCOL)
    row[0] = t; row[1] = m; row[2:5] = a; row[5:8] = b; row[8] = r; row[9] = R
    if t == CAPSULE:
        c = (a + b) / 2; rad = np.linalg.norm(b - a) / 2 + r
    elif t == RBOX:
        c = a; rad = np.linalg.norm(b) + r
    elif t == SPHERE:
        c = a; rad = r
    else:
        c = a; rad = R + r
    row[10:13] = c; row[13] = rad + 0.05
    return row


def _rx(a):
    c, s = math.cos(a), math.sin(a)
    return np.array([[1, 0, 0], [0, c, -s], [0, s, c]])


def _rz(a):
    c, s = math.cos(a), math.sin(a)
    return np.array([[c, -s, 0], [s, c, 0], [0, 0, 1]])


def _limb(root, side, out_deg, fwd_deg, bend_deg, l1, l2, knee=False):
    """Two-segment limb. side=+1 for the astronaut's left (+x)."""
    d = np.array([0, -1.0, 0])
    d = _rz(side * math.radians(out_deg)) @ d
    d = _rx(-math.radians(fwd_deg)) @ d
    j1 = root + d * l1
    ref = np.array([0, 0, -1.0]) if knee else np.array([0, 0.25, 1.0])
    perp = ref - (ref @ d) * d
    perp /= np.linalg.norm(perp) + 1e-9
    b = math.radians(bend_deg)
    d2 = d * math.cos(b) + perp * math.sin(b)
    j2 = j1 + d2 * l2
    return j1, j2, d2


POSES = {  # (armL out,fwd,bend), (armR ...), (legL out,fwd,knee), (legR ...)
    "float": ((38, 12, 38), (30, 26, 48), (7, 14, 22), (9, -4, 34)),
    "reach": ((32, 8, 40), (18, 78, 12), (6, 10, 18), (10, -8, 30)),
    "wrist": ((12, 52, 105), (26, 38, 72), (6, 10, 20), (8, -2, 26)),
    "shrug": ((28, 22, 96), (28, 22, 96), (8, 8, 18), (8, -2, 24)),
    "wave": ((34, 10, 40), (96, 8, 70), (7, 12, 20), (9, -4, 30)),
}


def astronaut(pose="float", t=0.0):
    aL, aR, lL, lR = POSES.get(pose, POSES["float"])
    w = lambda k, amp, f: amp * math.sin(t * f + k)  # slow idle drift
    P = []
    # torso & backpack
    P.append(_prim(RBOX, M_FABRIC, (0, 1.25, 0.0), (0.13, 0.15, 0.04), 0.135))
    P.append(_prim(SPHERE, M_FABRIC, (0.235, 1.37, 0.0), r=0.105))
    P.append(_prim(SPHERE, M_FABRIC, (-0.235, 1.37, 0.0), r=0.105))
    P.append(_prim(CAPSULE, M_FABRIC, (0, 0.98, 0.0), (0, 1.10, 0.0), 0.165))
    P.append(_prim(CAPSULE, M_FABRIC, (-0.11, 0.88, 0.0), (0.11, 0.88, 0.0), 0.15))
    P.append(_prim(RBOX, M_SHELL, (0, 1.22, -0.27), (0.20, 0.28, 0.09), 0.035))
    P.append(_prim(RBOX, M_SHELL, (0, 1.56, -0.23), (0.15, 0.045, 0.07), 0.02))
    P.append(_prim(RBOX, M_BOX, (0, 1.10, 0.20), (0.10, 0.055, 0.04), 0.015))
    P.append(_prim(TORUS, M_RING, (0, 1.465, 0.01), r=0.026, R=0.135))
    # helmet with gold visor and lights
    P.append(_prim(SPHERE, M_HELMET, (0, 1.625, 0.03), r=0.175))
    P.append(_prim(RBOX, M_SHELL, (0.155, 1.70, 0.02), (0.022, 0.028, 0.06), 0.012))
    P.append(_prim(RBOX, M_SHELL, (-0.155, 1.70, 0.02), (0.022, 0.028, 0.06), 0.012))
    # arms
    for side, (o, f, b), k in ((1, aL, 0.0), (-1, aR, 1.7)):
        if pose == "wave" and side == -1:
            o = o + 18 * math.sin(t * 5.0)
        sh = np.array([side * 0.275, 1.39, 0.0])
        e, wr, d2 = _limb(sh, side, o + w(k, 4, 0.7), f + w(k + 1, 5, 0.55), b + w(k + 2, 6, 0.8), 0.29, 0.27)
        P.append(_prim(CAPSULE, M_FLAGARM if side == 1 else M_FABRIC, sh, e, 0.078))
        P.append(_prim(CAPSULE, M_FABRIC, e, wr, 0.068))
        P.append(_prim(TORUS, M_RING, wr, r=0.012, R=0.055) if False else _prim(SPHERE, M_RING, wr, r=0.058))
        P.append(_prim(CAPSULE, M_GLOVE, wr + d2 * 0.04, wr + d2 * 0.14, 0.052))
    # legs
    for side, (o, f, kn), k in ((1, lL, 0.6), (-1, lR, 2.3)):
        hp = np.array([side * 0.105, 0.86, 0.0])
        kj, an, d2 = _limb(hp, side, o + w(k, 3, 0.5), f + w(k + 1, 5, 0.45), kn + w(k + 2, 6, 0.6), 0.42, 0.40, knee=True)
        P.append(_prim(CAPSULE, M_FABRIC, hp, kj, 0.092))
        P.append(_prim(CAPSULE, M_FABRIC, kj, an, 0.078))
        toe = an + np.array([0, -0.04, 0.17])
        P.append(_prim(CAPSULE, M_BOOT, an + np.array([0, -0.02, -0.03]), toe, 0.072))
    arr = np.array(P)
    flag = np.zeros(8)
    for row in P:
        if row[1] == M_FLAGARM:
            flag[0:3] = row[2:5]; flag[3:6] = row[5:8]; flag[6] = row[8]
    return arr, flag


def spacecraft():
    P = [
        _prim(CAPSULE, M_GOLD, (-2.4, 0, 0), (1.6, 0, 0), 0.75),
        _prim(CAPSULE, M_CWHITE, (1.4, 0, 0), (2.9, 0, 0), 0.55),
        _prim(SPHERE, M_DARK, (3.2, 0, 0), r=0.35),
        _prim(RBOX, M_PANEL, (-0.6, 0, 3.1), (0.9, 0.03, 2.2), 0.02),
        _prim(RBOX, M_PANEL, (-0.6, 0, -3.1), (0.9, 0.03, 2.2), 0.02),
        _prim(CAPSULE, M_DARK, (-0.6, 0, -0.8), (-0.6, 0, 0.8), 0.08),
        _prim(CAPSULE, M_DARK, (-0.6, 0, 0.8), (-0.6, 0, 0.95), 0.12),
        _prim(CAPSULE, M_DARK, (-0.6, 0, -0.8), (-0.6, 0, -0.95), 0.12),
        _prim(CAPSULE, M_CWHITE, (0.2, 0.7, 0), (0.2, 1.4, 0), 0.06),
        _prim(SPHERE, M_CWHITE, (0.2, 1.55, 0), r=0.32),
        _prim(CAPSULE, M_DARK, (-2.6, 0, 0), (-3.1, 0, 0), 0.35),
    ]
    return np.array(P), np.zeros(8)


def test_body(stretch=0.0):
    """Simple elastic test body (five beads on a rod) for the tidal-force model."""
    sx = 1 + 1.6 * stretch
    sq = 1 / math.sqrt(sx)
    P = []
    xs = np.linspace(-0.9, 0.9, 5) * sx
    for i, x in enumerate(xs):
        P.append(_prim(SPHERE, M_MARK if i in (0, 4) else M_CERAMIC, (x, 0, 0), r=0.26 * sq))
    P.append(_prim(CAPSULE, M_CERAMIC, (xs[0], 0, 0), (xs[-1], 0, 0), 0.12 * sq))
    return np.array(P), np.zeros(8)


# ---------------------------------------------------------------- kernel
@nb.njit(**JIT)
def _sd(pr, k, px, py, pz):
    t = pr[k, 0]
    if t == 0:
        ax = pr[k, 2]; ay = pr[k, 3]; az = pr[k, 4]
        bx = pr[k, 5] - ax; by = pr[k, 6] - ay; bz = pr[k, 7] - az
        qx = px - ax; qy = py - ay; qz = pz - az
        h = clamp((qx * bx + qy * by + qz * bz) / (bx * bx + by * by + bz * bz + 1e-12), 0.0, 1.0)
        dx = qx - bx * h; dy = qy - by * h; dz = qz - bz * h
        return math.sqrt(dx * dx + dy * dy + dz * dz) - pr[k, 8]
    if t == 1:
        qx = abs(px - pr[k, 2]) - pr[k, 5]; qy = abs(py - pr[k, 3]) - pr[k, 6]; qz = abs(pz - pr[k, 4]) - pr[k, 7]
        mx = max(qx, 0.0); my = max(qy, 0.0); mz = max(qz, 0.0)
        return math.sqrt(mx * mx + my * my + mz * mz) + min(max(qx, max(qy, qz)), 0.0) - pr[k, 8]
    if t == 2:
        dx = px - pr[k, 2]; dy = py - pr[k, 3]; dz = pz - pr[k, 4]
        return math.sqrt(dx * dx + dy * dy + dz * dz) - pr[k, 8]
    dx = px - pr[k, 2]; dy = py - pr[k, 3]; dz = pz - pr[k, 4]
    q = math.sqrt(dx * dx + dz * dz) - pr[k, 9]
    return math.sqrt(q * q + dy * dy) - pr[k, 8]


@nb.njit(**JIT)
def _soft(m):
    return m == 0 or m == 4 or m == 5 or m == 11


@nb.njit(**JIT)
def _map(pr, idx, n, px, py, pz):
    d = 1e9; best = -1; dbest = 1e9
    for j in range(n):
        k = idx[j]
        dk = _sd(pr, k, px, py, pz)
        if dk < dbest:
            dbest = dk; best = k
        if _soft(int(pr[k, 1])) and d < 1e8:
            kk = 0.035
            h = clamp(0.5 + 0.5 * (dk - d) / kk, 0.0, 1.0)
            d = dk * (1 - h) + d * h - kk * h * (1 - h)
        else:
            d = min(d, dk)
    return d, best


@nb.njit(**JIT)
def _cull(pr, ox, oy, oz, dx, dy, dz, idx):
    n = 0; tmin = 1e9; tmax = -1.0
    for k in range(pr.shape[0]):
        cx = pr[k, 10] - ox; cy = pr[k, 11] - oy; cz = pr[k, 12] - oz
        b = cx * dx + cy * dy + cz * dz
        c2 = cx * cx + cy * cy + cz * cz - b * b
        R = pr[k, 13]
        if c2 < R * R:
            hh = math.sqrt(R * R - c2)
            if b + hh > 0:
                idx[n] = k; n += 1
                tmin = min(tmin, b - hh); tmax = max(tmax, b + hh)
    return n, max(tmin, 0.0), tmax


@nb.njit(**JIT)
def _sh_irr(sh, nx, ny, nz):
    c1 = 0.429043; c2 = 0.511664; c3 = 0.743125; c4 = 0.886227; c5 = 0.247708
    out = np.zeros(3)
    for c in range(3):
        L00 = sh[0, c]; L1m1 = sh[1, c]; L10 = sh[2, c]; L11 = sh[3, c]
        L2m2 = sh[4, c]; L2m1 = sh[5, c]; L20 = sh[6, c]; L21 = sh[7, c]; L22 = sh[8, c]
        out[c] = (c1 * L22 * (nx * nx - ny * ny) + c3 * L20 * nz * nz + c4 * L00 - c5 * L20
                  + 2 * c1 * (L2m2 * nx * ny + L21 * nx * nz + L2m1 * ny * nz)
                  + 2 * c2 * (L11 * nx + L1m1 * ny + L10 * nz))
    return out


@nb.njit(parallel=True, **JIT)
def env_samples(dirs, out, P, rtab, phinf, alph, sky, tex):
    for i in nb.prange(dirs.shape[0]):
        r, g, b, c = shade_dir(dirs[i, 0], dirs[i, 1], dirs[i, 2], P, rtab, phinf, alph, sky, tex)
        out[i, 0] = r; out[i, 1] = g; out[i, 2] = b


@nb.njit(parallel=True, **JIT)
def render_model(img, cam, Rcl, Mw, pos, scale, pr, flag, sh, key, P, rtab, phinf, alph, sky, tex,
                 bx0, bx1, by0, by1, look):
    """Composite one model over img. cam = [tanx, tany]; Rcl: local->camera rotation;
    Mw: local->world rotation; pos: model origin in camera space (m).
    key = [Lx,Ly,Lz (world), r,g,b]; look = [tint_r, tint_g, tint_b, dim, exposure_boost]."""
    H = img.shape[0]; W = img.shape[1]
    tx = cam[0]; ty = cam[1]
    # camera origin in local coords
    ox0 = -(Rcl[0, 0] * pos[0] + Rcl[1, 0] * pos[1] + Rcl[2, 0] * pos[2]) / scale
    oy0 = -(Rcl[0, 1] * pos[0] + Rcl[1, 1] * pos[1] + Rcl[2, 1] * pos[2]) / scale
    oz0 = -(Rcl[0, 2] * pos[0] + Rcl[1, 2] * pos[1] + Rcl[2, 2] * pos[2]) / scale
    # key light in local coords
    kx = Mw[0, 0] * key[0] + Mw[1, 0] * key[1] + Mw[2, 0] * key[2]
    ky = Mw[0, 1] * key[0] + Mw[1, 1] * key[1] + Mw[2, 1] * key[2]
    kz = Mw[0, 2] * key[0] + Mw[1, 2] * key[1] + Mw[2, 2] * key[2]
    for j in nb.prange(by0, by1):
        idx = np.zeros(64, np.int64)
        idx2 = np.zeros(64, np.int64)
        sy = (1 - 2 * (j + 0.5) / H) * ty
        for i in range(bx0, bx1):
            sx = (2 * (i + 0.5) / W - 1) * tx
            n0 = 1.0 / math.sqrt(sx * sx + sy * sy + 1)
            cx = sx * n0; cy = sy * n0; cz = n0
            dx = Rcl[0, 0] * cx + Rcl[1, 0] * cy + Rcl[2, 0] * cz
            dy = Rcl[0, 1] * cx + Rcl[1, 1] * cy + Rcl[2, 1] * cz
            dz = Rcl[0, 2] * cx + Rcl[1, 2] * cy + Rcl[2, 2] * cz
            n, t0, t1 = _cull(pr, ox0, oy0, oz0, dx, dy, dz, idx)
            if n == 0:
                continue
            t = t0; hit = False; best = -1
            pixw = 2 * tx / W / scale  # angular pixel size -> metres per unit distance
            mind = 1e9
            for s in range(110):
                px = ox0 + dx * t; py = oy0 + dy * t; pz = oz0 + dz * t
                d, best = _map(pr, idx, n, px, py, pz)
                cov = d / (pixw * t + 1e-9)
                if cov < mind:
                    mind = cov
                if d < 0.0004 + 0.25 * pixw * t:
                    hit = True
                    break
                t += d * 0.9
                if t > t1:
                    break
            alpha = 1.0 if hit else clamp(0.6 - mind, 0.0, 1.0)
            if alpha <= 0.0:
                continue
            px = ox0 + dx * t; py = oy0 + dy * t; pz = oz0 + dz * t
            e = 0.0015
            nx = _map(pr, idx, n, px + e, py, pz)[0] - _map(pr, idx, n, px - e, py, pz)[0]
            ny = _map(pr, idx, n, px, py + e, pz)[0] - _map(pr, idx, n, px, py - e, pz)[0]
            nz = _map(pr, idx, n, px, py, pz + e)[0] - _map(pr, idx, n, px, py, pz - e)[0]
            nn = 1.0 / (math.sqrt(nx * nx + ny * ny + nz * nz) + 1e-12)
            nx *= nn; ny *= nn; nz *= nn
            mat = int(pr[best, 1]) if best >= 0 else 0
            # world normal & view
            wnx = Mw[0, 0] * nx + Mw[0, 1] * ny + Mw[0, 2] * nz
            wny = Mw[1, 0] * nx + Mw[1, 1] * ny + Mw[1, 2] * nz
            wnz = Mw[2, 0] * nx + Mw[2, 1] * ny + Mw[2, 2] * nz
            vdx = Mw[0, 0] * dx + Mw[0, 1] * dy + Mw[0, 2] * dz
            vdy = Mw[1, 0] * dx + Mw[1, 1] * dy + Mw[1, 2] * dz
            vdz = Mw[2, 0] * dx + Mw[2, 1] * dy + Mw[2, 2] * dz
            ndv = -(nx * dx + ny * dy + nz * dz)
            # ambient occlusion
            ao = 1.0
            for a in range(1, 5):
                h = 0.02 * a * a
                dd = _map(pr, idx, n, px + nx * h, py + ny * h, pz + nz * h)[0]
                ao -= (h - dd) * (0.9 / a)
            ao = clamp(ao, 0.25, 1.0)
            # soft shadow towards key
            n2, s0, s1 = _cull(pr, px, py, pz, kx, ky, kz, idx2)
            sh_ = 1.0
            tt = 0.02
            for s in range(24):
                if tt > s1:
                    break
                dd = _map(pr, idx2, n2, px + kx * tt, py + ky * tt, pz + kz * tt)[0]
                sh_ = min(sh_, 10 * dd / tt)
                if sh_ < 0.02:
                    break
                tt += max(dd, 0.01)
            sh_ = clamp(sh_, 0.0, 1.0)
            ndl = nx * kx + ny * ky + nz * kz
            irr = _sh_irr(sh, wnx, wny, wnz)
            # material
            alb_r = 0.80; alb_g = 0.80; alb_b = 0.78; spec = 0.05; rough = 0.6; mirror = 0.0
            fab = vnoise3(px * 140, py * 140, pz * 140, 3) * 0.5 + vnoise3(px * 37, py * 37, pz * 37, 4) * 0.5
            scratch = smoothstep(0.80, 0.95, ridge3(px * 11, py * 11, pz * 11, 3, 9)) * 0.22
            grime = smoothstep(0.55, 0.85, fbm3(px * 6, py * 6, pz * 6, 3, 13)) * 0.12
            if mat == 0 or mat == 11:
                v = 0.80 - 0.05 * fab - scratch * 0.6 - grime
                alb_r = v; alb_g = v * 0.995; alb_b = v * 0.975; spec = 0.03
                # bellows rings on limbs
                if mat == 11:
                    ax = flag[0]; ay = flag[1]; az = flag[2]
                    bxx = flag[3] - ax; byy = flag[4] - ay; bzz = flag[5] - az
                    L = math.sqrt(bxx * bxx + byy * byy + bzz * bzz)
                    u = ((px - ax) * bxx + (py - ay) * byy + (pz - az) * bzz) / (L * L)
                    if u > 0.16 and u < 0.42 and nx > 0.45:
                        fu = (u - 0.16) / 0.26
                        fv = clamp((nz + 0.55) / 1.1, 0.0, 1.0)
                        if fu < 0.43 and fv > 0.5:
                            alb_r = 0.10; alb_g = 0.16; alb_b = 0.42
                            if (int(fu * 40) + int(fv * 20)) % 3 == 0:
                                alb_r = 0.85; alb_g = 0.85; alb_b = 0.85
                        else:
                            if int(fv * 13) % 2 == 0:
                                alb_r = 0.62; alb_g = 0.07; alb_b = 0.08
                            else:
                                alb_r = 0.85; alb_g = 0.84; alb_b = 0.82
            elif mat == 1:
                v = 0.86 - scratch - grime * 0.6
                alb_r = v; alb_g = v; alb_b = v * 0.985; spec = 0.35; rough = 0.25
                if abs(math.sin(py * 38.0)) > 0.985:
                    alb_r *= 0.55; alb_g *= 0.55; alb_b *= 0.55
            elif mat == 2:
                qx = px; qy = py - 1.625; qz = pz - 0.03
                if qz > 0.055 and qy > -0.085 and qy < 0.115 and abs(qx) < 0.15:
                    mirror = 1.0
                elif qz > 0.035 and qy > -0.105 and qy < 0.135 and abs(qx) < 0.165:
                    alb_r = 0.18; alb_g = 0.18; alb_b = 0.19; spec = 0.3; rough = 0.3
                else:
                    v = 0.88 - scratch * 0.8
                    alb_r = v; alb_g = v; alb_b = v; spec = 0.5; rough = 0.18
            elif mat == 3:
                alb_r = 0.45; alb_g = 0.46; alb_b = 0.48; spec = 0.6; rough = 0.3
            elif mat == 4:
                alb_r = 0.58; alb_g = 0.59; alb_b = 0.62; spec = 0.05
            elif mat == 5:
                alb_r = 0.70; alb_g = 0.70; alb_b = 0.70; spec = 0.08
            elif mat == 6:
                alb_r = 0.55; alb_g = 0.56; alb_b = 0.58; spec = 0.25
                if abs(math.sin(px * 70)) > 0.97:
                    alb_r = 0.75; alb_g = 0.15; alb_b = 0.1
            elif mat == 20:
                cr_ = vnoise3(px * 5, py * 5, pz * 5, 5) * 0.6 + vnoise3(px * 23, py * 23, pz * 23, 6) * 0.4
                alb_r = 0.50 + 0.25 * cr_; alb_g = 0.32 + 0.16 * cr_; alb_b = 0.08 + 0.04 * cr_
                spec = 0.9; rough = 0.12 + 0.5 * cr_
            elif mat == 21:
                alb_r = 0.82; alb_g = 0.82; alb_b = 0.82; spec = 0.3; rough = 0.3
            elif mat == 22:
                gx = abs(math.sin(px * 18)); gz = abs(math.sin(pz * 18))
                v = 0.06 if (gx > 0.96 or gz > 0.96) else 0.12
                alb_r = v * 0.6; alb_g = v * 0.8; alb_b = v * 2.2; spec = 0.9; rough = 0.15
            elif mat == 23:
                alb_r = 0.12; alb_g = 0.12; alb_b = 0.13; spec = 0.4; rough = 0.3
            elif mat == 30:
                alb_r = 0.86; alb_g = 0.86; alb_b = 0.88; spec = 0.4; rough = 0.2
            elif mat == 31:
                alb_r = 1.0; alb_g = 0.52; alb_b = 0.16; spec = 0.4; rough = 0.2
            if mirror > 0:
                # gold visor: reflect the real (lensed) environment
                dvn = vdx * wnx + vdy * wny + vdz * wnz
                rx = vdx - 2 * dvn * wnx; ry = vdy - 2 * dvn * wny; rz = vdz - 2 * dvn * wnz
                er, eg, eb, cap = shade_dir(rx, ry, rz, P, rtab, phinf, alph, sky, tex)
                fr = 0.82 + 0.18 * (1 - ndv) ** 5
                cr = er * 1.00 * fr + 0.02; cg = eg * 0.78 * fr + 0.015; cb = eb * 0.36 * fr + 0.01
                hv = max(0.0, -(rx * key[0] + ry * key[1] + rz * key[2]))
                hv = max(0.0, rx * key[0] + ry * key[1] + rz * key[2])
                spk = hv ** 300 * 6.0 * sh_
                cr += spk * key[3]; cg += spk * key[4] * 0.85; cb += spk * key[5] * 0.5
            else:
                wrap = clamp((ndl + 0.25) / 1.25, 0.0, 1.0)
                dif_r = (irr[0] * 2.4 / math.pi + 0.030) * ao + key[3] * wrap * sh_
                dif_g = (irr[1] * 2.4 / math.pi + 0.034) * ao + key[4] * wrap * sh_
                dif_b = (irr[2] * 2.4 / math.pi + 0.048) * ao + key[5] * wrap * sh_
                cr = alb_r * dif_r; cg = alb_g * dif_g; cb = alb_b * dif_b
                # specular (Blinn) from key + glossy env approximation
                hx = kx - dx; hy = ky - dy; hz = kz - dz
                hn = 1.0 / (math.sqrt(hx * hx + hy * hy + hz * hz) + 1e-9)
                ndh = max(0.0, (nx * hx + ny * hy + nz * hz) * hn)
                pw = 2.0 / (rough * rough + 1e-3)
                sp = spec * ndh ** pw * (pw + 2) / 8 * sh_ * max(ndl, 0.0)
                fres = spec * 0.5 * (1 - ndv) ** 4
                cr += sp * key[3] + fres * irr[0] / math.pi
                cg += sp * key[4] + fres * irr[1] / math.pi
                cb += sp * key[5] + fres * irr[2] / math.pi
                # sheen at grazing angles for fabric
                if mat == 0 or mat == 11:
                    sheen = (1 - ndv) ** 3 * 0.25
                    cr += sheen * irr[0] / math.pi; cg += sheen * irr[1] / math.pi; cb += sheen * irr[2] / math.pi
            # cinematic rim light where the environment light comes from behind
            if mirror == 0:
                back = max(0.0, vdx * key[0] + vdy * key[1] + vdz * key[2])
                rim = (1 - max(ndv, 0.0)) ** 2.2 * (0.35 + 0.65 * back) * 1.1
                cr += rim * key[3] * alb_r; cg += rim * key[4] * alb_g; cb += rim * key[5] * alb_b
            cr = cr * look[0] * look[3] * look[4]
            cg = cg * look[1] * look[3] * look[4]
            cb = cb * look[2] * look[3] * look[4]
            img[j, i, 0] = img[j, i, 0] * (1 - alpha) + cr * alpha
            img[j, i, 1] = img[j, i, 1] * (1 - alpha) + cg * alpha
            img[j, i, 2] = img[j, i, 2] * (1 - alpha) + cb * alpha


# ---------------------------------------------------------------- helpers
_SH_DIRS = None


def _sh_dirs():
    global _SH_DIRS
    if _SH_DIRS is None:
        nt, npph = 24, 48
        th = (np.arange(nt) + 0.5) / nt * math.pi
        ph = (np.arange(npph) + 0.5) / npph * 2 * math.pi
        T, F = np.meshgrid(th, ph, indexing="ij")
        d = np.stack([np.sin(T) * np.cos(F), np.sin(T) * np.sin(F), np.cos(T)], -1).reshape(-1, 3)
        w = (np.sin(T) * (math.pi / nt) * (2 * math.pi / npph)).reshape(-1)
        _SH_DIRS = (np.ascontiguousarray(d), w)
    return _SH_DIRS


def env_lighting(P, T, sky, tex):
    """SH9 irradiance coefficients + key light (direction, colour) from the environment."""
    d, w = _sh_dirs()
    col = np.zeros((d.shape[0], 3))
    env_samples(d, col, P, T.rtab, T.phinf, T.alph, sky, tex)
    col = np.minimum(col, 25.0)
    x, y, z = d[:, 0], d[:, 1], d[:, 2]
    Y = np.stack([0.282095 * np.ones_like(x), 0.488603 * y, 0.488603 * z, 0.488603 * x,
                  1.092548 * x * y, 1.092548 * y * z, 0.315392 * (3 * z * z - 1), 1.092548 * x * z,
                  0.546274 * (x * x - y * y)], 1)
    sh = (Y * w[:, None]).T @ col
    lum = col @ np.array([0.2126, 0.7152, 0.0722])
    wt = (lum ** 2) * w
    if wt.sum() > 1e-9:
        kd = (d * wt[:, None]).sum(0); kd /= np.linalg.norm(kd) + 1e-9
        kc = (col * wt[:, None]).sum(0) / wt.sum()
        # key intensity ~ irradiance from the brightest region
        top = lum > np.percentile(lum, 92)
        kc = kc / (np.max(kc) + 1e-9) * float(np.clip(np.sum(lum[top] * w[top]) * 6.0, 0.15, 1.9))
    else:
        kd = np.array([0, 0, 1.0]); kc = np.zeros(3)
    return np.ascontiguousarray(sh), np.array([*kd, *kc])
