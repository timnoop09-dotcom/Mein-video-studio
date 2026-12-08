"""Open landscapes built from parallax terrain layers plus world-placed sprites:
highway (aerial), power lines, power station, wind farm, bridge, stadium forest, forest with river
(rising camera), ocean, seasons on a hill, animal clearing, orbit with satellites."""
import math
from functools import lru_cache
import numpy as np
import cv2
from . import kit as K, sky as S, sprites as SP, buildings as B
from .kit import lin, ease, clamp, smooth
from .persp import Cam, Frame, Pyramid
from .street import cached, q, road_maps, shade_road, rain, snowfall, leaffall, PXM
from .skyline import FOGC, GROUND, canopy_strip

SKYP = {"night": "night", "blackout": "blackout", "dusk": "dusk", "dawn": "dawn", "day": "day", "overcast": "overcast",
        "storm": "storm", "golden": "golden"}
ENVK = {"night": 0.3, "blackout": 0.15, "dusk": 0.7, "dawn": 0.72, "day": 1.0, "overcast": 0.75, "storm": 0.45, "golden": 0.9}
KEYC = {"night": "#8aa0c8", "blackout": "#5a6a8a", "dusk": "#ffb27a", "dawn": "#ffc59a", "day": "#fff3dc", "overcast": "#d8dde0",
        "storm": "#9aa6b0", "golden": "#ffc078"}


@lru_cache(64)
def _lattice(seed):
    return np.random.default_rng(seed).random(8192).astype(np.float64)


def n1d(x, seed, octv=4):
    tot = 0.0; amp = 1.0; fr = 1.0; norm = 0.0
    for o in range(octv):
        g = _lattice(seed * 13 + o)
        xi = x * fr
        i0 = np.floor(xi)
        fp = xi - i0
        s = fp * fp * (3 - 2 * fp)
        i0 = i0.astype(np.int64)
        v = g[i0 % 8192] * (1 - s) + g[(i0 + 1) % 8192] * s
        tot = tot + v * amp; norm += amp; amp *= 0.5; fr *= 2
    return tot / norm


class Scene:
    def __init__(self, W, H, p, t, env, horizon=0.5, camh=2.0, fov=55, pan=0.0, clouds=0.3, sun=None, stars=0.0, fog=None):
        self.W, self.H, self.t, self.env = W, H, t, env
        self.f = (W / 2) / math.tan(math.radians(fov) / 2)
        self.yh = H * horizon
        self.camh = camh
        self.pan = pan
        self.sun = sun
        sunp = None
        if sun:
            sunp = (W * sun[0], H * sun[1], sun[3] if len(sun) > 3 else 26, sun[2])
        self.img = S.sky(H, W, SKYP[env], horizon=horizon, t=t, stars=stars, clouds=clouds, sun=sunp, cloud_drift=t * 6,
                         cloud_dark=0.6 if env == "storm" else 0.0)
        self.fogc = lin(FOGC[env])
        self.dens = fog if fog is not None else {"day": 0.00045, "golden": 0.0006, "dawn": 0.0009, "dusk": 0.0008,
                                                  "overcast": 0.0011, "storm": 0.0016, "night": 0.0009, "blackout": 0.0012}[env]
        self.envk = ENVK[env]
        self.key = lin(KEYC[env])
        self.xs = np.arange(W, dtype=np.float64)
        self.yy = np.arange(H, dtype=np.float64)[:, None]

    def proj(self, x, y, z):
        return self.W / 2 + self.f * (x - self.pan) / z, self.yh + self.f * (self.camh - y) / z

    def fogk(self, z):
        return 1 - math.exp(-z * self.dens)

    def layer(self, z, amp, scale, seed, col, kind="hill", tex=0.25, canopy=0.0, season="summer", rim=0.5, base=0.0):
        """terrain ridge at depth z (metres). amp/scale in metres. returns profile height function."""
        W, H = self.W, self.H
        xw = (self.xs - W / 2) * z / self.f + self.pan
        prof = base + amp * (n1d(xw / scale, seed) - 0.3)
        if canopy > 0:
            prof = prof + canopy * (n1d(xw / 7.0, seed + 5, 2) ** 2) * 1.0
        ytop = self.yh + self.f * (self.camh - prof) / z
        a = np.clip(self.yy - ytop[None, :] + 0.5, 0, 1).astype(np.float32)
        if not a.any():
            return prof
        c = lin(col) if isinstance(col, str) else np.asarray(col, np.float32)
        ppm = self.f / z
        nsc = max(2.0, min(200.0, (6.0 if canopy > 0 else 25.0) * ppm))
        nz = K.noise(H, W, round(nsc, 0), 3, seed + 3)
        shift = int(((self.pan * ppm) % W))
        if shift:
            nz = np.roll(nz, -shift, 1)
        col_img = c[None, None, :] * (1 - tex + 2 * tex * nz[..., None]) * self.envk
        # rim light along the ridge top
        d = (self.yy - ytop[None, :]).astype(np.float32)
        rimm = np.exp(-np.clip(d, 0, None) / max(2.0, 0.6 * ppm)) * a
        col_img = col_img + rimm[..., None] * self.key * rim * 0.25
        # darken lower part slightly (ambient occlusion towards valley floor)
        fz = self.fogk(z)
        col_img = col_img * (1 - fz) + self.fogc * fz * (0.55 if self.env in ("night", "blackout") else 1.0)
        self.img = self.img * (1 - a[..., None]) + a[..., None] * col_img
        return prof

    def ground(self, col, tex=0.3, seed=1, z0=1.0):
        """flat ground plane from the horizon down, with depth fog"""
        H, W = self.H, self.W
        yy = self.yy
        z = self.f * self.camh / np.maximum(yy - self.yh, 0.5)
        fz = (1 - np.exp(-z * self.dens))
        c = lin(col) * self.envk
        nz = K.noise(H, W, 14, 3, seed)
        g = c[None, None, :] * (1 - tex + 2 * tex * nz[..., None])
        g = g * (1 - fz[..., None]) + self.fogc * fz[..., None]
        m = np.clip(yy - self.yh, 0, 1).astype(np.float32)
        self.img = self.img * (1 - m[..., None]) + m[..., None] * g


