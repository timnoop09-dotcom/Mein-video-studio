"""Schwarzschild black hole: exact light bending + thin accretion disk.

Units: G = c = M = 1 (event horizon r = 2, photon sphere r = 3, ISCO r = 6).

For a static camera at radius rc every light ray lies in a plane through the
black hole, so the bending depends on one number only: the angle alpha between
the ray and the direction to the hole. Per frame we integrate the photon orbit
equation  u'' = -u + 3u^2  (u = 1/r) for 8192 values of alpha and store r(phi).
Each pixel then needs only table lookups:
  * where (if anywhere) its ray crosses the disk plane (phi_d + k*pi),
  * where it ends up on the sky (phi_inf) or whether it is captured.
The disk is coloured by temperature, Doppler shift and gravitational redshift.
"""
import math, os
import numpy as np
import numba as nb
from .noise import JIT, fbm3, ridge3, clamp, smoothstep, hash3
from .sky import sky_sample, stars

NA = 8192
NPHI = 1024
PHIMAX = 4 * math.pi
KS = 4.2
RIN, ROUT = 6.0, 26.0
DT_R, DT_P = 384, 2048
LNR0, LNR1 = math.log(5.5), math.log(30.0)

# parameter vector layout
P_E1 = 0; P_RC = 3; P_AC = 4; P_T = 5; P_DISK = 6; P_DSPD = 7; P_SKYROT = 8; P_PIX = 9
P_INT = 10; P_THV = 11; P_STAR = 12; P_SKYB = 13; P_BH = 14; P_EXPO = 15
NP = 20


@nb.njit(**JIT)
def alpha_crit(rc):
    s = 3 * math.sqrt(3.0) / rc * math.sqrt(max(1 - 2 / rc, 0.0))
    s = min(s, 1.0)
    a = math.asin(s)
    return a if rc >= 3 else math.pi - a


@nb.njit(**JIT)
def alpha_of_s(s, ac):
    x = 2 * s - 1
    if x < 0:
        return ac - ac * math.sinh(KS * -x) / math.sinh(KS)
    return ac + (math.pi - ac) * math.sinh(KS * x) / math.sinh(KS)


@nb.njit(**JIT)
def s_of_alpha(a, ac):
    if a < ac:
        x = -math.asinh((ac - a) / ac * math.sinh(KS)) / KS
    else:
        x = math.asinh((a - ac) / (math.pi - ac) * math.sinh(KS)) / KS
    return (x + 1) * 0.5


@nb.njit(parallel=True, **JIT)
def build_table(rc, ac, rtab, phinf, alph):
    u0 = 1.0 / rc
    dpg = PHIMAX / (NPHI - 1)
    sub = 8
    h = dpg / sub
    for i in nb.prange(NA):
        a = alpha_of_s(i / (NA - 1), ac)
        a = min(max(a, 1e-5), math.pi - 1e-5)
        alph[i] = a
        u = u0
        up = u0 * math.sqrt(max(1 - 2 * u0, 1e-9)) / math.tan(a)
        rtab[i, 0] = rc
        status = 0
        phi = 0.0
        pinf = -1e9
        for k in range(1, NPHI):
            if status == 0:
                for j in range(sub):
                    uprev = u
                    k1u = up; k1p = -u + 3 * u * u
                    u2 = u + 0.5 * h * k1u; p2 = up + 0.5 * h * k1p
                    k2u = p2; k2p = -u2 + 3 * u2 * u2
                    u3 = u + 0.5 * h * k2u; p3 = up + 0.5 * h * k2p
                    k3u = p3; k3p = -u3 + 3 * u3 * u3
                    u4 = u + h * k3u; p4 = up + h * k3p
                    k4u = p4; k4p = -u4 + 3 * u4 * u4
                    u = u + h / 6 * (k1u + 2 * k2u + 2 * k3u + k4u)
                    up = up + h / 6 * (k1p + 2 * k2p + 2 * k3p + k4p)
                    phi += h
                    if u >= 0.5:
                        status = 1
                        break
                    if u <= 0:
                        pinf = phi - h + h * uprev / (uprev - u)
                        status = 2
                        break
            if status == 0:
                rtab[i, k] = 1.0 / u
            elif status == 1:
                rtab[i, k] = -1.0
            else:
                rtab[i, k] = 1e9
        phinf[i] = pinf


