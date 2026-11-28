"""Selbst animierte Basketball-Spielszenen (komplett prozedural, keine fremden Videos).

Jede anim_*-Funktion bekommt die Szenenzeit lt (Sekunden) und liefert ein
1080x1920-RGBA-Bild: Halle + Spieler + Ball + Korb.
"""
import math
from functools import lru_cache

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

W, H = 1080, 1920
AW = 2600            # Hallenbild ist breiter als der Bildschirm -> Kamerafahrten
FLOOR = 1600         # Boden-Linie (Füße der Spieler in der Bildmitte-Tiefe)
RIM_Y = 1010         # Korbhöhe am Bildschirm

ORANGE = (255, 122, 26)
BLUE = (52, 110, 240)
SKINS = [(141, 85, 36), (198, 134, 66), (224, 172, 105), (92, 58, 38), (170, 110, 60)]


# ---------------------------------------------------------------- Helfer
def clamp(x, a=0.0, b=1.0):
    return max(a, min(b, x))


def lerp(a, b, u):
    return a + (b - a) * u


def smooth(u):
    u = clamp(u)
    return u * u * (3 - 2 * u)


def darker(c, k):
    return tuple(int(v * k) for v in c)


def arc(p0, p1, u, h):
    """Ballflugbahn (Parabel) von p0 nach p1 mit Scheitelhöhe h."""
    u = clamp(u)
    return (lerp(p0[0], p1[0], u), lerp(p0[1], p1[1], u) - 4 * h * u * (1 - u))


# ---------------------------------------------------------------- Halle
@lru_cache(maxsize=None)
def arena(hoop_x=None, seed=0):
    rng = np.random.default_rng(seed)
    y = np.linspace(0, 1, H)[:, None]
    top, bot = np.array([6, 8, 20]), np.array([22, 24, 44])
    arr = np.broadcast_to((top * (1 - y) + bot * y)[:, None, :], (H, AW, 3)).astype(np.uint8)
    img = Image.fromarray(arr.copy()).convert("RGBA")
    d = ImageDraw.Draw(img)

    # Tribüne: Zuschauer-Reihen, nach unten größer (Perspektive)
    yy, size = 560.0, 6.0
    palette = [(200, 60, 40), (230, 230, 230), (40, 80, 170), (240, 150, 40), (60, 60, 70),
               (150, 30, 60), (90, 140, 200), (30, 30, 35)]
    while yy < 1360:
        step = size * 2.3
        x = rng.uniform(0, step)
        while x < AW:
            c = palette[rng.integers(len(palette))]
            k = 0.22 + 0.33 * (yy - 560) / 800
            c = darker(c, k)
            jx, jy = rng.uniform(-2, 2), rng.uniform(-2, 2)
            r = size * rng.uniform(0.8, 1.1)
            d.ellipse((x + jx - r, yy + jy - r, x + jx + r, yy + jy + r), fill=c + (255,))
            d.ellipse((x + jx - r * 0.6, yy + jy - r * 2.1, x + jx + r * 0.6, yy + jy - r * 0.9),
                      fill=darker(c, 0.7) + (255,))
            x += step * rng.uniform(0.85, 1.15)
        yy += size * 2.6
        size *= 1.045

    # Werbebanden
    d.rectangle((0, 1365, AW, 1450), fill=(12, 14, 30, 255))
    d.line((0, 1365, AW, 1365), fill=ORANGE + (255,), width=4)
    for i, x in enumerate(range(40, AW, 340)):
        col = [ORANGE, (240, 240, 250), BLUE][i % 3]
        d.rounded_rectangle((x, 1385, x + 240, 1430), radius=10, fill=darker(col, 0.55) + (255,))
        d.rounded_rectangle((x + 20, 1400, x + 150, 1415), radius=6, fill=darker(col, 0.9) + (255,))

    # Parkett
    fy = np.linspace(0, 1, H - 1450)[:, None, None]
    wood = (np.array([150, 95, 50]) * (1 - fy) + np.array([95, 58, 30]) * fy)
    wood = np.broadcast_to(wood, (H - 1450, AW, 3)).astype(np.float32).copy()
    planks = (np.sin(np.arange(AW) / 9.0 + rng.uniform(0, 6)) * 4)[None, :, None]
    wood += planks
    img.paste(Image.fromarray(np.clip(wood, 0, 255).astype(np.uint8)), (0, 1450))
    d = ImageDraw.Draw(img)
    for k in range(9):  # Dielenfugen (perspektivisch)
        yk = 1450 + (H - 1450) * (k / 9) ** 1.4
        d.line((0, yk, AW, yk), fill=(70, 40, 20, 90), width=2)
    line = (245, 240, 230, 200)
    d.line((0, 1480, AW, 1480), fill=line, width=5)
    if hoop_x is not None:
        # Zone (Paint) und Freiwurfkreis vor dem Korb
        d.polygon([(hoop_x - 430, 1480), (hoop_x + 120, 1480), (hoop_x + 220, 1880),
                   (hoop_x - 520, 1880)], fill=(170, 60, 30, 120), outline=line)
        d.ellipse((hoop_x - 640, 1520, hoop_x - 220, 1760), outline=line, width=5)
    else:
        cx = AW // 2
        d.line((cx, 1480, cx + 60, 1920), fill=line, width=5)
        d.ellipse((cx - 260, 1560, cx + 320, 1820), outline=line, width=5)

    # Lichtspots von oben + Spiegelung im Parkett
    glow = Image.new("RGBA", (AW, H), (0, 0, 0, 0))
    g = ImageDraw.Draw(glow)
    for x in range(200, AW, 450):
        g.polygon([(x - 30, 0), (x + 30, 0), (x + 260, 1500), (x - 260, 1500)],
                  fill=(255, 240, 210, 22))
        g.ellipse((x - 260, 1560, x + 260, 1700), fill=(255, 230, 190, 40))
        g.ellipse((x - 18, 40, x + 18, 76), fill=(255, 250, 230, 255))
    img.alpha_composite(glow.filter(ImageFilter.GaussianBlur(30)))
    d = ImageDraw.Draw(img)
    for x in range(200, AW, 450):
        d.ellipse((x - 14, 44, x + 14, 72), fill=(255, 252, 240, 255))

    if hoop_x is not None:
        # Korbanlage: Polster, Mast, Ausleger, Brett
        px = hoop_x + 210
        d.rounded_rectangle((px - 40, 1380, px + 70, 1500), radius=14, fill=(30, 40, 70, 255))
        d.rectangle((px, 860, px + 26, 1390), fill=(70, 80, 100, 255))
        d.line((px + 13, 870, hoop_x + 70, 900), fill=(70, 80, 100, 255), width=22)
        d.rectangle((hoop_x - 70, 820, hoop_x + 110, 960), fill=(220, 235, 255, 70),
                    outline=(240, 245, 255, 255), width=6)
        d.rectangle((hoop_x - 18, 905, hoop_x + 58, 960), outline=(240, 245, 255, 255), width=4)
    return img