# ============================================================================ highway (aerial, perspective)
def highway(W, H, p, t, k, info):
    env = p.get("env", "day")
    camy = p.get("camy", 14.0)
    cam = Cam(W, H, p.get("fov", 55), p.get("camx", 0.0), camy, p.get("camz", 0.0) + p.get("dolly", 0.0), p.get("yaw", 0.0), p.get("pitch", -260.0))
    hz = cam.oy / H
    sc = Scene(W, H, p, t, env, horizon=max(0.05, hz), camh=camy, clouds=p.get("clouds", 0.4))
    # distant hills/forest
    sc.layer(2600, 160, 900, 7, "#47604a", tex=0.15)
    sc.layer(1400, 70, 500, 8, "#2f4a2c", tex=0.2, canopy=8)
    sc.ground("#46622f", 0.3, seed=12)
    fr = Frame(W, H, sc.img)
    L, half, road = 240, 40.0, 11.0
    veg = p.get("veg", 0.0); decay = p.get("decay", 0.0)
    rkey = ("hw", L, half, road, env, q(veg), q(decay, 8), q(p.get("wet", 0), 4), p.get("season", "summer"))

    def mk():
        m = road_maps(L, half, road, 5, crossings=(), lanes=6, kind="highway")
        rgb, a = shade_road(m, env, veg, decay, 0.0, p.get("season", "summer"), p.get("wet", 0.0), lamp_z=(), lamps_on=0.0)
        # grass verges + median
        X = np.broadcast_to(m["X"][None, :], a.shape)
        gr = np.abs(X) > road + 1.2
        med = np.abs(X) < 0.6
        nz = K.noise(a.shape[0], a.shape[1], 20, 4, 9)
        grass = lin("#4e6a34") * (0.6 + 0.6 * nz)[..., None] * ENVK[env]
        rgb[gr] = grass[gr]
        rgb[med] = (lin("#8a8a86") * ENVK[env])
        edge = np.clip((road + 4.0 - np.abs(X)) / 2.5, 0, 1).astype(np.float32)
        a = a * edge
        rgb = rgb * edge[..., None]
        return Pyramid(rgb, a)
    rp = cached(rkey, mk)
    fr.plane(cam, rp, (-half, 0, L), (half, 0, L), (-half, 0, 0), "v", segs=8, near=1.0)
    cv = SP.Canvas(fr.img)
    items = []
    envk = ENVK[env]
    stopped = p.get("stopped", 0.0)  # 0 moving, 1 all stopped
    crashed = p.get("crashed", 0.0)
    for i in range(int(p.get("traffic", 24))):
        lane = [-9.2, -5.6, -2.0, 2.0, 5.6, 9.2][i % 6]
        toward = lane < 0
        spd = 24 * (0.8 + 0.4 * K.hash01(i, 3))
        z0 = (i * 23.0 + K.hash01(i, 9) * 15) % (L - 20) + 10
        tm = t * (1 - stopped) + p.get("stopAt", 1.5) * stopped
        z = (z0 + (-1 if toward else 1) * spd * tm) % (L - 20) + 10
        items.append((z, "car", dict(x=lane + (K.hash01(i, 4) - 0.5) * 1.6 * crashed, col=SP.CAR_COLS[(i * 3) % len(SP.CAR_COLS)],
                                     front=toward, i=i)))
    if crashed > 0:
        for j, (x, z) in enumerate(((-3.5, 46), (4.2, 62), (-7.0, 88), (1.0, 120))):
            items.append((z, "wreck", dict(x=x, facing=1 if j % 2 else -1, i=j)))
    for a in p.get("animals", []):
        z = a["z"] + a.get("vz", 0.0) * t
        x = a["x"] + a.get("vx", 0.0) * t
        items.append((z, a["type"], dict(a, x=x)))
    items.sort(key=lambda it: -it[0])
    lights = p.get("carLights", 0.0)
    hazard = p.get("hazard", 0.0)
    smokes = []
    for z, typ, d in items:
        if z <= cam.z + 2:
            continue
        sx, sy = cam.proj(d["x"], 0.0, z)
        s = cam.scale(z)
        if typ == "car":
            SP.car_rear(cv, sx, sy, s, col=d["col"], lights=lights, front=d["front"], hazard=hazard, t=t + d["i"] * 0.13,
                        dirt=decay, env_k=envk)
        elif typ == "wreck":
            SP.car_side(cv, sx, sy, s, facing=d["facing"], col=SP.CAR_COLS[d["i"] + 2], lights=lights * 0.5, env_k=envk,
                        rust=decay, hazard=hazard, t=t) if "hazard" in SP.car_side.__code__.co_varnames else \
                SP.car_side(cv, sx, sy, s, facing=d["facing"], col=SP.CAR_COLS[d["i"] + 2], lights=lights * 0.5, env_k=envk, rust=decay)
            if p.get("smoke", 0) > 0:
                smokes.append((sx, sy - 1.2 * s, s))
        elif typ == "deer":
            SP.deer(cv, sx, sy, s, ph=t * 4.5 * d.get("walk", 1), facing=d.get("facing", 1), walk=d.get("walk", 1),
                    head_down=d.get("graze", 0) * (0.5 + 0.5 * math.sin(t * 0.7 + z)), env_k=envk, antlers=d.get("antlers", True), t=t)
    img = fr.img
    # global fog via z
    zrel = np.where(fr.z < 1e8, fr.z - cam.z, 0.0)
    fz = (1 - np.exp(-zrel * sc.dens * 2.5))[..., None] * (fr.z < 1e8)[..., None]
    img = img * (1 - fz) + sc.fogc * fz
    for sx, sy, s in smokes:
        smoke_plume(img, sx, sy, s, t, p["smoke"])
    if p.get("rain", 0) > 0:
        rain(img, t, p["rain"], W, H, env)
    info["anchors"] = {"center": (W / 2, H / 2)}
    return img


def smoke_plume(img, x, y, s, t, k=1.0, col="#2a2a2c"):
    rng = np.random.default_rng(int(x) % 97)
    pts, sz, cc, al = [], [], [], []
    for i in range(26):
        life = (t * 0.25 + i / 26) % 1.0
        pts.append((x + (life * 3.5 + math.sin(life * 5 + i) * 0.8) * s, y - life * 9 * s))
        sz.append((0.6 + life * 3.5) * s)
        cc.append(lin(col) * 0.0)
        al.append((1 - life) * 0.35 * k)
    H, W = img.shape[:2]
    for (px, py), r, a_ in zip(pts, sz, al):
        x0, x1 = int(max(0, px - 2 * r)), int(min(W, px + 2 * r))
        y0, y1 = int(max(0, py - 2 * r)), int(min(H, py + 2 * r))
        if x1 <= x0 or y1 <= y0:
            continue
        yy, xx = np.mgrid[y0:y1, x0:x1]
        g = np.exp(-((xx - px) ** 2 + (yy - py) ** 2) / (2 * (r * 0.6) ** 2)).astype(np.float32) * a_
        img[y0:y1, x0:x1] = img[y0:y1, x0:x1] * (1 - g[..., None]) + g[..., None] * lin(col)