class Tables:
    def __init__(self):
        self.rtab = np.zeros((NA, NPHI), np.float32)
        self.phinf = np.zeros(NA, np.float64)
        self.alph = np.zeros(NA, np.float64)
        self.rc = None

    def update(self, rc):
        rc = float(max(rc, 2.05))
        if self.rc is not None and abs(self.rc - rc) < 1e-9:
            return
        self.rc = rc
        self.ac = alpha_crit(rc)
        build_table(rc, self.ac, self.rtab, self.phinf, self.alph)


def build_disk_tex(cache_dir):
    path = os.path.join(cache_dir, "disk.npy")
    if os.path.exists(path):
        return np.load(path)
    tex = np.zeros((DT_R, DT_P), np.float32)
    _disk_tex(tex)
    np.save(path, tex)
    return tex


@nb.njit(parallel=True, **JIT)
def _disk_tex(tex):
    for i in nb.prange(DT_R):
        lr = i / DT_R
        for j in range(DT_P):
            p = j / DT_P * 2 * math.pi
            c = math.cos(p); s = math.sin(p)
            streak = fbm3(c * 2.5, s * 2.5, lr * 34.0, 6, 5)
            clump = fbm3(c * 7.0, s * 7.0, lr * 16.0, 6, 15)
            fil = ridge3(c * 4.0, s * 4.0, lr * 48.0, 5, 25)
            v = 0.35 + 0.9 * streak * streak + 0.7 * clump * clump + 0.25 * fil * clump
            gaps = smoothstep(0.30, 0.65, fbm3(c * 1.6, s * 1.6, lr * 12.0, 4, 35))
            tex[i, j] = v * (0.40 + 0.60 * gaps)


@nb.njit(**JIT)
def disk_tex_at(tex, r, psi):
    x = (math.log(r) - LNR0) / (LNR1 - LNR0) * DT_R
    y = (psi / (2 * math.pi)) % 1.0 * DT_P
    x = min(max(x, 0.0), DT_R - 1.001)
    i0 = int(x); fx = x - i0
    j0 = int(y) % DT_P; j1 = (j0 + 1) % DT_P; fy = y - math.floor(y)
    return (tex[i0, j0] * (1 - fy) + tex[i0, j1] * fy) * (1 - fx) + (tex[i0 + 1, j0] * (1 - fy) + tex[i0 + 1, j1] * fy) * fx


@nb.njit(**JIT)
def temp_color(t):
    """Observed temperature (normalised) -> colour. deep red > orange > gold > white > blue."""
    if t < 0.35:
        k = t / 0.35
        return 0.50 + 0.50 * k, 0.05 + 0.27 * k, 0.01 + 0.04 * k
    if t < 0.62:
        k = (t - 0.35) / 0.27
        return 1.0, 0.32 + 0.30 * k, 0.05 + 0.17 * k
    if t < 0.85:
        k = (t - 0.62) / 0.23
        return 1.0, 0.62 + 0.28 * k, 0.22 + 0.48 * k
    if t < 1.05:
        k = (t - 0.85) / 0.20
        return 1.0 - 0.22 * k, 0.90 - 0.04 * k, 0.70 + 0.30 * k
    k = min((t - 1.05) / 0.45, 1.0)
    return 0.78 - 0.33 * k, 0.86 - 0.20 * k, 1.0


