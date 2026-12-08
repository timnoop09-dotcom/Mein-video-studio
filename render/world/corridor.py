"""Interior corridors in one-point perspective: hospital hallway, supermarket aisle, data centre,
abandoned mall, flooded subway tunnel. Walls/floor/ceiling are baked textures mapped onto planes;
lights, LEDs and fridge glow are drawn per frame as projected quads so they can flicker and die."""
import math
import numpy as np
import cv2
from . import kit as K, sprites as SP
from .kit import lin, ease, clamp
from .persp import Cam, Frame, Pyramid
from .street import cached, q

PX = 96  # texels per metre


def noise_tex(h, w, sc, seed):
    return K.noise(h, w, sc, 4, seed)


def wpoly(img, cam, pts, color, add=True, opacity=1.0, blur=0):
    """draw a world-space polygon"""
    pts = np.asarray(pts, np.float64)
    if np.any(pts[:, 2] - cam.z < 0.3):
        return
    sx, sy = cam.proj(pts[:, 0], pts[:, 1], pts[:, 2])
    H, W = img.shape[:2]
    x0, x1 = int(max(0, sx.min() - 3 - blur * 3)), int(min(W, sx.max() + 4 + blur * 3))
    y0, y1 = int(max(0, sy.min() - 3 - blur * 3)), int(min(H, sy.max() + 4 + blur * 3))
    if x1 <= x0 or y1 <= y0:
        return
    m = np.zeros((y1 - y0, x1 - x0), np.uint8)
    K.poly(m, list(zip(sx - x0, sy - y0)))
    a = m.astype(np.float32) / 255
    if blur > 0:
        a = cv2.GaussianBlur(a, (0, 0), blur)
    reg = img[y0:y1, x0:x1]
    c = np.asarray(color, np.float32)
    if add:
        reg += a[..., None] * c * opacity
    else:
        reg *= (1 - a * opacity)[..., None]
        reg += (a * opacity)[..., None] * c


def wglow(img, cam, x, y, z, r_m, color):
    if z - cam.z < 0.3:
        return
    sx, sy = cam.proj(x, y, z)
    K.particles(img, [(float(sx), float(sy))], [max(1.0, r_m * cam.scale(z))], [color])


# ----------------------------------------------------------------------------- texture builders
def wall_hospital(L, Hm, seed, side, decay):
    w, h = int(L * PX), int(Hm * PX)
    rgb = np.zeros((h, w, 3), np.float32)
    yv = (np.arange(h) / PX)[:, None]  # metres from top
    ym = Hm - yv  # height above floor
    upper = lin("#e3e8e3"); lower = lin("#a9c2b8")
    rgb[:] = np.where((ym < 1.0)[..., None], lower, upper)
    rgb[(ym > 0.88).ravel() & (ym < 0.96).ravel()] = lin("#d9ddd8") * 1.1
    rgb[(ym > 0.96).ravel() & (ym < 1.0).ravel()] = lin("#6f7f7a")
    rgb[(ym < 0.12).ravel()] = lin("#4a5552")
    rng = np.random.default_rng(seed)
    z = 2.0 + rng.random() * 2
    while z < L - 2:
        x0, x1 = int(z * PX), int((z + 1.25) * PX)
        y0 = int((Hm - 2.15) * PX)
        rgb[y0:, x0:x1] = lin("#7d9097") * (0.85 + 0.2 * rng.random())
        rgb[y0:y0 + 6, x0 - 6:x1 + 6] = lin("#3c4648")
        rgb[y0:, x0 - 6:x0] = lin("#3c4648"); rgb[y0:, x1:x1 + 6] = lin("#3c4648")
        wy0, wy1 = int((Hm - 1.9) * PX), int((Hm - 1.45) * PX)
        rgb[wy0:wy1, x0 + 30:x1 - 30] = lin("#1e2a30")
        rgb[int((Hm - 1.05) * PX):int((Hm - 1.0) * PX), x1 - 22:x1 - 8] = lin("#c9ced0")
        # door sign
        rgb[int((Hm - 2.45) * PX):int((Hm - 2.3) * PX), x0 + 20:x1 - 20] = lin("#2d5a8a")
        z += 4.5 + rng.random() * 3
    n = noise_tex(h, w, 40, seed + 7)
    rgb *= (0.92 + 0.12 * n)[..., None]
    if decay > 0:
        st = np.clip((noise_tex(h, w, 60, seed + 9) - 0.55) * 3 * decay, 0, 0.5)
        rgb *= (1 - st)[..., None]
    if side > 0:
        rgb = rgb[:, ::-1].copy()
    return rgb


