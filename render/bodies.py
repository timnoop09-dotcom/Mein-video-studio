"""Other celestial bodies and abstract visualisations (numba per-pixel kernels):
red supergiant + core collapse + supernova shell, Sun & Earth, spiral galaxy,
and the illustrative 'limits of physics' imagery for chapter 7."""
import math
import numpy as np
import numba as nb
from .noise import JIT, vnoise3, fbm3, ridge3, clamp, smoothstep, hash3
from .blackhole import sky_dir, temp_color


@nb.njit(**JIT)
def _ray(cam, W, H, i, j):
    sx = (2 * (i + 0.5) / W - 1) * cam[9]
    sy = (1 - 2 * (j + 0.5) / H) * cam[10]
    dx = cam[0] + sx * cam[3] + sy * cam[6]
    dy = cam[1] + sx * cam[4] + sy * cam[7]
    dz = cam[2] + sx * cam[5] + sy * cam[8]
    n = 1.0 / math.sqrt(dx * dx + dy * dy + dz * dz)
    return dx * n, dy * n, dz * n


# ------------------------------------------------------------------ star
@nb.njit(parallel=True, **JIT)
def render_star(img, cam, o, R, t, instab, flash, shell, P, sky):
    """Red supergiant of radius R at the origin seen from o.
    instab 0..1 boils the surface; flash adds the core-collapse light;
    shell = [radius, brightness, age] of the supernova blast (radius 0 = none)."""
    H = img.shape[0]; W = img.shape[1]
    ox = o[0]; oy = o[1]; oz = o[2]
    for j in nb.prange(H):
        for i in range(W):
            dx, dy, dz = _ray(cam, W, H, i, j)
            br, bg, bb = sky_dir(sky, dx, dy, dz, P[9], 1.0, P)
            b = ox * dx + oy * dy + oz * dz
            c = ox * ox + oy * oy + oz * oz
            d2 = c - b * b
            dmin = math.sqrt(max(d2, 0.0))
            r_ = 0.0; g_ = 0.0; b_ = 0.0
            if R > 0:
                if d2 < R * R and b < 0:
                    tt = -b - math.sqrt(R * R - d2)
                    px = (ox + dx * tt) / R; py = (oy + dy * tt) / R; pz = (oz + dz * tt) / R
                    mu = clamp(-(px * dx + py * dy + pz * dz), 0.0, 1.0)
                    # slow rotation
                    ca = math.cos(t * 0.04); sa = math.sin(t * 0.04)
                    qx = ca * px - sa * py; qy = sa * px + ca * py; qz = pz
                    gran = fbm3(qx * 5 + t * 0.03, qy * 5, qz * 5 + t * 0.02, 6, 3)
                    cells = ridge3(qx * 11, qy * 11 - t * 0.05, qz * 11, 4, 7)
                    spots = smoothstep(0.55, 0.8, fbm3(qx * 2.2, qy * 2.2 + t * 0.08 * instab, qz * 2.2, 4, 11))
                    T = 0.30 + 0.20 * gran + 0.12 * cells - 0.20 * spots * (0.3 + instab) \
                        + 0.10 * instab * (fbm3(qx * 9, qy * 9, qz * 9 + t * 1.5, 3, 19) - 0.5)
                    limb = 0.35 + 0.65 * mu ** 0.55
                    cr, cg, cb = temp_color(T)
                    I = 0.55 * limb * (T / 0.42) ** 3.0
                    r_ += cr * I; g_ += cg * I; b_ += cb * I
                else:
                    h = (dmin - R) / R
                    if b < 0 and h > 0:
                        ang = math.atan2((oy + dy * -b), (ox + dx * -b))
                        fl = fbm3(math.cos(ang) * 3, math.sin(ang) * 3, t * 0.12, 4, 31)
                        prom = smoothstep(0.5, 0.8, fl) * math.exp(-h / (0.05 + 0.08 * fl)) * (1.2 + 2.5 * instab)
                        glow = math.exp(-h / 0.22) * 0.18 + math.exp(-h / 0.035) * 0.35
                        r_ += (glow + prom) * 0.8; g_ += (glow * 0.32 + prom * 0.25); b_ += (glow * 0.08 + prom * 0.05)
            if flash > 0 and b < 0:
                f = flash * (math.exp(-dmin / 0.15) * 30 + math.exp(-dmin / 0.8) * 3 + math.exp(-dmin / 3.0) * 0.35)
                r_ += f * 0.85; g_ += f * 0.9; b_ += f * 1.0
            if shell[0] > 0 and b < 0:
                Rs = shell[0]; Ri = Rs * 0.78
                if dmin < Rs:
                    L = 2 * (math.sqrt(Rs * Rs - dmin * dmin) - math.sqrt(max(Ri * Ri - dmin * dmin, 0.0)))
                    px = ox + dx * -b; py = oy + dy * -b; pz = oz + dz * -b
                    nn = 1.0 / (math.sqrt(px * px + py * py + pz * pz) + 1e-9)
                    ux = px * nn; uy = py * nn; uz = pz * nn
                    q = dmin / Rs
                    fil = ridge3(ux * 4 + q * 3, uy * 4, uz * 4 + shell[2] * 0.05, 5, 41)
                    blob = fbm3(ux * 3, uy * 3 + q * 2, uz * 3, 4, 43)
                    dens = (0.25 + 1.4 * fil * fil * blob) * L / Rs
                    tcol = 0.55 + 0.6 * (1 - q) * (1 - q) - 0.25 * fil
                    cr, cg, cb = temp_color(tcol)
                    k = shell[1] * dens
                    r_ += cr * k; g_ += cg * k; b_ += cb * k
            img[j, i, 0] = br + r_; img[j, i, 1] = bg + g_; img[j, i, 2] = bb + b_