# ============================================================================ power lines
def pylon(cv, x, y, s, envk, col=None):
    col = col if col is not None else lin("#1a1c1f") * (0.4 + 0.6 * envk)
    h = 38

    def d(m, ox, oy):
        lw = max(1, 0.35 * s)
        P = lambda u, v: (x + u * s - ox, y - v * s - oy)
        K.line(m, P(-5, 0), P(-1.2, h), lw); K.line(m, P(5, 0), P(1.2, h), lw)
        for v0 in range(0, 30, 6):
            w0 = 5 - 3.8 * v0 / h; w1 = 5 - 3.8 * (v0 + 6) / h
            K.line(m, P(-w0, v0), P(w1, v0 + 6), lw * 0.6); K.line(m, P(w0, v0), P(-w1, v0 + 6), lw * 0.6)
        for v in (26, 32):
            K.line(m, P(-9, v), P(9, v), lw)
            K.line(m, P(-9, v), P(-1.6, v + 3), lw * 0.6); K.line(m, P(9, v), P(1.6, v + 3), lw * 0.6)
    m, r = cv.mask((x - 11 * s, y - (h + 2) * s, x + 11 * s, y + 2), d)
    cv.fill(m, r, col)


def pylons(W, H, p, t, k, info):
    env = p.get("env", "dusk")
    pan = p.get("pan", 0.0) + 6 * t
    sc = Scene(W, H, p, t, env, horizon=0.62, camh=6.0, pan=pan, clouds=p.get("clouds", 0.4),
               sun=p.get("sun"), stars=0.5 if env in ("night", "blackout") else 0.0)
    city = p.get("city", 0.0)
    if city > 0:
        sc.img += K.radial(H, W, W * 0.75, sc.yh, 900, 2.0)[..., None] * lin("#ff9a52") * 0.25 * city
    sc.layer(3000, 120, 900, 3, "#3b4a46", tex=0.1)
    sc.layer(1500, 60, 400, 4, "#2c3b2a", tex=0.2, canopy=6)
    sc.ground("#3b4a2a", 0.3, seed=5)
    img = sc.img
    cv = SP.Canvas(img)
    zs = [45, 95, 190, 380, 760]
    xs = [-14, -10, -6, 2, 14]
    tops = []
    for z, x in zip(zs[::-1], xs[::-1]):
        sx, sy = sc.proj(x, 0, z)
        s = sc.f / z
        pylon(cv, sx, sy, s, sc.envk)
        tops.append([(sx + u * s, sy - v * s) for u, v in ((-9, 26), (9, 26), (-9, 32), (9, 32))])
    tops = tops[::-1]
    flick = p.get("flicker", 0.0)
    on = p.get("power", 1.0)
    for ci in range(4):
        for a, b in zip(tops[:-1], tops[1:]):
            x0, y0 = a[ci]; x1, y1 = b[ci]
            pts = []
            for u in np.linspace(0, 1, 30):
                sag = 4 * u * (1 - u) * 0.06 * math.hypot(x1 - x0, y1 - y0)
                pts.append((x0 + (x1 - x0) * u, y0 + (y1 - y0) * u + sag))
            m = np.zeros((H, W), np.uint8)
            K.polyline(m, pts, 1.6)
            al = m.astype(np.float32) / 255
            img[:] = img * (1 - al[..., None]) + al[..., None] * lin("#0b0c0e")
            # energy pulses travelling along the wire
            if on > 0:
                for j in range(1):
                    u = (t * 0.45 + ci * 0.23 + K.hash01(x0, ci) * 0.5) % 1.0
                    ii = int(u * 29)
                    fl = 1.0
                    if flick > 0:
                        fl = 0.2 + 0.8 * (math.sin(t * 13 + ci + j) > (flick - 0.5) * 1.5)
                    K.particles(img, [pts[ii]], [2.2], [lin("#bfe4ff") * 5 * on * fl])
                    K.particles(img, [pts[ii]], [10], [lin("#4aa0ff") * 0.18 * on * fl])
    info["anchors"] = {"center": (W / 2, H / 2)}
    return img


# ============================================================================ power station
def cooling_tower(cv, x, y, s, envk, key):
    h, r0, rt, rw = 120, 48, 30, 26

    def d(m, ox, oy):
        L_, R_ = [], []
        for v in np.linspace(0, 1, 24):
            rr = rw + (r0 - rw) * (1 - v / 0.7) ** 2 if v < 0.7 else rw + (rt - rw) * ((v - 0.7) / 0.3) ** 2
            L_.append((x - rr * s - ox, y - v * h * s - oy)); R_.append((x + rr * s - ox, y - v * h * s - oy))
        K.poly(m, L_ + R_[::-1])
    m, r = cv.mask((x - 60 * s, y - h * s - 4, x + 60 * s, y + 2), d)
    SP.rim_fill(cv, m, r, lin("#8a8c88") * 0.6 * envk, key * 0.6, 1, max(2, int(2 * s)))
    return (x, y - h * s, rt * s)


def power(W, H, p, t, k, info):
    env = p.get("env", "dusk")
    pan = p.get("pan", 0.0) + 3 * t
    sc = Scene(W, H, p, t, env, horizon=0.6, camh=8.0, pan=pan, clouds=p.get("clouds", 0.35), sun=p.get("sun"))
    sc.layer(2500, 100, 800, 11, "#3c4844", tex=0.1)
    sc.layer(1200, 40, 300, 12, "#2c3b2a", tex=0.2, canopy=5)
    sc.ground("#3e4630", 0.3, seed=6)
    img = sc.img
    cv = SP.Canvas(img)
    running = p.get("running", 1.0)
    tops = []
    for x, z in ((-60, 520), (40, 600), (150, 560)):
        sx, sy = sc.proj(x, 0, z)
        tops.append(cooling_tower(cv, sx, sy, sc.f / z, sc.envk, sc.key))
    # main hall + chimney
    sx, sy = sc.proj(-200, 0, 480); s = sc.f / 480
    m, r = cv.mask((sx - 80 * s, sy - 140 * s, sx + 80 * s, sy + 2), lambda mm, ox, oy: [
        K.poly(mm, [(sx - 70 * s - ox, sy - oy), (sx + 70 * s - ox, sy - oy), (sx + 70 * s - ox, sy - 35 * s - oy), (sx - 70 * s - ox, sy - 35 * s - oy)]),
        K.poly(mm, [(sx - 5 * s - ox, sy - oy), (sx + 5 * s - ox, sy - oy), (sx + 3 * s - ox, sy - 140 * s - oy), (sx - 3 * s - ox, sy - 140 * s - oy)])])
    SP.rim_fill(cv, m, r, lin("#4a4c4e") * sc.envk, sc.key * 0.5, 1, 2)
    if running > 0:
        for i in range(24):
            K.particles(img, [(sx - 60 * s + i * 5 * s, sy - 20 * s)], [1.4], [lin("#ffd08a") * 5 * running * (K.hash01(i, 2) > 0.3)])
        K.particles(img, [(sx, sy - 140 * s)], [2.5], [lin("#ff3a22") * 6 * (int(t * 1.5) % 2)])
    # steam plumes
    for (x, y, r_) in tops:
        rng = np.random.default_rng(int(x))
        for i in range(30):
            life = (t * 0.08 + i / 30) % 1.0
            px = x + (life * 4 * r_) + math.sin(i + life * 4) * r_ * 0.3
            py = y - life * 9 * r_
            rr = r_ * (0.9 + life * 2.6)
            a_ = (1 - life) * 0.32 * running
            if a_ <= 0.01:
                continue
            x0, x1 = int(max(0, px - 2 * rr)), int(min(W, px + 2 * rr)); y0, y1 = int(max(0, py - 2 * rr)), int(min(H, py + 2 * rr))
            if x1 <= x0 or y1 <= y0:
                continue
            yy, xx = np.mgrid[y0:y1, x0:x1]
            g = np.exp(-((xx - px) ** 2 + (yy - py) ** 2) / (2 * (rr * 0.6) ** 2)).astype(np.float32) * a_
            sc_col = lin("#e8e4dc") * (0.7 * sc.envk + 0.2) + sc.key * 0.15
            img[y0:y1, x0:x1] = img[y0:y1, x0:x1] * (1 - g[..., None]) + g[..., None] * sc_col
    # pylons in foreground marching away
    for x, z in ((40, 70), (55, 150), (75, 300)):
        sx2, sy2 = sc.proj(x, 0, z)
        pylon(cv, sx2, sy2, sc.f / z, sc.envk)
    info["anchors"] = {"center": (W / 2, H / 2), "tower": tops[1][:2]}
    return img


