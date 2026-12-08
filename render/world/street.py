"""Street-level city scenes in one-point perspective (avenues, highways, runways).

Facade and road textures are generated once per look and shaded textures are cached by
quantised parameters, so power failures, plant growth and snow can animate cheaply."""
import math
from functools import lru_cache
import numpy as np
import cv2
from . import kit as K, buildings as B, sky as S, sprites as SP
from .kit import lin
from .persp import Cam, Pyramid, Frame

PXM = 18.0          # texture pixels per metre


# ----------------------------------------------------------------------------- road texture
@lru_cache(8)
def road_maps(length=160, half=12.0, road=7.0, seed=1, crossings=(22.0, 92.0), lanes=4, kind="avenue"):
    w = int(2 * half * PXM); h = int(length * PXM)
    xs = (np.arange(w) + 0.5) / PXM - half             # metres across
    zs = length - (np.arange(h) + 0.5) / PXM           # row 0 = far end
    X = np.broadcast_to(xs[None, :], (h, w)); Z = np.broadcast_to(zs[:, None], (h, w))
    n1 = K.noise(h, w, 6, 4, seed + 1); n2 = K.noise(h, w, 60, 3, seed + 2)
    alb = np.zeros((h, w, 3), np.float32)
    is_road = np.abs(X) < road
    if kind == "runway":
        is_road = np.abs(X) < half
    asphalt = lin("#2c2d2f") * (0.8 + 0.3 * n1)[..., None] * (0.9 + 0.2 * n2)[..., None]
    walk = lin("#77736c") * (0.85 + 0.2 * n1)[..., None]
    alb[:] = np.where(is_road[..., None], asphalt, walk)
    paint = np.zeros((h, w), np.float32)
    if kind in ("avenue", "highway"):
        # lane lines (dashed)
        for i in range(1, lanes):
            lx = -road + 2 * road * i / lanes
            m = (np.abs(X - lx) < 0.08) & ((Z % 9.0) < 4.5)
            paint[m] = 1
        # crosswalks
        for cz in crossings:
            m = (np.abs(Z - cz) < 2.2) & is_road & (((X + 50) % 1.2) < 0.6)
            paint[m] = 1
            m2 = (np.abs(Z - (cz - 2.9)) < 0.12) & is_road
            paint[m2] = 1
        # curb
        curb = (np.abs(np.abs(X) - road) < 0.18)
        alb[curb] = lin("#8a857c")
        # sidewalk joints
        joint = ((np.abs(X) > road + 0.3) & (((Z % 1.6) < 0.05) | (((X + 50) % 1.6) < 0.05)))
        alb[joint] *= 0.7
    elif kind == "runway":
        m = (np.abs(X) < 0.3) & ((Z % 40.0) < 22)
        paint[m] = 1
        for zz0 in (8, 14, 20):
            m = (np.abs(Z - zz0) < 2.5) & (np.abs(X) > 3) & (np.abs(X) < half - 4) & (((X + 50) % 3.0) < 1.6)
            paint[m] = 1
        m = np.abs(np.abs(X) - (half - 1)) < 0.25
        paint[m] = 1
    pc = lin("#d8d6d0") * (0.75 + 0.25 * n1)[..., None]
    alb = alb * (1 - paint[..., None] * 0.95) + pc * paint[..., None] * 0.95
    # cracks: thin random walks, used for weeds
    cr = np.zeros((h, w), np.uint8)
    rng = np.random.default_rng(seed + 9)
    for i in range(int(length * 1.3)):
        x, y = rng.random() * w, rng.random() * h
        a = rng.random() * 6.28
        pts = []
        for j in range(int(rng.integers(6, 22))):
            pts.append((x, y))
            a += (rng.random() - 0.5) * 1.2
            x += math.cos(a) * 9; y += math.sin(a) * 9
        cv2.polylines(cr, [np.int32(pts)], False, 255, 1, cv2.LINE_AA)
    # sidewalk edge seams + curb line also crack first
    cr = np.maximum(cr, ((np.abs(np.abs(X) - road) < 0.35) * (n1 > 0.55) * 255).astype(np.uint8))
    crf = cr.astype(np.float32) / 255
    puddle = np.clip((K.noise(h, w, 40, 4, seed + 13) - 0.62) * 6, 0, 1) * is_road
    return dict(alb=alb.astype(np.float32), crack=crf, puddle=puddle.astype(np.float32), X=xs, Z=zs, w=w, h=h,
                n1=n1, road=is_road.astype(np.float32), length=length, half=half)


