"""Scientific visualisations drawn as glowing anti-aliased vector lines on top of
rendered space: curved-spacetime funnel (with light paths, infalling matter,
clocks, singularity, and 'breaking' theory), light cones near the horizon,
tidal-force arrows and orbit trails."""
import math
import numpy as np
import cv2

ACCENT = np.array([1.0, 0.58, 0.20])     # #FF9B42 (linear-ish)
WHITE = np.array([0.95, 0.93, 0.90])


class Glow:
    """Collects AA vector strokes on an 8-bit canvas, then adds them (with bloom) to an HDR frame."""

    def __init__(self, W, H, ss=1):
        self.W, self.H = W, H
        self.c = np.zeros((H, W, 3), np.uint8)

    def line(self, pts, col, width=2, alpha=1.0):
        pts = np.asarray(pts, np.float64)
        if len(pts) < 2:
            return
        bgr = tuple(int(255 * min(1, c * alpha)) for c in col)
        p = np.round(pts * 16).astype(np.int32).reshape(-1, 1, 2)
        cv2.polylines(self.c, [p], False, bgr, max(1, int(round(width))), cv2.LINE_AA, shift=4)

    def circle(self, c, r, col, width=2, alpha=1.0, fill=False):
        bgr = tuple(int(255 * min(1, x * alpha)) for x in col)
        cv2.circle(self.c, (int(c[0] * 16), int(c[1] * 16)), max(1, int(r * 16)), bgr,
                   -1 if fill else max(1, int(width)), cv2.LINE_AA, shift=4)

    def arrow(self, a, b, col, width=4, alpha=1.0, head=18):
        a = np.asarray(a, float); b = np.asarray(b, float)
        v = b - a; L = np.linalg.norm(v)
        if L < 2:
            return
        u = v / L; n = np.array([-u[1], u[0]])
        hb = b - u * head
        self.line([a, hb + u * 2], col, width, alpha)
        tri = np.array([b, hb + n * head * 0.55, hb - n * head * 0.55])
        bgr = tuple(int(255 * min(1, c * alpha)) for c in col)
        cv2.fillPoly(self.c, [np.round(tri * 16).astype(np.int32)], bgr, cv2.LINE_AA, shift=4)

    def apply(self, img, gain=1.6, glow=1.2):
        f = self.c.astype(np.float32) / 255.0
        f = f ** 2.2
        g = cv2.GaussianBlur(cv2.resize(f, (self.W // 4, self.H // 4), interpolation=cv2.INTER_AREA), (0, 0), 3)
        g = cv2.resize(g, (self.W, self.H), interpolation=cv2.INTER_LINEAR)
        img += f * gain + g * glow * 2.5
        return img


class Persp:
    def __init__(self, W, H, spin, tilt, dist=26.0, target=(0, 0, -2.5), fov=48):
        self.W, self.H = W, H
        s, t = math.radians(spin), math.radians(tilt)
        self.pos = np.array([dist * math.cos(t) * math.cos(s), dist * math.cos(t) * math.sin(s), dist * math.sin(t)]) + np.array(target)
        f = np.array(target) - self.pos; f /= np.linalg.norm(f)
        r = np.cross(f, [0, 0, 1.0]); r /= np.linalg.norm(r)
        u = np.cross(r, f)
        self.f, self.r, self.u = f, r, u
        self.k = 1 / math.tan(math.radians(fov) / 2)

    def proj(self, P):
        P = np.asarray(P, float) - self.pos
        z = P @ self.f
        x = (P @ self.r) / np.maximum(z, 1e-3) * self.k
        y = (P @ self.u) / np.maximum(z, 1e-3) * self.k
        return np.stack([(x + 1) / 2 * self.W, (1 - y * self.W / self.H) / 2 * self.H], -1), z


def funnel_z(r, deep):
    base = -6.0 / np.sqrt(r)
    throat = -deep * 26.0 * np.exp(-(r - 1.0) * 1.6)
    return base + throat


def draw_funnel(img, t, k, spin, tilt, rays=0, matter=0, clocks=0, deep=0.0, breakup=0.0, glowCore=0, seed=1):
    H, W = img.shape[:2]
    cam = Persp(W, H, spin, tilt, dist=27.0 - 4 * deep, target=(0, 0, -3.0 - 4 * deep))
    g = Glow(W, H)
    rng = np.random.default_rng(seed)
    r_rings = np.geomspace(1.15, 13.0, 22)
    th = np.linspace(0, 2 * np.pi, 241)
    for idx, r in enumerate(r_rings):
        z = funnel_z(np.full_like(th, r), deep)
        pts3 = np.stack([r * np.cos(th), r * np.sin(th), z], -1)
        p, zz = cam.proj(pts3)
        inner = 1 - idx / len(r_rings)
        col = WHITE * (1 - inner) + ACCENT * inner
        a = 0.35 + 0.55 * inner
        if breakup > 0:
            segs = np.array_split(np.arange(len(th)), 30)
            for sg in segs:
                if rng.random() < breakup * 0.75:
                    continue
                jit = rng.normal(0, 6 * breakup, 2)
                g.line(p[sg] + jit, col, 2, a * (1 - 0.4 * breakup))
        else:
            g.line(p, col, 2, a)
    rr = np.geomspace(1.15, 13.0, 80)
    for a_ in np.linspace(0, 2 * np.pi, 36, endpoint=False):
        z = funnel_z(rr, deep)
        pts3 = np.stack([rr * math.cos(a_), rr * math.sin(a_), z], -1)
        p, _ = cam.proj(pts3)
        if breakup > 0:
            for sg in np.array_split(np.arange(len(rr)), 8):
                if rng.random() < breakup * 0.75:
                    continue
                g.line(p[sg] + rng.normal(0, 6 * breakup, 2), WHITE, 1, 0.3)
        else:
            g.line(p, WHITE, 1, 0.32)
    # horizon ring
    zh = funnel_z(np.full_like(th, 1.15), deep)
    ph, _ = cam.proj(np.stack([1.15 * np.cos(th), 1.15 * np.sin(th), zh], -1))
    g.line(ph, ACCENT, 3, 1.0)
    if rays:
        for n in range(7):
            a0 = n / 7 * 2 * np.pi + 0.3
            s = np.linspace(0, 1, 160)
            prog = min(1.0, max(0.0, k * 1.5 - n * 0.06))
            s = s[s <= prog]
            if len(s) < 2:
                continue
            r = 13 * (1 - s) + 1.15 * s
            a = a0 + 2.6 * s ** 2
            z = funnel_z(r, deep) + 0.15
            p, _ = cam.proj(np.stack([r * np.cos(a), r * np.sin(a), z], -1))
            g.line(p, ACCENT * 1.0 + 0.2, 3, 1.0)
            g.circle(p[-1], 6, (1, 0.9, 0.7), fill=True)
    if matter:
        for n in range(26):
            ph0 = rng.random()
            sp = (ph0 + k * 0.9) % 1.0
            a0 = rng.random() * 2 * np.pi
            s = np.linspace(max(0, sp - 0.25), sp, 30)
            r = 12 * (1 - s) ** 1.2 + 1.15 * s
            a = a0 + 5 * s ** 1.5
            z = funnel_z(r, deep) + 0.2
            p, _ = cam.proj(np.stack([r * np.cos(a), r * np.sin(a), z], -1))
            g.line(p, (0.9, 0.75, 0.6), 2, 0.6)
            g.circle(p[-1], 5, (1, 0.85, 0.6), fill=True)
    labels = []
    if clocks:
        for r, a0 in ((11.0, 0.6), (5.0, 2.4), (2.2, 4.2)):
            rate = math.sqrt(max(1 - 2 / (r + 0.9), 0.0))
            z = funnel_z(np.array([r]), deep)[0] + 0.3
            p, _ = cam.proj(np.array([[r * math.cos(a0), r * math.sin(a0), z]]))
            c = p[0]
            rad = 26
            g.circle(c, rad, WHITE, 3, 0.95)
            ang = t * 2.2 * rate
            g.line([c, c + rad * 0.8 * np.array([math.sin(ang), -math.cos(ang)])], ACCENT, 3, 1)
            g.line([c, c + rad * 0.5 * np.array([math.sin(ang / 12), -math.cos(ang / 12)])], WHITE, 3, 1)
            labels.append((c + np.array([0, rad + 24]), f"{rate:.2f}x"))
    if deep > 0 or glowCore:
        zc = funnel_z(np.array([1.15]), deep)[0] - 1.5 * deep
        p, _ = cam.proj(np.array([[0, 0, zc]]))
        c = p[0]
        yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
        d2 = (xx - c[0]) ** 2 + (yy - c[1]) ** 2
        core = (np.exp(-d2 / (2 * 6.0 ** 2)) * 6 + np.exp(-d2 / (2 * 40.0 ** 2)) * 0.5) * (0.4 * deep + 0.6 * glowCore)
        img += core[..., None] * np.array([1.0, 0.85, 0.75], np.float32)
        labels.append(("core", c))
    g.apply(img)
    return labels


def draw_cones(img, t, k):
    """Light cones tipping over as they approach and cross the event horizon (side view)."""
    H, W = img.shape[:2]
    g = Glow(W, H)
    x0, x1 = 240, 1700          # r = 0 ... r = 6 (units of M); horizon at r = 2
    yb, yt = 960, 300
    X = lambda r: x0 + (x1 - x0) * r / 6.0
    # singularity (r=0) and horizon
    g.line([[X(0), yt - 40], [X(0), yb + 20]], (0.6, 0.6, 0.65), 2, 0.8)
    zz = np.linspace(yt - 40, yb + 20, 60)
    g.line(np.stack([X(0) + 6 * np.sin(zz * 0.3), zz], -1), (0.9, 0.9, 0.95), 2, 0.7)
    g.line([[X(2), yt - 60], [X(2), yb + 30]], ACCENT, 4, 1.0)
    g.line([[x0 - 20, yb + 40], [x1 + 60, yb + 40]], WHITE, 2, 0.45)
    # cones: in Eddington-Finkelstein-like coordinates the inward edge stays at 45 deg,
    # the outward edge tilts with slope (1-2/r)/(1+2/r)
    ys = [yb - 40, yb - 40, yb - 40, yb - 40, yb - 40, yb - 40]
    rs = [5.4, 4.2, 3.1, 2.0, 1.35, 0.75]
    for idx, r in enumerate(rs):
        appear = min(1.0, max(0.0, k * 2.2 - idx * 0.22))
        if appear <= 0:
            continue
        cx = X(r); cy = 720 if idx % 2 == 0 else 560
        h = 120
        slope_out = (1 - 2 / r) / (1 + 2 / r)
        left = np.array([cx - h, cy - h])
        right = np.array([cx + h * slope_out * 1.0, cy - h])
        col = ACCENT if r <= 2.0 else WHITE
        g.line([left, [cx, cy], right], col, 3, appear)
        # cone opening ellipse
        mid = (left + right) / 2; wdt = abs(right[0] - left[0]) / 2
        ang = np.linspace(0, 2 * np.pi, 60)
        g.line(np.stack([mid[0] + wdt * np.cos(ang), mid[1] + 12 * np.sin(ang)], -1), col, 2, appear * 0.8)
        g.circle([cx, cy], 6, (1, 1, 1), fill=True, alpha=appear)
    # infalling worldline
    s = np.linspace(0, min(1.0, k * 1.1), 120)
    r = 6.0 - 5.4 * s
    y = 940 - 650 * s ** 1.4
    g.line(np.stack([X(r), y], -1), (0.75, 0.85, 1.0), 3, 0.9)
    g.apply(img)
    return {"horizon": (X(2), yt - 60), "sing": (X(0), yt - 40), "future": (X(0.9), 430)}


def draw_tidal_arrows(img, anchor, span, stage, strength=1.0, labels=False, squeeze=False, alpha=1.0):
    """anchor = screen centre of the body, span = half length in px (body axis horizontal,
    black hole to the left). stage 'grav': all pulls point to the hole (near longest);
    stage 'tidal': differential arrows (stretch + squeeze)."""
    H, W = img.shape[:2]
    g = Glow(W, H)
    cx, cy = anchor
    pts = []
    if stage == "grav":
        for f, L in ((-1, 230), (0, 150), (1, 95)):
            x = cx + f * span
            g.arrow([x, cy - 110], [x - L * strength, cy - 110], ACCENT, 6, alpha, 26)
            g.line([[x, cy - 92], [x, cy - 40]], WHITE, 2, 0.5 * alpha)
            pts.append((x - L * strength / 2, cy - 150))
    else:
        L = 170 * strength
        g.arrow([cx - span, cy], [cx - span - L, cy], ACCENT, 7, alpha, 28)
        g.arrow([cx + span, cy], [cx + span + L, cy], ACCENT, 7, alpha, 28)
        if squeeze:
            for f in (-0.35, 0.35):
                x = cx + f * span
                g.arrow([x, cy - 190], [x, cy - 80], WHITE, 4, alpha * 0.8, 18)
                g.arrow([x, cy + 190], [x, cy + 80], WHITE, 4, alpha * 0.8, 18)
    g.apply(img, gain=1.3)
    return pts


def draw_orbits(img, cam, t, k):
    """Stars on calm Keplerian orbits around the black hole (world units of M)."""
    H, W = img.shape[:2]
    g = Glow(W, H)
    sprites = []
    rng = np.random.default_rng(5)
    for n in range(6):
        a = 70 + 22 * n
        e = 0.15 + 0.35 * rng.random()
        inc = math.radians(rng.uniform(-25, 25)); node = rng.uniform(0, 2 * np.pi)
        Rz = np.array([[math.cos(node), -math.sin(node), 0], [math.sin(node), math.cos(node), 0], [0, 0, 1]])
        Rx = np.array([[1, 0, 0], [0, math.cos(inc), -math.sin(inc)], [0, math.sin(inc), math.cos(inc)]])
        M = Rz @ Rx
        E = np.linspace(0, 2 * np.pi, 200)
        pts = np.stack([a * (np.cos(E) - e), a * math.sqrt(1 - e * e) * np.sin(E), 0 * E], -1) @ M.T
        scr = []
        for p in pts:
            q = cam.project_dir(p - cam.pos)
            scr.append(q if q is not None else (np.nan, np.nan))
        scr = np.array(scr, float)
        ok = ~np.isnan(scr[:, 0])
        if ok.sum() > 2:
            g.line(scr[ok], WHITE, 1, 0.28)
        # position: mean anomaly advances with a^-1.5
        Mn = rng.uniform(0, 2 * np.pi) + t * 9.0 * (a / 70) ** -1.5
        En = Mn
        for _ in range(6):
            En = Mn + e * math.sin(En)
        p = np.array([a * (math.cos(En) - e), a * math.sqrt(1 - e * e) * math.sin(En), 0]) @ M.T
        q = cam.project_dir(p - cam.pos)
        if q is not None:
            sprites.append((q, n))
    g.apply(img, gain=1.0, glow=0.6)
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
    cols = [(1.0, 0.85, 0.7), (0.8, 0.88, 1.0), (1.0, 0.7, 0.5), (0.9, 0.92, 1.0), (1.0, 0.95, 0.85), (0.75, 0.85, 1.0)]
    for (q, n) in sprites:
        x0, x1 = int(max(0, q[0] - 60)), int(min(W, q[0] + 60))
        y0, y1 = int(max(0, q[1] - 60)), int(min(H, q[1] + 60))
        if x1 <= x0 or y1 <= y0:
            continue
        d2 = (xx[y0:y1, x0:x1] - q[0]) ** 2 + (yy[y0:y1, x0:x1] - q[1]) ** 2
        s = np.exp(-d2 / 18.0) * 12 + np.exp(-d2 / 300.0) * 0.6
        img[y0:y1, x0:x1] += s[..., None] * np.array(cols[n], np.float32)
    return sprites