# ============================================================================ wind & solar
def wind(W, H, p, t, k, info):
    env = p.get("env", "day")
    pan = p.get("pan", 0.0) + 4 * t
    sc = Scene(W, H, p, t, env, horizon=0.58, camh=4.0, pan=pan, clouds=p.get("clouds", 0.5), sun=p.get("sun"))
    sc.layer(3000, 160, 1000, 21, "#5a6a62", tex=0.08)
    profs = {}
    profs[1400] = sc.layer(1400, 70, 500, 22, "#4a6a3a", tex=0.15)
    img = sc.img
    cv = SP.Canvas(img)
    spin = p.get("spin", 1.0)
    for j, (x, z) in enumerate(((-220, 1300), (-80, 1250), (60, 1350), (200, 1280), (340, 1320))):
        sx, sy = sc.proj(x, 0, z)
        s = sc.f / z
        xi = int(np.clip(sx, 0, W - 1))
        base = sc.yh + sc.f * (sc.camh - profs[1400][xi]) / 1400
        hub = (sx, base - 90 * s)
        col = lin("#e8eaea") * (0.55 + 0.45 * sc.envk)
        m, r = cv.mask((sx - 50 * s, base - 140 * s, sx + 50 * s, base + 2),
                       lambda mm, ox, oy: K.poly(mm, [(sx - 2.2 * s - ox, base - oy), (sx + 2.2 * s - ox, base - oy), (sx + 1.2 * s - ox, hub[1] - oy), (sx - 1.2 * s - ox, hub[1] - oy)]))
        cv.fill(m, r, col)
        ang0 = t * 1.4 * spin + j * 0.9
        for b in range(3):
            a = ang0 + b * 2 * math.pi / 3
            tip = (hub[0] + math.cos(a) * 45 * s, hub[1] + math.sin(a) * 45 * s)
            m, r = cv.mask((sx - 50 * s, hub[1] - 50 * s, sx + 50 * s, hub[1] + 50 * s),
                           lambda mm, ox, oy, tip=tip, a=a: K.poly(mm, [(hub[0] - ox, hub[1] - oy), (hub[0] + math.cos(a + 1.5) * 2 * s - ox, hub[1] + math.sin(a + 1.5) * 2 * s - oy),
                                                                    (tip[0] - ox, tip[1] - oy)]))
            cv.fill(m, r, col)
        K.particles(img, [hub], [max(1.0, 2.2 * s)], [col])
        if env in ("night", "dusk", "blackout") and int(t * 1.2 + j) % 2 == 0:
            K.particles(img, [hub], [3], [lin("#ff2a1a") * 5])
    sc.img = img
    sc.layer(300, 6, 120, 23, "#5a7a3a", tex=0.25)
    img = sc.img
    # solar field in the foreground
    if p.get("solar", 1.0) > 0:
        cv = SP.Canvas(img)
        fm = np.zeros((H, W), np.uint8); om = np.zeros((H, W), np.uint8)
        for row in range(7):
            z = 14 + row * 7
            for c in range(-12, 13):
                x0 = c * 4.6
                pts = [sc.proj(x0 - 2.0, 0.6, z), sc.proj(x0 + 2.0, 0.6, z), sc.proj(x0 + 2.0, 1.6, z + 1.8), sc.proj(x0 - 2.0, 1.6, z + 1.8)]
                K.poly(fm, pts)
                K.polyline(om, pts, 1.2, closed=True)
                K.line(om, ((pts[0][0] + pts[3][0]) / 2, (pts[0][1] + pts[3][1]) / 2), ((pts[1][0] + pts[2][0]) / 2, (pts[1][1] + pts[2][1]) / 2), 1)
        a = fm.astype(np.float32) / 255
        yyv = np.linspace(0, 1, H, dtype=np.float32)[:, None, None]
        skyref = lin("#2a3c64") * (0.5 + 0.5 * sc.envk) + sc.key * 0.08 + yyv * lin("#203050") * 0.3
        img[:] = img * (1 - a[..., None]) + a[..., None] * skyref
        img += (om.astype(np.float32) / 255)[..., None] * lin("#9aa4b0") * 0.4
    info["anchors"] = {"center": (W / 2, H / 2)}
    return img