def camera(img, cam_x):
    cam_x = int(clamp(cam_x, 0, AW - W))
    return img.crop((cam_x, 0, cam_x + W, H))


def flashes(frame, t, n=6, seed=0):
    """Blitzlichter im Publikum."""
    d = ImageDraw.Draw(frame)
    k = int(t * 12)
    rng = np.random.default_rng(seed * 1000 + k)
    for _ in range(n):
        x, y = rng.uniform(0, W), rng.uniform(600, 1340)
        r = rng.uniform(2, 5)
        d.ellipse((x - r * 3, y - r * 3, x + r * 3, y + r * 3), fill=(255, 255, 255, 40))
        d.ellipse((x - r, y - r, x + r, y + r), fill=(255, 255, 255, 230))


def draw_rim(frame, rx, ry, swish=-1.0):
    """Ring + Netz; swish = Zeit seit Treffer (s) -> Netz schwingt."""
    d = ImageDraw.Draw(frame)
    stretch, sway = 0.0, 0.0
    if 0 <= swish < 0.8:
        stretch = 28 * math.exp(-swish * 5) * abs(math.cos(swish * 18))
        sway = 6 * math.sin(swish * 22) * math.exp(-swish * 4)
    top = [(rx - 46 + 92 * i / 7, ry + 4 * math.sin(math.pi * i / 7)) for i in range(8)]
    bot = [(rx - 26 + 52 * i / 7 + sway, ry + 82 + stretch) for i in range(8)]
    net = (235, 235, 240, 210)
    for a, b in zip(top, bot):
        d.line((a, b), fill=net, width=3)
    for i in range(7):
        d.line((top[i], bot[i + 1]), fill=net, width=2)
        d.line((top[i + 1], bot[i]), fill=net, width=2)
    d.line(bot, fill=net, width=3)
    d.ellipse((rx - 48, ry - 12, rx + 48, ry + 12), outline=ORANGE + (255,), width=7)


