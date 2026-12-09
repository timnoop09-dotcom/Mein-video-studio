"""Film: turns script.json (storyboard) + build/timing.json (voice timing) into a
shot list and renders any frame at time t. Visual components live in their own
modules; this file only orchestrates them."""
import json, math, os
import cv2
import numpy as np
import numba as nb
from PIL import Image

from . import blackhole as bh, sky as S, post, models, astronaut as A, bodies as B, diagrams as D
from .noise import JIT
from .film_cosmos import CosmosShots
from .film_world import WorldShots
from . import cosmos as COS
from .components.camera_rig import Camera, lerp_keys, ease, DEFAULT
from .components import caption as CAP, timeline_header as TH, callout_label as CL, animated_counter as AC
from .components import clocks as CK, text_fx as TX, map_pin as MP
from .components.typo import font, tracked, tracked_width, TEXT, ACCENT

from .paths import ROOT, SCRIPT, BUILD, CACHE
LEAD = 0.25          # cut slightly before the sentence starts
XF = 0.7             # cross-dissolve at chapter changes


def lerp(a, b, k):
    return a + (b - a) * k


def interp_spec(spec, k):
    """Interpolate a {from, to} dict of numbers (astro / craft placement)."""
    a = spec["from"]; b = spec.get("to", a)
    out = {}
    for key, va in a.items():
        vb = b.get(key, va)
        out[key] = lerp(va, vb, k) if isinstance(va, (int, float)) else va
    out["pose"] = spec.get("pose", "float")
    return out


@nb.njit(**JIT)
def _splat_dust(img, pts, cam, drift, t, dens, br):
    H = img.shape[0]; W = img.shape[1]
    tx = cam[0]; ty = cam[1]
    n = int(pts.shape[0] * dens)
    for q in range(n):
        x = pts[q, 0] + drift[0] * t; y = pts[q, 1] + drift[1] * t; z = pts[q, 2] + drift[2] * t
        x = (x + 20) % 40 - 20; y = (y + 12) % 24 - 12; z = (z % 40)
        if z < 0.6:
            continue
        sx = (x / z / tx + 1) * 0.5 * W; sy = (1 - y / z / ty) * 0.5 * H
        if sx < -3 or sy < -3 or sx > W + 3 or sy > H + 3:
            continue
        rad = max(0.7, 3.2 / z)
        b = pts[q, 3] * br / (1 + z * 0.12) * (1 - min(z / 40, 1.0))
        ri = int(rad) + 2
        for yy in range(int(sy) - ri, int(sy) + ri + 1):
            if yy < 0 or yy >= H:
                continue
            for xx in range(int(sx) - ri, int(sx) + ri + 1):
                if xx < 0 or xx >= W:
                    continue
                d2 = (xx - sx) ** 2 + (yy - sy) ** 2
                w = math.exp(-d2 / (2 * rad * rad * 0.35)) * b
                img[yy, xx, 0] += w * 1.0; img[yy, xx, 1] += w * 0.78; img[yy, xx, 2] += w * 0.6


def basis_lookat(pos, target=(0, 0, 0), fov=50, W=1920, H=1080, roll=0.0):
    pos = np.asarray(pos, float)
    f = np.asarray(target, float) - pos; f /= np.linalg.norm(f)
    r = np.cross(f, [0, 0, 1.0]); r /= np.linalg.norm(r)
    u = np.cross(r, f)
    if roll:
        c, s = math.cos(math.radians(roll)), math.sin(math.radians(roll))
        r, u = r * c + u * s, -r * s + u * c
    tx = math.tan(math.radians(fov) / 2); ty = tx * H / W
    return np.array([*f, *r, *u, tx, ty]), 2 * tx / W