# ============================================================================ bridge (side view)
def bridge(W, H, p, t, k, info):
    env = p.get("env", "golden")
    pan = p.get("pan", 0.0) + 5 * t
    sc = Scene(W, H, p, t, env, horizon=0.6, camh=12.0, pan=pan, clouds=p.get("clouds", 0.4), sun=p.get("sun", (0.78, 0.42, 1.0)))
    sc.layer(4000, 220, 1400, 31, "#4a5458", tex=0.08)
    sc.layer(2600, 90, 700, 32, "#3b4c38", tex=0.15, canopy=6)
    img = sc.img
    # water
    wy = int(sc.yh + 4)
    sky_ref = cv2.flip(img[max(0, 2 * wy - H):wy], 0)
    if sky_ref.shape[0] < H - wy:
        sky_ref = cv2.resize(sky_ref, (W, H - wy))
    n = K.noise(H - wy, W, 10, 3, int(t * 3) % 40)
    img[wy:] = sky_ref[:H - wy] * 0.55 * (0.85 + 0.3 * n[..., None]) + lin("#0f1a20") * 0.45
    veg = p.get("veg", 0.0); decay = p.get("decay", 0.0); collapse = p.get("collapse", 0.0)
    cv = SP.Canvas(img)
    z = 700.0
    s = sc.f / z
    span = 600
    deck_h = 45
    col = lin("#6a3a2a") * 0.7 * sc.envk if p.get("red", True) else lin("#7a7a76") * sc.envk
    towers = (-span / 2, span / 2)

    def P(x, y):
        return sc.proj(x, y, z)
    # towers
    for tx in towers:
        a, b = P(tx - 6, 0), P(tx + 6, 160)
        m, r = cv.mask((a[0] - 4, b[1] - 4, b[0] + 4, a[1] + 4), lambda mm, ox, oy, tx=tx: [
            K.poly(mm, [(P(tx - 6, -10)[0] - ox, P(0, -10)[1] - oy), (P(tx - 2, -10)[0] - ox, P(0, -10)[1] - oy), (P(tx - 2, 160)[0] - ox, P(0, 160)[1] - oy), (P(tx - 5, 160)[0] - ox, P(0, 160)[1] - oy)]),
            K.poly(mm, [(P(tx + 2, -10)[0] - ox, P(0, -10)[1] - oy), (P(tx + 6, -10)[0] - ox, P(0, -10)[1] - oy), (P(tx + 5, 160)[0] - ox, P(0, 160)[1] - oy), (P(tx + 2, 160)[0] - ox, P(0, 160)[1] - oy)]),
            *[K.poly(mm, [(P(tx - 6, yv)[0] - ox, P(0, yv)[1] - oy), (P(tx + 6, yv)[0] - ox, P(0, yv)[1] - oy), (P(tx + 6, yv + 5)[0] - ox, P(0, yv + 5)[1] - oy), (P(tx - 6, yv + 5)[0] - ox, P(0, yv + 5)[1] - oy)]) for yv in (60, 110, 155)]])
        SP.rim_fill(cv, m, r, col, sc.key * 0.6, 1, 2)
    # deck with sag / break
    xs = np.linspace(-span, span, 120)

    def deck_y(x):
        y = deck_h
        if collapse > 0 and abs(x) < span * 0.18:
            y -= collapse * 60 * (1 - abs(x) / (span * 0.18)) ** 0.5
        return y
    top = [P(x, deck_y(x)) for x in xs if not (collapse > 0.6 and abs(x) < 25)]
    m = np.zeros((H, W), np.uint8)
    segs = [[x for x in xs if x < -25], [x for x in xs if x > 25]] if collapse > 0.6 else [list(xs)]
    for sg in segs:
        pts = [P(x, deck_y(x)) for x in sg] + [P(x, deck_y(x) - 7) for x in sg[::-1]]
        K.poly(m, pts)
    a = m.astype(np.float32) / 255
    img[:] = img * (1 - a[..., None]) + a[..., None] * col * 0.8
    # main cables + hangers
    m = np.zeros((H, W), np.uint8)
    for x0, x1 in ((-span, towers[0]), (towers[0], towers[1]), (towers[1], span)):
        pts = []
        for u in np.linspace(0, 1, 40):
            x = x0 + (x1 - x0) * u
            if x0 == towers[0]:
                y = 158 - (158 - deck_h - 4) * (1 - (2 * u - 1) ** 2)
            else:
                y = (158 * u + (deck_h + 2) * (1 - u)) if x0 < towers[0] else (158 * (1 - u) + (deck_h + 2) * u)
            pts.append((x, y))
        K.polyline(m, [P(x, y) for x, y in pts], max(1.2, 1.4 * s * 2))
        for x, y in pts[::2]:
            if collapse > 0.6 and abs(x) < 40:
                continue
            K.line(m, P(x, y), P(x, deck_y(x)), 1)
    a = m.astype(np.float32) / 255
    img[:] = img * (1 - a[..., None]) + a[..., None] * col
    # vegetation on deck / towers
    if veg > 0:
        rng = np.random.default_rng(31)
        vm = np.zeros((H, W), np.uint8)
        for i in range(int(260 * veg)):
            x = (rng.random() - 0.5) * 2 * span
            if collapse > 0.6 and abs(x) < 25:
                continue
            px, py = P(x, deck_y(x))
            K.ellipse(vm, (px, py - rng.random() * 6), (3 + rng.random() * 6 * veg, 2 + rng.random() * 5 * veg))
            if rng.random() < 0.3 * veg:
                K.line(vm, (px, py), (px + (rng.random() - 0.5) * 4, py + 10 + rng.random() * 30 * veg), 1.5)
        for tx in towers:
            for i in range(int(80 * veg)):
                yv = rng.random() * 150 * veg
                px, py = P(tx + (rng.random() - 0.5) * 12, yv)
                K.ellipse(vm, (px, py), (2 + rng.random() * 4, 2 + rng.random() * 4))
        a = vm.astype(np.float32) / 255
        leaf = K.noise(H, W, 3, 2, 33)
        g = lin("#2f5a24") * (1 - leaf[..., None]) + lin("#6a9a3a") * leaf[..., None]
        img[:] = img * (1 - a[..., None]) + a[..., None] * g * sc.envk
    if collapse > 0.6:
        rng = np.random.default_rng(int(t * 10))
        for i in range(12):
            px, py = P((rng.random() - 0.5) * 50, deck_h - rng.random() * 40)
            K.particles(img, [(px, py)], [2], [col * 1.2])
    info["anchors"] = {"center": (W / 2, H / 2), "bridge": P(0, deck_h)}
    return img