@nb.njit(**JIT)
def disk_emit(tex, r, psi, ndx, ndy, ndz, px, py, P):
    """Emission (rgb) and opacity of the disk at radius r / azimuth psi.
    (ndx,ndy,ndz) = photon direction (towards camera), (px,py) = position in disk plane."""
    t = P[P_T] * P[P_DSPD]
    omega = 15.0 * r ** -1.5
    period = 7.0
    ph1 = (t % period); ph2 = ((t + period * 0.5) % period)
    w1 = 1 - abs(ph1 / period * 2 - 1)
    d1 = disk_tex_at(tex, r, psi - omega * ph1 + 1.3 * math.floor(t / period))
    d2 = disk_tex_at(tex, r, psi - omega * ph2 + 2.7 * math.floor((t + period * 0.5) / period))
    dens = d1 * w1 + d2 * (1 - w1)
    # temperature profile (Novikov-Thorne like), normalised
    x = RIN / r
    T = (x ** 0.75) * (max(1 - math.sqrt(x), 0.0) ** 0.25) / 0.488
    # Doppler + gravitational shift
    beta = min(math.sqrt(1.0 / (r - 2.0)), 0.75)
    vx = -py / r; vy = px / r
    cth = vx * ndx + vy * ndy
    gam = 1.0 / math.sqrt(1 - beta * beta)
    g = math.sqrt(1 - 2.0 / r) / (gam * (1 - beta * cth)) / math.sqrt(max(1 - 2.0 / P[P_RC], 0.02))
    g = 1.0 + (g - 1.0) * 0.75
    g = clamp(g, 0.25, 2.6)
    tobs = T * g * 0.80
    cr, cg, cb = temp_color(tobs)
    I = (T ** 2.3) * (g ** 3.2) * dens * 1.0 * P[P_DISK]
    edge = smoothstep(RIN, RIN + 0.8, r) * (1 - smoothstep(ROUT * 0.62, ROUT, r))
    a = clamp((0.30 + 0.7 * dens) * edge, 0.0, 0.97)
    a = 1 - (1 - a) ** (1.0 / max(abs(ndz), 0.06))  # thicker when seen edge-on
    return cr * I * edge, cg * I * edge, cb * I * edge, a


@nb.njit(**JIT)
def table_r(rtab, i0, wi, phi):
    fp = phi / PHIMAX * (NPHI - 1)
    k0 = int(fp)
    if k0 >= NPHI - 1:
        return 1e9, 0.0
    wk = fp - k0
    a0 = rtab[i0, k0]; a1 = rtab[i0, k0 + 1]
    b0 = rtab[i0 + 1, k0]; b1 = rtab[i0 + 1, k0 + 1]
    if a0 < 0 or a1 < 0 or b0 < 0 or b1 < 0:
        return -1.0, 0.0
    r = (a0 * (1 - wk) + a1 * wk) * (1 - wi) + (b0 * (1 - wk) + b1 * wk) * wi
    drdphi = ((a1 - a0) * (1 - wi) + (b1 - b0) * wi) / (PHIMAX / (NPHI - 1))
    return r, drdphi


@nb.njit(**JIT)
def sky_dir(sky, dx, dy, dz, pix, mag, P):
    rot = P[P_SKYROT]
    c = math.cos(rot); s = math.sin(rot)
    x = c * dx - s * dy; y = s * dx + c * dy
    r, g, b, dens = sky_sample(sky, x, y, dz)
    sr, sg, sb = stars(x, y, dz, pix, mag, dens)
    k = P[P_STAR]; kb = P[P_SKYB]
    return r * kb + sr * k, g * kb + sg * k, b * kb + sb * k


