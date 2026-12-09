"""Ground-level scenes with people for "What If We Discovered Alien Life Tomorrow?".

  dish        radio telescope(s) in a remote desert at night / dusk, optional incoming radio waves
  nightsky    Milky Way landscapes: lone figure on a summit, students at a telescope, observatory dome
  ctrl        control room: wide (backs of the team), screen close-ups, a shocked face, team at the wall
  verify      three independent observatories, the same signal
  conference  press conference / government statement / international summit
  square      city square at night with a giant screen and a crowd (still, cheer, worry)
  news        TV broadcast graphic / family watching at home
  feed        phone with a social feed full of the news
  facade      buildings at dusk: government, university, place of worship (two styles), school
  lab         biology lab with a microscope
  emptysky    rooftop at dusk, people scanning an empty sky
  launchpad   rocket launch at dawn
"""
import math
from functools import lru_cache
import numpy as np
import cv2
from . import kit as K, sprites as SP, sky as S, buildings as B
from .kit import lin, ease, smooth, clamp
from .seti_kit import (text, fill, sun, sphere, ACC, TXT, BLUE, SCREEN, WARM, rglow, frect, rect, wave_line, night_sky,
                       sky_view, ridge, dish as draw_dish, figure_back, head_profile, DARK, screen_panel)
from .street import cached


# ============================================================================ screen contents
@lru_cache(4)
def _waterfall_tex(h, w, seed=3):
    n = np.random.default_rng(seed).random((h * 2, w)).astype(np.float32)
    n = cv2.GaussianBlur(n, (0, 0), 0.8)
    return n