def shade_road(m, env="night", veg=0.0, decay=0.0, snow=0.0, season="summer", wet=0.0, lamp_z=(), lamp_x=9.5,
               lamps_on=1.0, leaves=0.0):
    amb = lin(B.ENV[env][0])
    night = env in ("night", "blackout")
    h, w = m["h"], m["w"]
    light = amb * (0.35 if night else 0.9)
    rgb = m["alb"] * light
    if night and lamps_on > 0 and len(lamp_z):
        X = m["X"][None, :]; Z = m["Z"][:, None]
        pool = np.zeros((h, w), np.float32)
        for lz in lamp_z:
            for lx in (-lamp_x, lamp_x):
                pool += np.exp(-((X - lx * 0.72) ** 2 + (Z - lz) ** 2) / (2 * 4.5 ** 2))
        rgb += m["alb"] * pool[..., None] * lin("#ffb46a") * 1.6 * lamps_on
    if decay > 0:
        rgb *= (1 - 0.25 * decay * m["n1"])[..., None]
        cr = np.clip(cv2.dilate(m["crack"], np.ones((2, 2), np.uint8)) * (0.5 + decay), 0, 1)
        rgb *= (1 - 0.7 * cr)[..., None]
    if veg > 0:
        cols = B.SEASON_VEG.get(season, B.SEASON_VEG["summer"])
        grow = cv2.GaussianBlur(m["crack"], (0, 0), 1.0 + 3.5 * veg) * (1.5 + 6 * veg)
        sidew = 1 - m["road"]
        cover = np.clip(grow * veg + (veg - 0.55) * 2.2 * K.noise(h, w, 30, 4, 71) + sidew * veg * 0.35 - 0.12, 0, 1)
        vc = lin(cols[0]) * (0.6 + 0.6 * K.noise(h, w, 2.5, 2, 72))[..., None]
        rgb = rgb * (1 - cover[..., None]) + vc * light * cover[..., None] * 1.15
    if leaves > 0:
        lm = (K.noise(h, w, 2.0, 2, 81) > 1 - 0.35 * leaves).astype(np.float32)
        lc = np.where((K.noise(h, w, 3, 2, 82) > 0.5)[..., None], lin("#a8541c"), lin("#c99332"))
        rgb = rgb * (1 - lm[..., None]) + lc * light * lm[..., None]
    if snow > 0:
        sm = np.clip(snow * 1.3 - 0.25 * m["n1"], 0, 1)
        rgb = rgb * (1 - sm[..., None]) + lin("#dfe6ec") * light * 1.25 * sm[..., None]
    if wet > 0:
        p = m["puddle"] * wet
        rgb = rgb * (1 - 0.55 * p[..., None]) + p[..., None] * amb * (0.12 if night else 0.35)
    a = np.ones((h, w), np.float32)
    return rgb.astype(np.float32), a


# ----------------------------------------------------------------------------- shaded caches
_SHADE_CACHE = {}


def cached(key, fn):
    if key in _SHADE_CACHE:
        return _SHADE_CACHE[key]
    if len(_SHADE_CACHE) > 10:
        _SHADE_CACHE.pop(next(iter(_SHADE_CACHE)))
    v = fn()
    _SHADE_CACHE[key] = v
    return v


def q(x, n=24):
    return round(float(x) * n) / n