class Film(CosmosShots, WorldShots):
    def __init__(self, W=1920, H=1080, fps=30):
        self.W, self.H, self.fps = W, H, fps
        self.script = json.load(open(SCRIPT))
        self.timing = json.load(open(os.path.join(BUILD, "timing.json")))
        cache = CACHE
        self.sky = S.build_sky(cache)
        self.tex = bh.build_disk_tex(cache)
        self.T = bh.Tables()
        rng = np.random.default_rng(11)
        self.dust = np.stack([rng.uniform(-20, 20, 2500), rng.uniform(-12, 12, 2500), rng.uniform(0, 40, 2500),
                              rng.uniform(0.02, 0.25, 2500) ** 2], 1)
        self.chapters = {c["id"]: c["title"] for c in self.script["chapters"]}
        self._build()

    # ------------------------------------------------------------ timeline
    def _build(self):
        sents = {s["id"]: s for s in self.script["sentences"]}
        tim = self.timing["sentences"]
        shots = []
        first = tim[0]["start"] - LEAD
        shots.append(dict(start=0.0, end=first, spec=self.script["intro"], ch=1, sid=None))
        for i, tm in enumerate(tim):
            s = sents[tm["id"]]
            a = tm["start"] - LEAD
            b = (tim[i + 1]["start"] - LEAD) if i + 1 < len(tim) else tm["end"]
            spec = s["shot"]
            lim = 7.6 if spec["kind"] == "space" else 6.8
            if spec["kind"] in ("street", "skyline", "vignette", "corridor", "land", "macro", "seti"):
                lim = spec.get("splitAt", 6.2)
            if spec["kind"] in ("space", "cosmos", "bubble", "cmb", "balloon", "street", "skyline", "vignette", "corridor",
                                "land", "macro", "seti") and b - a > lim and not spec.get("noSplit"):
                m = (a + b) / 2
                shots.append(dict(start=a, end=m, spec=spec, ch=s["ch"], sid=s["id"], part=(0.0, 0.5)))
                shots.append(dict(start=m, end=b, spec=spec, ch=s["ch"], sid=s["id"], part=(0.5, 1.0), alt=True))
            else:
                shots.append(dict(start=a, end=b, spec=spec, ch=s["ch"], sid=s["id"], part=(0.0, 1.0)))
        shots.append(dict(start=tim[-1]["end"], end=self.timing["total"], spec=self.script["outro"], ch=max(self.chapters), sid="outro"))
        for i, sh in enumerate(shots):
            sh["xf"] = XF if i > 0 and sh["ch"] != shots[i - 1]["ch"] else 0.0
        self.shots = shots
        self.sent_t = {t["id"]: t for t in tim}
        self.sents = sents
        self.duration = self.timing["total"]
        # chapter start times (first sentence of each chapter)
        self.ch_start = {}
        for tm in tim:
            c = sents[tm["id"]]["ch"]
            self.ch_start.setdefault(c, tm["start"] - LEAD)
        # captions: chunked sentences
        self.caps = []
        for i, tm in enumerate(tim):
            s = sents[tm["id"]]
            ch = CAP.chunks(tm)
            keyset_all = CAP.key_indices(tm["words"], s["key"])
            off = 0
            nxt = tim[i + 1]["start"] if i + 1 < len(tim) else tm["end"]
            for ci, words in enumerate(ch):
                ks = {k - off for k in keyset_all if off <= k < off + len(words)}
                a = words[0]["t"] - 0.12 if ci > 0 else tm["start"] - 0.1
                if ci + 1 < len(ch):
                    b = ch[ci + 1][0]["t"] - 0.12
                else:
                    b = min(tm["speechEnd"] + 0.9, nxt - 0.12)
                self.caps.append(dict(a=a, b=b, words=words, keys=ks))
                off += len(words)
        if any(o["type"] in ("clocks", "clock") for s in sents.values() for o in s["shot"].get("overlays", [])):
            self._clock_table()

    def _clock_table(self):
        ids = ["s35", "s36", "s37", "s38", "s39"]
        self.clock0 = self.sent_t["s35"]["start"] - LEAD
        end = self.sent_t["s40"]["start"]
        ts = np.arange(self.clock0, end, 1 / 120)
        rate = np.ones_like(ts)
        for k, tt in enumerate(ts):
            sh = self.shot_at(tt)[0]
            ov = [o for o in sh["spec"].get("overlays", []) if o["type"] == "clocks"]
            if ov:
                p = (tt - sh["start"]) / (sh["end"] - sh["start"])
                r0, r1 = ov[0]["rNear"]
                r = math.exp(lerp(math.log(r0), math.log(r1), ease(p)))
                rate[k] = math.sqrt(max(1 - 2 / r, 0))
            else:
                rate[k] = rate[k - 1] if k else 1.0
        self.clock_ts = ts
        self.clock_near = np.concatenate([[0], np.cumsum(rate[:-1] / 120)])
        self.clock_rate = rate

    def shot_at(self, t):
        for i, sh in enumerate(self.shots):
            if sh["start"] <= t < sh["end"]:
                return sh, i
        return self.shots[-1], len(self.shots) - 1

    # ------------------------------------------------------------ rendering
    def frame(self, t, fi=0, overlays=True):
        sh, i = self.shot_at(t)
        img, info = self.render_shot(sh, t)
        if sh["xf"] > 0 and t - sh["start"] < sh["xf"] and i > 0:
            prev = self.shots[i - 1]
            img2, _ = self.render_shot(prev, t)
            w = ease((t - sh["start"]) / sh["xf"])
            img = img2 * (1 - w) + img * w
        fade = info.get("fade", 1.0)
        out = post.finish(img, fi, exposure=info.get("exposure", 1.0), bloom_k=info.get("bloom", 0.07),
                          glint=info.get("glint", 0.0), fade=fade)
        if overlays:
            out = self.overlay(out, t, sh, info)
        return out

    def _P(self, cam, rc, t, disk=1.0, dspd=1.0, skyrot=0.0, interior=0.0, star=1.0, skyb=1.0, bh_on=1.0):
        P = np.zeros(bh.NP)
        if cam is not None:
            P[0:3] = cam.e1
            P[bh.P_PIX] = cam.pix
        P[bh.P_RC] = rc
        P[bh.P_AC] = self.T.ac if self.T.rc else bh.alpha_crit(rc)
        P[bh.P_T] = t; P[bh.P_DISK] = disk; P[bh.P_DSPD] = dspd
        P[bh.P_SKYROT] = math.radians(skyrot)
        P[bh.P_INT] = interior; P[bh.P_THV] = math.pi - P[bh.P_AC]
        P[bh.P_STAR] = star; P[bh.P_SKYB] = skyb; P[bh.P_BH] = bh_on
        return P

    def render_shot(self, sh, t):
        spec = sh["spec"]
        dur = sh["end"] - sh["start"]
        k_raw = (t - sh["start"]) / max(dur, 1e-6)
        p0, p1 = sh.get("part", (0.0, 1.0))
        k = lerp(p0, p1, min(max(k_raw, 0.0), 1.08))
        kind = spec["kind"]
        info = {"k": k, "k_raw": k_raw}
        fn = getattr(self, "_" + kind)
        img = fn(spec, sh, t, k, info)
        if spec.get("photon") or spec.get("wave"):
            self._light_fx(img, spec, k, t)
        if "exposure" in spec and spec["kind"] == "space":
            info["exposure"] = spec["exposure"]
        if spec.get("fadeOut"):
            rem = sh["end"] - t
            info["fade"] = min(1.0, max(0.0, rem / spec["fadeOut"]))
        if spec.get("fadeIn"):
            info["fade"] = info.get("fade", 1.0) * min(1.0, max(0.0, (t - sh["start"]) / spec["fadeIn"])) ** 1.5
        return img, info

    def _light_fx(self, img, spec, k, t):
        """A travelling light pulse ('photon') and/or a sine wave whose wavelength stretches ('wave')."""
        W, H = self.W, self.H
        g = D.Glow(W, H)
        ph = spec.get("photon")
        if ph:
            a = np.array(ph["from"]) * [W, H]; b = np.array(ph["to"]) * [W, H]
            reach = ph.get("reach", 1.0)
            q = min(ease(min(k / ph.get("dur", 0.8), 1.0)), 1.0) * reach
            tail = 0.22
            fadeq = 1.0 if reach >= 1 else max(0.0, 1 - max(0.0, k - ph.get("dur", 0.8)) / 0.25)
            pts = [a + (b - a) * max(0.0, q - tail * u) for u in np.linspace(0, 1, 16)]
            for i in range(len(pts) - 1):
                g.line([pts[i], pts[i + 1]], D.WHITE if i < 2 else D.ACCENT, 4 - 2 * i / 15, fadeq * (1 - i / 16))
            g.circle(pts[0], 5, D.WHITE, 0, fadeq, fill=True)
        wv = spec.get("wave")
        if wv:
            lam = lerp(wv[0], wv[1], ease(k))
            x = np.linspace(140, W - 140, 900)
            y = H * 0.62 + 70 * np.sin(2 * np.pi * (x - 140) / lam - t * 3.0)
            col = D.ACCENT * (1 - ease(k)) + np.array([0.75, 0.12, 0.06]) * ease(k)
            g.line(np.stack([x, y], -1), col, 4, 0.95)
        g.apply(img, gain=1.1, glow=0.5)

    def _space(self, spec, sh, t, k, info):
        W, H = self.W, self.H
        cs = spec["cam"]
        ek = ease(k)
        p = lerp_keys(cs["from"], cs.get("to", cs["from"]), ek)
        if sh.get("alt"):
            p["az"] += 16; p["fov"] = max(p["fov"] * 0.86, 18); p["roll"] += 3; p["incl"] += 2
        visor = spec.get("visorCam", False)
        interior = 0.0
        if "interior" in spec:
            interior = lerp(spec["interior"][0], spec["interior"][1], ek)
        if "cross" in spec:
            c0, c1 = spec["cross"]
            interior = 0.14 * smooth(lerp(c0, c1, ek))
        rc = p["r"] if spec.get("bh", True) else 5000.0
        cam = Camera(p, W, H, visor=visor)
        if spec.get("bh", True):
            self.T.update(rc)
        else:
            self.T.update(5000.0)
        star = 1.0
        if "starsFade" in spec:
            a, b = spec["starsFade"]
            star = min(1.0, max(0.0, (t - a) / (b - a))) ** 1.5
        skyrot = 0.0
        if "skyRot" in spec:
            skyrot = lerp(spec["skyRot"][0], spec["skyRot"][1], ek)
        P = self._P(cam, rc, t, disk=spec.get("disk", 1.0) if spec.get("bh", True) else 0.0,
                    dspd=spec.get("diskSpeed", 1.0), skyrot=skyrot, interior=interior, star=star,
                    skyb=star, bh_on=1.0 if spec.get("bh", True) else 0.0)
        img = np.zeros((H, W, 3), np.float32)
        bh.render_bh(img, cam.vec(), P, self.T.rtab, self.T.phinf, self.T.alph, self.sky, self.tex, 0, W)
        if "field" in spec:
            fs = spec["field"]
            G, per = self.field(fs.get("name", "web"))
            fp = np.array([lerp(a, b, ek) for a, b in zip(fs["from"], fs.get("to", fs["from"]))])
            COS.splat_galaxies(img, G, fp, cam.vec(), per, 1.0, float(fs.get("fog", 0.0)), fp, 0.0, 1.0, 0.0,
                               float(fs.get("zred", 0.0)), float(fs.get("bright", 1.0)), t, 0.4)
        if spec.get("dust"):
            _splat_dust(img, self.dust, np.array([cam.tanx, cam.tany]), np.array([0.25, 0.08, -1.1]), t,
                        float(spec["dust"]), 0.5 * star)
        info["cam"] = cam; info["P"] = P
        # anchors for callouts
        info["anchors"] = self._anchors(cam, rc, interior)
        light = None
        if "astro" in spec or "craft" in spec:
            light = A.env_lighting(P, self.T, self.sky, self.tex)
        if "craft" in spec:
            cspec = interp_spec(spec["craft"], ek)
            info["anchors"]["craft"] = models.draw(img, cam, cspec, "craft", P, self.T, self.sky, self.tex, light, t)
        if "astro" in spec:
            aspec = interp_spec(spec["astro"], ek)
            look = [1, 1, 1, 1, 1]
            if "redshift" in spec:
                z = lerp(spec["redshift"][0], spec["redshift"][1], ek)
                look = [1.0, 1 - 0.55 * z, 1 - 0.85 * z, max(0.03, 1 - 0.95 * z ** 1.3), 1]
            pos = models.draw(img, cam, aspec, "astro", P, self.T, self.sky, self.tex, light, t, look=look)
            info["anchors"]["astro"] = pos
            if spec.get("tidalArrows") and pos is not None:
                D.draw_tidal_arrows(img, pos, 90, "tidal", strength=spec["tidalArrows"])
        if spec.get("mirror"):
            img[:, W // 2:] = img[:, :W - W // 2][:, ::-1]
            if "astro" in info["anchors"] and info["anchors"]["astro"] is not None:
                ax, ay = info["anchors"]["astro"]
                info["anchors"]["twin"] = (W - ax, ay)
        if spec.get("glow"):
            info["bloom"] = 0.07 * spec["glow"]
        if spec.get("glints"):
            info["glint"] = 0.9
        if "starsFade" in spec:
            info["fade"] = 1.0
        return img

    def _anchors(self, cam, rc, interior):
        out = {}
        c = cam.project_dir(-cam.e1)
        if c is None or interior > 0:
            return out
        ac = bh.alpha_crit(rc)
        rpx = math.tan(ac) / cam.tanx * cam.W / 2 if ac < 1.5 else 3000
        ang = math.radians(-35)
        out["shadowEdge"] = (c[0] + rpx * math.cos(ang) * 0.98, c[1] + rpx * math.sin(-ang) * 0.98)
        out["ring"] = (c[0] + rpx * 1.9 * math.cos(math.radians(40)), c[1] - rpx * 1.9 * math.sin(math.radians(40)))
        # a point on the near side of the disk, to the right of the hole
        rr = cam.r - (cam.r @ np.array([0, 0, 1.0])) * np.array([0, 0, 1.0])
        rr /= np.linalg.norm(rr) + 1e-9
        q = cam.project_dir(rr * 15.0 - cam.pos)
        out["disk"] = q
        out["center"] = c
        return out

    def _star(self, spec, sh, t, k, info):
        W, H = self.W, self.H
        ph = spec["phase"]
        orb = lerp(*spec.get("orbit", [0, 0]), ease(k))
        dist = lerp(*spec.get("dist", [4.5, 4.5]), ease(k))
        el = math.radians(10)
        o = np.array([dist * math.cos(el) * math.cos(math.radians(orb)), dist * math.cos(el) * math.sin(math.radians(orb)),
                      dist * math.sin(el)])
        camv, pix = basis_lookat(o, (0, 0, 0.0), fov=58, W=W, H=H)
        P = self._P(None, 5000, t, disk=0, bh_on=0.0); P[bh.P_PIX] = pix
        img = np.zeros((H, W, 3), np.float32)
        inst = lerp(*spec.get("instab", [0, 0]), k)
        R, flash, shell = 1.0, 0.0, np.zeros(3)
        if ph == "collapse":
            c = spec.get("collapseAt", 0.6)
            if k > c:
                q = (k - c) / (1 - c)
                R = 1 - 0.93 * smooth(q) ** 1.6
                flash = 0.6 * q ** 3
                inst = 1.0
            R *= 1 + 0.025 * math.sin(t * 7.0) * inst
        elif ph == "supernova":
            R = 0.0
            flash = 2.6 * math.exp(-k * 7) + 0.25 * math.exp(-k * 1.5)
            shell = np.array([0.25 + 4.2 * k ** 0.55, 2.2 * math.exp(-k * 1.1) + 0.2, t])
            ra = spec.get("revealAt", 0.55)
            if k > ra - 0.12:
                w = smooth((k - (ra - 0.12)) / 0.3)
                B.render_star(img, camv, o, R, t, inst, flash, shell, P, self.sky)
                img2 = self._bh_plate(t, r=lerp(140, 70, smooth((k - ra + 0.12) / 0.6)), incl=12, az=orb + 30, fov=50)
                info["glint"] = 0.0
                return img * (1 - w) + (img2 + 0.35 * np.maximum(img - 0.0, 0) * 0.3) * w
        B.render_star(img, camv, o, R, t, inst, flash, shell, P, self.sky)
        info["glint"] = 0.0
        info["exposure"] = 0.9
        return img

    def _bh_plate(self, t, r, incl, az, fov, yaw=0.0, pitch=0.0, disk=1.0, W=None, H=None):
        W = W or self.W; H = H or self.H
        cam = Camera(dict(r=r, incl=incl, az=az, yaw=yaw, pitch=pitch, roll=0, fov=fov), W, H)
        self.T.update(r)
        P = self._P(cam, r, t, disk=disk)
        img = np.zeros((H, W, 3), np.float32)
        bh.render_bh(img, cam.vec(), P, self.T.rtab, self.T.phinf, self.T.alph, self.sky, self.tex, 0, W)
        self._last_cam, self._last_P = cam, P
        return img

    def _funnel(self, spec, sh, t, k, info):
        W, H = self.W, self.H
        camv, pix = basis_lookat((0, -1, 0.2), (0, 0, 0.2), fov=60, W=W, H=H)
        P = self._P(None, 5000, t, disk=0, bh_on=0.0, skyb=0.6, star=0.55); P[bh.P_PIX] = pix
        img = np.zeros((H, W, 3), np.float32)
        B.render_star(img, camv, np.array([0, -1.0, 0.2]), 0.0, t, 0, 0, np.zeros(3), P, self.sky)
        ek = ease(k)
        spin = lerp(*spec.get("spin", [0, 10]), ek)
        tilt = lerp(*spec.get("tilt", [50, 50]), ek)
        deep = lerp(*spec.get("deep", [0, 0]), ek)
        brk = lerp(*spec.get("breakup", [0, 0]), ek)
        labels = D.draw_funnel(img, t, k, spin, tilt, rays=spec.get("rays", 0), matter=spec.get("matter", 0),
                               clocks=spec.get("clocks", 0), deep=deep, breakup=brk,
                               glowCore=spec.get("glowCore", 0), seed=int(t * 4) if brk > 0 else 1)
        info["labels"] = labels
        info["glint"] = 0.0
        return img

    def _cones(self, spec, sh, t, k, info):
        W, H = self.W, self.H
        camv, pix = basis_lookat((0, -1, 0.0), (0, 0, 0.0), fov=60, W=W, H=H)
        P = self._P(None, 5000, t, disk=0, bh_on=0.0, skyb=0.5, star=0.5); P[bh.P_PIX] = pix
        img = np.zeros((H, W, 3), np.float32)
        B.render_star(img, camv, np.array([0, -1.0, 0]), 0.0, t, 0, 0, np.zeros(3), P, self.sky)
        info["cones"] = D.draw_cones(img, t, k)
        info["glint"] = 0.0
        return img

    def _orbits(self, spec, sh, t, k, info):
        cs = spec["cam"]
        p = lerp_keys(cs["from"], cs["to"], ease(k))
        img = self._bh_plate(t, p["r"], p["incl"], p["az"], p["fov"])
        D.draw_orbits(img, self._last_cam, t, k)
        return img

    def _solar(self, spec, sh, t, k, info):
        W, H = self.W, self.H
        ang = math.radians(lerp(-70, -48, k))
        o = np.array([14 * math.cos(ang), 14 * math.sin(ang), 6.5])
        camv, pix = basis_lookat(o, (0, 0, -0.3), fov=50, W=W, H=H)
        P = self._P(None, 5000, t, disk=0, bh_on=0.0); P[bh.P_PIX] = pix
        sw = spec.get("swapAt", 0.4)
        q = (k - sw) / 0.08
        sunR = 0.9 * (1 - smooth(q))
        sunI = 4.0 * (1 + 2.0 * math.exp(-((k - sw - 0.04) / 0.03) ** 2))
        bh_on = smooth((k - sw - 0.05) / 0.05)
        ea = 0.4 + k * 1.3
        earth = np.array([5.0 * math.cos(ea), 5.0 * math.sin(ea), 0.0])
        light = 1.0 - 0.55 * smooth((k - sw) / 0.5)
        img = np.zeros((H, W, 3), np.float32)
        B.render_solar(img, camv, o, sunR, sunI, earth, 0.3, light, bh_on, t, P, self.sky)
        g = D.Glow(W, H)
        th = np.linspace(0, 2 * np.pi, 300)
        pts = np.stack([5 * np.cos(th), 5 * np.sin(th), 0 * th], -1)
        scr = self._proj_basis(camv, o, pts)
        g.line(scr, D.WHITE, 2, 0.35)
        g.apply(img, gain=1.0, glow=0.4)
        info["anchors"] = {"earth": tuple(self._proj_basis(camv, o, earth[None])[0])}
        info["glint"] = 0.0
        info["tagNTS"] = True
        return img

    def _proj_basis(self, camv, o, pts):
        f, r, u, tx, ty = camv[0:3], camv[3:6], camv[6:9], camv[9], camv[10]
        q = np.asarray(pts, float) - o
        z = q @ f
        x = (q @ r) / z / tx; y = (q @ u) / z / ty
        return np.stack([(x + 1) / 2 * self.W, (1 - y) / 2 * self.H], -1)

    def _earth(self, spec, sh, t, k, info):
        W, H = self.W, self.H
        pull = lerp(*spec.get("pull", [1.0, 1.15]), ease(k))
        d = 2.6 * pull
        ang = math.radians(-60 + 6 * k)
        o = np.array([d * math.cos(ang), d * math.sin(ang), 0.5])
        camv, pix = basis_lookat(o, (0, 0, 0), fov=50, W=W, H=H)
        P = self._P(None, 5000, t, disk=0, bh_on=0.0); P[bh.P_PIX] = pix
        light = lerp(*spec.get("light", [1, 1]), smooth(k))
        img = np.zeros((H, W, 3), np.float32)
        spin = lerp(*spec.get("spin", [0, 10]), k)
        cities = lerp(*spec.get("cities", [1.0, 1.0]), smooth(k)) if isinstance(spec.get("cities", 1.0), list) else spec.get("cities", 1.0)
        B.render_earth(img, camv, o, light, spec.get("frost", 0) * smooth(k), spin, P, self.sky, float(cities))
        info["glint"] = 0.0
        info["exposure"] = 1.1
        return img

    def _tidal(self, spec, sh, t, k, info):
        W, H = self.W, self.H
        spin = lerp(*spec.get("spin", [0, 10]), k)
        img = self._bh_plate(t, 11, 4, 40 + spin, 62, yaw=40)
        cam, P = self._last_cam, self._last_P
        light = A.env_lighting(P, self.T, self.sky, self.tex)
        stretch = lerp(*spec.get("stretch", [0, 0]), ease(k))
        z = 7.5
        spec_m = dict(x=0.6, y=-0.2, z=z, yaw=8 * math.sin(t * 0.3), pitch=0, roll=0)
        models.draw(img, cam, spec_m, "test", P, self.T, self.sky, self.tex, light, t, stretch=stretch)
        c = cam.project_cam((0.6, -0.2, z))
        half = 0.9 * (1 + 1.6 * stretch) + 0.26
        e = cam.project_cam((0.6 + half, -0.2, z))
        span = e[0] - c[0]
        arrows = spec.get("arrows", 1.0) * min(1.0, k * 3 + 0.2)
        stage = "grav" if spec.get("grav") else "tidal"
        pts = D.draw_tidal_arrows(img, c, span, stage, strength=0.6 + 0.8 * max(stretch, 0.4 if stage == "tidal" else 1),
                                  squeeze=spec.get("squeeze", 0), alpha=arrows)
        info["tidal"] = dict(c=c, span=span, labels=spec.get("labels", 0))
        info["glint"] = 0.0
        return img

    def _compare(self, spec, sh, t, k, info):
        W, H = self.W, self.H
        hw = W // 2
        left = self._bh_plate(t, 70, 6, 30 + 6 * k, 56, W=hw, H=H)
        camL, PL = self._last_cam, self._last_P
        lightL = A.env_lighting(PL, self.T, self.sky, self.tex)
        aspec = dict(x=0.0, y=-0.9, z=7.5, yaw=30 + 10 * k, pitch=70, roll=0, pose="float")
        models.draw(left, camL, aspec, "astro", PL, self.T, self.sky, self.tex, lightL, t)
        cL = camL.project_cam((0.0, -0.1, 7.5))
        D.draw_tidal_arrows(left, cL, 70, "tidal", strength=1.3)
        right = self._bh_plate(t, 6.5, 8, 200 + 6 * k, 84, yaw=0, pitch=-6, W=hw, H=H)
        camR, PR = self._last_cam, self._last_P
        lightR = A.env_lighting(PR, self.T, self.sky, self.tex)
        aspec2 = dict(x=0.0, y=-0.9, z=13, yaw=20 + 10 * k, pitch=70, roll=0, pose="float")
        models.draw(right, camR, aspec2, "astro", PR, self.T, self.sky, self.tex, lightR, t)
        cR = camR.project_cam((0.0, -0.1, 13))
        D.draw_tidal_arrows(right, cR, 40, "tidal", strength=0.25)
        img = np.concatenate([left, right], 1)
        img[:, hw - 2:hw + 2] = 0.6
        info["compare"] = True
        info["glint"] = 0.0
        return img

    def _galaxy(self, spec, sh, t, k, info):
        W, H = self.W, self.H
        pull = lerp(*spec.get("pull", [0, 1]), ease(k))
        d = math.exp(lerp(math.log(0.10), math.log(4.2), pull))
        el = math.radians(lerp(18, 42, pull))
        az = math.radians(30 + 25 * pull)
        o = np.array([d * math.cos(el) * math.cos(az), d * math.cos(el) * math.sin(az), d * math.sin(el)])
        camv, pix = basis_lookat(o, (0, 0, 0), fov=lerp(55, 50, pull), W=W, H=H)
        P = self._P(None, 5000, t, disk=0, bh_on=0.0); P[bh.P_PIX] = pix
        img = np.zeros((H, W, 3), np.float32)
        B.render_galaxy(img, camv, o, t, P, self.sky)
        info["glint"] = 0.12 + 0.28 * pull
        info["exposure"] = min(0.85, 0.3 + 0.9 * pull)
        return img

    def _abstract(self, spec, sh, t, k, info):
        W, H = self.W, self.H
        mode = {"theories": 0, "core": 1, "tunnel": 2, "tunnel2": 2, "bubble": 3, "bubble2": 3}[spec["mode"]]
        tt = t * (1.6 if spec["mode"] == "tunnel2" else 1.0)
        img = np.zeros((H, W, 3), np.float32)
        B.render_abstract(img, mode, tt, k)
        z = 1.0 + 0.07 * ease(k) + (0.25 * ease(k) if spec["mode"] == "bubble2" else 0)
        if z != 1.0:
            import cv2
            M = cv2.getRotationMatrix2D((W / 2, H / 2), 2 * k, z)
            img = cv2.warpAffine(img, M, (W, H), flags=cv2.INTER_LINEAR)
        info["glint"] = 0.0
        if mode == 2:
            info["exposure"] = 0.42 if spec["mode"] == "tunnel2" else 0.52
        return img

    # ------------------------------------------------------------ overlays
    def overlay(self, out, t, sh, info):
        W, H = self.W, self.H
        layer = Image.new("RGBA", (W, H), (0, 0, 0, 0))
        dur = sh["end"] - sh["start"]
        spec = sh["spec"]
        # chapter header
        for c, st in self.ch_start.items():
            if 0 <= t - st < 5.0:
                TH.draw_header(layer, c, len(self.chapters), self.chapters[c], t - st)
        p0, p1 = sh.get("part", (0, 1))
        full_start = sh["start"] - p0 / max(p1 - p0, 1e-6) * dur
        full_dur = dur / max(p1 - p0, 1e-6)
        anchors = info.get("anchors", {})
        for o in spec.get("overlays", []):
            age = t - (full_start + o.get("t0", 0) * full_dur)
            typ = o["type"]
            if typ == "title":
                TX.draw_title(layer, o["text"], age, o.get("y"))
            elif typ == "tag":
                TX.draw_tag(layer, o["text"], age, o.get("quiet", False))
            elif typ == "label":
                CL.draw_callout(layer, anchors.get(o["anchor"]), o["at"], o["text"], o.get("sub"), age)
            elif typ == "pin":
                MP.draw_pin(layer, anchors.get(o["anchor"]), o["text"], age, o.get("sub"))
            elif typ == "counter":
                kk = (t - (full_start + o["t0"] * full_dur)) / ((o["t1"] - o["t0"]) * full_dur)
                AC.draw_counter(layer, o["label"], o["from"], o["to"], o["suffix"], kk, age, o.get("note"), decimals=o.get("decimals", 0))
            elif typ == "hud":
                TX.draw_hud(layer, o["text"], o["at"], age, t)
            elif typ == "formula":
                TX.draw_formula(layer, age)
            elif typ == "pair":
                TX.draw_pair(layer, o["left"], o["right"], age)
            elif typ == "clocks":
                far = t - self.clock0
                idx = min(int((t - self.clock0) * 120), len(self.clock_near) - 1)
                near = self.clock_near[max(idx, 0)]; rate = self.clock_rate[max(idx, 0)]
                fy = None
                if o.get("fast"):
                    kk = min(max((t - sh["start"]) / dur, 0), 1)
                    fy = 10 ** (0.6 + 4.6 * ease(kk))
                CK.draw_clocks(layer, far, near, rate, t - self.clock0, fast_years=fy)
            elif typ == "clock":
                CK.draw_single(layer, o["at"], o["label"], t - self.clock0, age)
            elif typ == "twin":  # special relativity: Earth clock vs ship clock (ship = earth / gamma)
                kk = min(max((t - (full_start + o.get("t0", 0) * full_dur)) / ((o.get("t1", 0.9) - o.get("t0", 0)) * full_dur), 0), 1)
                e = o["earth"][0] + (o["earth"][1] - o["earth"][0]) * ease(kk)
                g = o["gamma"]
                fmt = o.get("fmt", "{:.1f} YRS")
                a = ease(age / 0.4) if age > 0 else 0.0
                CK.panel(layer, W * 0.27, H - 300, o.get("left", "ON EARTH"), fmt.format(e), o.get("lsub", "time at home"), a)
                CK.panel(layer, W * 0.73, H - 300, o.get("right", "ABOARD THE SHIP"), fmt.format(e / g), o.get("rsub", f"slower by ×{g:.1f}"), a, accent=True)
        if info.get("texts"):
            from PIL import ImageDraw
            d = ImageDraw.Draw(layer)
            ta = ease((t - sh["start"]) / 0.5)
            for tx in info["texts"]:
                col = ACCENT if tx["accent"] else TEXT
                aa = int(255 * ta * tx.get("a", 1.0))
                if aa <= 0:
                    continue
                f = font(tx["size"], tx["weight"])
                if tx["track"] > 0 and tx["anchor"] == "mm":
                    tracked(d, (tx["xy"][0], tx["xy"][1] - tx["size"] * 0.6), tx["text"], f, (*col, aa), tx["track"], anchor_center=True)
                else:
                    d.text(tx["xy"], tx["text"], font=f, fill=(*col, aa), anchor=tx["anchor"])
        if info.get("tagNTS"):
            TX.draw_tag(layer, "NOT TO SCALE", t - sh["start"], quiet=True)
        if "tidal" in info and info["tidal"]["labels"]:
            self._tidal_labels(layer, info["tidal"], t - sh["start"])
        if "cones" in info:
            self._cone_labels(layer, info["cones"], info["k"])
        if info.get("compare"):
            self._compare_labels(layer, t - sh["start"])
        if "labels" in info:
            self._funnel_labels(layer, info["labels"])
        if sh.get("sid") == "outro":
            for c in spec["cards"]:
                TX.draw_card(layer, c["text"], c["accent"], t - sh["start"] - c["t0"], c["t1"] - c["t0"], c.get("y", 0.70))
        # caption: adaptive top scrim when the plate behind the sentence is bright
        if any(cp["a"] <= t < cp["b"] for cp in self.caps):
            band = out[:170].astype(np.float32)
            lum = float((band @ np.array([0.2126, 0.7152, 0.0722], np.float32)).mean())
            if lum > 45:
                k_ = min(0.88, (lum - 45) / 90)
                g = np.clip(1 - np.linspace(0, 1, 240) ** 1.4, 0, 1)[:, None, None]
                top = out[:240].astype(np.float32) * (1 - k_ * g)
                out[:240] = np.clip(top, 0, 255).astype(np.uint8)
        # caption
        for cp in self.caps:
            if cp["a"] <= t < cp["b"]:
                a = min(1.0, (t - cp["a"]) / 0.15) * min(1.0, (cp["b"] - t) / 0.2)
                CAP.draw_caption(layer, cp["words"], cp["keys"], t, a)
                break
        bb = layer.getbbox()
        if bb is None:
            return out
        x0, y0, x1, y1 = bb
        x0 = max(0, x0 - 24); y0 = max(0, y0 - 24); x1 = min(W, x1 + 24); y1 = min(H, y1 + 24)
        L = np.asarray(layer.crop((x0, y0, x1, y1)), np.float32)
        a = L[:, :, 3:4] / 255.0
        reg = out[y0:y1, x0:x1].astype(np.float32)
        # soft drop shadow under every overlay element keeps text legible on bright regions
        sh_ = cv2.GaussianBlur(np.ascontiguousarray(L[:, :, 3]), (0, 0), 7) / 255.0
        reg *= (1 - 0.62 * np.clip(sh_ * 1.6, 0, 1))[..., None]
        out[y0:y1, x0:x1] = np.clip(reg * (1 - a) + L[:, :, :3] * a + 0.5, 0, 255).astype(np.uint8)
        return out

    def _small_label(self, layer, xy, text, col=TEXT, size=22, a=1.0, center=True):
        from PIL import ImageDraw
        d = ImageDraw.Draw(layer)
        f = font(size, "Bold")
        tracked(d, xy, text, f, (*col, int(255 * a)), 3, anchor_center=center)

    def _tidal_labels(self, layer, tinfo, age):
        a = min(1.0, max(0.0, (age - 0.6) / 0.5))
        cx, cy = tinfo["c"]; span = tinfo["span"]
        self._small_label(layer, (cx - span - 110, cy - 190), "STRONGER PULL", ACCENT, 22, a)
        self._small_label(layer, (cx + span - 40, cy - 190), "WEAKER PULL", TEXT, 22, a)
        self._small_label(layer, (180, cy + 210), "← BLACK HOLE", TEXT, 20, a * 0.8, center=False)

    def _cone_labels(self, layer, pos, k):
        self._small_label(layer, (pos["horizon"][0], pos["horizon"][1] - 40), "EVENT HORIZON", ACCENT, 22)
        self._small_label(layer, (pos["sing"][0] + 30, pos["sing"][1] - 70), "SINGULARITY", TEXT, 20, 0.8, center=False)
        self._small_label(layer, (1640, 990), "DISTANCE FROM CENTRE →", TEXT, 18, 0.6)
        self._small_label(layer, (160, 270), "↑ TIME", TEXT, 18, 0.6)
        a = min(1.0, max(0.0, (k - 0.55) / 0.2))
        self._small_label(layer, (W // 2 if False else 960, 250), "INSIDE: EVERY FUTURE POINTS INWARD", ACCENT, 24, a)

    def _compare_labels(self, layer, age):
        from PIL import ImageDraw
        d = ImageDraw.Draw(layer)
        a = min(1.0, age / 0.5)
        W, H = self.W, self.H
        for cx, title, l1, l2 in ((W * 0.25, "STELLAR-MASS BLACK HOLE", "~10 Suns  ·  horizon radius ~30 km", "Tides become deadly BEFORE the horizon"),
                                  (W * 0.75, "SUPERMASSIVE BLACK HOLE", "~4 million Suns  ·  horizon radius ~12 million km", "You cross the horizon FIRST")):
            self._small_label(layer, (cx, H - 230), title, ACCENT, 26, a)
            f = font(24, "Medium")
            for i, s in enumerate((l1, l2)):
                w = d.textlength(s, font=f)
                d.text((cx - w / 2, H - 186 + i * 36), s, font=f, fill=(*TEXT, int(255 * a * (0.85 if i == 0 else 1))))

    def _funnel_labels(self, layer, labels):
        for item in labels:
            if isinstance(item[0], str):
                continue
            (x, y), txt = item
            self._small_label(layer, (x, y), txt, TEXT, 20, 0.9)


def smooth(x):
    x = min(max(x, 0.0), 1.0)
    return x * x * (3 - 2 * x)