# ------------------------------------------------------------------ sun & earth
@nb.njit(**JIT)
def _earth_surface(qx, qy, qz, frost):
    land = fbm3(qx * 2.2 + 5, qy * 2.2, qz * 2.2, 7, 51)
    h = land - 0.56
    ice = smoothstep(0.78, 0.9, abs(qz))
    if h > 0:
        dry = fbm3(qx * 6, qy * 6, qz * 6, 4, 53)
        r = 0.10 + 0.20 * dry; g = 0.13 + 0.10 * dry; b = 0.06 + 0.04 * dry
        isl = 1.0
    else:
        k = clamp(-h * 6, 0.0, 1.0)
        r = 0.01; g = 0.05 + 0.04 * (1 - k); b = 0.16 + 0.10 * (1 - k)
        isl = 0.0
    ice = max(ice, frost)
    r = r * (1 - ice) + 0.85 * ice; g = g * (1 - ice) + 0.9 * ice; b = b * (1 - ice) + 0.97 * ice
    return r, g, b, isl, h


@nb.njit(parallel=True, **JIT)
def render_solar(img, cam, o, sunR, sunI, earth, earthR, light, bh_on, t, P, sky):
    """Sun at the origin (radius sunR, brightness sunI) or a tiny black hole (bh_on),
    Earth at position earth (radius earthR) lit with strength `light`."""
    H = img.shape[0]; W = img.shape[1]
    ox = o[0]; oy = o[1]; oz = o[2]
    for j in nb.prange(H):
        for i in range(W):
            dx, dy, dz = _ray(cam, W, H, i, j)
            r_, g_, b_ = sky_dir(sky, dx, dy, dz, P[9], 1.0, P)
            b = ox * dx + oy * dy + oz * dz
            d2 = ox * ox + oy * oy + oz * oz - b * b
            dmin = math.sqrt(max(d2, 0.0))
            # earth
            ex = earth[0] - ox; ey = earth[1] - oy; ez = earth[2] - oz
            be = ex * dx + ey * dy + ez * dz
            de2 = ex * ex + ey * ey + ez * ez - be * be
            hit_e = de2 < earthR * earthR and be > 0
            te = be - math.sqrt(max(earthR * earthR - de2, 0.0))
            ts = -b - math.sqrt(max(sunR * sunR - d2, 0.0))
            if sunR > 0 and d2 < sunR * sunR and b < 0 and (not hit_e or ts < te):
                px = (ox + dx * ts) / sunR; py = (oy + dy * ts) / sunR; pz = (oz + dz * ts) / sunR
                mu = clamp(-(px * dx + py * dy + pz * dz), 0.0, 1.0)
                gr = fbm3(px * 9 + t * 0.05, py * 9, pz * 9, 5, 61)
                I = sunI * (0.45 + 0.55 * mu ** 0.5) * (0.85 + 0.3 * gr)
                r_ = 1.0 * I; g_ = 0.78 * I; b_ = 0.48 * I
            elif b < 0 and sunR > 0:
                h = (dmin - sunR) / sunR
                gl = sunI * (math.exp(-h / 0.3) * 0.25 + math.exp(-h / 0.05) * 0.5)
                r_ += gl; g_ += gl * 0.7; b_ += gl * 0.4
            if bh_on > 0 and b < 0:
                rr = dmin / 0.05
                ring = math.exp(-((rr - 1.0) / 0.12) ** 2) * 1.2 * bh_on
                if rr < 1.0:
                    r_ *= (1 - bh_on); g_ *= (1 - bh_on); b_ *= (1 - bh_on)
                r_ += ring * 1.0; g_ += ring * 0.6; b_ += ring * 0.3
            if hit_e:
                px = (ex - dx * -te) ; px = (dx * te - ex) / earthR
                py = (dy * te - ey) / earthR; pz = (dz * te - ez) / earthR
                ca = math.cos(t * 0.25); sa = math.sin(t * 0.25)
                qx = ca * px - sa * py; qy = sa * px + ca * py; qz = pz
                sr, sg, sb, isl, hh = _earth_surface(qx, qy, qz, 0.0)
                lx = -earth[0]; ly = -earth[1]; lz = -earth[2]
                ln = 1.0 / math.sqrt(lx * lx + ly * ly + lz * lz)
                ndl = max(0.0, (px * lx + py * ly + pz * lz) * ln)
                cl = smoothstep(0.5, 0.75, fbm3(qx * 4 + t * 0.02, qy * 4, qz * 4, 5, 71))
                sr = sr * (1 - cl) + 0.9 * cl; sg = sg * (1 - cl) + 0.92 * cl; sb = sb * (1 - cl) + 0.95 * cl
                k = ndl * light * 1.6 + 0.012
                r_ = sr * k; g_ = sg * k; b_ = sb * k
                mu = clamp(-(px * dx + py * dy + pz * dz), 0.0, 1.0)
                atm = (1 - mu) ** 3 * (0.15 + ndl) * light
                r_ += atm * 0.25; g_ += atm * 0.5; b_ += atm * 1.1
            img[j, i, 0] = r_; img[j, i, 1] = g_; img[j, i, 2] = b_


