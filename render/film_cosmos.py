"""Shot renderers for the cosmology film (mixed into Film): cosmos (galaxy field /
cosmic web fly-through), bubble (observable universe), cmb, timeline, balloon, moon.
Each returns an HDR image and fills `info` (anchors for callouts, exposure...)."""
import math
import numpy as np

from . import cosmos as C
from .components.camera_rig import ease
from .diagrams import Glow, ACCENT, WHITE


def lerp(a, b, k):
    return a + (b - a) * k


def lv(spec, key, k, default):
    v = spec.get(key, default)
    if isinstance(v, (list, tuple)) and len(v) == 2 and not isinstance(v[0], (list, tuple)):
        return lerp(v[0], v[1], k)
    return v


def smooth(x):
    x = min(max(x, 0.0), 1.0)
    return x * x * (3 - 2 * x)


def look_basis(pos, fwd, fov, W, H, roll=0.0):
    f = np.asarray(fwd, float); f /= np.linalg.norm(f)
    up = np.array([0, 0, 1.0]) if abs(f[2]) < 0.97 else np.array([0, 1.0, 0])
    r = np.cross(f, up); r /= np.linalg.norm(r)
    u = np.cross(r, f)
    if roll:
        c, s = math.cos(math.radians(roll)), math.sin(math.radians(roll))
        r, u = r * c + u * s, -r * s + u * c
    tx = math.tan(math.radians(fov) / 2); ty = tx * H / W
    return np.array([*f, *r, *u, tx, ty]), 2 * tx / W


def yp_dir(yaw, pitch):
    y, p = math.radians(yaw), math.radians(pitch)
    return np.array([math.cos(p) * math.cos(y), math.cos(p) * math.sin(y), math.sin(p)])


def project(cam, o, pts, W, H):
    pts = np.atleast_2d(np.asarray(pts, float)) - o
    z = pts @ cam[0:3]
    x = (pts @ cam[3:6]) / np.maximum(z, 1e-6) / cam[9]
    y = (pts @ cam[6:9]) / np.maximum(z, 1e-6) / cam[10]
    return np.stack([(x + 1) / 2 * W, (1 - y) / 2 * H], -1), z


# timeline geometry (x = cosmic time axis, Big Bang at 0, today at 10)
def tl_radius(x):
    x = np.maximum(np.asarray(x, float), 0)
    return 0.12 + 1.75 * (x / 10) ** 0.62 + 0.55 * np.clip((x - 6.5) / 3.5, 0, None) ** 2