# ----------------------------------------------------------------------------- scene
SKY_FOR = {"night": "citynight", "blackout": "blackout", "dusk": "dusk", "dawn": "dawn", "day": "day",
           "overcast": "overcast", "storm": "storm", "golden": "golden"}
FOG_FOR = {"night": ("#1d2333", 0.009), "blackout": ("#0a0e17", 0.010), "dusk": ("#b9876a", 0.007),
           "dawn": ("#c9a48a", 0.008), "day": ("#b7c9d8", 0.0035), "overcast": ("#9ea6ad", 0.006),
           "storm": ("#4b535b", 0.012), "golden": ("#e7b98a", 0.005)}


def render_street(W, H, p, t, info):
    """p: resolved params (see film_world._street). Returns HDR image."""
    env = p["env"]
    cam = Cam(W, H, p["fov"], p["camx"], p["camy"], p["camz"], p["yaw"], p["pitch"])
    hz = cam.oy / H
    sun = None
    if p.get("sun"):
        sun = (W * p["sun"][0], H * p["sun"][1], 26, p["sun"][2])
    bg = S.sky(H, W, SKY_FOR[env], horizon=min(0.98, max(0.2, hz)), t=t, stars=p.get("stars", 0.0) if env != "night" else 0.0,
               clouds=p.get("clouds", 0.0), sun=sun, cloud_drift=t * 6, cloud_dark=0.6 if env == "storm" else 0.0)
    fr = Frame(W, H, bg)
    L = p["length"]; half = p["half"]; road = p["road"]
    # facades
    fh = 72.0
    tw, th = int(L * PXM), int(fh * PXM)
    for side, seed in ((-1, p["seed"]), (1, p["seed"] + 1)):
        key = ("fac", tw, th, seed, p["kind"], q(p["lit"], 16), q(p["veg"]), q(p["decay"], 12), q(p["snow"], 12),
               p["season"], env, p.get("ruin", 0))

        def make(seed=seed):
            m = B.facade_strip(tw, th, seed=seed, kind=p["kind"], ground=True, floor_px=int(3.3 * PXM), hmin=0.3,
                               hmax=0.98, ruin=p.get("ruin", 0.0))
            rgb, a = B.shade(m, env, lit=p["lit"], veg=p["veg"], decay=p["decay"], snow=p["snow"], season=p["season"],
                             sun_left=(side > 0))
            if p.get("billboards"):
                rgb, a = add_billboards(rgb, a, m, seed, t=0.0, on=p["lit"])
            return Pyramid(rgb, a)
        pyr = cached(key, make)
        x = side * half
        if side < 0:
            fr.plane(cam, pyr, (x, fh, 0), (x, fh, L), (x, 0, 0), "u", segs=7)
        else:
            fr.plane(cam, pyr, (x, fh, L), (x, fh, 0), (x, 0, L), "u", segs=7)
    # road
    rkey = ("road", L, half, road, p["seed"], env, q(p["veg"]), q(p["decay"], 12), q(p["snow"], 12), p["season"],
            q(p["wet"], 8), q(p["lampsOn"], 4), q(p.get("leaves", 0), 8), p.get("roadKind", "avenue"))

    def mk_road():
        m = road_maps(L, half, road, p["seed"], kind=p.get("roadKind", "avenue"))
        rgb, a = shade_road(m, env, p["veg"], p["decay"], p["snow"], p["season"], p["wet"],
                            lamp_z=tuple(np.arange(8, L, 24.0)), lamp_x=half - 1.5, lamps_on=p["lampsOn"],
                            leaves=p.get("leaves", 0.0))
        return Pyramid(rgb, a)
    rpyr = cached(rkey, mk_road)
    floor_before = fr.z.copy()
    fr.plane(cam, rpyr, (-half, 0, L), (half, 0, L), (-half, 0, 0), "v", segs=8, near=0.5)
    floor_mask = (fr.z < floor_before - 1e-3).astype(np.float32)
    # sprites, far to near
    cv = SP.Canvas(fr.img)
    items = []
    env_k = {"night": 0.35, "blackout": 0.18, "dusk": 0.7, "dawn": 0.7, "day": 1.0, "overcast": 0.75,
             "storm": 0.45, "golden": 0.9}[env]
    rim = lin("#ffb878") * (1.6 if env in ("night", "dusk", "golden") else 0.5)
    for lz in np.arange(8, L, 24.0):
        for side in (-1, 1):
            items.append((lz, "lamp", dict(x=side * (half - 1.5), side=-side)))
    for cz in p.get("crossings", (22.0, 92.0)):
        items.append((cz - 3.5, "tl", dict(x=-(road + 0.8))))
        items.append((cz + 3.5, "tl", dict(x=road + 0.8)))
    if p["trees"] > 0:
        for i, tz in enumerate(np.arange(12, L, 15.0)):
            for side in (-1, 1):
                if K.hash01(i, side, p["seed"]) < p["trees"]:
                    items.append((tz + side * 3, "tree", dict(x=side * (road + 2.2), seed=i * 7 + side)))
    rng = np.random.default_rng(p["seed"] + 5)
    for i in range(p["parked"]):
        side = 1 if i % 2 else -1
        z = 10 + i * 9.5 + rng.random() * 3
        items.append((z, "car", dict(x=side * (road - 1.2), col=SP.CAR_COLS[i % len(SP.CAR_COLS)], front=side > 0,
                                     lights=0.0, dirt=p["decay"] + p["veg"] * 0.5)))
    for i in range(p["traffic"]):
        lane = [-5.2, -1.8, 1.8, 5.2][i % 4]
        toward = lane < 0
        spd = p["speed"] * (0.8 + 0.4 * K.hash01(i, 3))
        z0 = (i * 37.0 + K.hash01(i, 9) * 20) % (L - 10) + 5
        z = (z0 + (-1 if toward else 1) * spd * t) % (L - 8) + 6
        if p.get("stopCars") is not None:
            sc = p["stopCars"]
            z = (z0 + (-1 if toward else 1) * spd * sc) % (L - 8) + 6
        items.append((z, "car", dict(x=lane, col=SP.CAR_COLS[(i * 3) % len(SP.CAR_COLS)], front=toward,
                                     lights=p["carLights"], brake=0.0, hazard=p.get("hazard", 0.0))))
    for i in range(p["people"]):
        side = 1 if K.hash01(i, 1) < 0.5 else -1
        away = K.hash01(i, 2) < 0.5
        z0 = 6 + K.hash01(i, 3) * (L * 0.55)
        z = z0 + (1 if away else -1) * 1.35 * t
        x = side * (road + 1.2 + K.hash01(i, 4) * 3.0)
        items.append((z, "person", dict(x=x, ph=t * 5.6 + i, h=1.6 + 0.3 * K.hash01(i, 5), seed=i, away=away,
                                        build=0.85 + 0.35 * K.hash01(i, 6))))
    for i in range(p.get("crossers", 0)):
        cz = p.get("crossings", (22.0, 92.0))[0] - 1.0 + (i % 3) * 0.7
        dirn = 1 if i % 2 else -1
        x = ((i * 3.1 + dirn * 1.4 * t) % (2 * road)) - road
        items.append((cz, "crosser", dict(x=x, ph=t * 5.6 + i * 1.7, facing=dirn, seed=100 + i,
                                          h=1.6 + 0.3 * K.hash01(i, 15), coat=K.hash01(i, 16))))
    for a in p.get("animals", []):
        z = a["z"] + a.get("vz", 0.0) * t
        x = a["x"] + a.get("vx", 0.0) * t
        items.append((z, a["type"], dict(a, x=x)))
    items.sort(key=lambda it: -it[0])
    vanish = p.get("vanish")
    for z, typ, d in items:
        if z <= cam.z + 1.2:
            continue
        sx, sy = cam.proj(d["x"], 0.0, z)
        s = cam.scale(z)
        if typ == "lamp":
            SP.street_lamp(cv, sx, sy, s, on=p["lampsOn"], side=d["side"], env_k=env_k)
        elif typ == "tl":
            st = p.get("tlState")
            if st == "cycle":
                ph = (t / 3.0 + z * 0.01) % 3
                st = "green" if ph < 1.6 else ("yellow" if ph < 2.0 else "red")
            SP.traffic_light(cv, sx, sy, s, state=st or "red", on=p["tlOn"], env_k=env_k, t=t)
        elif typ == "tree":
            SP.tree(cv, sx, sy, s, h=6 + 4 * p["veg"], seed=d["seed"], season=p["season"], env_k=env_k,
                    density=0.6 + 0.4 * min(1, p["veg"] + 0.6), snow=p["snow"])
        elif typ == "car":
            SP.car_rear(cv, sx, sy, s, col=d["col"], lights=d["lights"], front=d["front"], hazard=d.get("hazard", 0),
                        t=t, dirt=d.get("dirt", 0), env_k=env_k)
        elif typ == "person":
            dv = vanish_amount(vanish, t, d["seed"])
            if dv >= 1.0:
                continue
            SP.person_front(cv, sx, sy, s, ph=d["ph"], h=d["h"], look={"rim": rim}, away=d["away"],
                            build=d["build"], dissolve=dv, seed=d["seed"])
            SP.dust_particles(fr.img, sx, sy, s, dv, seed=d["seed"], n=24)
        elif typ == "crosser":
            dv = vanish_amount(vanish, t, d["seed"])
            if dv >= 1.0:
                continue
            SP.person_side(cv, sx, sy, s, ph=d["ph"], facing=d["facing"], h=d["h"], coat=d["coat"],
                           look={"rim": rim}, dissolve=dv, seed=d["seed"])
            SP.dust_particles(fr.img, sx, sy, s, dv, seed=d["seed"])
        elif typ == "deer":
            SP.deer(cv, sx, sy, s, ph=t * 4.5 * d.get("walk", 1), facing=d.get("facing", 1), walk=d.get("walk", 1),
                    head_down=d.get("graze", 0) * (0.5 + 0.5 * math.sin(t * 0.7 + z)), env_k=env_k,
                    antlers=d.get("antlers", True), t=t)
        elif typ == "dog":
            SP.dog(cv, sx, sy, s, ph=t * 7 * d.get("walk", 1), facing=d.get("facing", 1), walk=d.get("walk", 1),
                   env_k=env_k, col=d.get("col", "#3a2e24"), sniff=d.get("sniff", 0))
    img = fr.img
    # global depth fog
    fc, dens = FOG_FOR[env]
    dens *= p.get("fogk", 1.0)
    zrel = np.where(fr.z < 1e8, fr.z - cam.z, 0.0)
    f = (1 - np.exp(-zrel * dens))[..., None] * (fr.z < 1e8)[..., None]
    img = img * (1 - f) + lin(fc) * f * (0.5 if env in ("night", "blackout") else 1.0)
    # wet street: smear of bright lights onto the floor
    if p["wet"] > 0:
        em = np.clip(img - 0.8, 0, 6) * (1 - floor_mask[..., None])
        sm = cv2.resize(em, (W // 4, H // 4), interpolation=cv2.INTER_AREA)
        sm = cv2.flip(sm, 0)
        sm = cv2.GaussianBlur(sm, (0, 0), sigmaX=1.2, sigmaY=10)
        sm = cv2.resize(sm, (W, H))
        # mirror about the horizon line
        shift = int(2 * cam.oy - H)
        sm = np.roll(sm, shift, 0)
        img += sm * floor_mask[..., None] * p["wet"] * 0.6
    if p.get("rain", 0) > 0:
        rain(img, t, p["rain"], W, H, env)
    if p.get("snowfall", 0) > 0:
        snowfall(img, t, p["snowfall"], W, H)
    if p.get("leaffall", 0) > 0:
        leaffall(img, t, p["leaffall"], W, H)
    info["anchors"] = {"street": (W * 0.5, cam.oy + 40)}
    info["cam"] = cam
    return img


def vanish_amount(vanish, t, seed):
    """vanish = (t_start, duration): staggered dissolve per person"""
    if vanish is None:
        return 0.0
    t0, dur = vanish
    off = K.hash01(seed, 77) * dur * 0.5
    return K.clamp((t - t0 - off) / (dur * 0.5), 0.0, 1.6) if t > t0 + off else 0.0


def add_billboards(rgb, a, m, seed, t=0.0, on=1.0):
    """Times-Square style glowing billboards on the lower-mid facades"""
    rng = np.random.default_rng(seed + 300)
    h, w = a.shape
    rgb = rgb.copy()
    cols = ["#ff9b42", "#ffffff", "#7fc6ff", "#ffd27a", "#e9eef5"]
    x = int(rng.integers(0, 60))
    while x < w - 80:
        bw = int(rng.integers(90, 320)); bh = int(rng.integers(60, 220))
        y1 = h - int(rng.integers(60, 120)); y0 = max(0, y1 - bh)
        if a[y0:y1, x:x + bw].mean() > 0.95:
            c = lin(rng.choice(cols))
            n = K.noise(y1 - y0, bw, max(4, bw / 6), 3, int(rng.integers(0, 999)))
            panel = (0.5 + 0.9 * n)[..., None] * c * 3.0 * on
            rgb[y0:y1, x:x + bw] = panel + (1 - on) * lin("#141618")
            rgb[y0:y0 + 3, x:x + bw] = lin("#0a0a0a")
        x += bw + int(rng.integers(30, 160))
    return rgb, a


def rain(img, t, k, W, H, env):
    rng = np.random.default_rng(int(t * 30) % 997)
    n = int(900 * k)
    m = np.zeros((H, W), np.uint8)
    xs = rng.random(n) * W; ys = rng.random(n) * H
    ln = 18 + rng.random(n) * 30
    for x, y, l in zip(xs, ys, ln):
        cv2.line(m, (int(x), int(y)), (int(x - l * 0.18), int(y + l)), 255, 1, cv2.LINE_AA)
    col = lin("#c9d6e4") * (0.35 if env in ("night", "blackout", "storm") else 0.6)
    img += (m.astype(np.float32) / 255 * 0.5)[..., None] * col


def snowfall(img, t, k, W, H):
    rng = np.random.default_rng(5)
    n = int(700 * k)
    xs = (rng.random(n) * W + np.sin(t * 0.8 + rng.random(n) * 6) * 30 + t * 25) % W
    ys = (rng.random(n) * H + t * (40 + rng.random(n) * 70)) % H
    sz = 1.0 + rng.random(n) * 2.6
    K.particles(img, list(zip(xs, ys)), sz, [lin("#eef3f8") * 0.9] * n)


def leaffall(img, t, k, W, H):
    rng = np.random.default_rng(8)
    n = int(80 * k)
    m = np.zeros((H, W), np.uint8)
    xs = (rng.random(n) * W + np.sin(t * 1.3 + rng.random(n) * 6) * 60 + t * 40) % W
    ys = (rng.random(n) * H + t * (50 + rng.random(n) * 50)) % H
    for x, y, r in zip(xs, ys, rng.random(n)):
        a = t * 3 + r * 6
        cv2.ellipse(m, (int(x), int(y)), (int(4 + r * 4), int(2 + r * 2)), a * 57, 0, 360, 255, -1, cv2.LINE_AA)
    img += 0
    al = m.astype(np.float32) / 255
    img *= (1 - al)[..., None]
    img += al[..., None] * lin("#b5652a") * 0.6