@nb.njit(parallel=True, **JIT)
def render_earth(img, cam, o, light, frost, t, P, sky, cities=1.0):
    """Earth (radius 1) close up: sunlight fades, city lights appear, then frost."""
    H = img.shape[0]; W = img.shape[1]
    ox = o[0]; oy = o[1]; oz = o[2]
    lx = 0.75; ly = -0.55; lz = 0.25
    ln = 1.0 / math.sqrt(lx * lx + ly * ly + lz * lz); lx *= ln; ly *= ln; lz *= ln
    for j in nb.prange(H):
        for i in range(W):
            dx, dy, dz = _ray(cam, W, H, i, j)
            r_, g_, b_ = sky_dir(sky, dx, dy, dz, P[9], 1.0, P)
            b = ox * dx + oy * dy + oz * dz
            d2 = ox * ox + oy * oy + oz * oz - b * b
            dmin = math.sqrt(max(d2, 0.0))
            if d2 < 1.0 and b < 0:
                tt = -b - math.sqrt(1.0 - d2)
                px = ox + dx * tt; py = oy + dy * tt; pz = oz + dz * tt
                ca = math.cos(t * 0.06); sa = math.sin(t * 0.06)
                qx = ca * px - sa * py; qy = sa * px + ca * py; qz = pz
                sr, sg, sb, isl, hh = _earth_surface(qx, qy, qz, frost * smoothstep(0.0, 1.0, 1.2 - abs(qz) * 0.3))
                cl = smoothstep(0.52, 0.78, fbm3(qx * 3.5 + t * 0.01, qy * 3.5, qz * 3.5, 6, 71))
                ccl = cl * (1 - 0.6 * frost)
                sr = sr * (1 - ccl) + 0.92 * ccl; sg = sg * (1 - ccl) + 0.93 * ccl; sb = sb * (1 - ccl) + 0.96 * ccl
                ndl = px * lx + py * ly + pz * lz
                day = max(ndl, 0.0) * light * 1.7
                star = 0.010 + 0.02 * frost
                r_ = sr * (day + star * 0.8); g_ = sg * (day + star * 0.9); b_ = sb * (day + star * 1.3)
                mu = clamp(-(px * dx + py * dy + pz * dz), 0.0, 1.0)
                # specular glint on oceans
                if isl < 0.5 and light > 0:
                    hx = lx - dx; hy = ly - dy; hz = lz - dz
                    hn = 1.0 / math.sqrt(hx * hx + hy * hy + hz * hz)
                    sp = max(0.0, (px * hx + py * hy + pz * hz) * hn) ** 900 * 1.2 * light * (1 - cl)
                    r_ += sp; g_ += sp * 0.9; b_ += sp * 0.8
                # city lights on the night side (the lights of a world that has lost its Sun)
                if isl > 0.5:
                    night = (1 - smoothstep(-0.1, 0.15, ndl * light)) * (1 - frost * 0.7)
                    c1 = hash3(int(qx * 260) + 999, int(qy * 260) + 999, int(qz * 260) + 999, 81)
                    c2 = fbm3(qx * 14, qy * 14, qz * 14, 3, 83)
                    city = smoothstep(0.93, 1.0, c1) * smoothstep(0.45, 0.7, c2) * night * (1 - cl * 0.8)
                    city *= cities
                    r_ += city * 2.2; g_ += city * 1.5; b_ += city * 0.6
                atm = (1 - mu) ** 3 * (0.08 + max(ndl, 0.0) * light)
                r_ += atm * 0.22; g_ += atm * 0.45; b_ += atm * 1.0
            elif b < 0 and dmin < 1.06:
                h = (dmin - 1.0) / 0.06
                lit = light * 0.8 + 0.05
                gl = (1 - h) ** 2 * lit * 0.5
                r_ += gl * 0.25; g_ += gl * 0.5; b_ += gl * 1.0
            img[j, i, 0] = r_; img[j, i, 1] = g_; img[j, i, 2] = b_