# ---------------------------------------------------------------- Ball
@lru_cache(maxsize=None)
def ball_sprite(r):
    s = 4
    D = 2 * r * s
    img = Image.new("RGBA", (D, D), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    d.ellipse((0, 0, D - 1, D - 1), fill=ORANGE + (255,))
    d.ellipse((D * 0.35, D * 0.35, D * 1.2, D * 1.2), fill=(170, 60, 0, 120))
    mask = Image.new("L", (D, D), 0)
    ImageDraw.Draw(mask).ellipse((0, 0, D - 1, D - 1), fill=255)
    base = Image.new("RGBA", (D, D), (0, 0, 0, 0))
    base.paste(img, (0, 0), mask)
    d = ImageDraw.Draw(base)
    lw = max(2, int(D * 0.05))
    c = (40, 15, 5, 255)
    d.line((D / 2, 0, D / 2, D), fill=c, width=lw)
    d.line((0, D / 2, D, D / 2), fill=c, width=lw)
    d.arc((-D * 0.55, D * 0.05, D * 0.45, D * 0.95), -60, 60, fill=c, width=lw)
    d.arc((D * 0.55, D * 0.05, D * 1.55, D * 0.95), 120, 240, fill=c, width=lw)
    return base.resize((2 * r, 2 * r), Image.LANCZOS)


def draw_ball(frame, x, y, r=24, spin=0.0):
    spr = ball_sprite(int(r))
    if spin:
        spr = spr.rotate(spin, resample=Image.BILINEAR)
    frame.alpha_composite(spr, (int(x - r), int(y - r)))


def shadow(frame, x, floor_y, w, k=1.0):
    d = ImageDraw.Draw(frame)
    d.ellipse((x - w, floor_y - w * 0.18, x + w, floor_y + w * 0.18), fill=(0, 0, 0, int(110 * k)))


# ---------------------------------------------------------------- Spieler (Skelett)
SEG = dict(thigh=88, shin=86, torso=122, neck=14, head=25, upper=64, fore=60)


def pose(**kw):
    p = dict(hl=0.05, kl=0.1, hr=-0.05, kr=0.1, lean=0.05,
             sl=0.15, el=0.3, sr=0.15, er=0.3, jump=0.0)
    p.update(kw)
    return p


def mix(p, q, u):
    u = clamp(u)
    return {k: lerp(p[k], q[k], u) for k in p}


def run_pose(phi, lean=0.32):
    hl = 0.8 * math.sin(phi)
    return pose(hl=hl, hr=-hl,
                kl=0.3 + 1.2 * max(0.0, math.cos(phi)), kr=0.3 + 1.2 * max(0.0, -math.cos(phi)),
                sl=-0.9 * math.sin(phi), sr=0.9 * math.sin(phi), el=1.5, er=1.5,
                lean=lean, jump=16 * abs(math.sin(phi)))


def crouch_pose(c):
    return pose(hl=0.9 * c, hr=0.75 * c, kl=1.8 * c, kr=1.6 * c, lean=0.35 * c,
                sl=0.3, el=0.8, sr=0.3, er=0.8)


def defense_pose(phi=0.0):
    return pose(hl=0.55 + 0.1 * math.sin(phi), hr=0.2 - 0.1 * math.sin(phi), kl=1.1, kr=0.9,
                lean=0.3, sl=1.5, el=0.25, sr=1.1, er=0.3, jump=6 * abs(math.sin(phi)))


def shoot_pose(u):
    """u=0: Ball vor der Brust, u=1: Arme gestreckt nach oben (Abwurf)."""
    return pose(hl=0.1, hr=-0.05, kl=0.15, kr=0.15, lean=-0.05,
                sl=lerp(0.8, 2.75, u), el=lerp(1.7, 0.3, u), sr=lerp(0.9, 2.9, u), er=lerp(1.9, 0.2, u))


def celebrate_pose(phi):
    return pose(hl=0.15, hr=-0.1, kl=0.2 + 0.2 * abs(math.sin(phi)), kr=0.2, lean=-0.1,
                sl=2.7 + 0.15 * math.sin(phi * 2), el=0.2, sr=2.8 - 0.15 * math.sin(phi * 2),
                er=0.2, jump=60 * abs(math.sin(phi)))


def _dir(theta, f):
    return f * math.sin(theta), math.cos(theta)


def draw_player(frame, x, floor_y, s, f, p, jersey, skin, shadow_on=True):
    """Zeichnet einen Spieler; f=+1 schaut nach rechts, -1 nach links. Gibt Gelenke zurück."""
    T, S, TO = SEG["thigh"] * s, SEG["shin"] * s, SEG["torso"] * s
    U, F, HR = SEG["upper"] * s, SEG["fore"] * s, SEG["head"] * s

    def leg(a, k):
        kx, ky = _dir(a, f)
        fx, fy = _dir(a - k, f)
        knee = (kx * T, ky * T)
        return knee, (knee[0] + fx * S, knee[1] + fy * S)

    legs = {"l": leg(p["hl"], p["kl"]), "r": leg(p["hr"], p["kr"])}
    drop = max(v[1][1] for v in legs.values())
    jump = p["jump"] * s
    hip = (x, floor_y - jump - drop)
    if shadow_on:
        shadow(frame, x, floor_y, 70 * s, clamp(1 - jump / 400))
    up = (f * math.sin(p["lean"]), -math.cos(p["lean"]))
    sh = (hip[0] + up[0] * TO, hip[1] + up[1] * TO)
    head = (sh[0] + up[0] * (SEG["neck"] * s + HR), sh[1] + up[1] * (SEG["neck"] * s + HR))

    def arm(a, e):
        ex, ey = _dir(a, f)
        hx, hy = _dir(a + e, f)
        el = (sh[0] + ex * U, sh[1] + ey * U)
        return el, (el[0] + hx * F, el[1] + hy * F)

    arms = {"l": arm(p["sl"], p["el"]), "r": arm(p["sr"], p["er"])}
    d = ImageDraw.Draw(frame)
    far_skin = darker(skin, 0.7)
    shorts = darker(jersey, 0.75)

    def limb(pts, w, col):
        d.line(pts, fill=col + (255,), width=int(w), joint="curve")
        for (px, py) in pts:
            r = w / 2
            d.ellipse((px - r, py - r, px + r, py + r), fill=col + (255,))

    def draw_leg(side, col):
        knee, foot = legs[side]
        kn = (hip[0] + knee[0], hip[1] + knee[1])
        ft = (hip[0] + foot[0], hip[1] + foot[1])
        limb([hip, kn, ft], 21 * s, col)
        # Schuh
        d.line((ft, (ft[0] + f * 26 * s, ft[1] + 2 * s)), fill=(245, 245, 250, 255), width=int(15 * s))
        # Hose über dem Oberschenkel
        mid = (lerp(hip[0], kn[0], 0.55), lerp(hip[1], kn[1], 0.55))
        limb([hip, mid], 34 * s, shorts)

    def draw_arm(side, col):
        el, hd = arms[side]
        limb([sh, el, hd], 17 * s, col)

    draw_arm("l", far_skin)
    draw_leg("l", far_skin)
    limb([hip, sh], 48 * s, jersey)       # Trikot
    draw_leg("r", skin)
    d.ellipse((head[0] - HR, head[1] - HR, head[0] + HR, head[1] + HR), fill=skin + (255,))
    d.chord((head[0] - HR, head[1] - HR, head[0] + HR, head[1] + HR), 180, 360,
            fill=(25, 18, 15, 255))   # Haare
    draw_arm("r", skin)
    return {"hand_r": arms["r"][1], "hand_l": arms["l"][1], "head": head, "hip": hip,
            "shoulder": sh}


# ---------------------------------------------------------------- Szenen
def anim_hook(lt):
    """Dribbling über das Feld, Absprung, Dunk (Slam bei lt≈3.45)."""
    hoop_x = 1700
    cam = lerp(700, 860, smooth(lt / 3.0))
    frame = camera(arena(hoop_x, 1), cam)
    rx, ry = hoop_x - cam, RIM_Y
    flashes(frame, lt, 4, 1)
    s, fl = 1.0, FLOOR
    skin, jersey = SKINS[3], ORANGE
    take, slam = 2.62, 3.42
    if lt < take:
        x = lerp(-120, rx - 330, lt / take)
        phi = lt * 2 * math.pi * 1.55
        p = run_pose(phi)
        if lt > take - 0.25:
            p = mix(p, crouch_pose(0.6), (lt - (take - 0.25)) / 0.25)
        p["sr"], p["er"] = 0.55, 0.6
        j = draw_player(frame, x, fl, s, 1, p, jersey, skin)
        # Dribbling: Bodenkontakt bei 0.6 + k*0.98 s (passend zum Sound)
        u = ((lt - 0.6) / 0.98) % 1.0
        hx = j["hand_r"][0] + 12
        by = fl - 24 - (fl - 24 - j["hand_r"][1] - 20) * abs(math.sin(math.pi * u))
        if lt > take - 0.3:
            by = lerp(by, j["hand_r"][1] + 10, (lt - (take - 0.3)) / 0.3)
        draw_ball(frame, hx, by, 24, spin=lt * 400)
        draw_rim(frame, rx, ry)
    else:
        u = clamp((lt - take) / (slam - take))
        x = lerp(rx - 330, rx - 95, smooth(u))
        jump = 300 * math.sin(math.pi * clamp((lt - take) / 1.25))
        p = pose(hl=0.9, kl=1.6, hr=-0.3, kr=1.1, lean=0.15, sl=1.2, el=0.6,
                 sr=lerp(1.2, 3.0, smooth(u * 1.4)), er=lerp(1.2, 0.15, smooth(u * 1.4)),
                 jump=jump)
        if lt > slam:
            p["sr"], p["er"] = 2.75, 0.5   # hängt am Ring
        j = draw_player(frame, x, fl, s, 1, p, jersey, skin)
        if lt <= slam:
            hx, hy = j["hand_r"]
            draw_ball(frame, hx + 10, hy - 18, 24, spin=lt * 300)
            draw_rim(frame, rx, ry)
        else:
            k = (lt - slam)
            draw_rim(frame, rx, ry + 6 * math.exp(-k * 10), swish=k)
            draw_ball(frame, rx, ry + 40 + 900 * k * k + 250 * k, 24)
    return frame


def anim_fastbreak(lt):
    """Schneller Gegenangriff: Kamera fährt mit, Pässe zwischen zwei Spielern."""
    cam = 200 + 260 * lt
    frame = camera(arena(None, 2), cam)
    flashes(frame, lt, 5, 2)
    players = [  # (x, floor, scale, phase, jersey, skin)
        (260 + 40 * math.sin(lt * 1.3), FLOOR - 60, 0.85, 0.0, BLUE, SKINS[2]),
        (720 + 30 * math.sin(lt * 1.7), FLOOR - 40, 0.9, 1.3, ORANGE, SKINS[0]),
        (380 + 50 * math.sin(lt * 1.1 + 1), FLOOR + 90, 1.1, 2.4, ORANGE, SKINS[1]),
    ]
    joints = []
    for x, fl, s, ph, jer, sk in sorted(players, key=lambda q: q[1]):
        joints.append((jer, fl, draw_player(frame, x, fl, s, 1, run_pose(lt * 2 * math.pi * 1.7 + ph),
                                            jer, sk)))
    oranges = [j for jer, fl, j in joints if jer == ORANGE]
    # Ball wird alle 1.05 s hin und her gepasst
    period = 1.05
    k = int(lt / period)
    u = (lt % period) / period
    a, b = oranges[k % 2]["hand_r"], oranges[(k + 1) % 2]["hand_r"]
    bx, by = arc(a, b, u, 120)
    draw_ball(frame, bx, by, 24, spin=lt * 500)
    return frame


def anim_jumpshot(lt):
    """Distanzwurf über einen Verteidiger – Treffer (swish) bei lt=2.0."""
    hoop_x = 1800
    cam = hoop_x - 900
    frame = camera(arena(hoop_x, 3), cam)
    rx, ry = 900, RIM_Y
    flashes(frame, lt, 4, 3)
    shooter_x = 210
    # Verteidiger
    dj = 160 * max(0.0, math.sin(math.pi * clamp((lt - 1.0) / 0.6)))
    dp = defense_pose(lt * 6) if lt < 0.95 else pose(hl=0.2, kl=0.4, hr=-0.1, kr=0.3, sl=2.8,
                                                      el=0.2, sr=2.5, er=0.3, jump=dj)
    draw_player(frame, 420, FLOOR - 30, 0.95, -1, dp, BLUE, SKINS[4])
    # Werfer
    if lt < 0.65:
        p = mix(pose(sl=0.7, el=1.6, sr=0.8, er=1.8), crouch_pose(0.2), 0)
        p["sl"], p["el"], p["sr"], p["er"] = 0.8, 1.7, 0.9, 1.9
    elif lt < 0.95:
        p = crouch_pose(smooth((lt - 0.65) / 0.3) * 0.7)
        p["sl"], p["el"], p["sr"], p["er"] = 1.0, 1.8, 1.1, 1.9
    else:
        u = clamp((lt - 0.95) / 0.25)
        p = shoot_pose(u)
        p["jump"] = 130 * math.sin(math.pi * clamp((lt - 0.95) / 0.7))
    j = draw_player(frame, shooter_x, FLOOR + 40, 1.05, 1, p, ORANGE, SKINS[0])
    release, hit = 1.2, 2.0
    if lt < release:
        hx, hy = j["hand_r"]
        draw_ball(frame, hx + 8, hy - 16, 25)
        draw_rim(frame, rx, ry)
    elif lt < hit:
        start = (j["hand_r"][0] if lt < release + 0.02 else shooter_x + 40, FLOOR - 480)
        bx, by = arc(start, (rx, ry - 20), (lt - release) / (hit - release), 520)
        draw_rim(frame, rx, ry)
        draw_ball(frame, bx, by, 25, spin=-lt * 600)
    else:
        k = lt - hit
        draw_rim(frame, rx, ry, swish=k)
        y = ry - 20 + 1400 * k * k + 200 * k
        bounce_y = FLOOR - 25
        if y > bounce_y:
            y = bounce_y - abs(math.sin((k - 0.45) * 7)) * 220 * math.exp(-(k - 0.45) * 2)
        draw_ball(frame, rx + 60 * k, y, 25)
    return frame


def anim_wide(lt):
    """Totale: 10 Spieler im Halbfeld, Ball läuft durch die Reihen."""
    cam = 600 + 80 * math.sin(lt * 0.6)
    frame = camera(arena(None, 4), cam)
    flashes(frame, lt, 7, 4)
    rng = np.random.default_rng(11)
    ps = []
    for i in range(10):
        team = ORANGE if i % 2 == 0 else BLUE
        bx = 90 + i * 95 + rng.uniform(-20, 20)
        fl = 1520 + rng.uniform(0, 300)
        ph = rng.uniform(0, 6)
        sp = rng.uniform(0.8, 1.6)
        x = bx + 45 * math.sin(lt * sp + ph)
        moving = math.cos(lt * sp + ph)
        s = 0.5 + (fl - 1520) / 300 * 0.25
        f = 1 if moving > 0 else -1
        ps.append((fl, x, s, f, team, SKINS[i % 5], ph, sp))
    hands = []
    for fl, x, s, f, team, sk, ph, sp in sorted(ps):
        p = defense_pose(lt * 5 + ph) if team == BLUE else run_pose(lt * 2 * math.pi * 0.9 + ph, 0.15)
        j = draw_player(frame, x, fl, s, f, p, team, sk)
        if team == ORANGE:
            hands.append(j["hand_r"])
    period = 0.8
    k = int(lt / period)
    u = (lt % period) / period
    a, b = hands[k % len(hands)], hands[(k * 3 + 2) % len(hands)]
    bx, by = arc(a, b, u, 80)
    draw_ball(frame, bx, by, 15)
    return frame


def anim_oneonone(lt):
    """Eins-gegen-eins: Crossover-Dribbling gegen Verteidiger."""
    frame = camera(arena(None, 5), 700 + 40 * lt)
    flashes(frame, lt, 10, 5)
    s = 0.95
    dx = 30 * math.sin(lt * 4)
    draw_player(frame, 700 - dx, FLOOR + 40, s, -1, defense_pose(lt * 7), BLUE, SKINS[2])
    p = crouch_pose(0.45)
    cross = math.sin(lt * math.pi * 1.6)
    p["sl"], p["el"] = 0.5 - 0.3 * cross, 0.6
    p["sr"], p["er"] = 0.5 + 0.3 * cross, 0.6
    j = draw_player(frame, 380 + dx * 0.6, FLOOR + 80, s * 1.05, 1, p, ORANGE, SKINS[1])
    u = (lt * 1.6) % 1.0
    hand = j["hand_r"] if int(lt * 1.6) % 2 == 0 else j["hand_l"]
    other = j["hand_l"] if int(lt * 1.6) % 2 == 0 else j["hand_r"]
    floor_y = FLOOR + 80 - 24
    bx = lerp(hand[0], other[0], u)
    by = floor_y - (floor_y - hand[1] - 20) * abs(math.cos(math.pi * u))
    draw_ball(frame, bx + 20, by, 24, spin=lt * 500)
    return frame


def anim_training(lt):
    """Training in leerer Halle: Freiwurf-Serie, jeder Wurf sitzt."""
    hoop_x = 1800
    frame = camera(arena(hoop_x, 6), hoop_x - 880)
    rx, ry = 880, RIM_Y
    period, flight = 1.5, 0.75
    k = int(lt / period)
    u = lt - k * period
    p = shoot_pose(smooth(u / 0.35)) if u < 0.6 else mix(shoot_pose(1), pose(sl=0.8, el=1.6, sr=0.9,
                                                                                er=1.8), (u - 0.6) / 0.6)
    j = draw_player(frame, 300, FLOOR + 30, 1.0, 1, p, ORANGE, SKINS[3])
    if u < 0.32:
        hx, hy = j["hand_r"]
        draw_ball(frame, hx + 6, hy - 18, 24)
        draw_rim(frame, rx, ry)
    elif u < 0.32 + flight:
        bx, by = arc((330, FLOOR - 440), (rx, ry - 20), (u - 0.32) / flight, 330)
        draw_rim(frame, rx, ry, swish=u - 0.32 - flight + 5)
        draw_ball(frame, bx, by, 24, spin=-u * 700)
    else:
        q = u - 0.32 - flight
        draw_rim(frame, rx, ry, swish=q)
        draw_ball(frame, rx + 40 * q, min(FLOOR - 25, ry - 20 + 1500 * q * q + 200 * q), 24)
    # zweiter Spieler: Dribbel-Übungen im Hintergrund
    p2 = crouch_pose(0.4)
    p2["sr"], p2["er"] = 0.5, 0.6
    j2 = draw_player(frame, 600, FLOOR - 70, 0.7, -1, p2, BLUE, SKINS[0])
    uu = (lt * 2.2) % 1.0
    fy = FLOOR - 70 - 17
    draw_ball(frame, j2["hand_r"][0] - 8, fy - (fy - j2["hand_r"][1] - 12) * abs(math.sin(math.pi * uu)),
              17)
    return frame


def anim_celebrate(lt):
    """Jubel nach dem Sieg mit Konfetti."""
    frame = camera(arena(None, 7), 900)
    flashes(frame, lt, 16, 7)
    team = [(300, FLOOR - 50, 0.85, 1, SKINS[1], 0.0), (800, FLOOR - 40, 0.85, -1, SKINS[2], 1.1),
            (540, FLOOR + 90, 1.1, 1, SKINS[3], 0.5)]
    for x, fl, s, f, sk, ph in sorted(team, key=lambda q: q[1]):
        draw_player(frame, x, fl, s, f, celebrate_pose(lt * 5 + ph), ORANGE, sk)
    # Konfetti
    d = ImageDraw.Draw(frame)
    rng = np.random.default_rng(99)
    cols = [ORANGE, (255, 255, 255), BLUE, (255, 210, 60)]
    for i in range(160):
        x0, sp, ph = rng.uniform(0, W), rng.uniform(250, 520), rng.uniform(0, 6)
        y = (rng.uniform(-H, 0) + sp * lt * 1.4) % (H + 100) - 50
        x = x0 + 30 * math.sin(lt * 3 + ph)
        a = lt * 6 + ph
        w, h = 14 * abs(math.cos(a)) + 3, 8
        d.rectangle((x - w / 2, y - h / 2, x + w / 2, y + h / 2), fill=cols[i % 4] + (255,))
    return frame


ANIMS = [anim_hook, anim_fastbreak, anim_jumpshot, anim_wide, anim_oneonone, anim_training,
         anim_celebrate]