def floor_tiles(L, Wm, seed, c0, c1, tile=0.6, flip=True, gloss_lines=True):
    w, h = int(Wm * PX), int(L * PX)
    xx = (np.arange(w) / PX)[None, :]
    zz = (np.arange(h) / PX)[:, None]
    chk = ((np.floor(xx / tile) + np.floor(zz / tile)) % 2)
    rgb = lin(c0)[None, None] * (1 - chk[..., None]) + lin(c1)[None, None] * chk[..., None]
    grout = ((xx % tile) < 0.012) | ((zz % tile) < 0.012)
    rgb = np.where(grout[..., None], rgb * 0.6, rgb)
    rgb *= (0.9 + 0.15 * noise_tex(h, w, 30, seed))[..., None]
    if flip:
        rgb = rgb[::-1].copy()
    return rgb.astype(np.float32)


def ceil_grid(L, Wm, seed, col="#c9ccc8", tile=0.6):
    w, h = int(Wm * PX), int(L * PX)
    xx = (np.arange(w) / PX)[None, :]
    zz = (np.arange(h) / PX)[:, None]
    rgb = np.broadcast_to(lin(col), (h, w, 3)).astype(np.float32).copy()
    grid = ((xx % tile) < 0.02) | ((zz % tile) < 0.02)
    rgb[grid] *= 0.55
    rgb *= (0.9 + 0.12 * noise_tex(h, w, 25, seed))[..., None]
    return rgb