# ------------------------------------------------------------------ galaxy
@nb.njit(parallel=True, **JIT)
def render_galaxy(img, cam, o, t, P, sky):
    """Spiral galaxy in the plane z = 0 (radius ~1) with its central black hole."""
    H = img.shape[0]; W = img.shape[1]
    ox = o[0]; oy = o[1]; oz = o[2]
    for j in nb.prange(H):
        for i in range(W):
            dx, dy, dz = _ray(cam, W, H, i, j)
            r_, g_, b_ = sky_dir(sky, dx, dy, dz, P[9], 1.0, P)
            # bulge (integrated Gaussian along the ray)
            b = ox * dx + oy * dy + oz * dz
            d2 = ox * ox + oy * oy + oz * oz - b * b
            bul = (math.exp(-d2 / 0.012) * 1.6 + math.exp(-d2 / 0.0008) * 3.0 + math.exp(-d2 / 0.00002) * 6.0) * min(1.0, 0.25 + math.sqrt(ox * ox + oy * oy + oz * oz))
            dust_t = 1.0
            em_r = 0.0; em_g = 0.0; em_b = 0.0
            if abs(dz) > 1e-6:
                tt = -oz / dz
                if tt > 0:
                    px = ox + dx * tt; py = oy + dy * tt
                    r = math.sqrt(px * px + py * py)
                    if r < 1.6:
                        th = math.atan2(py, px) - t * 0.01
                        lr = math.log(r + 1e-4)
                        arm = 0.5 + 0.5 * math.cos(2 * th - 3.6 * lr)
                        arm2 = 0.5 + 0.5 * math.cos(2 * th - 3.6 * lr - 0.55)
                        n1 = fbm3(px * 9, py * 9, 0.5, 6, 91)
                        n2 = fbm3(px * 30, py * 30, 1.5, 4, 93)
                        prof = math.exp(-r / 0.32) * smoothstep(1.4, 0.7, r)
                        dens = prof * (0.25 + 1.8 * arm ** 4 * (0.4 + n1)) * (0.7 + 0.6 * n2)
                        dust = smoothstep(0.62, 0.95, arm2) * smoothstep(0.4, 0.75, n1) * prof * 4.0
                        dust_t = 1 - clamp(dust, 0.0, 0.85)
                        hii = smoothstep(0.92, 1.0, hash3(int(px * 220) + 5000, int(py * 220) + 5000, 3, 95)) * arm ** 3 * prof * 3
                        cl = smoothstep(0.97, 1.0, hash3(int(px * 500) + 9000, int(py * 500) + 9000, 5, 97)) * prof * 4
                        warm = math.exp(-r / 0.25)
                        em_r = dens * (0.55 + 0.45 * warm) * 1.4 + hii * 1.0 + cl * 0.8
                        em_g = dens * (0.62 + 0.30 * warm) * 1.4 + hii * 0.35 + cl * 0.85
                        em_b = dens * (0.95 - 0.35 * warm) * 1.4 + hii * 0.6 + cl * 1.0
                        r_ *= dust_t; g_ *= dust_t; b_ *= dust_t
            r_ += em_r * dust_t + bul * 1.0 * (0.6 + 0.4 * dust_t)
            g_ += em_g * dust_t + bul * 0.82 * (0.6 + 0.4 * dust_t)
            b_ += em_b * dust_t + bul * 0.6 * (0.6 + 0.4 * dust_t)
            img[j, i, 0] = r_; img[j, i, 1] = g_; img[j, i, 2] = b_