@nb.njit(**JIT)
def shade_dir(dx, dy, dz, P, rtab, phinf, alph, sky, tex):
    """Colour seen along world direction d from the camera. Returns r,g,b,captured."""
    pix = P[P_PIX]
    if P[P_BH] < 0.5:
        r, g, b = sky_dir(sky, dx, dy, dz, pix, 1.0, P)
        return r, g, b, 0.0
    e1x = P[P_E1]; e1y = P[P_E1 + 1]; e1z = P[P_E1 + 2]
    ac = P[P_AC]
    ca = -(dx * e1x + dy * e1y + dz * e1z)
    ca = clamp(ca, -1.0, 1.0)
    alpha = math.acos(ca)
    # in-plane unit vector e2 (perpendicular to e1, towards the ray)
    qx = dx + ca * e1x; qy = dy + ca * e1y; qz = dz + ca * e1z
    qn = math.sqrt(qx * qx + qy * qy + qz * qz)
    if qn < 1e-9:
        qx = -e1y; qy = e1x; qz = 0.0
        qn = math.sqrt(qx * qx + qy * qy) + 1e-12
    e2x = qx / qn; e2y = qy / qn; e2z = qz / qn
    boost = 1.0
    interior = P[P_INT]
    if interior > 0.0:
        theta = math.pi - alpha  # angle from the outward direction
        thv = P[P_THV] * (1 - 0.93 * interior)
        if theta > thv:
            gl = math.exp(-(theta - thv) / 0.09) * 0.05 * interior
            return gl * 0.55, gl * 0.6, gl * 1.0, 1.0
        alpha = math.pi - theta / thv * P[P_THV]
        alpha = max(alpha, ac + 1e-4)
        boost = 1.0 + 1.4 * interior * (theta / thv) ** 4
    s = s_of_alpha(alpha, ac)
    fi = s * (NA - 1)
    i0 = min(int(fi), NA - 2)
    wi = fi - i0
    # disk crossings
    cr = 0.0; cg = 0.0; cb = 0.0; acc = 0.0
    if P[P_DISK] > 0.0:
        phid = math.atan2(-e1z, e2z)
        if phid < 0:
            phid += math.pi
        if phid < 2e-3:
            phid += math.pi
        phi = phid
        for k in range(4):
            if phi >= PHIMAX or acc > 0.985:
                break
            r, drdp = table_r(rtab, i0, wi, phi)
            if r < 0 or r > 1e8:
                break
            if r > RIN and r < ROUT:
                cp = math.cos(phi); sp = math.sin(phi)
                px = r * (cp * e1x + sp * e2x); py = r * (cp * e1y + sp * e2y)
                # backwards-traced tangent; photon travels the other way
                tx = drdp * (cp * e1x + sp * e2x) + r * (-sp * e1x + cp * e2x)
                ty = drdp * (cp * e1y + sp * e2y) + r * (-sp * e1y + cp * e2y)
                tz = drdp * (cp * e1z + sp * e2z) + r * (-sp * e1z + cp * e2z)
                tn = math.sqrt(tx * tx + ty * ty + tz * tz) + 1e-12
                psi = math.atan2(py, px)
                er, eg, eb, ea = disk_emit(tex, r, psi, -tx / tn, -ty / tn, -tz / tn, px, py, P)
                w = (1 - acc)
                cr += w * er; cg += w * eg; cb += w * eb
                acc += w * ea
            phi += math.pi
    pa = phinf[i0]; pb = phinf[i0 + 1]
    na = pa < -1e8; nb_ = pb < -1e8
    if na or nb_:
        if (wi < 0.5 and na) or (wi >= 0.5 and nb_) or (na and nb_):
            return cr * boost, cg * boost, cb * boost, 1.0
        pf = pb if na else pa
        mag = 6.0
    else:
        pf = pa * (1 - wi) + pb * wi
        da = alph[i0 + 1] - alph[i0]
        radial = abs(pb - pa) / max(da, 1e-12)
        sa = max(math.sin(alpha), 1e-4)
        tang = abs(math.sin(pf)) / sa
        mag = max(1.0, math.sqrt(max(radial, 1e-6) * max(tang, 1e-6)))
        mag = min(mag, 30.0)
    cpf = math.cos(pf); spf = math.sin(pf)
    ox = cpf * e1x + spf * e2x; oy = cpf * e1y + spf * e2y; oz = cpf * e1z + spf * e2z
    br, bg, bb = sky_dir(sky, ox, oy, oz, pix, mag, P)
    w = 1 - acc
    return (cr + w * br) * boost, (cg + w * bg) * boost, (cb + w * bb) * boost, 0.0


@nb.njit(parallel=True, **JIT)
def render_bh(img, cam, P, rtab, phinf, alph, sky, tex, x0, x1):
    """cam = [fx,fy,fz, rx,ry,rz, ux,uy,uz, tanx, tany]. Renders columns [x0,x1) of img."""
    H = img.shape[0]; W = img.shape[1]
    fx = cam[0]; fy = cam[1]; fz = cam[2]
    rx = cam[3]; ry = cam[4]; rz = cam[5]
    ux = cam[6]; uy = cam[7]; uz = cam[8]
    tx = cam[9]; ty = cam[10]
    for j in nb.prange(H):
        sy = (1 - 2 * (j + 0.5) / H) * ty
        for i in range(x0, x1):
            sx = (2 * (i + 0.5) / W - 1) * tx
            dx = fx + sx * rx + sy * ux
            dy = fy + sx * ry + sy * uy
            dz = fz + sx * rz + sy * uz
            n = 1.0 / math.sqrt(dx * dx + dy * dy + dz * dz)
            r, g, b, cap = shade_dir(dx * n, dy * n, dz * n, P, rtab, phinf, alph, sky, tex)
            img[j, i, 0] = r; img[j, i, 1] = g; img[j, i, 2] = b