class CosmosShots:
    _fields = None

    # ------------------------------------------------------------- catalogues
    def field(self, name):
        if self._fields is None:
            self._fields = {}
        if name not in self._fields:
            if name in ("web", "deep"):
                G = C.make_field(60000, 240.0, seed=3, rmin=0.08, rmax=0.6)
                per = 240.0
            elif name == "hubble":
                G = C.make_field(9000, 160.0, seed=9, rmin=0.1, rmax=0.7, sphere=True)
                per = 0.0
            elif name == "wrap":
                G = C.make_field(26, 34.0, seed=21, web=False, rmin=0.9, rmax=1.9)
                G[0, 0:3] = (0, 0, 0); G[0, 6] = 2.2; G[0, 7] = 0; G[0, 3:6] = (0.3, -0.5, 0.81)
                G[0, 3:6] /= np.linalg.norm(G[0, 3:6]); G[0, 8] = 1.6
                per = 34.0
            elif name == "bubble":
                G = C.make_field(42000, 6.0, seed=5, rmin=0.003, rmax=0.012, sphere=True)
                per = 0.0
            elif name == "timeline":
                G = self._timeline_cat()
                per = 0.0
            else:
                raise KeyError(name)
            self._fields[name] = (np.ascontiguousarray(G), per)
        return self._fields[name]

    def _timeline_cat(self):
        rng = np.random.default_rng(17)
        n = 26000
        x = 10 * rng.random(n) ** 0.85
        x = x[x > 1.2]
        n = len(x)
        ang = rng.uniform(0, 2 * np.pi, n); rad = np.sqrt(rng.random(n)) * tl_radius(x) * 0.92
        G = np.zeros((n, C.NG))
        G[:, 0] = x; G[:, 1] = rad * np.cos(ang); G[:, 2] = rad * np.sin(ang)
        nv = rng.normal(size=(n, 3)); G[:, 3:6] = nv / np.linalg.norm(nv, axis=1, keepdims=True)
        # first stars (x<3): tiny blue points; galaxies later grow slightly
        G[:, 6] = np.where(x < 3.0, 0.004, 0.006 + 0.010 * (x / 10))
        G[:, 7] = (rng.random(n) < 0.25).astype(float)
        G[:, 8] = np.where(x < 3.0, 2.2, 1.0) * rng.uniform(0.6, 1.3, n)
        G[:, 9] = rng.uniform(0, 6.28, n); G[:, 10] = np.where(x < 3.0, -0.9, rng.uniform(-0.8, 0.8, n))
        G[:, 11] = rng.integers(0, 9999, n)
        return G

    # ------------------------------------------------------------- cosmos
    def _cosmos(self, spec, sh, t, k, info):
        W, H = self.W, self.H
        ek = ease(k)
        a = spec["cam"]["from"]; b = spec["cam"].get("to", a)
        pos = np.array([lerp(pa, pb, ek) for pa, pb in zip(a["pos"], b.get("pos", a["pos"]))])
        yaw = lerp(a.get("yaw", 0), b.get("yaw", a.get("yaw", 0)), ek)
        pitch = lerp(a.get("pitch", 0), b.get("pitch", a.get("pitch", 0)), ek)
        roll = lerp(a.get("roll", 0), b.get("roll", a.get("roll", 0)), ek)
        fov = lerp(a.get("fov", 60), b.get("fov", a.get("fov", 60)), ek)
        if sh.get("alt"):
            yaw += 14; roll += 4; fov *= 0.9
        cam, pix = look_basis(pos, yp_dir(yaw, pitch), fov, W, H, roll)
        img = np.zeros((H, W, 3), np.float32)
        if spec.get("stars", 0) > 0:
            from .bodies import render_star
            P = self._P(None, 5000, t, disk=0, bh_on=0.0, star=spec["stars"], skyb=spec.get("skyb", 0.0))
            P[9] = pix
            render_star(img, cam, np.array([0, 0, 1e6]), 0.0, t, 0, 0, np.zeros(3), P, self.sky)
        name = spec.get("field", "web")
        G, per = self.field(name)
        scale = lv(spec, "scale", ek, 1.0)
        fade = lv(spec, "fade", ek, 0.0)
        fc = np.array(spec.get("fadeCenter", pos.tolist()), float) if fade > 0 else pos
        if name == "wrap":
            # explicit replicas of one small periodic box: the same galaxies repeat in every cell
            c0 = np.floor(pos / per + 0.5) * per
            for i in range(-3, 4):
                for j in range(-3, 4):
                    for kk in range(-3, 4):
                        off = c0 + np.array([i, j, kk]) * per
                        C.splat_galaxies(img, G, pos - off, cam, 0.0, 1.0, float(spec.get("fog", 90.0)), pos, 0.0,
                                         1.0, 0.0, 0.0, float(lv(spec, "bright", ek, 1.0)), t, 4.0)
        else:
            C.splat_galaxies(img, G, pos, cam, per, scale, float(spec.get("fog", 0.0)), fc, float(fade),
                             float(spec.get("fadeWidth", 25.0)), float(spec.get("outside", 0.0)),
                             float(spec.get("zred", 0.0)), float(lv(spec, "bright", ek, 1.0)), t, 0.4)
        anchors = {}
        for hname, hero in spec.get("heroes", {}).items():
            Hh = np.zeros((1, C.NG)); Hh[0, 0:3] = hero["pos"]; nv = np.array(hero.get("n", [0.3, -0.4, 0.86]))
            Hh[0, 3:6] = nv / np.linalg.norm(nv); Hh[0, 6] = hero.get("r", 3.0); Hh[0, 7] = 1.0 if hero.get("type") == "ell" else 0.0
            Hh[0, 8] = hero.get("lum", 1.4); Hh[0, 9] = 1.0; Hh[0, 10] = hero.get("tint", -0.3); Hh[0, 11] = 7
            hb = lv(hero, "bright", ek, 1.0)
            if hb > 0:
                C.splat_galaxies(img, Hh, pos, cam, 0.0, 1.0, 0.0, pos, 0.0, 1.0, 0.0, 0.0, float(hb), t, 0.05)
            sp, z = project(cam, pos, np.array(hero["pos"]), W, H)
            if z[0] > 0:
                anchors[hname] = (float(sp[0, 0]), float(sp[0, 1]))
        if name == "wrap" and spec.get("cells", 0) > 0:
            self._draw_cells(img, cam, pos, per, spec["cells"])
        wall = lv(spec, "wall", ek, 0.0)
        if wall > 0:
            self._plane(img, cam, pos, axis=0, at=spec.get("wallX", 60.0), alpha=wall, col=ACCENT)
        grid = lv(spec, "grid", ek, 0.0)
        if grid > 0:
            self._plane(img, cam, pos, axis=2, at=spec.get("gridZ", -10.0), alpha=grid, col=WHITE)
        if spec.get("arrows"):
            self._hubble_arrows(img, cam, pos, G, scale, spec["arrows"], spec.get("rH", 1e9))
        info["anchors"] = anchors
        info["cosmos_cam"] = (cam, pos)
        info["glint"] = spec.get("glint", 0.0)
        info["exposure"] = spec.get("exposure", 1.0)
        info["bloom"] = spec.get("bloom", 0.09)
        return img

    def _plane(self, img, cam, pos, axis, at, alpha, col):
        """Perspective grid plane: axis 0 = a 'wall' at x=at, axis 2 = a flat floor at z=at."""
        W, H = self.W, self.H
        g = Glow(W, H)
        span = 140.0; step = 8.0
        c = np.round(pos / step) * step
        vals = np.arange(-span, span + 1e-6, step)
        for v in vals:
            for orient in (0, 1):
                pts = np.zeros((60, 3))
                lin = np.linspace(-span, span, 60)
                if axis == 0:
                    pts[:, 0] = at
                    if orient == 0:
                        pts[:, 1] = c[1] + v; pts[:, 2] = c[2] + lin
                    else:
                        pts[:, 1] = c[1] + lin; pts[:, 2] = c[2] + v
                else:
                    pts[:, 2] = at
                    if orient == 0:
                        pts[:, 0] = c[0] + v; pts[:, 1] = c[1] + lin
                    else:
                        pts[:, 0] = c[0] + lin; pts[:, 1] = c[1] + v
                sp, z = project(cam, pos, pts, W, H)
                ok = z > 1.0
                if ok.sum() < 2:
                    continue
                d = np.linalg.norm(pts[ok] - pos, axis=1)
                a = float(alpha * 0.8 * np.exp(-d.mean() / 90))
                idx = np.where(ok)[0]
                runs = np.split(idx, np.where(np.diff(idx) != 1)[0] + 1)
                for rr in runs:
                    if len(rr) > 1:
                        g.line(sp[rr], col, 1 if axis == 2 else 2, a)
        g.apply(img, gain=0.9, glow=0.4 if axis == 0 else 0.2)

    def _draw_cells(self, img, cam, pos, per, alpha):
        W, H = self.W, self.H
        g = Glow(W, H)
        c0 = np.floor(pos / per + 0.5) * per
        rng = range(-2, 3)
        for i in rng:
            for j in rng:
                for kk in rng:
                    base = c0 + np.array([i, j, kk]) * per - per / 2
                    for ax in range(3):
                        for u in (0, 1):
                            for v in (0, 1):
                                p0 = base.copy(); p1 = base.copy()
                                o1, o2 = [d for d in range(3) if d != ax]
                                p0[o1] += u * per; p0[o2] += v * per
                                p1[:] = p0; p1[ax] += per
                                seg = np.linspace(p0, p1, 12)
                                sp, z = project(cam, pos, seg, W, H)
                                ok = z > 0.5
                                if ok.sum() < 2:
                                    continue
                                d = np.linalg.norm(seg[ok].mean(0) - pos)
                                g.line(sp[ok], WHITE, 1, alpha * 0.55 * math.exp(-d / 70))
        g.apply(img, gain=0.8, glow=0.25)

    def _hubble_arrows(self, img, cam, pos, G, scale, k, rH):
        W, H = self.W, self.H
        g = Glow(W, H)
        sel = G[(np.linalg.norm(G[:, 0:3], axis=1) < 75)][::45]
        for p in sel[:, 0:3]:
            d = np.linalg.norm(p)
            a = p * scale; b = p * scale * (1 + 0.10 * k)
            sp, z = project(cam, pos, np.stack([a, b]), W, H)
            if (z < 1).any():
                continue
            col = ACCENT if d * scale > rH else WHITE
            g.arrow(sp[0], sp[1], col, 2, 0.75 * min(1, k), head=9)
        g.apply(img, gain=1.0, glow=0.3)

    # ------------------------------------------------------------- bubble
    def _bubble(self, spec, sh, t, k, info):
        W, H = self.W, self.H
        ek = ease(k)
        dist = lv(spec, "dist", ek, 3.2)
        az = math.radians(lv(spec, "az", ek, 30.0))
        el = math.radians(lv(spec, "el", ek, 18.0))
        fov = lv(spec, "fov", ek, 50.0)
        if sh.get("alt"):
            az += math.radians(18); fov *= 0.9
        tgt = np.array(spec.get("target", [0, 0, 0]), float)
        o = tgt + dist * np.array([math.cos(el) * math.cos(az), math.cos(el) * math.sin(az), math.sin(el)])
        cam, pix = look_basis(o, tgt - o, fov, W, H, lv(spec, "roll", ek, 0.0))
        img = np.zeros((H, W, 3), np.float32)
        R = lv(spec, "radius", ek, 1.0)
        G, _ = self.field("bubble")
        inner = lv(spec, "inner", ek, 1.0)
        outside = lv(spec, "outside", ek, 0.0)
        C.splat_galaxies(img, G, o, cam, 0.0, 1.0, 0.0, np.zeros(3), float(R), 0.06 * R, float(outside),
                         float(lv(spec, "zred", ek, 0.25)), float(inner * 1.6), t, 0.35)
        centers = [[0, 0, 0]]; radii = [R]; opac = [lv(spec, "shell", ek, 1.0)]
        multi = lv(spec, "multi", ek, 0.0)
        if multi > 0:
            for c in ([1.25, 0.4, 0.1], [-0.8, 1.0, -0.2], [0.2, -1.3, 0.3], [-1.1, -0.7, -0.4]):
                centers.append(c); radii.append(R); opac.append(0.55 * multi)
        C.render_shells(img, cam, o, np.array(centers, float), np.array(radii, float), np.array(opac, float),
                        0.2 + 0.01 * t, float(spec.get("glow", 0.6)))
        anchors = {}
        sp, z = project(cam, o, np.array([0.0, 0, 0]), W, H)
        anchors["center"] = (float(sp[0, 0]), float(sp[0, 1]))
        # a point on the shell (right side, slightly up) for the "edge" callout
        e = cam[3:6] * 0.94 + cam[6:9] * 0.34
        e = e / np.linalg.norm(e) * R
        sp, z = project(cam, o, e, W, H)
        anchors["edge"] = (float(sp[0, 0]), float(sp[0, 1]))
        g = Glow(W, H)
        draw_g = False
        if spec.get("rays", 0):
            # light from the horizon converging on us
            n = 14
            for q in range(n):
                th = q / n * 2 * math.pi + 0.3
                dirv = cam[3:6] * math.cos(th) + cam[6:9] * math.sin(th)
                for s in np.arange(0, 1, 0.34):
                    ph = (s + t * 0.22) % 1.0
                    a = dirv * R * (1 - ph); b = dirv * R * max(0.0, 1 - ph - 0.12)
                    p2, _ = project(cam, o, np.stack([a, b]), W, H)
                    g.line(p2, ACCENT, 2, 0.8 * spec["rays"] * math.sin(math.pi * ph))
            draw_g = True
        rh = spec.get("hubbleSphere")
        if rh:
            rr = R * rh
            ang = math.asin(min(rr / dist, 0.999))
            px = math.tan(ang) / cam[9] * W / 2
            c = anchors["center"]
            g.circle(c, px, ACCENT, 2, 0.9 * min(1, k * 3))
            anchors["hubble"] = (c[0] + px * 0.72, c[1] - px * 0.70)
            draw_g = True
            # recession arrows: white inside, accent beyond the Hubble sphere
            sel = G[np.linalg.norm(G[:, 0:3], axis=1) < R * 0.98][::160]
            kk = spec.get("arrows", 1.0) * min(1, k * 2.5)
            for p in sel[:, 0:3]:
                dd = np.linalg.norm(p)
                a = p; b = p * (1 + 0.32)
                p2, _ = project(cam, o, np.stack([a, b]), W, H)
                g.arrow(p2[0], p2[1], ACCENT if dd > rr else WHITE, 2, 0.8 * kk, head=8)
        if draw_g:
            g.apply(img, gain=1.0, glow=0.35)
        info["anchors"] = anchors
        info["glint"] = 0.0
        info["exposure"] = spec.get("exposure", 1.0)
        info["bloom"] = 0.08
        return img

    # ------------------------------------------------------------- CMB
    def _cmb(self, spec, sh, t, k, info):
        W, H = self.W, self.H
        ek = ease(k)
        yaw = lv(spec, "yaw", ek, 0.0); pitch = lv(spec, "pitch", ek, 5.0); fov = lv(spec, "fov", ek, 70.0)
        if sh.get("alt"):
            yaw += 20; fov *= 0.9
        cam, pix = look_basis(np.zeros(3), yp_dir(yaw, pitch), fov, W, H, lv(spec, "roll", ek, 0.0))
        P = self._P(None, 5000, t, disk=0, bh_on=0.0, star=1.0, skyb=0.4); P[9] = pix
        img = np.zeros((H, W, 3), np.float32)
        C.render_cmb_sky(img, cam, float(lv(spec, "fog", ek, 0.0)), float(lv(spec, "stretch", ek, 1.0)), t, P,
                         self.sky, float(lv(spec, "starsk", ek, 0.0)))
        dim = lv(spec, "dim", ek, 1.0)
        if dim != 1.0:
            img *= dim
        ma = lv(spec, "map", ek, 0.0)
        if ma > 0:
            img *= 1 - 0.97 * ma
            Aw = lv(spec, "mapW", ek, 760.0)
            C.render_mollweide(img, W / 2, H / 2 + 40, float(Aw), float(ma), 0.6 + 0.02 * t)
        info["glint"] = 0.0
        info["exposure"] = spec.get("exposure", 1.0)
        return img

    # ------------------------------------------------------------- timeline
    def _timeline(self, spec, sh, t, k, info):
        W, H = self.W, self.H
        ek = ease(k)
        xc = lv(spec, "pan", ek, 5.0)
        dist = lv(spec, "dist", ek, 12.0)
        az = math.radians(lv(spec, "az", ek, -78.0))
        el = math.radians(lv(spec, "el", ek, 14.0))
        tgt = np.array([xc, 0, 0])
        o = tgt + dist * np.array([math.cos(el) * math.cos(az), math.cos(el) * math.sin(az), math.sin(el)])
        cam, pix = look_basis(o, tgt - o, lv(spec, "fov", ek, 56.0), W, H)
        img = np.zeros((H, W, 3), np.float32)
        reveal = lv(spec, "reveal", ek, 10.0)
        G, _ = self.field("timeline")
        Gs = G[G[:, 0] < reveal]
        if len(Gs):
            C.splat_galaxies(img, np.ascontiguousarray(Gs), o, cam, 0.0, 1.0, 0.0, o, 0.0, 1.0, 0.0, 0.0,
                             float(spec.get("bright", 1.4)), t, 0.05)
        g = Glow(W, H)
        th = np.linspace(0, 2 * np.pi, 90)
        xs = np.arange(0.0, min(reveal, 10.0) + 1e-6, 0.5)
        for x in xs:
            r = float(tl_radius(x))
            ring = np.stack([np.full_like(th, x), r * np.cos(th), r * np.sin(th)], -1)
            sp, z = project(cam, o, ring, W, H)
            g.line(sp, WHITE, 1, 0.16 if x not in (0.0,) else 0.3)
        xx = np.linspace(0, min(reveal, 10.0), 120)
        for s in (-1, 1):
            for comp in (1, 2):
                pts = np.zeros((len(xx), 3)); pts[:, 0] = xx; pts[:, comp] = s * tl_radius(xx)
                sp, z = project(cam, o, pts, W, H)
                g.line(sp, WHITE, 2, 0.28)
        # hot plasma (before 380,000 years) and the CMB surface
        hot = np.linspace(0, min(reveal, 0.5), 30)
        for x in hot:
            r = float(tl_radius(x))
            ring = np.stack([np.full_like(th, x), r * np.cos(th), r * np.sin(th)], -1)
            sp, z = project(cam, o, ring, W, H)
            g.line(sp, ACCENT, 3, 0.55)
        if reveal > 0.5:
            r = float(tl_radius(0.5))
            ring = np.stack([np.full_like(th, 0.5), r * np.cos(th), r * np.sin(th)], -1)
            sp, z = project(cam, o, ring, W, H)
            hl = spec.get("highlight") == "cmb"
            g.line(sp, ACCENT, 4 if hl else 3, 1.0 if hl else 0.7)
        g.apply(img, gain=1.0, glow=0.45 + 0.4 * (spec.get("highlight") == "cmb"))
        anchors = {}
        for name, x, h in (("bigbang", 0.0, 0.0), ("cmb", 0.5, 1.0), ("stars", 2.2, 1.0), ("galaxies", 5.5, 1.0),
                           ("today", 10.0, 1.0)):
            p = np.array([x, 0, h * float(tl_radius(x))])
            sp, z = project(cam, o, p, W, H)
            if z[0] > 0:
                anchors[name] = (float(sp[0, 0]), float(sp[0, 1]))
        info["anchors"] = anchors
        info["glint"] = 0.0
        info["bloom"] = 0.1
        return img

    # ------------------------------------------------------------- balloon
    def _balloon(self, spec, sh, t, k, info):
        W, H = self.W, self.H
        ek = ease(k)
        R = lv(spec, "R", ek, 1.0)
        az = math.radians(lv(spec, "az", ek, 20.0)); el = math.radians(lv(spec, "el", ek, 20.0))
        dist = lv(spec, "dist", ek, 3.4)
        if sh.get("alt"):
            az += math.radians(20)
        o = dist * np.array([math.cos(el) * math.cos(az), math.cos(el) * math.sin(az), math.sin(el)])
        cam, pix = look_basis(o, -o, lv(spec, "fov", ek, 50.0), W, H)
        img = np.zeros((H, W, 3), np.float32)
        if spec.get("stars", 0.5) > 0:
            from .bodies import render_star
            P = self._P(None, 5000, t, disk=0, bh_on=0.0, star=spec.get("stars", 0.5), skyb=0.25); P[9] = pix
            render_star(img, cam, np.array([0, 0, 1e6]), 0.0, t, 0, 0, np.zeros(3), P, self.sky)
        C.render_balloon(img, cam, o, float(R), t, 1.0)
        if not hasattr(self, "_bpts"):
            v = C.balloon_points(900)
            Gb = np.zeros((len(v), C.NG)); Gb[:, 3:6] = v
            rng = np.random.default_rng(4)
            Gb[:, 6] = rng.uniform(0.008, 0.02, len(v)); Gb[:, 7] = (rng.random(len(v)) < 0.25)
            Gb[:, 8] = rng.uniform(0.7, 1.3, len(v)); Gb[:, 9] = rng.uniform(0, 6.28, len(v))
            Gb[:, 10] = rng.uniform(-0.8, 0.8, len(v)); Gb[:, 11] = rng.integers(0, 999, len(v))
            self._bpts = Gb
        Gb = self._bpts.copy(); Gb[:, 0:3] = Gb[:, 3:6] * R
        # cull the far hemisphere (behind the balloon) strongly
        front = (Gb[:, 0:3] @ (o / np.linalg.norm(o))) > -0.1 * R
        Gb[~front, 8] *= 0.18
        C.splat_galaxies(img, np.ascontiguousarray(Gb), o, cam, 0.0, 1.0, 0.0, o, 0.0, 1.0, 0.0, 0.0,
                         float(spec.get("bright", 1.0)), t, 0.05)
        g = Glow(W, H)
        if spec.get("grid", 1):
            u = o / np.linalg.norm(o)
            for lat in np.radians(np.arange(-60, 61, 30)):
                th = np.linspace(0, 2 * np.pi, 120)
                pts = R * np.stack([np.cos(lat) * np.cos(th), np.cos(lat) * np.sin(th), np.full_like(th, np.sin(lat))], -1)
                self._line_front(g, cam, o, pts, u, R, WHITE, 1, 0.5)
            for lon in np.radians(np.arange(0, 180, 30)):
                th = np.linspace(0, 2 * np.pi, 120)
                pts = R * np.stack([np.cos(th) * np.cos(lon), np.cos(th) * np.sin(lon), np.sin(th)], -1)
                self._line_front(g, cam, o, pts, u, R, WHITE, 1, 0.5)
        ant = lv(spec, "ant", ek, -1.0)
        anchors = {}
        if ant >= 0:
            # great circle path, tilted
            ax1 = np.array([0.2, -0.95, 0.25]); ax1 /= np.linalg.norm(ax1)
            ax2 = np.cross(ax1, [0.3, 0.2, 0.93]); ax2 /= np.linalg.norm(ax2)
            ax1 = np.cross(ax2, np.cross(ax1, ax2)); ax1 /= np.linalg.norm(ax1)
            th = np.linspace(0, 2 * np.pi * ant, max(2, int(200 * ant) + 2))
            pts = R * 1.004 * (np.outer(np.cos(th), ax1) + np.outer(np.sin(th), ax2))
            u = o / np.linalg.norm(o)
            self._line_front(g, cam, o, pts, u, R, ACCENT, 3, 0.95)
            head = pts[-1]
            sp, z = project(cam, o, head, W, H)
            vis = head @ u > -0.05 * R
            if vis:
                g.circle(sp[0], 7, ACCENT, 0, 1.0, fill=True)
                anchors["ant"] = (float(sp[0, 0]), float(sp[0, 1]))
            start = R * ax1
            sp, z = project(cam, o, start, W, H)
            if start @ u > 0:
                g.circle(sp[0], 10, WHITE, 2, 0.9)
                anchors["start"] = (float(sp[0, 0]), float(sp[0, 1]))
        links = lv(spec, "links", ek, 0.0)
        if links > 0:
            u = o / np.linalg.norm(o)
            P0 = self._bpts[:, 3:6]
            front = np.where(P0 @ u > 0.55)[0][:60]
            pairs = []
            for i in front[:9]:
                d = np.linalg.norm(P0[front] - P0[i], axis=1)
                j = front[np.argsort(d)[2]]
                pairs.append((i, j))
            for i, j in pairs:
                seg = np.array([P0[i] * R, P0[j] * R])
                arc = np.array([ (seg[0] * (1 - s) + seg[1] * s) for s in np.linspace(0, 1, 12)])
                arc = arc / np.linalg.norm(arc, axis=1, keepdims=True) * R * 1.003
                sp, z = project(cam, o, arc, W, H)
                g.line(sp, ACCENT, 2, 0.85 * links)
        g.apply(img, gain=1.0, glow=0.35)
        info["anchors"] = anchors
        info["glint"] = 0.0
        return img

    def _line_front(self, g, cam, o, pts, u, R, col, w, a):
        vis = (pts @ u) > -0.02 * R
        sp, z = project(cam, o, pts, self.W, self.H)
        start = None
        for i in range(len(pts) + 1):
            if i < len(pts) and vis[i]:
                if start is None:
                    start = i
            else:
                if start is not None and i - start > 1:
                    g.line(sp[start:i], col, w, a)
                start = None

    # ------------------------------------------------------------- moon
    def _moon(self, spec, sh, t, k, info):
        W, H = self.W, self.H
        ek = ease(k)
        dist = lv(spec, "dist", ek, 4.0)
        az = math.radians(lv(spec, "az", ek, -30.0)); el = math.radians(lv(spec, "el", ek, 6.0))
        o = dist * np.array([math.cos(el) * math.cos(az), math.cos(el) * math.sin(az), math.sin(el)])
        off = spec.get("offset", [0, 0])
        fwd = -o + np.array([0, 0, 0.0])
        cam, pix = look_basis(o, fwd, lv(spec, "fov", ek, 40.0), W, H)
        # shift framing: aim slightly beside the moon
        if off != [0, 0]:
            tgt = cam[3:6] * off[0] + cam[6:9] * off[1]
            cam, pix = look_basis(o, -o + tgt, lv(spec, "fov", ek, 40.0), W, H)
        P = self._P(None, 5000, t, disk=0, bh_on=0.0, star=0.8, skyb=0.3); P[9] = pix
        img = np.zeros((H, W, 3), np.float32)
        l = np.array(spec.get("light", [0.6, -0.75, 0.25]), float); l /= np.linalg.norm(l)
        C.render_moon(img, cam, o, l[0], l[1], l[2], P, self.sky, 1.0, 1 if spec.get("style") == "neptune" else 0)
        sp, z = project(cam, o, np.array([0, 0, 0.0]), W, H)
        e = cam[3:6] * 0.45 + cam[6:9] * 0.35
        sp2, _ = project(cam, o, e, W, H)
        info["anchors"] = {"moon": (float(sp2[0, 0]), float(sp2[0, 1])), "center": (float(sp[0, 0]), float(sp[0, 1]))}
        info["glint"] = 0.0
        info["exposure"] = spec.get("exposure", 0.9)
        return img

    # ------------------------------------------------------------- tv
    def _tv(self, spec, sh, t, k, info):
        """Old analog TV showing static (part of it is CMB photons)."""
        import cv2
        W, H = self.W, self.H
        ek = ease(k)
        z = lv(spec, "zoom", ek, 1.0)
        img = np.zeros((H, W, 3), np.float32)
        P = self._P(None, 5000, t, disk=0, bh_on=0.0, star=0.6, skyb=0.25)
        from .bodies import render_star
        cam, pix = look_basis(np.zeros(3), yp_dir(200, 10), 60, W, H); P[9] = pix
        render_star(img, cam, np.array([0, 0, 1e6]), 0.0, t, 0, 0, np.zeros(3), P, self.sky)
        sw, shh = int(760 * z), int(560 * z)
        cx, cy = W // 2, int(H * 0.56)
        rng = np.random.default_rng(int(t * 30))
        n = rng.random((shh // 3 + 1, sw // 3 + 1)).astype(np.float32)
        n = cv2.resize(n, (sw, shh), interpolation=cv2.INTER_NEAREST)
        n = n ** 1.6 * 0.9
        n *= (0.85 + 0.15 * np.sin(np.arange(shh) * 1.2))[:, None]
        ys, xs = np.mgrid[0:shh, 0:sw]
        ex = (xs - sw / 2) / (sw / 2); ey = (ys - shh / 2) / (shh / 2)
        m = np.clip(1.4 - (np.abs(ex) ** 6 + np.abs(ey) ** 6), 0, 1)
        vig = np.clip(1.15 - 0.5 * (ex ** 2 + ey ** 2), 0, 1)
        scr = (n * m * vig)[..., None] * np.array([0.82, 0.88, 1.0], np.float32)
        # fraction of the snow that is ancient light: tinted accent speckles
        cmbk = lv(spec, "cmb", ek, 0.0)
        if cmbk > 0:
            sel = rng.random((shh // 3 + 1, sw // 3 + 1)) < 0.012 * cmbk
            sel = cv2.resize(sel.astype(np.float32), (sw, shh), interpolation=cv2.INTER_NEAREST)
            scr = scr * (1 - sel[..., None]) + sel[..., None] * np.array([1.6, 0.75, 0.25]) * m[..., None]
        y0, x0 = cy - shh // 2, cx - sw // 2
        ya, yb = max(0, y0), min(H, y0 + shh); xa, xb = max(0, x0), min(W, x0 + sw)
        img[ya:yb, xa:xb] = img[ya:yb, xa:xb] * (1 - m[ya - y0:yb - y0, xa - x0:xb - x0, None]) + scr[ya - y0:yb - y0, xa - x0:xb - x0]
        g = Glow(W, H)
        pad = 46 * z
        box = np.array([[x0 - pad, y0 - pad], [x0 + sw + pad, y0 - pad], [x0 + sw + pad, y0 + shh + pad],
                        [x0 - pad, y0 + shh + pad], [x0 - pad, y0 - pad]])
        g.line(box, WHITE, 3, 0.5)
        ant = [(cx - 40 * z, y0 - pad), (cx - 190 * z, y0 - pad - 210 * z)], [(cx + 40 * z, y0 - pad), (cx + 170 * z, y0 - pad - 230 * z)]
        for a_ in ant:
            g.line(np.array(a_), WHITE, 3, 0.5)
        g.apply(img, gain=1.0, glow=0.2)
        info["anchors"] = {"screen": (cx + sw * 0.3, cy - shh * 0.25), "antenna": (cx + 150 * z, y0 - pad - 200 * z)}
        info["glint"] = 0.0
        info["exposure"] = 1.0
        return img