# ============================================================================ stadium overgrown (aerial)
def stadium(W, H, p, t, k, info):
    env = p.get("env", "day")
    sc = Scene(W, H, p, t, env, horizon=0.18, camh=1, clouds=0.3, sun=None)
    img = sc.img
    # oblique aerial: draw ground as large tilted ellipses
    orbit = p.get("orbit", 0.0) + t * 0.05
    forest = p.get("forest", 1.0)
    cx, cy = W * 0.5, H * 0.6
    gnd = lin("#33502a") * sc.envk
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
    tilt = 0.42
    nz = K.noise(H, W, 9, 4, 41)
    img = img * 0 + gnd * (0.6 + 0.7 * nz[..., None])
    fz = np.clip((H * 0.55 - yy) / (H * 0.55), 0, 1)[..., None] ** 1.5
    img = img * (1 - fz * 0.6) + sc.fogc * fz * 0.6
    sky = S.sky(H, W, SKYP[env], horizon=0.12)
    img[: int(H * 0.12)] = sky[: int(H * 0.12)]

    def ell(rx, ry, ang=0):
        e = ((xx - cx) * math.cos(ang) + (yy - cy) / tilt * math.sin(ang)) ** 2 / rx ** 2 + \
            ((-(xx - cx) * math.sin(ang) + (yy - cy) / tilt * math.cos(ang))) ** 2 / ry ** 2
        return e
    sc_ = 1.0 + 0.12 * ease(k)
    e_out = ell(720 * sc_, 520 * sc_, orbit)
    e_in = ell(470 * sc_, 300 * sc_, orbit)
    stands = (e_out < 1) & (e_in >= 1)
    field = e_in < 1
    rings = np.sin(np.sqrt(np.maximum(e_out, 0)) * 60) * 0.5 + 0.5
    sc_col = (lin("#8a8a86") * (0.6 + 0.3 * rings[..., None])) * sc.envk
    img = np.where(stands[..., None], sc_col, img)
    # forest on the field + creeping into the stands
    canopy = K.noise(H, W, 7, 4, 43)
    canopy2 = K.noise(H, W, 30, 3, 44)
    cov = np.clip((canopy2 - (0.75 - forest * 0.6)) * 4, 0, 1)
    tree_col = (lin("#1f3d18") * (1 - canopy[..., None]) + lin("#4f7a2c") * canopy[..., None]) * sc.envk * 1.2
    shade = np.clip((canopy - 0.35) * 2.5, 0, 1)[..., None]
    tree_col = tree_col * (0.6 + 0.6 * shade)
    fcov = np.where(field, np.clip(forest * 1.2, 0, 1), cov * 0.8 * stands)
    fieldg = lin("#3f6a2a") * sc.envk * (0.8 + 0.3 * canopy2[..., None])
    img = np.where(field[..., None], fieldg, img)
    img = img * (1 - fcov[..., None]) + fcov[..., None] * tree_col
    # inner shadow of the stands rim
    rim = np.clip(1 - np.abs(e_in - 1) * 12, 0, 1) * 0.5
    img *= (1 - rim[..., None])
    # roof ring remnants
    roof = (e_out < 1.06) & (e_out >= 0.96)
    img = np.where(roof[..., None], lin("#a8a8a2") * sc.envk * (0.7 + 0.4 * nz[..., None]), img)
    info["anchors"] = {"center": (cx, cy)}
    img = img.astype(np.float32)
    if p.get("birds", 0) > 0:
        cv = SP.Canvas(img)
        for b in range(int(p["birds"])):
            bx = (K.hash01(b, 1) * W + t * 60) % (W + 100) - 50
            by = H * (0.2 + 0.3 * K.hash01(b, 2))
            SP.bird_fly(cv, bx, by, 12, ph=t * 9 + b, col=lin("#101216"))
    return img


# ============================================================================ forest with river, rising camera
def forest(W, H, p, t, k, info):
    env = p.get("env", "golden")
    camh = p.get("camh", 40.0)
    pan = p.get("pan", 0.0) + p.get("panv", 4.0) * t
    season = p.get("season", "summer")
    sc = Scene(W, H, p, t, env, horizon=p.get("horizon", 0.42), camh=camh, pan=pan, clouds=p.get("clouds", 0.35),
               sun=p.get("sun"), fog=p.get("fog", 0.00011))
    canc = {"spring": "#4f7a2e", "summer": "#2c4d22", "autumn": "#8a4a1e", "winter": "#4a4238"}[season]
    sc.layer(6000, 380, 2200, 51, "#4a5a64", tex=0.06)
    sc.layer(3600, 200, 1300, 52, "#3b4e40", tex=0.1, canopy=10)
    river = p.get("river", 0.0)
    zs = [2200, 1400, 900, 600, 400, 260, 170, 110, 70]
    for i, z in enumerate(zs):
        if z < camh * 0.8:
            continue
        sc.layer(z, p.get("hill", 6.0) + z * 0.012, 260 + z * 0.15, 60 + i, canc, tex=0.32, canopy=7, rim=0.12)
        if river > 0:
            draw_river(sc, z, zs[i + 1] if i + 1 < len(zs) else max(camh * 0.8, 20), river)
    img = sc.img
    if p.get("ruins", 0) > 0:
        ruins_in_forest(sc, p["ruins"], t)
        img = sc.img
    if p.get("god", 0) > 0 and p.get("sun"):
        sun = p["sun"]
        S.god_rays(img, W * sun[0], H * sun[1], strength=p["god"], length=0.8)
    if p.get("mist", 0) > 0:
        mist = K.noise(H, W * 2, 220, 4, 71)
        o = int(t * 20) % W
        mm = np.clip((mist[:, o:o + W] - 0.4) * 2, 0, 1) * np.exp(-np.abs(np.arange(H)[:, None] - sc.yh - 80) / 160.0)
        img = img * (1 - mm[..., None] * p["mist"]) + mm[..., None] * p["mist"] * (sc.fogc * 1.1)
    if p.get("birds", 0) > 0:
        cv = SP.Canvas(img)
        for b in range(int(p["birds"])):
            bx = (K.hash01(b, 1) * W + t * (50 + 30 * K.hash01(b, 3))) % (W + 100) - 50
            by = H * (0.12 + 0.25 * K.hash01(b, 2)) + 8 * math.sin(t + b)
            SP.bird_fly(cv, bx, by, 10 + 8 * K.hash01(b, 4), ph=t * 9 + b, col=lin("#0d0f12"))
    info["anchors"] = {"center": (W / 2, H * 0.55), "river": (W / 2, H * 0.7)}
    return img


def draw_river(sc, z_far, z_near, k):
    W, H = sc.W, sc.H
    zs = np.geomspace(z_far, max(z_near, 5), 30)
    left, right = [], []
    for z in zs:
        xc = 120 * math.sin(z / 380.0) + 60 * math.sin(z / 150.0 + 1)
        wdt = 36
        a = sc.proj(xc - wdt / 2, 0, z); b = sc.proj(xc + wdt / 2, 0, z)
        left.append(a); right.append(b)
    m = np.zeros((H, W), np.uint8)
    K.poly(m, left + right[::-1])
    a = m.astype(np.float32) / 255 * k
    if not a.any():
        return
    skyc = sc.img[max(0, int(sc.yh) - 60):int(sc.yh) - 10].mean((0, 1)) if sc.yh > 70 else sc.fogc
    n = K.noise(H, W, 8, 2, int(sc.t * 3) % 40)
    water = (skyc[None, None, :] * 0.35 + lin("#5f86a8") * 0.75 * sc.envk) * (0.75 + 0.35 * n[..., None])
    water = water + np.clip(n - 0.62, 0, 1)[..., None] * sc.key * 1.2
    sc.img = sc.img * (1 - a[..., None]) + a[..., None] * water