# ------------------------------------------------------------------ abstract (chapter 7)
@nb.njit(parallel=True, **JIT)
def render_abstract(img, mode, t, k):
    """mode 0 theories (smooth spacetime | quantum foam), 1 core, 2 tunnel, 3 bubble.
    k = 0..1 progress within the shot."""
    H = img.shape[0]; W = img.shape[1]
    asp = W / H
    for j in nb.prange(H):
        for i in range(W):
            x = (i + 0.5) / W * 2 - 1; y = ((j + 0.5) / H * 2 - 1) / asp
            x *= 1.0
            r = math.sqrt(x * x + y * y) + 1e-6
            th = math.atan2(y, x)
            cr = 0.0; cg = 0.0; cb = 0.0
            st = smoothstep(0.985, 1.0, hash3(i // 2, j // 2, 7, 101)) * 0.25
            cr += st; cg += st; cb += st * 1.1
            if mode == 0:
                if x < -0.04:
                    # curved, smooth spacetime grid
                    wx = x + 0.06 * math.sin(y * 4 + t * 0.4) + 0.15 / (1 + 12 * ((x + 0.5) ** 2 + y * y))
                    wy = y + 0.05 * math.cos(x * 3 + t * 0.3)
                    gx = abs(math.sin(wx * 22)); gy = abs(math.sin(wy * 22))
                    line = smoothstep(0.96, 1.0, gx) + smoothstep(0.96, 1.0, gy)
                    fade = smoothstep(-0.04, -0.35, x)
                    cr += line * 0.9 * fade; cg += line * 0.45 * fade; cb += line * 0.12 * fade
                elif x > 0.04:
                    f = vnoise3(x * 40, y * 40, t * 3, 103)
                    f2 = vnoise3(x * 90, y * 90, t * 5 + 3, 105)
                    foam = smoothstep(0.72, 0.95, f * 0.6 + f2 * 0.5) * smoothstep(0.04, 0.35, x)
                    cr += foam * 0.45; cg += foam * 0.6; cb += foam * 1.1
                gap = math.exp(-(x / 0.03) ** 2) * 0.15
                cr += gap * 0.2; cg += gap * 0.2; cb += gap * 0.3
            elif mode == 1:
                streak = fbm3(math.cos(th) * 6, math.sin(th) * 6, math.log(r) * 2 - t * 0.9, 5, 107)
                rays = smoothstep(0.5, 0.85, streak) * math.exp(-r * 1.6) * 2.0
                core = math.exp(-r / 0.035) * 9 + math.exp(-r / 0.14) * 1.6
                ring = math.exp(-((r - 0.28 - 0.04 * math.sin(t)) / 0.03) ** 2) * 0.5 * (0.6 + 0.4 * streak)
                cr += core * 1.0 + rays * 1.0 + ring * 1.0
                cg += core * 0.92 + rays * 0.6 + ring * 0.5
                cb += core * 1.0 + rays * 0.35 + ring * 0.2
            elif mode == 2:
                z = 0.35 / r
                rings = smoothstep(0.85, 1.0, abs(math.sin((z + t * 1.6) * 3.0)))
                spokes = smoothstep(0.97, 1.0, abs(math.sin(th * 12)))
                fog = math.exp(-r * 2.5)
                depth = smoothstep(0.02, 0.5, r)
                n = fbm3(math.cos(th) * 3, math.sin(th) * 3, z * 0.8 + t, 4, 109)
                v = (rings * 0.9 + spokes * 0.25) * depth * (0.4 + n)
                cr += v * 1.0 + fog * 1.2; cg += v * 0.55 + fog * 1.0; cb += v * 0.2 + fog * 1.1
            else:
                R = 0.42 + 0.02 * math.sin(t * 0.7)
                q = r / R
                if q < 1:
                    mu = math.sqrt(1 - q * q)
                    sw = fbm3(x * 5 + math.sin(th * 2 + q * 6 - t * 0.3), y * 5, t * 0.1, 5, 111)
                    arm = 0.5 + 0.5 * math.cos(2 * th - 6 * math.log(q + 0.05) + t * 0.2)
                    gal = math.exp(-q * 3) * (0.4 + 1.4 * arm ** 3 * sw) * 0.9 + math.exp(-q / 0.06) * 2
                    cr += gal * 1.0; cg += gal * 0.78; cb += gal * 0.95
                    rim = (1 - mu) ** 4 * 0.9
                    hue = math.sin(th * 3 + t)
                    cr += rim * (0.6 + 0.4 * hue); cg += rim * 0.5; cb += rim * (0.9 - 0.3 * hue)
                else:
                    hal = math.exp(-(q - 1) / 0.08) * 0.35
                    cr += hal * 0.8; cg += hal * 0.5; cb += hal * 1.0
            img[j, i, 0] = cr; img[j, i, 1] = cg; img[j, i, 2] = cb