def panel_waterfall(img, x0, y0, x1, y1, t, sig=1.0, sx=0.62, gain=1.0):
    w, h = int(x1 - x0), int(y1 - y0)
    tex = _waterfall_tex(h, w)
    off = int(t * 40) % h
    n = tex[off:off + h]
    base = (n ** 3)[..., None] * lin("#2a6ad0") * 0.55 + (n ** 8)[..., None] * lin("#9fe0ff") * 0.6
    # narrow-band signal: a vertical line of repeating pulses scrolling down
    yy = (np.arange(h)[:, None] + off).astype(np.float32)
    xx = np.arange(w)[None, :].astype(np.float32)
    puls = ((yy // 14) % 6 < 3).astype(np.float32)
    line = np.exp(-((xx - w * sx) / 2.2) ** 2) * puls * sig
    base += line[..., None] * ACC * 2.4
    img[int(y0):int(y0) + h, int(x0):int(x0) + w] = img[int(y0):int(y0) + h, int(x0):int(x0) + w] * 0.15 + base * gain
    return x0 + w * sx


def panel_pulses(img, x0, y0, x1, y1, t, sig=1.0, gain=1.0, mark=0.0):
    w, h = x1 - x0, y1 - y0
    xs = np.linspace(x0 + 10, x1 - 10, 500)
    u = (xs - x0) / w
    rng = np.sin(xs * 1.7 + t * 30) * np.sin(xs * 0.31) * 0.08
    pulse = np.where(((u * 9 + t * 0.6) % 1.0) < 0.12, 1.0, 0.0) * sig
    ys = y0 + h * 0.62 - h * (rng + 0.42 * pulse)
    wave_line(img, np.stack([xs, ys], 1), (ACC * 1.3 if sig > 0.3 else SCREEN * 0.8) * gain, 2.5)
    fill(img, lambda m: K.line(m, (x0 + 10, y0 + h * 0.62), (x1 - 10, y0 + h * 0.62), 1), SCREEN * 0.15 * gain, add=True)
    if mark > 0:
        for i in range(9):
            px = x0 + ((i - t * 0.6) % 9) / 9 * w + w * 0.06
            if x0 < px < x1 - 10:
                fill(img, lambda m, px=px: [K.line(m, (px - 10, y0 + 12), (px + 10, y0 + 12), 2), K.line(m, (px, y0 + 12), (px, y0 + 22), 2)],
                     ACC * mark * gain, add=True)


def panel_graphs(img, x0, y0, x1, y1, t, gain=1.0, seed=0):
    w, h = x1 - x0, y1 - y0
    for gx in range(2):
        for gy in range(2):
            a0, b0 = x0 + gx * w / 2 + 14, y0 + gy * h / 2 + 14
            a1, b1 = a0 + w / 2 - 28, b0 + h / 2 - 28
            frect(img, a0, b0, a1, b1, SCREEN * 0.04 * gain, add=True)
            xs = np.linspace(a0 + 6, a1 - 6, 160)
            ph = gx * 1.3 + gy * 2.1 + seed
            if (gx + gy) % 2 == 0:
                ys = b1 - 10 - (b1 - b0 - 20) * (0.3 + 0.25 * np.sin((xs - a0) / 22 + ph + t) * np.exp(-((xs - a0) / (a1 - a0) - 0.6) ** 2 * 6))
                wave_line(img, np.stack([xs, ys], 1), SCREEN * 0.9 * gain, 2)
            else:
                for i, x in enumerate(np.linspace(a0 + 14, a1 - 14, 12)):
                    hh = (b1 - b0 - 30) * (0.2 + 0.7 * abs(math.sin(i * 0.9 + ph + t * 0.4)))
                    frect(img, x - 7, b1 - 8 - hh, x + 7, b1 - 8, (ACC if i == 7 else SCREEN) * 0.6 * gain)


def panel(img, kind, x0, y0, x1, y1, t, sig=1.0, gain=1.0, mark=0.0):
    frect(img, x0, y0, x1, y1, lin("#06101e") * gain)
    if kind == "waterfall":
        panel_waterfall(img, x0, y0, x1, y1, t, sig, gain=gain)
    elif kind == "pulses":
        panel_pulses(img, x0, y0, x1, y1, t, sig, gain, mark)
    elif kind == "graphs":
        panel_graphs(img, x0, y0, x1, y1, t, gain)
    elif kind == "noise":
        panel_waterfall(img, x0, y0, x1, y1, t, 0.0, gain=gain)
    rglow(img, (x0 + x1) / 2, (y0 + y1) / 2, max(x1 - x0, y1 - y0) * 0.8, SCREEN, 2.0, 0.05 * gain)


def bust_back(img, x, y, s, base=None, rim=None, turn=0.0):
    """head-and-shoulders from behind; (x, y) = bottom centre of the shoulders"""
    base = DARK if base is None else base
    rim = SCREEN * 1.6 if rim is None else rim
    cv = SP.Canvas(img)

    def d(m, ox, oy):
        K.poly(m, [(x - 0.26 * s - ox, y - oy), (x - 0.22 * s - ox, y - 0.22 * s - oy), (x - 0.08 * s - ox, y - 0.30 * s - oy),
                   (x + 0.08 * s - ox, y - 0.30 * s - oy), (x + 0.22 * s - ox, y - 0.22 * s - oy), (x + 0.26 * s - ox, y - oy)])
        K.capsule(m, (x - ox, y - 0.30 * s - oy), (x + turn * 0.02 * s - ox, y - 0.38 * s - oy), 0.055 * s)
        K.ellipse(m, (x + turn * 0.03 * s - ox, y - 0.47 * s - oy), (0.10 * s, 0.12 * s))
    m, r = cv.mask((x - 0.4 * s, y - 0.65 * s, x + 0.4 * s, y + 2), d)
    SP.rim_fill(cv, m, r, base, rim, 1, max(1, s * 0.012))
    if m is not None:  # second rim from the other side (screens on both sides)
        SP.rim_fill(cv, m, r, base, rim * 0.5, -1, max(1, s * 0.008), 0.7)


# ============================================================================ radio telescopes
def desert(W, H, p, t, k, env="night", pan=0.0, horizon=0.74):
    if env == "night":
        img = sky_view(W, H, pan=pan, horizon=horizon, seed=p.get("seed", 3), mw=p.get("mw", 1.0), angle=p.get("mwa", -28))
    else:
        img = S.sky(H, W, env, horizon=horizon, t=t, stars=0.5 if env == "dusk" else 0.0,
                    sun=(W * 0.2, H * horizon + 10, 30, 0.8) if env == "dusk" else None)
    gnd = lin("#0b0a0c") if env == "night" else lin("#2a1c18") * 0.5
    ridge(img, H * horizon + 6, H * 0.06, 220, 7, lin("#0d1220") if env == "night" else lin("#3a2a30") * 0.6,
          rim=lin("#3a5080") * 0.08 if env == "night" else None, xoff=pan * 200)
    ys = ridge(img, H * horizon + 40, H * 0.03, 300, 8, gnd, xoff=pan * 400)
    yy = np.arange(H, dtype=np.float32)
    g = np.clip((yy - H * horizon - 30) / (H * (1 - horizon)), 0, 1)[:, None, None]
    img *= (1 - 0.5 * g)
    return img, ys


def dish(W, H, p, t, k, info):
    env = p.get("env", "night")
    mode = p.get("mode", "single")
    if p.get("alt"):
        mode = p.get("alt_mode", mode)
    horizon = 0.70 if mode == "single" else 0.62
    img, ys = desert(W, H, p, t, k, env, pan=p.get("pan", 0.3) + 0.05 * k, horizon=horizon)
    tilt = p.get("tilt", -24)
    lit = lin("#9aa3b0") * (0.45 if env == "night" else 0.6)
    rim = lin("#c8d8ff") * (0.7 if env == "night" else 0.4)
    if env == "dusk":
        rim = lin("#ffb070") * 1.0
    if p.get("waves", 0.0) > 0:  # radio waves coming down from the sky
        em = np.zeros_like(img)
        src = (W * p.get("wx", 0.80), -H * 0.6)
        for i in range(6):
            q = (t * 0.35 + i / 6) % 1.0
            r = H * 0.5 + q * H * 1.2
            fill(em, lambda m, r=r: cv2.ellipse(m, (int(src[0] * 8), int(src[1] * 8)), (int(r * 8), int(r * 8)), 0, 60, 150, 255, 2 * 8, cv2.LINE_AA, 3),
                 BLUE * 0.28 * (1 - q) * p["waves"], add=True)
        img += em
        K.glow(img, em, 6, 0.6)
    F = None
    if mode == "single":
        x = W * p.get("x", 0.56)
        F = draw_dish(img, x, H * 0.95, H * 0.30, tilt=tilt, face=0.55, col=lit, rim=rim, t=t)
        # control hut with a lit window
        hx = W * 0.16
        frect(img, hx, H * 0.80, hx + 180, H * 0.90, lin("#08090c"))
        frect(img, hx + 24, H * 0.83, hx + 70, H * 0.86, WARM * 1.4)
        rglow(img, hx + 47, H * 0.845, 90, WARM, 2.0, 0.25)
    else:  # array receding along a line
        n = 6
        for i in range(n):
            q = i / (n - 1)
            x = W * (0.12 + 0.82 * q ** 0.9)
            y = H * (0.98 - 0.30 * q ** 0.7)
            R = H * (0.25 - 0.19 * q ** 0.6)
            draw_dish(img, x, y, R, tilt=tilt + 4 * math.sin(i), face=0.5, col=lit * (1 - 0.35 * q), rim=rim * (1 - 0.5 * q), t=t + i)
    if p.get("label"):
        text(info, (W / 2, H * 0.90), p["label"], 50, True, "SemiBold", 5)
    return img


# ============================================================================ Milky Way landscapes
def nightsky(W, H, p, t, k, info):
    mode = p.get("mode", "mountain")
    if p.get("alt"):
        mode = p.get("alt_mode", mode)
    if mode == "mountain":
        img = sky_view(W, H, pan=p.get("pan", 0.15) + 0.08 * k, horizon=0.78, seed=5, mw=1.15, angle=-62, mw_x=0.52, mw_y=0.40)
        ridge(img, H * 0.80, H * 0.14, 200, 21, lin("#101828") * 0.9, rim=lin("#6a86c0") * 0.06)
        ridge(img, H * 0.86, H * 0.08, 140, 22, lin("#0a0e16"))
        # summit rock
        cx = W * p.get("x", 0.5)
        fill(img, lambda m: K.poly(m, [(cx - W * 0.42, H + 10), (cx - W * 0.16, H * 0.90), (cx - W * 0.05, H * 0.82), (cx + W * 0.03, H * 0.80),
                                       (cx + W * 0.12, H * 0.84), (cx + W * 0.30, H * 0.92), (cx + W * 0.5, H + 10)]), lin("#05060a"))
        fill(img, lambda m: K.polyline(m, [(cx - W * 0.16, H * 0.90), (cx - W * 0.05, H * 0.82), (cx + W * 0.03, H * 0.80), (cx + W * 0.12, H * 0.84)], 2),
             lin("#6a86c0") * 0.18, add=True)
        cv = SP.Canvas(img)
        SP.person_front(cv, cx - W * 0.01, H * 0.812, H * 0.12, h=1.78, pose="stand", look=dict(base=lin("#04050a"), rim=lin("#9fb8e8") * 0.9))
        return img
    if mode == "students":
        img = sky_view(W, H, pan=p.get("pan", 0.55) + 0.06 * k, horizon=0.74, seed=9, mw=1.0, angle=-35)
        ys = ridge(img, H * 0.86, H * 0.10, 400, 31, lin("#05060a"), rim=lin("#6a86c0") * 0.08)
        cv = SP.Canvas(img)
        gx = W * 0.48
        gy = float(ys[int(gx)]) + 8
        # telescope on a tripod, pointing up-left
        for dx in (-50, 0, 46):
            fill(img, lambda m, dx=dx: K.line(m, (gx, gy - 150), (gx + dx, gy), 4), lin("#08090d"))
        fill(img, lambda m: K.line(m, (gx - 70, gy - 120), (gx + 120, gy - 230), 26), lin("#141821"))
        fill(img, lambda m: K.line(m, (gx - 70, gy - 132), (gx + 120, gy - 242), 2), lin("#9fb8e8") * 0.35, add=True)
        look = dict(base=lin("#04050a"), rim=lin("#9fb8e8") * 0.9)
        SP.person_side(cv, gx - 105, gy, 112, pose="stand", facing=1, h=1.35, look=look)
        SP.person_side(cv, gx + 150, gy + 4, 112, pose="stand", facing=-1, h=1.45, look=look)
        SP.person_side(cv, gx + 250, gy + 2, 112, pose="stand", facing=-1, h=1.30, look=look)
        SP.person_side(cv, gx - 260, gy + 6, 118, pose="stand", facing=1, h=1.72, look=look)
        K.particles(img, [(gx - 230, gy - 90)], [4.0], [lin("#ff2a1a") * 3])
        rglow(img, gx - 230, gy - 60, 120, lin("#ff2a1a"), 2.0, 0.08)
        return img
    if mode == "dome":
        img = sky_view(W, H, pan=0.7 + 0.05 * k, horizon=0.76, seed=13, mw=1.0, angle=-20)
        ys = ridge(img, H * 0.90, H * 0.08, 300, 33, lin("#06070b"))
        cx, cy, R = W * 0.52, H * 0.66, H * 0.20
        frect(img, cx - R * 1.05, cy, cx + R * 1.05, H * 0.92, lin("#0c0e13"))
        fill(img, lambda m: cv2.ellipse(m, (int(cx * 8), int(cy * 8)), (int(R * 8), int(R * 8)), 0, 180, 360, 255, -1, cv2.LINE_AA, 3), lin("#1a1e26"))
        fill(img, lambda m: cv2.ellipse(m, (int(cx * 8), int(cy * 8)), (int(R * 8), int(R * 8)), 0, 180, 360, 255, 3 * 8, cv2.LINE_AA, 3), lin("#9fb8e8") * 0.25, add=True)
        op = p.get("open", 1.0)
        sw = R * 0.22 * op
        fill(img, lambda m: K.poly(m, [(cx - sw, cy - R * 0.99), (cx + sw, cy - R * 0.99), (cx + sw, cy - R * 0.1), (cx - sw, cy - R * 0.1)]), lin("#020306"))
        fill(img, lambda m: K.line(m, (cx - sw * 0.3, cy - R * 0.2), (cx + sw * 0.4, cy - R * 0.85), sw * 0.9), lin("#262c38"))
        frect(img, cx - 20, H * 0.80, cx + 20, H * 0.86, WARM * 0.8)
        cv = SP.Canvas(img)
        SP.person_side(cv, cx + R * 1.4, H * 0.92, 90, ph=t * 1.4, facing=-1, look=dict(base=lin("#04050a"), rim=lin("#9fb8e8") * 0.8))
        return img
    return sky_view(W, H)


# ============================================================================ control room
def room_bg(W, H):
    def mk():
        img = K.vgrad(H, W, lin("#04060a"), lin("#070a10"))
        rng = np.random.default_rng(4)
        for i in range(40):   # far monitors as soft bokeh
            K.particles(img, [(rng.random() * W, H * rng.uniform(0.35, 0.6))], [rng.uniform(8, 22)], [SCREEN * rng.uniform(0.02, 0.07)])
        return img
    return cached(("seti_room", W, H), mk).copy()


def ctrl(W, H, p, t, k, info):
    view = p.get("view", "wide")
    if p.get("alt"):
        view = p.get("alt_view", view)
    sig = p.get("sig", 1.0)
    if view == "wide":
        img = room_bg(W, H)
        x0, y0, x1, y1 = 300, 110, 1620, 560
        screen_panel(img, x0, y0, x1, y1, gain=1.0)
        panel(img, p.get("panel", "waterfall"), x0, y0, x1, y1, t, sig)
        panel(img, "pulses", 40, 180, 270, 400, t, sig, 0.7)
        panel(img, "graphs", 1650, 180, 1880, 400, t, 0.7)
        rglow(img, 960, 330, 1200, SCREEN, 2.0, 0.10)
        # desk row with monitors
        frect(img, 0, 760, W, 790, lin("#0b0e13"))
        frect(img, 0, 790, W, H, lin("#06080b"))
        for i, mx in enumerate((180, 520, 1240, 1580)):
            screen_panel(img, mx, 640, mx + 200, 752, gain=0.8, glow=0.4, bw=5)
            panel(img, ("pulses", "waterfall", "graphs", "pulses")[i], mx, 640, mx + 200, 752, t + i, sig, 0.8)
        stand = clamp(p.get("stand", 0.0))
        for i, (x, sc) in enumerate(((420, 520), (900, 560), (1420, 520))):
            yy = 900 - (130 * ease(stand) if i == 1 else 0)
            bust_back(img, x, yy, sc, turn=(0.6 * math.sin(t * 0.5 + i)) if i != 1 else 0.0)
        if p.get("label"):
            text(info, (W / 2, H * 0.94), p["label"], 40, True, "SemiBold", 5)
        return img
    if view == "screen":
        img = room_bg(W, H) * 0.6
        x0, y0, x1, y1 = 140, 130, 1780, 900
        screen_panel(img, x0, y0, x1, y1, gain=1.2, glow=0.2, bw=14)
        kind = p.get("panel", "waterfall")
        mark = p.get("mark", 0.0)
        if kind == "waterfall":
            sx = panel_waterfall(img, x0, y0, x1, y1, t, sig, gain=1.2)
            if mark > 0:
                fill(img, lambda m: [K.line(m, (sx - 40, y0 + 40), (sx - 40, y1 - 40), 3), K.line(m, (sx + 40, y0 + 40), (sx + 40, y1 - 40), 3)],
                     ACC * mark * 1.2, add=True)
                text(info, (sx + 70, y1 - 90), p.get("mlabel", "NARROW-BAND SIGNAL"), 30, True, "Bold", 3, anchor="lm", a=mark)
            text(info, (x0 + 30, y0 + 40), "FREQUENCY  →", 20, False, "Bold", 3, anchor="lm", a=0.8)
            text(info, (x1 - 30, y0 + 40), "TIME  ↓", 20, False, "Bold", 3, anchor="rm", a=0.8)
        elif kind == "pulses":
            frect(img, x0, y0, x1, y1, lin("#06101e"))
            panel_pulses(img, x0 + 40, y0 + 120, x1 - 40, y1 - 60, t, sig, 1.2, mark)
            if mark > 0:
                text(info, ((x0 + x1) / 2, y0 + 70), p.get("mlabel", "REPEATING PATTERN"), 30, True, "Bold", 4, a=mark)
        elif kind == "candidates":
            frect(img, x0, y0, x1, y1, lin("#06101e"))
            panel_pulses(img, x0 + 40, y0 + 120, x1 - 360, y1 - 60, t, sig, 1.1, 0.0)
            for i, s in enumerate(("PULSAR?", "SATELLITE?", "INTERFERENCE?", "INSTRUMENT ERROR?")):
                a = clamp(k * 3.2 - i * 0.5)
                text(info, (x1 - 320, y0 + 200 + i * 120), s, 34, i == 0, "SemiBold", 2, anchor="lm", a=a)
        else:
            panel(img, kind, x0, y0, x1, y1, t, sig, 1.2)
        return img
    if view == "face":
        img = room_bg(W, H)
        # monitor at the right edge lights the face
        screen_panel(img, 1560, 230, 2000, 860, gain=1.0, glow=0.0, bw=12)
        panel_waterfall(img, 1560, 230, 1920, 860, t, sig, sx=0.3, gain=0.9)
        rglow(img, 1700, 520, 1000, SCREEN, 2.0, 0.30 * (0.9 + 0.1 * math.sin(t * 7)))
        shock = clamp((k - p.get("shock", 0.35)) * 4)
        rglow(img, 760, 560, 760, SCREEN, 2.0, 0.10)
        head_profile(img, 900 - 50 * ease(shock), 830, 1500, facing=1, look_up=0.25 * shock, jaw=shock, rim=SCREEN * 2.2,
                     eye=0.5 + 0.6 * shock, glasses=True)
        return img
    # team at the wall screen
    img = room_bg(W, H)
    x0, y0, x1, y1 = 360, 120, 1560, 640
    screen_panel(img, x0, y0, x1, y1, gain=1.0)
    panel(img, p.get("panel", "graphs"), x0, y0, x1, y1, t, sig)
    rglow(img, 960, 380, 1200, SCREEN, 2.0, 0.12)
    frect(img, 0, 900, W, H, lin("#06080b"))
    cv = SP.Canvas(img)
    look = dict(base=lin("#090b10"), rim=SCREEN * 1.8)
    SP.person_side(cv, 300, 1010, 300, ph=t, facing=1, pose="stand", look=look)
    SP.person_side(cv, 1620, 1010, 300, ph=t + 1, facing=-1, pose="stand", look=look)
    SP.person_side(cv, 1380 + 20 * math.sin(t * 0.6), 1050, 340, ph=t + 2, facing=-1, pose="stand", look=look)
    # pointing arm
    fill(img, lambda m: K.capsule(m, (330, 1010 - 1.40 * 300), (470 + 12 * math.sin(t * 0.9), 520 + 16 * math.sin(t * 0.7)), 11), lin("#090b10"))
    bust_back(img, 800, 1120, 520)
    return img


# ============================================================================ three observatories
def verify(W, H, p, t, k, info):
    img = K.vgrad(H, W, lin("#04060a"), lin("#070a10"))
    pw, ph = 520, 420
    envs = [("night", 0.2, -20), ("night", 0.75, 15), ("dusk", 0.4, -10)]
    names = p.get("names", ["OBSERVATORY 1", "OBSERVATORY 2", "OBSERVATORY 3"])
    for i, (env, pan, tilt) in enumerate(envs):
        x0 = int(W * 0.5 + (i - 1) * (pw + 60) - pw / 2)
        y0 = 230
        a = clamp(k * 3.0 - i * 0.6)
        if a <= 0:
            continue
        sub = np.zeros((ph, pw, 3), np.float32)
        if env == "night":
            sub[:] = sky_view(pw, ph, pan=pan, horizon=0.72, seed=3 + i * 4, mw=1.0, angle=-30 + i * 25)
            col, rim = lin("#9aa3b0") * 0.45, lin("#c8d8ff") * 0.7
        else:
            sub[:] = S.sky(ph, pw, "dusk", horizon=0.72, stars=0.4)
            col, rim = lin("#9aa3b0") * 0.4, lin("#ffb070") * 0.9
        ridge(sub, ph * 0.74, ph * (0.05 + 0.08 * i), 120, 50 + i, lin("#07080b"))
        draw_dish(sub, pw * 0.52, ph * 0.98, ph * 0.28, tilt=tilt, face=0.5, col=col, rim=rim, t=t + i)
        img[y0:y0 + ph, x0:x0 + pw] = sub * a
        # waveform underneath
        panel(img, "pulses", x0, y0 + ph + 30, x0 + pw, y0 + ph + 190, t, 1.0, a)
        text(info, (x0 + pw / 2, y0 - 34), names[i], 22, False, "Bold", 4, a=a)
        if k > 0.55 + 0.1 * i:
            text(info, (x0 + pw / 2, y0 + ph + 240), "SAME SIGNAL", 26, True, "Bold", 4, a=clamp((k - 0.55 - 0.1 * i) * 5))
    return img


# ============================================================================ press / government / summit
def podium_person(img, x, y, s, rim, base=None, talk=0.0, t=0.0):
    base = lin("#0c0f14") if base is None else base
    cv = SP.Canvas(img)
    SP.person_front(cv, x, y, s, h=1.78, pose="stand", look=dict(base=base, rim=rim))
    # gesturing hand
    if talk > 0:
        hx = x + 0.32 * s + 0.05 * s * math.sin(t * 2.2)
        hy = y - 1.10 * s - 0.08 * s * abs(math.sin(t * 1.7))
        fill(img, lambda m: K.capsule(m, (x + 0.2 * s, y - 1.35 * s), (hx, hy), 0.05 * s), base)


def conference(W, H, p, t, k, info):
    mode = p.get("mode", "press")
    if p.get("alt"):
        mode = p.get("alt_mode", mode)
    if mode == "summit":
        img = K.vgrad(H, W, lin("#05070c"), lin("#0a0d14"))
        for i, x in enumerate((140, 760, 1380)):
            screen_panel(img, x, 70, x + 400, 300, gain=0.8, bw=6)
            panel(img, ("pulses", "waterfall", "graphs")[i], x, 70, x + 400, 300, t + i, 1.0, 0.8)
        cx, cy = W * 0.5, H * 0.72
        fill(img, lambda m: cv2.ellipse(m, (int(cx * 8), int(cy * 8)), (int(W * 0.36 * 8), int(H * 0.17 * 8)), 0, 0, 360, 255, -1, cv2.LINE_AA, 3), lin("#141922"))
        fill(img, lambda m: cv2.ellipse(m, (int(cx * 8), int(cy * 8)), (int(W * 0.36 * 8), int(H * 0.17 * 8)), 0, 0, 360, 255, 3 * 8, cv2.LINE_AA, 3), SCREEN * 0.35, add=True)
        fill(img, lambda m: cv2.ellipse(m, (int(cx * 8), int(cy * 8)), (int(W * 0.22 * 8), int(H * 0.09 * 8)), 0, 0, 360, 255, -1, cv2.LINE_AA, 3), lin("#05070c"))
        # hologram of the signal above the centre
        em = np.zeros_like(img)
        xs = np.linspace(cx - 260, cx + 260, 300)
        ys = cy - 160 - 60 * (((xs - cx) / 60 + t) % 3 < 0.4)
        fill(em, lambda m: K.polyline(m, np.stack([xs, ys], 1), 3), ACC * 1.2, add=True)
        img += em; K.glow(img, em, 8, 0.8)
        rglow(img, cx, cy - 100, 420, ACC, 2.0, 0.08)
        # delegates around the far side (backs on the near side)
        for i in range(9):
            a = math.pi + (i + 0.5) / 9 * math.pi
            x = cx + W * 0.36 * math.cos(a); y = cy + H * 0.17 * math.sin(a)
            bust_back(img, x, y + 10, 150, rim=SCREEN * 1.2)
        for i in range(6):
            a = (i + 0.5) / 6 * math.pi
            x = cx + W * 0.40 * math.cos(a); y = cy + H * 0.21 * math.sin(a) + 80
            bust_back(img, x, y + 60, 300, rim=ACC * 0.6)
        if p.get("label"):
            text(info, (W / 2, H * 0.40), p["label"], 30, False, "Bold", 6)
        return img
    gov = mode == "gov"
    img = K.vgrad(H, W, lin("#070b14") if not gov else lin("#0b0d14"), lin("#05070b"))
    if gov:  # curtain folds + two plain flags
        xs = np.arange(W, dtype=np.float32)
        img[:760] *= (0.75 + 0.25 * np.sin(xs / 28))[None, :, None]
        for fx in (520, 1400):
            fill(img, lambda m, fx=fx: K.line(m, (fx, 120), (fx, 760), 6), lin("#3a3226"))
            K.particles(img, [(fx, 116)], [8], [lin("#ffd8a0") * 0.8])
            fill(img, lambda m, fx=fx: K.poly(m, [(fx + 3, 140), (fx + 120, 160), (fx + 110, 520), (fx + 3, 560)]), lin("#24324e"))
            fill(img, lambda m, fx=fx: K.poly(m, [(fx + 3, 140), (fx + 120, 160), (fx + 118, 200), (fx + 3, 182)]), lin("#ffffff") * 0.06, add=True)
        rglow(img, 960, 420, 700, lin("#ffd8a0"), 2.0, 0.12)
    else:  # big screen with the signal behind the speaker
        x0, y0, x1, y1 = 420, 80, 1500, 560
        screen_panel(img, x0, y0, x1, y1, gain=1.0, bw=10)
        panel(img, "waterfall", x0, y0, x1, y1, t, 1.0)
        rglow(img, 960, 320, 1000, SCREEN, 2.0, 0.10)
    # speaker + podium
    talk = 1.0
    podium_person(img, 960, 840, 330, rim=(lin("#ffd8a0") * 1.4 if gov else SCREEN * 1.6), talk=talk, t=t)
    fill(img, lambda m: K.poly(m, [(830, 640), (1090, 640), (1070, 900), (850, 900)]), lin("#151a22"))
    fill(img, lambda m: K.line(m, (830, 642), (1090, 642), 3), lin("#ffd8a0") * 0.5, add=True)
    fill(img, lambda m: K.circle(m, (960, 740), 46), lin("#0c1018"))
    fill(img, lambda m: cv2.circle(m, (960 * 8, 740 * 8), 46 * 8, 255, 2 * 8, cv2.LINE_AA, 3), TXT * 0.18, add=True)
    for dx in (-30, 0, 30):  # microphones
        fill(img, lambda m, dx=dx: K.line(m, (960 + dx, 645), (960 + dx * 0.4, 560), 3), lin("#0a0c10"))
        K.particles(img, [(960 + dx * 0.4, 558)], [5], [lin("#20242c")])
    # press: heads in the foreground, flashes
    rng = np.random.default_rng(7)
    for row, (yb, sc, n) in enumerate(((1000, 300, 7), (1120, 420, 5))):
        for i in range(n):
            x = (i + 0.5) / n * W + rng.uniform(-60, 60) + row * 80
            bust_back(img, x, yb + 60, sc, base=lin("#05070a"), rim=SCREEN * 0.5)
    for i in range(10):
        ft = (t * 1.3 + i * 0.37) % 1.7
        if ft < 0.08:
            x, y = rng.uniform(0.05, 0.95) * W, rng.uniform(0.70, 0.86) * H
            K.particles(img, [(x, y)], [18], [lin("#ffffff") * 8 * (1 - ft / 0.08)])
            img += lin("#ffffff") * 0.03 * (1 - ft / 0.08)
    if p.get("label"):
        text(info, (W / 2, H * 0.94), p["label"], 30, False, "Bold", 6)
    return img


# ============================================================================ city square
def square(W, H, p, t, k, info):
    mood = p.get("mood", "still")
    img = S.sky(H, W, "citynight", horizon=0.55, stars=0.0)

    def bg():
        im = np.zeros((760, W, 3), np.float32)
        m = B.facade_strip(W, 760, seed=p.get("seed", 44), kind="mix", floor_px=40, ground=True, hmin=0.5, hmax=0.98, sides=True)
        rgb, a = B.shade(m, "night", lit=0.5)
        return rgb, a
    rgb, a = cached(("seti_square", W, p.get("seed", 44)), bg)
    K.over(img[H - 760 - 120:H - 120], rgb.copy(), a.copy())
    img[H - 120:] = lin("#0c0c10")
    # giant screen
    x0, y0, x1, y1 = 520, 140, 1400, 600
    frect(img, x0 - 16, y0 - 16, x1 + 16, y1 + 16, lin("#050608"))
    frect(img, x0, y0, x1, y1, lin("#0a1426"))
    frect(img, x0, y1 - 150, x1, y1 - 96, ACC * 0.9)
    frect(img, x0, y1 - 96, x1, y1, lin("#05070c"))
    panel(img, "waterfall", x0 + 40, y0 + 40, x1 - 40, y1 - 190, t, 1.0, 0.9)
    rglow(img, (x0 + x1) / 2, (y0 + y1) / 2, 1100, lin("#9cc4ff"), 2.0, 0.22)
    text(info, (x0 + 30, y1 - 123), "BREAKING NEWS", 30, False, "Bold", 4, anchor="lm")
    text(info, ((x0 + x1) / 2, y1 - 48), p.get("headline", "EXTRATERRESTRIAL LIFE CONFIRMED?"), 40, False, "SemiBold", 2)
    # crowd
    cv = SP.Canvas(img)
    rng = np.random.default_rng(12)
    rows = [(H * 0.80, 70, 26), (H * 0.88, 100, 18), (H * 0.99, 150, 12), (H * 1.12, 230, 7)]
    for ri, (yb, s, n) in enumerate(rows):
        for i in range(n):
            x = (i + rng.uniform(0.1, 0.9)) / n * W
            h = rng.uniform(1.55, 1.9)
            r = rng.random()
            arms = phone = hh = 0.0
            if mood == "cheer" and r < 0.6:
                arms = clamp(k * 3 - rng.random()) * (0.6 + 0.4 * rng.random())
            elif mood == "worry":
                if r < 0.3:
                    hh = clamp(k * 3 - rng.random())
                elif r < 0.65:
                    phone = 1.0
            elif mood == "phones" and r < 0.7:
                phone = 1.0
            elif mood == "still" and r < 0.15:
                phone = 1.0
            figure_back(cv, x, yb, s, h=h, arms=arms, ph=t * 6 + i, phone=phone, hands_head=hh, seed=ri * 50 + i,
                        look=dict(base=lin("#07080b"), rim=lin("#9cc4ff") * (1.0 - 0.15 * ri)))
    return img


# ============================================================================ TV news
def news(W, H, p, t, k, info):
    mode = p.get("mode", "broadcast")
    if p.get("alt"):
        mode = p.get("alt_mode", mode)
    if mode == "home":
        return home(W, H, p, t, k, info)
    img = K.vgrad(H, W, lin("#0a1426"), lin("#04070d"))
    rng = np.random.default_rng(3)
    for i in range(30):
        K.particles(img, [(rng.random() * W, rng.random() * H * 0.7)], [rng.uniform(10, 40)], [lin("#2a5aa8") * rng.uniform(0.03, 0.1)])
    # inset: the telescope
    ix0, iy0, ix1, iy1 = 1060, 150, 1780, 560
    sub = np.zeros((iy1 - iy0, ix1 - ix0, 3), np.float32)
    sub[:] = sky_view(ix1 - ix0, iy1 - iy0, pan=0.4, horizon=0.75, seed=3)
    ridge(sub, (iy1 - iy0) * 0.8, 20, 120, 9, lin("#07080b"))
    draw_dish(sub, (ix1 - ix0) * 0.5, (iy1 - iy0) * 0.98, (iy1 - iy0) * 0.30, tilt=-22, t=t)
    frect(img, ix0 - 6, iy0 - 6, ix1 + 6, iy1 + 6, lin("#cfd8e8") * 0.3)
    img[iy0:iy1, ix0:ix1] = sub
    # anchor
    cv = SP.Canvas(img)
    SP.person_front(cv, 520, 1180, 520, h=1.78, pose="stand", look=dict(base=lin("#05070b"), rim=lin("#cfe0ff") * 1.6))
    rglow(img, 600, 520, 260, lin("#cfe0ff"), 2.0, 0.05)
    frect(img, 180, 840, 900, 1080, lin("#0d1220"))
    # lower third
    frect(img, 0, 760, W, 820, ACC * 0.95)
    frect(img, 0, 820, W, 930, lin("#05070c") * 1.0)
    frect(img, 0, 930, W, 980, lin("#0c1424"))
    text(info, (60, 790), "BREAKING NEWS", 34, False, "Bold", 5, anchor="lm")
    text(info, (W - 60, 790), "LIVE", 30, False, "Bold", 5, anchor="rm")
    text(info, (60, 876), p.get("headline", "EXTRATERRESTRIAL LIFE CONFIRMED?"), 62, False, "SemiBold", 1, anchor="lm")
    tick = "SCIENTISTS REPORT A SIGNAL FROM DEEP SPACE   ·   OBSERVATORIES WORLDWIDE CONFIRM DATA   ·   HYPOTHETICAL SCENARIO   ·   "
    off = (t * 140) % 2200
    for j in range(2):
        text(info, (60 - off + j * 2200, 955), tick, 22, False, "Bold", 3, anchor="lm", a=0.85)
    return img


def home(W, H, p, t, k, info):
    img = K.vgrad(H, W, lin("#0b0a10"), lin("#06060a"))
    from .interiors import night_window_view
    wx0, wy0, wx1, wy1 = 140, 160, 600, 640
    img[wy0:wy1, wx0:wx1] = night_window_view(wx1 - wx0, wy1 - wy0, seed=8, lit=0.45)
    for x in (wx0, (wx0 + wx1) // 2, wx1):
        frect(img, x - 8, wy0, x + 8, wy1, lin("#0b0a10"))
    # TV on the right wall
    tx0, ty0, tx1, ty1 = 1180, 250, 1780, 590
    fl = 0.85 + 0.15 * math.sin(t * 11) * math.sin(t * 3.3)
    frect(img, tx0 - 12, ty0 - 12, tx1 + 12, ty1 + 12, lin("#030305"))
    frect(img, tx0, ty0, tx1, ty1, lin("#0a1426") * 1.5)
    frect(img, tx0, ty1 - 90, tx1, ty1 - 60, ACC)
    frect(img, tx0, ty1 - 60, tx1, ty1, lin("#05070c"))
    panel(img, "waterfall", tx0 + 30, ty0 + 30, tx1 - 30, ty1 - 110, t, 1.0, 0.9)
    text(info, (tx0 + 18, ty1 - 75), "BREAKING NEWS", 18, False, "Bold", 3, anchor="lm")
    text(info, ((tx0 + tx1) / 2, ty1 - 30), "EXTRATERRESTRIAL LIFE CONFIRMED?", 24, False, "SemiBold", 1)
    rglow(img, (tx0 + tx1) / 2, (ty0 + ty1) / 2, 1300, lin("#9cc4ff"), 1.8, 0.30 * fl)
    # sofa + family from behind
    frect(img, 380, 780, 1560, 980, lin("#0d0c10"))
    fill(img, lambda m: K.poly(m, [(360, 700), (1580, 700), (1580, 790), (360, 790)]), lin("#121117"))
    rim = lin("#9cc4ff") * 1.8 * fl
    bust_back(img, 640, 860, 380, rim=rim, turn=0.0)
    bust_back(img, 980, 900, 300, rim=rim, turn=0.8 * math.sin(t * 0.8))
    bust_back(img, 1300, 860, 390, rim=rim, turn=-1.0 * smooth(clamp(k * 2 - 0.4)))
    frect(img, 0, 980, W, H, lin("#060508"))
    return img


# ============================================================================ phone feed
POSTS = [("WE ARE NOT ALONE?!", True), ("Is this real??", False), ("What did they actually find?", False),
         ("#AreWeAlone", True), ("Scientists: data still being checked", False), ("Can't stop looking at the sky tonight", False),
         ("Who... or what... is out there?", True), ("My kids have SO many questions", False)]


def feed(W, H, p, t, k, info):
    img = K.vgrad(H, W, lin("#07070b"), lin("#040406"))
    px0, py0, px1, py1 = 700, 70, 1220, 1050
    rglow(img, 960, 560, 900, SCREEN, 2.0, 0.18)
    fill(img, lambda m: K.poly(m, [(px0 - 20, py0 - 10), (px1 + 20, py0 - 10), (px1 + 20, py1 + 30), (px0 - 20, py1 + 30)]), lin("#0b0c10"))
    frect(img, px0, py0, px1, py1, lin("#0b1220"))
    scroll = p.get("s0", 0.0) + t * p.get("speed", 70)
    ph = 210
    for i in range(14):
        y = py0 + 30 + i * ph - scroll % (len(POSTS) * ph)
        y = y if y > py0 - ph else y + len(POSTS) * ph
        if y > py1 or y + ph < py0:
            continue
        txt, acc = POSTS[i % len(POSTS)]
        vis = clamp(min(y - py0 + 40, py1 - (y + 150)) / 50)
        if vis <= 0:
            continue
        yy0 = max(py0, y); yy1 = min(py1, y + ph - 18)
        if yy1 > yy0:
            frect(img, px0 + 14, yy0, px1 - 14, yy1, lin("#111a2a"))
        cyc = y + 40
        if py0 < cyc < py1 - 20:
            fill(img, lambda m, cyc=cyc: K.circle(m, (px0 + 52, cyc), 22), (ACC if acc else SCREEN) * 0.5)
            frect(img, px0 + 90, cyc - 12, px0 + 260, cyc - 2, SCREEN * 0.35)
        text(info, (px0 + 34, y + 105), txt, 27 if not acc else 30, acc, "SemiBold", 0, anchor="lm", a=vis)
        if py0 < y + 160 < py1:
            text(info, (px0 + 34, y + 160), f"{(i * 37 % 90) + 10}K LIKES  ·  {(i * 13 % 9) + 2}K SHARES", 16, False, "Bold", 2, anchor="lm", a=0.6 * vis)
    # hands holding the phone
    fill(img, lambda m: [K.ellipse(m, (px0 - 30, 880), (70, 160), -15), K.ellipse(m, (px1 + 40, 820), (60, 150), 20)], lin("#0c0b0e"))
    fill(img, lambda m: K.poly(m, [(px0 - 120, H), (px0 - 60, 820), (px0 + 30, 1000), (px0 + 60, H)]), lin("#0c0b0e"))
    return img


# ============================================================================ buildings at dusk
def facade(W, H, p, t, k, info):
    kind = p.get("bld", "gov")
    env = p.get("env", "dusk")
    img = S.sky(H, W, env, horizon=0.78, t=t, stars=0.6 if env != "night" else 1.0, clouds=0.25, cloud_drift=t * 6)
    gy = H * 0.84
    frect(img, 0, gy, W, H, lin("#121014") * 0.8)
    stone = lin("#5a5650") * 0.30
    winc = WARM * 1.3
    cx = W * 0.5
    if kind == "gov":
        frect(img, cx - 700, gy - 330, cx + 700, gy, stone)
        frect(img, cx - 760, gy - 30, cx + 760, gy, stone * 1.2)
        for i in range(14):
            x = cx - 640 + i * 98
            frect(img, x, gy - 320, x + 30, gy - 40, stone * 1.6)
            frect(img, x + 46, gy - 280, x + 80, gy - 200, winc * (0.4 + 0.6 * K.hash01(i, 3)))
            frect(img, x + 46, gy - 160, x + 80, gy - 80, winc * (0.4 + 0.6 * K.hash01(i, 5)))
        fill(img, lambda m: K.poly(m, [(cx - 260, gy - 330), (cx + 260, gy - 330), (cx, gy - 430)]), stone * 1.3)
        frect(img, cx - 180, gy - 560, cx + 180, gy - 420, stone * 1.1)
        fill(img, lambda m: cv2.ellipse(m, (int(cx * 8), int((gy - 560) * 8)), (int(200 * 8), int(170 * 8)), 0, 180, 360, 255, -1, cv2.LINE_AA, 3), stone * 1.4)
        frect(img, cx - 14, gy - 780, cx + 14, gy - 720, stone * 1.6)
        for i in range(7):
            frect(img, cx - 160 + i * 50, gy - 540, cx - 140 + i * 50, gy - 440, winc * 0.8)
        img += np.exp(-np.abs(np.arange(H) - gy)[:, None, None] / 260) * lin("#ffd0a0") * 0.06
    elif kind == "university":
        frect(img, cx - 560, gy - 300, cx + 560, gy, stone)
        for i in range(8):
            x = cx - 470 + i * 130
            frect(img, x, gy - 290, x + 40, gy - 70, stone * 1.7)
        fill(img, lambda m: K.poly(m, [(cx - 600, gy - 300), (cx + 600, gy - 300), (cx, gy - 450)]), stone * 1.3)
        for j in range(6):
            frect(img, cx - 600 - j * 20, gy - 70 + j * 12, cx + 600 + j * 20, gy - 58 + j * 12, stone * (1.4 - j * 0.1))
        frect(img, cx - 90, gy - 240, cx + 90, gy - 80, winc * 0.9)
        for x in (cx - 380, cx - 250, cx + 250, cx + 380):
            frect(img, x - 30, gy - 230, x + 30, gy - 110, winc * 0.6)
    elif kind == "temple":
        frect(img, cx - 330, gy - 420, cx + 330, gy, stone)
        fill(img, lambda m: K.poly(m, [(cx - 350, gy - 420), (cx + 350, gy - 420), (cx, gy - 640)]), stone * 1.2)
        for s in (-1, 1):
            frect(img, cx + s * 330 - 70, gy - 560, cx + s * 330 + 70, gy, stone * 0.9)
            fill(img, lambda m, s=s: K.poly(m, [(cx + s * 330 - 80, gy - 560), (cx + s * 330 + 80, gy - 560), (cx + s * 330, gy - 680)]), stone * 1.1)
        fill(img, lambda m: K.circle(m, (cx, gy - 420), 110), WARM * 1.6)
        em = np.zeros_like(img)
        fill(em, lambda m: K.circle(m, (cx, gy - 420), 110), WARM * 0.8, add=True)
        img += em * 0; K.glow(img, em, 30, 0.8)
        for a in range(8):
            fill(img, lambda m, a=a: K.line(m, (cx, gy - 420), (cx + 110 * math.cos(a * math.pi / 4), gy - 420 + 110 * math.sin(a * math.pi / 4)), 6), stone)
        fill(img, lambda m: [rect(m, cx - 80, gy - 230, cx + 80, gy), K.circle(m, (cx, gy - 230), 80)], WARM * 1.4)
        light_spill(img, cx, gy, 260)
    elif kind == "dome":
        frect(img, cx - 520, gy - 300, cx + 520, gy, stone)
        fill(img, lambda m: cv2.ellipse(m, (int(cx * 8), int((gy - 300) * 8)), (int(300 * 8), int(260 * 8)), 0, 180, 360, 255, -1, cv2.LINE_AA, 3), stone * 1.35)
        fill(img, lambda m: cv2.ellipse(m, (int(cx * 8), int((gy - 300) * 8)), (int(300 * 8), int(260 * 8)), 0, 180, 360, 255, 4 * 8, cv2.LINE_AA, 3), lin("#ffd8a0") * 0.3, add=True)
        for i in range(7):
            x = cx - 420 + i * 140
            fill(img, lambda m, x=x: [rect(m, x - 40, gy - 200, x + 40, gy - 20), K.circle(m, (x, gy - 200), 40)], WARM * (1.0 if i == 3 else 0.6))
        light_spill(img, cx, gy, 300)
    else:  # school
        frect(img, cx - 720, gy - 300, cx + 720, gy, lin("#6a4a3a") * 0.3)
        for r in range(2):
            for i in range(14):
                x = cx - 660 + i * 96
                frect(img, x, gy - 270 + r * 130, x + 60, gy - 190 + r * 130, winc * (0.25 + 0.75 * K.hash01(i, r + 7)))
        fill(img, lambda m: K.circle(m, (cx, gy - 340), 40), lin("#e8e0d0") * 0.6)
        fill(img, lambda m: [K.line(m, (cx, gy - 340), (cx, gy - 370), 4), K.line(m, (cx, gy - 340), (cx + 22, gy - 340), 4)], lin("#101010"))
        frect(img, cx - 60, gy - 340 + 40, cx + 60, gy - 300, lin("#6a4a3a") * 0.3)
    # people in front
    cv = SP.Canvas(img)
    look = dict(base=lin("#08080b"), rim=lin("#ffc890") * 1.3)
    n = p.get("people", 6)
    for i in range(n):
        x = (W * (0.08 + 0.86 * K.hash01(i, 11)) + (40 + 30 * K.hash01(i, 12)) * t * (1 if i % 2 else -1)) % (W + 200) - 100
        SP.person_side(cv, x, gy + 40 + 60 * K.hash01(i, 13), 150 + 60 * K.hash01(i, 13), ph=t * 1.8 + i, facing=1 if i % 2 else -1, look=look)
    if p.get("crew"):
        x = W * 0.78
        for dx in (-40, 0, 40):
            fill(img, lambda m, dx=dx: K.line(m, (x, gy - 60), (x + dx, gy + 80), 4), lin("#07070a"))
        fill(img, lambda m: K.poly(m, [(x - 60, gy - 100), (x + 50, gy - 100), (x + 50, gy - 40), (x - 60, gy - 40)]), lin("#0a0a0e"))
        K.particles(img, [(x + 40, gy - 92)], [4], [lin("#ff2a1a") * 3])
        SP.person_side(cv, x + 110, gy + 80, 230, pose="stand", facing=-1, look=look)
    return img


def light_spill(img, cx, gy, r):
    H, W = img.shape[:2]
    fill(img, lambda m: K.poly(m, [(cx - 80, gy), (cx + 80, gy), (cx + r, H), (cx - r, H)]), WARM * 0.25, add=True)


# ============================================================================ lab
def lab(W, H, p, t, k, info):
    img = K.vgrad(H, W, lin("#141a22"), lin("#0a0d12"))
    for x in range(0, W, 240):   # ceiling light strips
        frect(img, x + 40, 30, x + 200, 44, lin("#e8f0ff") * 1.6)
    rglow(img, W / 2, 0, 1300, lin("#cfe0ff"), 2.0, 0.12)
    # shelves with bottles
    for sy in (210, 330):
        frect(img, 60, sy, 760, sy + 10, lin("#2a313c"))
        for i in range(14):
            bx = 80 + i * 48
            hh = 50 + 30 * K.hash01(i, sy)
            frect(img, bx, sy - hh, bx + 30, sy, (lin("#7ff0d0") if i % 3 == 0 else lin("#9fb8e8")) * 0.25)
    # monitor showing cells
    mx0, my0, mx1, my1 = 1180, 170, 1760, 520
    screen_panel(img, mx0, my0, mx1, my1, col=lin("#7ff0d0"), gain=0.8, bw=10)
    rng = np.random.default_rng(3)
    for i in range(7):
        x = mx0 + 60 + rng.random() * (mx1 - mx0 - 120); y = my0 + 50 + rng.random() * (my1 - my0 - 100)
        fill(img, lambda m, x=x, y=y, i=i: cv2.ellipse(m, (int(x * 8), int(y * 8)), (int(50 * 8), int(26 * 8)), (i * 37 + t * 8) % 180, 0, 360, 255, 3 * 8, cv2.LINE_AA, 3),
             lin("#7ff0d0") * 0.9, add=True)
    text(info, ((mx0 + mx1) / 2, my1 + 40), "SAMPLE ANALYSIS", 20, False, "Bold", 4)
    # bench
    frect(img, 0, 700, W, 730, lin("#cfd6de") * 0.35)
    frect(img, 0, 730, W, H, lin("#0c1015"))
    # microscope
    mxs = 820
    fill(img, lambda m: [rect(m, mxs - 70, 680, mxs + 70, 700), K.line(m, (mxs + 40, 690), (mxs + 40, 520), 26),
                         K.line(m, (mxs + 40, 540), (mxs - 30, 470), 22), rect(m, mxs - 50, 600, mxs + 30, 612)], lin("#20262e"))
    K.particles(img, [(mxs - 10, 600)], [8], [lin("#7ff0d0") * 2])
    for i, dx in enumerate((-300, -220, -140)):   # petri dishes
        fill(img, lambda m, dx=dx: K.ellipse(m, (mxs + dx, 694), (44, 9)), lin("#7ff0d0") * (0.3 + 0.2 * math.sin(t * 2 + i)), add=True)
    cv = SP.Canvas(img)
    look = dict(base=lin("#1a2028"), base2=lin("#10141a"), rim=lin("#e8f0ff") * 1.6)
    SP.person_side(cv, mxs - 230, 1000, 300, pose="stand", facing=1, look=look)
    SP.person_side(cv, 1420 + 30 * math.sin(t * 0.5), 1010, 310, ph=t, facing=-1, pose="stand", look=look)
    frect(img, 1300 + 30 * math.sin(t * 0.5), 700, 1360 + 30 * math.sin(t * 0.5), 780, lin("#9cc4ff") * 0.6)
    return img


# ============================================================================ empty sky above the city
def emptysky(W, H, p, t, k, info):
    env = p.get("env", "dusk")
    img = S.sky(H, W, env, horizon=0.80, t=t, stars=0.5, clouds=0.45, cloud_drift=t * 8, seed=p.get("seed", 5))
    sh = int(H * 0.30)

    def mk():
        m = B.facade_strip(W, sh, seed=p.get("seed", 5) + 60, kind="mix", floor_px=12, ground=False, hmin=0.25, hmax=0.95, sides=True)
        return B.shade(m, "night", lit=0.55)
    rgb, a = cached(("seti_es", W, sh, p.get("seed", 5)), mk)
    hz = int(H * 0.84)
    fog = 0.35
    rgb2 = rgb * (1 - fog) + a[..., None] * lin("#3a2a30") * fog * 0.6
    K.over(img[hz - sh:hz], rgb2.copy(), a.copy())
    frect(img, 0, hz, W, H, lin("#0b0a0d"))
    # rooftop parapet + people looking up
    frect(img, 0, H * 0.88, W, H, lin("#08080b"))
    frect(img, 0, H * 0.88, W, H * 0.885, lin("#ffb070") * 0.25)
    cv = SP.Canvas(img)
    look = dict(base=lin("#07070a"), rim=lin("#ffb070") * 1.4)
    for i, (x, f, s_) in enumerate(((0.14, 1, 240), (0.23, 1, 215), (0.74, -1, 230), (0.86, -1, 255))):
        SP.person_side(cv, W * x, H * 1.05, s_, ph=t * 0.3 + i, facing=f, pose="stand", look=look)
    return img


# ============================================================================ rocket launch
def launchpad(W, H, p, t, k, info):
    img = S.sky(H, W, "dawn", horizon=0.80, t=t, stars=0.3, clouds=0.2, cloud_drift=t * 4)
    gy = H * 0.86
    ridge(img, gy - 10, 30, 300, 61, lin("#1a1416") * 0.6)
    frect(img, 0, gy, W, H, lin("#100c0e"))
    lift = ease(clamp((k - p.get("t0", 0.15)) * 1.2)) * p.get("climb", 1.0)
    rx = W * 0.52
    ry = gy - 40 - lift * H * 0.75
    # tower
    tx = rx - 140
    frect(img, tx - 30, gy - 520, tx + 30, gy, lin("#0d0e12"))
    for y in range(int(gy - 520), int(gy), 40):
        fill(img, lambda m, y=y: [K.line(m, (tx - 30, y), (tx + 30, y + 40), 2), K.line(m, (tx + 30, y), (tx - 30, y + 40), 2)], lin("#202430"))
    # plume and smoke
    burn = clamp((k - p.get("t0", 0.15) + 0.1) * 6)
    if burn > 0:
        n = K.noise(H, W, 30, 3, int(t * 15) % 40)
        yy = np.arange(H, dtype=np.float32)[:, None]; xx = np.arange(W, dtype=np.float32)[None, :]
        col = np.exp(-((xx - rx) / (14 + (yy - ry) * 0.06).clip(14, 200)) ** 2) * (yy > ry + 300) * np.clip(1 - (yy - ry - 300) / 520, 0, 1)
        img += (col * (0.6 + 0.6 * n) * burn)[..., None] * (lin("#ffb060") * 2.5 + lin("#ffffff") * 1.5 * col[..., None])
        rglow(img, rx, gy, 900, lin("#ffa050"), 2.0, 0.7 * burn)
        sm = np.clip((K.noise(H, W, 70, 4, 7) - 0.35) * 2, 0, 1) * np.exp(-((xx - rx) / (300 + 500 * burn)) ** 2) * np.clip((yy - gy + 160) / 160, 0, 1)
        img = img * (1 - sm[..., None] * 0.85 * burn) + (sm * burn)[..., None] * lin("#6a5a58") * (0.5 + 0.5 * np.exp(-((xx - rx) / 300) ** 2))[..., None]
    # rocket
    body = lin("#e8eaee") * 0.55
    fill(img, lambda m: [rect(m, rx - 26, ry - 260, rx + 26, ry + 300), K.poly(m, [(rx - 26, ry - 260), (rx + 26, ry - 260), (rx, ry - 330)])], body)
    fill(img, lambda m: rect(m, rx + 8, ry - 260, rx + 26, ry + 300), lin("#000000"), 0.35)
    fill(img, lambda m: [K.poly(m, [(rx - 26, ry + 240), (rx - 60, ry + 300), (rx - 26, ry + 300)]), K.poly(m, [(rx + 26, ry + 240), (rx + 60, ry + 300), (rx + 26, ry + 300)])], lin("#20242c"))
    fill(img, lambda m: rect(m, rx - 26, ry - 100, rx + 26, ry - 88), lin("#20242c"))
    return img


SUBS = dict(dish=dish, nightsky=nightsky, ctrl=ctrl, verify=verify, conference=conference, square=square, news=news,
            feed=feed, facade=facade, lab=lab, emptysky=emptysky, launchpad=launchpad)