def ruins_in_forest(sc, k, t):
    W, H = sc.W, sc.H
    cv = SP.Canvas(sc.img)
    for i, (x, z, hgt, w) in enumerate(((-260, 1500, 150, 34), (-120, 1300, 210, 40), (60, 1650, 120, 30), (220, 1200, 180, 38), (380, 1450, 90, 26))):
        sx, sy = sc.proj(x, 0, z)
        s = sc.f / z
        hh = hgt * k

        def d(mm, ox, oy, sx=sx, sy=sy, s=s, hh=hh, w=w, i=i):
            pts = [(sx - w / 2 * s - ox, sy - oy)]
            n = 7
            for j in range(n + 1):
                u = j / n
                jag = (K.hash01(i, j) - 0.5) * 0.25 * hh
                pts.append((sx + (u - 0.5) * w * s - ox, sy - (hh + jag) * s - oy))
            pts.append((sx + w / 2 * s - ox, sy - oy))
            K.poly(mm, pts)
        m, r = cv.mask((sx - w * s, sy - hgt * 1.3 * s, sx + w * s, sy + 2), d)
        if m is None:
            continue
        fz = sc.fogk(z)
        base = (lin("#3e3c38") * sc.envk) * (1 - fz) + sc.fogc * fz
        SP.rim_fill(cv, m, r, base, sc.key * 0.3 * (1 - fz), 1, 2)
        # vines creeping up from the canopy
        x0r, y0r = r[0], r[1]
        hh_, ww_ = m.shape[:2]
        if hh_ > 2 and ww_ > 2:
            vn = K.noise(hh_, ww_, max(2.0, 3 * s), 3, 300 + i)
            yv = np.linspace(0, 1, hh_, dtype=np.float32)[:, None]
            vm = np.clip((vn - 0.75 + yv * 0.55) * 4, 0, 1) * (m.astype(np.float32) / 255 if m.dtype == np.uint8 else m)
            gcol = (lin("#2c4d22") * sc.envk) * (1 - fz) + sc.fogc * fz
            reg = cv.img[y0r:y0r + hh_, x0r:x0r + ww_]
            reg[:] = reg * (1 - vm[..., None]) + vm[..., None] * gcol
        # window holes + vines
        for j in range(int(hh / 8)):
            for c in range(3):
                wx = sx + (c - 1) * w * 0.28 * s
                wy = sy - (6 + j * 8) * s
                K.particles(sc.img, [(wx, wy)], [max(0.6, 1.2 * s)], [-base * 0.6])
    sc.img = cv.img


# ============================================================================ ocean
def ocean(W, H, p, t, k, info):
    env = p.get("env", "dawn")
    sc = Scene(W, H, p, t, env, horizon=0.5, camh=3.0, clouds=p.get("clouds", 0.4), sun=p.get("sun", (0.6, 0.47, 1.2, 30)))
    img = sc.img
    yh = int(sc.yh)
    yy = np.arange(H - yh, dtype=np.float32)[:, None] + 1
    z = sc.f * sc.camh / yy
    xs = np.arange(W, dtype=np.float32)[None, :]
    xw = (xs - W / 2) * z / sc.f
    ph = 0.0
    hgt = np.zeros_like(xw)
    for i, (lam, ang, sp) in enumerate(((22, 0.2, 1.0), (9, -0.5, 1.4), (4, 0.9, 2.1), (1.6, -1.2, 3.0))):
        kx, kz = math.sin(ang) / lam, math.cos(ang) / lam
        hgt = hgt + np.sin((xw * kx + z * kz) * 6.283 + t * sp * 1.5 + i) / (i + 1)
    sky_ref = cv2.flip(img[max(0, 2 * yh - H):yh], 0)
    sky_ref = cv2.resize(sky_ref, (W, H - yh))
    shift = (hgt * 6 * (yy / (H - yh)) ** 0.8).astype(np.int32)
    rows = np.clip(np.arange(H - yh)[:, None] + shift, 0, H - yh - 1)
    refl = sky_ref[rows, np.broadcast_to(np.arange(W)[None, :], rows.shape)]
    fres = 0.25 + 0.6 * np.exp(-yy / 120.0)
    deep = lin("#0b1d2a") * (0.5 + 0.5 * sc.envk)
    water = deep * (1 - fres[..., None]) + refl * fres[..., None]
    water *= (0.85 + 0.25 * np.clip(hgt, -1, 1)[..., None] * 0.5)
    if sc.sun:
        sx = W * sc.sun[0]
        glit = np.exp(-((xs - sx) / (40 + yy * 1.6)) ** 2) * np.clip(hgt - 0.6, 0, 1) * 4
        water += glit[..., None] * lin(KEYC[env]) * 1.5
    img[yh:] = water
    # foam lines near camera
    foam = np.clip((hgt - 1.25) * 3, 0, 1) * (yy / (H - yh))
    img[yh:] += foam[..., None] * lin("#e8eef2") * 0.5 * sc.envk
    info["anchors"] = {"center": (W / 2, sc.yh)}
    return img


# ============================================================================ seasons (single tree on a meadow)
SEASONS = ["spring", "summer", "autumn", "winter"]


def seasons(W, H, p, t, k, info):
    ks = p.get("cycles", 1.0) * k * 4
    i = int(ks) % 4
    u = ks % 1.0
    se = SEASONS[i]
    nxt = SEASONS[(i + 1) % 4]
    envs = {"spring": "day", "summer": "golden", "autumn": "overcast", "winter": "overcast"}

    def frame(season, tt):
        env = envs[season]
        sc = Scene(W, H, p, tt, env, horizon=0.66, camh=2.0, clouds=0.5, sun=(0.75, 0.3, 1.0) if env != "overcast" else None)
        sc.layer(2400, 120, 900, 81, "#4a5a5a", tex=0.08)
        gc = {"spring": "#5a8a34", "summer": "#6a8a30", "autumn": "#7a6a34", "winter": "#d8dde2"}[season]
        sc.layer(600, 18, 300, 82, gc, tex=0.2)
        sc.ground(gc, 0.25, seed=83)
        img = sc.img
        cv = SP.Canvas(img)
        SP.tree(cv, W * 0.5, H * 0.86, 62, h=10, seed=7, season=season, env_k=sc.envk, sway=0.02 * math.sin(tt), snow=1.0 if season == "winter" else 0.0)
        if season == "autumn":
            leaffall(img, tt, 0.7, W, H)
        if season == "winter":
            snowfall(img, tt, 0.8, W, H)
        return img
    a = frame(se, t)
    if u > 0.75:
        b = frame(nxt, t)
        w = smooth((u - 0.75) / 0.25)
        a = a * (1 - w) + b * w
    info["anchors"] = {"center": (W / 2, H * 0.5)}
    return a