def wall_shelves(L, Hm, seed, side, fridge=False):
    w, h = int(L * PX), int(Hm * PX)
    rgb = np.broadcast_to(lin("#2a2c30"), (h, w, 3)).astype(np.float32).copy()
    rng = np.random.default_rng(seed)
    prod = [lin(c) for c in ("#c23b2c", "#2f6fbf", "#e1b02d", "#3e9a4f", "#e8e2d4", "#8a3fa0", "#e06a1f", "#1f8a8a")]
    top = int((Hm - 2.15) * PX)
    rgb[top - 10:top, :] = lin("#d8d8d2")
    if fridge:
        rgb[top:, :] = lin("#1a1d22")
    for k in range(5):
        y_shelf = Hm - (0.18 + k * 0.45)
        ys = int(y_shelf * PX)
        rgb[ys:ys + 8, :] = lin("#bfc2c4") * (0.9 if not fridge else 0.6)
        x = 0
        while x < w:
            pw = int((0.1 + rng.random() * 0.16) * PX)
            ph = int((0.12 + rng.random() * 0.22) * PX)
            c = prod[rng.integers(len(prod))] * (0.6 + 0.4 * rng.random())
            lab = prod[rng.integers(len(prod))] * 0.9 + 0.1
            bottle = rng.random() < 0.3
            if fridge:
                c = c * 0.75
            for f_ in range(int(rng.integers(3, 8))):
                if x >= w:
                    break
                y0 = max(0, ys - ph)
                if bottle:
                    rgb[y0 + ph // 3:ys, x + 2:x + pw - 3] = c
                    rgb[y0:y0 + ph // 3, x + pw // 3:x + pw - pw // 3] = c * 0.8
                    rgb[y0 + ph // 2:y0 + ph // 2 + ph // 5, x + 2:x + pw - 3] = lab
                else:
                    rgb[y0:ys, x + 1:x + pw - 2] = c
                    rgb[y0 + ph // 3:y0 + ph // 3 + ph // 4, x + 1:x + pw - 2] = lab
                    rgb[y0:y0 + 3, x + 1:x + pw - 2] = c * 1.3
                x += pw
    if fridge:
        for z in np.arange(0, L, 1.0):
            x0 = int(z * PX)
            rgb[top:, x0:x0 + 6] = lin("#9aa0a6")
        rgb[top:top + 6] = lin("#9aa0a6"); rgb[-int(0.12 * PX):] = lin("#2a2d31")
    else:
        rgb[-int(0.12 * PX):] = lin("#1a1b1e")
    # sign band above
    for z in np.arange(3, L, 9.0):
        x0 = int(z * PX)
        rgb[int((Hm - 3.0) * PX):int((Hm - 2.6) * PX), x0:x0 + int(2.2 * PX)] = lin("#e45a1e") * 0.6
    if side > 0:
        rgb = rgb[:, ::-1].copy()
    return rgb


def wall_racks(L, Hm, seed, side):
    w, h = int(L * PX), int(Hm * PX)
    rgb = np.broadcast_to(lin("#0d0f12"), (h, w, 3)).astype(np.float32).copy()
    top = int((Hm - 2.2) * PX)
    rgb[:top] = lin("#14171b")
    xx = np.arange(w)
    rack = 0.62
    edge = ((xx / PX) % rack) < 0.035
    rgb[top:, edge] = lin("#2a2e33")
    # mesh pattern
    yy, xg = np.mgrid[0:h - top, 0:w]
    mesh = ((xg % 6 < 2) & (yy % 6 < 2))
    rgb[top:][mesh] += lin("#262a2f") * 0.6
    # unit slots
    for y in np.arange(0.1, 2.15, 0.044 * 3):
        yy_ = top + int(y * PX)
        rgb[yy_:yy_ + 1, :] = lin("#1d2125")
    rgb[top - 12:top] = lin("#30353a")
    if side > 0:
        rgb = rgb[:, ::-1].copy()
    return rgb


def wall_mall(L, Hm, seed, side, decay, veg):
    w, h = int(L * PX * 0.5), int(Hm * PX * 0.5)
    P = PX * 0.5
    rgb = np.broadcast_to(lin("#b5aea4"), (h, w, 3)).astype(np.float32).copy()
    rng = np.random.default_rng(seed)
    for lvl, ybase in enumerate((Hm, Hm - 5.5)):
        z = 1.0
        while z < L - 4:
            sw = 6 + rng.random() * 5
            x0, x1 = int(z * P), int((z + sw) * P)
            y0, y1 = int((ybase - 0.0 - 4.2 + (Hm - ybase) * 0) * P), int(ybase * P)
            y0 = int((Hm - (Hm - ybase) - 4.2) * P)
            y0 = int((Hm - ((Hm - ybase) + 4.2)) * P) if False else int(((Hm - ybase) + (Hm - (Hm - ybase) - 4.2) - (Hm - ybase)) * P)
            y1 = int((Hm - (Hm - ybase)) * P) if False else int(ybase * P) if lvl == 0 else int(ybase * P)
            yt = int((ybase - 4.2) * P)
            yb = int(ybase * P)
            glass = lin("#20262b") * (0.7 + 0.3 * rng.random())
            rgb[(h - yb) if False else max(0, h - int((Hm - ybase + 0) * P) - int(4.2 * P)):h - int((Hm - ybase) * P), x0:x1] = glass
            sy0 = h - int((Hm - ybase) * P) - int(4.9 * P)
            sy1 = h - int((Hm - ybase) * P) - int(4.3 * P)
            sc = [lin("#2b4e7a"), lin("#7a2b2b"), lin("#2b6a4a"), lin("#6a5a2b")][rng.integers(4)]
            rgb[max(0, sy0):sy1, x0 + int(0.6 * P):x1 - int(0.6 * P)] = sc * 0.8
            gy0 = h - int((Hm - ybase) * P) - int(4.2 * P)
            for gz in np.arange(z, z + sw, 1.6):
                gx = int(gz * P)
                rgb[max(0, gy0):h - int((Hm - ybase) * P), gx:gx + 3] = lin("#5a5650")
            if decay > 0:
                # broken panes
                for _ in range(int(sw * decay)):
                    bx = int((z + rng.random() * sw) * P)
                    by = h - int((Hm - ybase) * P) - int(rng.random() * 4 * P)
                    cv2.circle(rgb, (bx, by), int(0.5 * P), tuple(float(c) for c in lin("#07090b")), -1)
            z += sw + 0.8
    # balcony slab + railing at upper level
    yb = h - int(5.5 * P)
    rgb[yb:yb + int(0.5 * P)] = lin("#8e877d")
    rgb[yb - int(1.0 * P):yb - int(0.95 * P)] = lin("#cfd3d4")
    for x in range(0, w, int(0.25 * P)):
        rgb[yb - int(1.0 * P):yb, x:x + 1] = lin("#9aa0a2")
    n = noise_tex(h, w, 40, seed + 3)
    rgb *= (0.85 + 0.25 * n)[..., None]
    if decay > 0:
        st = np.clip((noise_tex(h, w, 50, seed + 11) - 0.5) * 2.5 * decay, 0, 0.6)
        rgb *= (1 - st)[..., None]
    if veg > 0:
        leaf = noise_tex(h, w, 6, seed + 13)
        vm = np.clip((noise_tex(h, w, 45, seed + 12) - (0.8 - veg * 0.45)) * 5, 0, 1)
        vm *= np.clip((np.arange(h)[:, None] / h - 0.15) * 2, 0, 1)
        green = (lin("#2f5a24") * (1 - leaf[..., None]) + lin("#5b8a34") * leaf[..., None])
        rgb = rgb * (1 - vm[..., None]) + green * vm[..., None]
    if side > 0:
        rgb = rgb[:, ::-1].copy()
    return rgb


def wall_tunnel(L, Hm, seed, side, decay):
    w, h = int(L * PX * 0.5), int(Hm * PX * 0.5)
    P = PX * 0.5
    xx = (np.arange(w) / P)[None, :]
    yy = (np.arange(h) / P)[:, None]
    rgb = np.broadcast_to(lin("#4a4b47"), (h, w, 3)).astype(np.float32).copy()
    tile = ((xx % 0.3) < 0.015) | ((yy % 0.15) < 0.012)
    rgb[np.broadcast_to(tile, (h, w))] *= 0.6
    band = (yy > Hm - 2.4) & (yy < Hm - 2.25)
    rgb[np.broadcast_to(band, (h, w))] = lin("#7a5a22")
    rgb *= (0.7 + 0.4 * noise_tex(h, w, 30, seed))[..., None]
    st = np.clip((noise_tex(h, w, 40, seed + 4) - 0.45) * 2 * (0.4 + decay), 0, 0.75)
    drip = np.clip(K.noise(h, w, 4, 2, seed + 5) * np.linspace(0.3, 1.0, h, dtype=np.float32)[:, None], 0, 1)
    rgb *= (1 - st * (0.6 + 0.4 * drip))[..., None]
    # cables
    for cy in (0.6, 0.75, 0.9):
        y = int(cy * P)
        rgb[y:y + 3] = lin("#151515")
    if side > 0:
        rgb = rgb[:, ::-1].copy()
    return rgb


def floor_tunnel(L, Wm, seed, water):
    w, h = int(Wm * PX * 0.5), int(L * PX * 0.5)
    P = PX * 0.5
    xx = (np.arange(w) / P)[None, :] - Wm / 2
    zz = (np.arange(h) / P)[:, None]
    rgb = np.broadcast_to(lin("#2b2a27"), (h, w, 3)).astype(np.float32).copy()
    rgb *= (0.6 + 0.6 * noise_tex(h, w, 10, seed))[..., None]
    sleepers = ((zz % 0.65) < 0.22) & (np.abs(xx) < 1.3)
    rgb[np.broadcast_to(sleepers, (h, w))] = lin("#3a2d22") * 0.8
    for rx in (-0.72, 0.72):
        rail = np.abs(xx - rx) < 0.04
        rgb[:, rail.ravel()] = lin("#8a7c6c") * 0.9
    rgb = rgb[::-1].copy()
    return rgb


# ----------------------------------------------------------------------------- generic box
SUBDEF = {
    "hospital": dict(L=46, w=2.9, h=3.0, amb=0.42, fog=("#0a0d0d", 0.03), dolly=[0, 5], camy=1.6, light_every=3.6, light_col="#e8f4ff"),
    "aisle": dict(L=50, w=3.0, h=4.6, fog=("#0b0b0c", 0.022), dolly=[0, 5], camy=1.65, light_every=3.0, light_col="#f4f6ff"),
    "datacenter": dict(L=36, w=2.2, h=3.2, fog=("#020407", 0.04), dolly=[0, 4], camy=1.6, light_every=3.0, light_col="#d8ecff"),
    "mall": dict(L=90, w=16, h=12, fog=("#c9c4b6", 0.006), dolly=[0, 10], camy=1.7, light_every=0, light_col="#fff4e0"),
    "tunnel": dict(L=90, w=7.0, h=5.0, amb=0.9, fog=("#020303", 0.025), dolly=[0, 6], camy=1.5, light_every=12, light_col="#ffd9a0"),
}


def render(W, H, sub, p0, t, k, info):
    d = dict(SUBDEF[sub]); d.update(p0)
    p = d
    L, wd, hg = p["L"], p["w"], p["h"]
    dz = p["dolly"] if not isinstance(p["dolly"], list) else p["dolly"][0] + (p["dolly"][1] - p["dolly"][0]) * K.ease_io(k)
    camx = p.get("camx", 0.0) + 0.05 * math.sin(t * 0.7)
    cam = Cam(W, H, p.get("fov", 62), camx, p["camy"] + 0.02 * math.sin(t * 1.3), dz, p.get("yaw", 0.0), p.get("pitch", 0.0))
    seed = p.get("seed", 3)
    decay, veg, water = p.get("decay", 0.0), p.get("veg", 0.0), p.get("water", 0.0)
    lights_on = p.get("lights", 1.0)
    fogc, fogd = p["fog"]
    bg = np.broadcast_to(lin(fogc), (H, W, 3)).astype(np.float32).copy()
    fr = Frame(W, H, bg)
    key = (sub, seed, q(decay, 6), q(veg, 6), q(water, 4))

    def mk():
        if sub == "hospital":
            l, r = wall_hospital(L, hg, seed, -1, decay), wall_hospital(L, hg, seed + 1, 1, decay)
            fl = floor_tiles(L, wd, seed, "#b9bdb9", "#a7aca8")
            ce = ceil_grid(L, wd, seed)
        elif sub == "aisle":
            l, r = wall_shelves(L, hg, seed, -1), wall_shelves(L, hg, seed + 1, 1, fridge=True)
            fl = floor_tiles(L, wd, seed, "#d4d2cc", "#c9c7c1", 0.5)
            ce = ceil_grid(L, wd, seed, "#2a2b2d", 1.2)
        elif sub == "datacenter":
            l, r = wall_racks(L, hg, seed, -1), wall_racks(L, hg, seed + 1, 1)
            fl = floor_tiles(L, wd, seed, "#5a5f66", "#535860", 0.6)
            ce = ceil_grid(L, wd, seed, "#1b1e22", 0.6)
        elif sub == "mall":
            l, r = wall_mall(L, hg, seed, -1, decay, veg), wall_mall(L, hg, seed + 1, 1, decay, veg)
            fl = floor_tiles(L, wd, seed, "#cdc6b8", "#bfb8aa", 1.0)
            if veg > 0 or decay > 0:
                h_, w_ = fl.shape[:2]
                dirt = np.clip((K.noise(h_, w_, 80, 4, seed + 20) - 0.45) * 2 * decay, 0, 0.7)
                fl *= (1 - dirt)[..., None]
                leaf = K.noise(h_, w_, 5, 2, seed + 22)
                vm = np.clip((K.noise(h_, w_, 70, 4, seed + 21) - (0.75 - veg * 0.5)) * 4, 0, 1)
                fl = fl * (1 - vm[..., None]) + vm[..., None] * (lin("#34602a") * (1 - leaf[..., None]) + lin("#6a9a3a") * leaf[..., None])
            fl = fl[::2, ::2].copy()
            # skylight ceiling: bright panes with mullions
            hc, wc = int(L * PX * 0.25), int(wd * PX * 0.25)
            P = PX * 0.25
            xx = (np.arange(wc) / P)[None, :]; zz = (np.arange(hc) / P)[:, None]
            ce = np.broadcast_to(lin("#dfe9f2") * 2.2, (hc, wc, 3)).astype(np.float32).copy()
            mull = ((xx % 2.0) < 0.12) | ((zz % 2.0) < 0.12)
            ce[np.broadcast_to(mull, (hc, wc))] = lin("#2a2c2e")
            edge = (xx < 1.5) | (xx > wd - 1.5)
            ce[np.broadcast_to(edge, (hc, wc))] = lin("#7a756c")
            if decay > 0:
                rng = np.random.default_rng(seed)
                for _ in range(int(30 * decay)):
                    cx, cz = rng.random() * wc, rng.random() * hc
                    cv2.rectangle(ce, (int(cx), int(cz)), (int(cx + 2 * P * 0.9), int(cz + 2 * P * 0.9)), (1.4, 1.6, 1.9), -1)
        else:  # tunnel
            l, r = wall_tunnel(L, hg, seed, -1, decay), wall_tunnel(L, hg, seed + 1, 1, decay)
            fl = floor_tunnel(L, wd, seed, water)
            ce = (wall_tunnel(L, wd, seed + 5, -1, decay).transpose(1, 0, 2) * 0.6).copy()
        one = lambda x: np.ones(x.shape[:2], np.float32)
        return tuple(Pyramid(x.astype(np.float32), one(x)) for x in (l, r, fl, ce))
    pl, pr, pf, pc = cached(("cor",) + key, mk)
    amb = p.get("amb", 0.55) * (0.15 + 0.85 * lights_on) if sub != "mall" else p.get("amb", 1.0)
    fog = (fogd, fogc)
    x0, x1 = -wd / 2, wd / 2
    fr.plane(cam, pc, (x0, hg, 0), (x1, hg, 0), (x0, hg, L), "v", segs=7, fog=fog, dark=amb * (0.5 if sub != "mall" else 1.0))
    fr.plane(cam, pl, (x0, hg, 0), (x0, hg, L), (x0, 0, 0), "u", segs=7, fog=fog, dark=amb)
    fr.plane(cam, pr, (x1, hg, L), (x1, hg, 0), (x1, 0, L), "u", segs=7, fog=fog, dark=amb)
    zb = fr.z.copy()
    fr.plane(cam, pf, (x0, 0, L), (x1, 0, L), (x0, 0, 0), "v", segs=8, fog=fog, dark=amb * 0.9)
    floor_m = (fr.z < zb - 1e-3).astype(np.float32)
    img = fr.img
    # far end wall
    sxa, sya = cam.proj(np.array([x0, x1]), np.array([hg, 0]), np.array([L, L]))
    endc = lin(fogc) if sub != "tunnel" else lin("#000000")
    cv2.rectangle(img, (int(sxa[0]), int(sya[0])), (int(sxa[1]), int(sya[1])), tuple(float(c) for c in endc), -1)
    refl = np.zeros_like(img)
    # ---- dynamic lights
    lc = lin(p["light_col"])
    if p["light_every"] > 0:
        rng = np.random.default_rng(seed + 100)
        nL = int(L / p["light_every"])
        for i in range(nL):
            z = 1.5 + i * p["light_every"]
            hsh = K.hash01(i, seed, 7)
            on = lights_on
            fl_amt = p.get("flicker", 0.0)
            if fl_amt > 0 and hsh < fl_amt:
                ph = t * (7 + 9 * hsh) + i
                on *= 0.15 + 0.85 * (math.sin(ph) > 0.2) * (0.6 + 0.4 * math.sin(ph * 3.7))
            if hsh > lights_on + 0.05 and lights_on < 1:
                on = 0.0
            if on <= 0.01:
                continue
            fog_k = math.exp(-max(z - cam.z, 0) * fogd * 0.5)
            if sub == "tunnel":
                for side in (-1, 1):
                    wpoly(img, cam, [(side * (wd / 2 - 0.05), 3.2, z), (side * (wd / 2 - 0.05), 3.2, z + 0.5),
                                     (side * (wd / 2 - 0.05), 3.0, z + 0.5), (side * (wd / 2 - 0.05), 3.0, z)], lc * 6 * on * fog_k)
                    wglow(img, cam, side * (wd / 2 - 0.3), 3.1, z + 0.25, 0.5, lc * 0.25 * on * fog_k)
                    wpoly(refl, cam, [(side * (wd / 2 - 0.05), -3.2, z), (side * (wd / 2 - 0.05), -3.2, z + 0.5),
                                      (side * (wd / 2 - 0.05), -3.0, z + 0.5), (side * (wd / 2 - 0.05), -3.0, z)], lc * 3 * on * fog_k, blur=3)
                continue
            lw = 0.3 if sub != "aisle" else 0.18
            ll = 1.2 if sub != "aisle" else p["light_every"] * 0.85
            pts = [(-lw, hg - 0.01, z), (lw, hg - 0.01, z), (lw, hg - 0.01, z + ll), (-lw, hg - 0.01, z + ll)]
            wpoly(img, cam, pts, lc * 5 * on * fog_k)
            wglow(img, cam, 0, hg - 0.2, z + ll / 2, 0.8, lc * (0.04 if sub == "datacenter" else 0.1) * on * fog_k)
            wpoly(refl, cam, [(x, -y, zz) for x, y, zz in pts], lc * 2.0 * on * fog_k, blur=4)
            # light pool on floor
            wpoly(img, cam, [(-wd / 2 * 0.9, 0.001, z - 0.6), (wd / 2 * 0.9, 0.001, z - 0.6), (wd / 2 * 0.9, 0.001, z + ll + 0.6),
                             (-wd / 2 * 0.9, 0.001, z + ll + 0.6)], lc * 0.06 * on * fog_k, blur=14)
    # fridge glow (aisle right wall)
    if sub == "aisle":
        fon = p.get("fridge", 1.0)
        for i in range(int(L)):
            z = i + 0.05
            hsh = K.hash01(i, 77)
            on = fon if hsh < fon + 0.02 else 0.0
            if fon < 1 and abs(hsh - fon) < 0.08:
                on *= 0.5 + 0.5 * (math.sin(t * 20 + i) > 0)
            if on <= 0.01:
                continue
            fog_k = math.exp(-max(z - cam.z, 0) * fogd * 0.5)
            x = wd / 2 - 0.02
            wpoly(img, cam, [(x, 2.1, z + 0.06), (x, 2.1, z + 0.94), (x, 0.15, z + 0.94), (x, 0.15, z + 0.06)], lin("#cfe6ff") * 0.45 * on * fog_k)
            wpoly(refl, cam, [(x, -2.1, z + 0.06), (x, -2.1, z + 0.94), (x, -0.15, z + 0.94), (x, -0.15, z + 0.06)], lin("#cfe6ff") * 0.25 * on * fog_k, blur=5)
    # server LEDs
    if sub == "datacenter":
        on_frac = p.get("leds", 1.0)
        rng = np.random.default_rng(seed + 5)
        n = 900
        zs = np.floor(rng.random(n) * L / 0.62) * 0.62 + 0.08 + rng.random(n) * 0.46; ys = 0.2 + np.floor(rng.random(n) * 15) * 0.132; sides = rng.choice([-1, 1], n)
        cols = [lin("#3bff8a"), lin("#3ba8ff"), lin("#ffb03b")]
        pts, sz, cc = [], [], []
        for i in range(n):
            if K.hash01(i, 5) > on_frac:
                continue
            if zs[i] - cam.z < 0.5:
                continue
            blink = 1.0 if (K.hash01(i, 9) < 0.6 or math.sin(t * (4 + 8 * K.hash01(i, 3)) + i) > 0) else 0.1
            sx, sy = cam.proj(sides[i] * (wd / 2 - 0.02), ys[i], zs[i])
            s = cam.scale(zs[i])
            fog_k = math.exp(-(zs[i] - cam.z) * fogd * 0.6)
            pts.append((float(sx), float(sy))); sz.append(min(2.6, max(0.8, 0.008 * s)))
            cc.append(cols[int(K.hash01(i, 11) * 3) % 3] * 5 * blink * fog_k)
        if pts:
            K.particles(img, pts, sz, cc)
            K.particles(img, pts, [x * 4 for x in sz], [c * 0.012 for c in cc])
        img += np.asarray(lin("#2a5aa0"), np.float32) * 0.015 * on_frac
    # mall: daylight beams + trees
    if sub == "mall":
        sunk = p.get("beams", 0.6)
        for i in range(6):
            z = 8 + i * 13
            xb = -3 + 6 * K.hash01(i, 4)
            wpoly(img, cam, [(xb - 1.0, hg, z), (xb + 1.0, hg, z), (xb + 3.5, 0, z + 4), (xb + 1.5, 0, z + 4)], lin("#fff1d0") * 0.05 * sunk, blur=10)
        if p.get("trees", 0) > 0:
            cv = SP.Canvas(img)
            items = []
            rng = np.random.default_rng(seed + 9)
            for i in range(int(14 * p["trees"])):
                items.append((4 + rng.random() * (L - 10), (rng.random() - 0.5) * (wd - 4), i))
            for z, x, i in sorted(items, reverse=True):
                if z - cam.z < 7.0 or abs(x) < 1.2:
                    continue
                sx, sy = cam.proj(x, 0, z)
                s = cam.scale(z)
                SP.tree(cv, float(sx), float(sy), s, h=5 + 4 * K.hash01(i, 2), seed=i + 30, season=p.get("season", "summer"), env_k=0.75,
                        sway=0.03 * math.sin(t + i))
            pts = []
            for i in range(160):
                z = 2 + K.hash01(i, 41) * (L - 4)
                if z - cam.z < 1.0:
                    continue
                x = (K.hash01(i, 42) - 0.5) * wd * 0.95
                sx, sy = cam.proj(x, 0, z)
                pts.append(((float(sx), float(sy)), cam.scale(z), z))
            SP.grass_tufts(cv, [a for a, _, _ in pts], [b for _, b, _ in pts], h=0.5, env_k=0.8, t=t, seed=3, grow=p["trees"])
    # tunnel water: reflections + ripples
    if sub == "tunnel" and water > 0:
        wl = water
        sh = int(3 * math.sin(t * 2))
        rip = (K.noise(H, W, 9, 2, int(t * 4) % 30) - 0.5)
        rr = np.roll(refl, sh, 1)
        img = img * (1 - floor_m[..., None] * wl * 0.7) + floor_m[..., None] * wl * (0.7 * lin("#07090a") + rr * (0.8 + 0.6 * rip[..., None]))
    else:
        gloss = {"hospital": 0.55, "aisle": 0.6, "datacenter": 0.35, "mall": 0.25, "tunnel": 0.1}[sub]
        img += refl * floor_m[..., None] * gloss
    if p.get("drips", 0) > 0:
        rng = np.random.default_rng(int(t * 6))
        for i in range(8):
            xx, yy = rng.random() * W, rng.random() * H * 0.6
            K.particles(img, [(xx, yy)], [1.5], [lin("#bcd0e0") * 0.6])
    vg = K.radial(H, W, W / 2, H / 2, W * 0.75, 0.6)
    img *= (0.55 + 0.45 * vg)[..., None]
    info["anchors"] = {"center": (W / 2, H / 2)}
    return img