# ============================================================================ clearing with animals
def clearing(W, H, p, t, k, info):
    env = p.get("env", "dawn")
    pan = p.get("pan", 0.0) + 1.0 * t
    sc = Scene(W, H, p, t, env, horizon=0.55, camh=1.6, pan=pan, clouds=0.3, sun=p.get("sun", (0.7, 0.45, 1.0)))
    sc.layer(1800, 110, 700, 91, "#3c4c48", tex=0.08)
    sc.layer(400, 22, 140, 92, "#2a4422", tex=0.3, canopy=8, rim=0.9)
    sc.layer(160, 18, 60, 93, "#24401e", tex=0.3, canopy=8, rim=1.0)
    sc.ground("#5a7a34", 0.3, seed=94)
    img = sc.img
    cv = SP.Canvas(img)
    # trees framing
    for i, (x, z) in enumerate(((-28, 40), (24, 46), (-14, 70), (40, 30), (-40, 26))):
        sx, sy = sc.proj(x, 0, z)
        SP.tree(cv, sx, sy, sc.f / z, h=12, seed=i + 40, season=p.get("season", "summer"), env_k=sc.envk, sway=0.02 * math.sin(t + i))
    animals = p.get("animals", [dict(type="deer", x=-3, z=24, facing=1, walk=0.0, graze=1.0), dict(type="deer", x=2, z=30, facing=-1, walk=0.6, vx=-0.6),
                                 dict(type="deer", x=6, z=36, facing=-1, walk=0.0, graze=1.0, antlers=False)])
    for a in sorted(animals, key=lambda a: -a["z"]):
        x = a["x"] + a.get("vx", 0.0) * t
        sx, sy = sc.proj(x, 0, a["z"])
        s = sc.f / a["z"]
        if a["type"] == "deer":
            SP.deer(cv, sx, sy, s, ph=t * 4.5 * a.get("walk", 1), facing=a.get("facing", 1), walk=a.get("walk", 1),
                    head_down=a.get("graze", 0) * (0.5 + 0.5 * math.sin(t * 0.7 + a["z"])), env_k=sc.envk, antlers=a.get("antlers", True), t=t,
                    rim=sc.key * 1.2)
        elif a["type"] == "dog":
            SP.dog(cv, sx, sy, s, ph=t * 7 * a.get("walk", 1), facing=a.get("facing", 1), walk=a.get("walk", 1), env_k=sc.envk, sniff=a.get("sniff", 0))
    # grass tufts foreground
    pts = [((K.hash01(i, 1) * W * 1.2 - W * 0.1 - pan * 3) % W, H * 0.8 + K.hash01(i, 2) * H * 0.22) for i in range(70)]
    SP.grass_tufts(cv, pts, [40 + 50 * K.hash01(i, 3) for i in range(70)], h=0.4, env_k=sc.envk, t=t, seed=5)
    if p.get("god", 0) > 0:
        sun = p.get("sun", (0.7, 0.45, 1.0))
        S.god_rays(img, W * sun[0], H * sun[1], strength=p["god"], length=0.8)
    if p.get("birds", 0) > 0:
        for b in range(int(p["birds"])):
            bx = (K.hash01(b, 1) * W + t * 70) % (W + 100) - 50
            by = H * (0.12 + 0.2 * K.hash01(b, 2))
            SP.bird_fly(cv, bx, by, 10, ph=t * 9 + b, col=lin("#0d0f12"))
    info["anchors"] = {"center": (W / 2, H * 0.6)}
    return img


# ============================================================================ orbit with satellites
def orbit(W, H, p, t, k, info):
    img = np.zeros((H, W, 3), np.float32)
    rng = np.random.default_rng(5)
    n = 900
    pts = list(zip(rng.random(n) * W, rng.random(n) * H))
    K.particles(img, pts, list(0.5 + rng.random(n) * 1.0), [lin("#ffffff") * (0.2 + 2 * rng.random() ** 4) for _ in range(n)])
    # earth limb
    R = 2600
    cx, cy = W * 0.5, H + R - 300 + 60 * ease(k) * p.get("drop", 0.0)
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
    d = np.sqrt((xx - cx) ** 2 + (yy - cy) ** 2)
    e = d < R
    nz = K.noise(H, W, 90, 5, 61)
    cl = K.noise(H, W, 40, 4, 62)
    land = nz > 0.55
    night = p.get("night", 0.0)
    base = np.where(land[..., None], lin("#3f5a2e"), lin("#0d2a4a"))
    clouds = np.clip((cl - 0.5) * 3, 0, 1)[..., None]
    surf = base * (1 - clouds) + lin("#e8eef2") * clouds
    shade = np.clip((xx - (W * 0.25)) / W * 1.6, 0.05, 1.0)[..., None]
    surf = surf * shade
    if night > 0:
        cities = (np.clip((K.noise(H, W, 4, 2, 63) - 0.72) * 6, 0, 1) * land * (1 - shade[..., 0]) * p.get("cities", 1.0))[..., None]
        surf = surf * (1 - night * 0.8) + cities * lin("#ffb060") * 3 * night
    img = np.where(e[..., None], surf, img)
    atm = np.exp(-np.abs(d - R) / 18.0) * (d > R - 40)
    img += atm[..., None] * lin("#5aa0ff") * 1.6 * np.clip(shade + 0.2, 0, 1)
    # satellites drifting, some tumbling (no control)
    cv = SP.Canvas(img)
    sats = p.get("sats", 6)
    for i in range(int(sats)):
        x = (K.hash01(i, 1) * W + t * (12 + 20 * K.hash01(i, 2)) * (1 if i % 2 else -1)) % (W + 200) - 100
        y = H * (0.12 + 0.5 * K.hash01(i, 3))
        s = 0.6 + 1.6 * K.hash01(i, 4) ** 2
        if i == 0:
            x, y, s = W * 0.42 + t * 14, H * 0.36, 3.6
        ang = t * (0.2 + 0.5 * K.hash01(i, 5)) * (1 if p.get("tumble", 0) else 0.1) + i
        satellite(cv, x, y, s * 20, ang)
    info["anchors"] = {"center": (W / 2, H * 0.4), "sat": (W * 0.42 + t * 14, H * 0.36)}
    return img


def satellite(cv, x, y, s, ang):
    c, sn = math.cos(ang), math.sin(ang)

    def R(u, v):
        return (x + (u * c - v * sn) * s, y + (u * sn + v * c) * s)
    for side in (-1, 1):
        pts = [R(side * 0.7, -0.35), R(side * 2.6, -0.35), R(side * 2.6, 0.35), R(side * 0.7, 0.35)]
        m, r = cv.mask((x - 3 * s, y - 3 * s, x + 3 * s, y + 3 * s), lambda mm, ox, oy, pts=pts: K.poly(mm, [(a - ox, b - oy) for a, b in pts]))
        cv.fill(m, r, lin("#1f3a6a") * 0.9)
        m, r = cv.mask((x - 3 * s, y - 3 * s, x + 3 * s, y + 3 * s), lambda mm, ox, oy, pts=pts: K.polyline(mm, [(a - ox, b - oy) for a, b in pts], 1, closed=True))
        cv.fill(m, r, lin("#9ab0d0"))
    body = [R(-0.6, -0.45), R(0.6, -0.45), R(0.6, 0.45), R(-0.6, 0.45)]
    m, r = cv.mask((x - 3 * s, y - 3 * s, x + 3 * s, y + 3 * s), lambda mm, ox, oy: K.poly(mm, [(a - ox, b - oy) for a, b in body]))
    SP.rim_fill(cv, m, r, lin("#c9a43a") * 0.7, lin("#ffffff") * 1.5, 1, 2)


SUBS = dict(highway=highway, pylons=pylons, power=power, wind=wind, bridge=bridge, stadium=stadium, forest=forest,
            ocean=ocean, seasons=seasons, clearing=clearing, orbit=orbit)


def render(W, H, sub, p, t, k, info):
    return SUBS[sub](W, H, p, t, k, info)
