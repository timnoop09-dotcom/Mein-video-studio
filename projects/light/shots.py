"""Shot list for "What If You Traveled at the Speed of Light?" — one shot per sentence.
Kinds: rel (render/world/relativity.py: warp, cockpit, lightpath, lightclock, energy, gauge, doppler,
starmap, system, timeline, turn, launch, platform), earth, galaxy, space (astronaut), street, skyline,
montage (several sub-shots in one sentence). Values given as [a, b] are animated over the shot.

Physics used on screen (special relativity):
  gamma = 1/sqrt(1 - v^2/c^2): 90 % -> 2.29, 99 % -> 7.09, 99.9 % -> 22.4
  Earth-Moon 384,400 km -> 1.28 s; Sun-Earth ~1 AU -> 499 s (8 min 19 s); Earth circumference -> 7.5 laps/s
  Alpha Centauri 4.37 ly; Proxima 4.24 ly; at Voyager 1's 17 km/s -> ~77,000 years
  constant 0.99 c to Alpha Centauri: 4.4 yr Earth / 0.62 yr aboard
  1 g accelerate + decelerate to Alpha Centauri: ~6.0 yr Earth / ~3.6 yr aboard
  10 years aboard at 0.99 c -> ~71 years on Earth"""


def title(text, t0=0.2, y=None):
    o = {"type": "title", "text": text, "t0": t0}
    if y is not None:
        o["y"] = y
    return o


def tag(text, t0=0.2):
    return {"type": "tag", "text": text, "t0": t0}


def hud(text, at=(0.6, 0.91), t0=0.25):
    return {"type": "hud", "text": text, "at": list(at), "t0": t0}


def counter(lab, a, b, suffix, t0=0.15, t1=0.7, note=None, decimals=0):
    o = {"type": "counter", "label": lab, "from": a, "to": b, "suffix": suffix, "t0": t0, "t1": t1, "decimals": decimals}
    if note:
        o["note"] = note
    return o


def twin(earth, gamma, t0=0.1, t1=0.9, fmt="{:.1f} YRS", **kw):
    o = {"type": "twin", "earth": list(earth), "gamma": gamma, "t0": t0, "t1": t1, "fmt": fmt}
    o.update(kw)
    return o


def rel(sub, **kw):
    s = {"kind": "rel", "sub": sub}; s.update(kw); return s


def warp(**kw):
    return rel("warp", **kw)


def cock(view="back", **kw):
    return rel("cockpit", view=view, **kw)


def mont(*shots, **kw):
    s = {"kind": "montage", "shots": list(shots), "noSplit": True}; s.update(kw); return s


def earth(**kw):
    s = {"kind": "earth"}; s.update(kw); return s


def galaxy(pull, **kw):
    s = {"kind": "galaxy", "pull": pull}; s.update(kw); return s


def street(**kw):
    s = {"kind": "street"}; s.update(kw); return s


def sky(**kw):
    s = {"kind": "skyline"}; s.update(kw); return s


def P(x, y, z, yaw=0, pitch=0, roll=0):
    return dict(x=x, y=y, z=z, yaw=yaw, pitch=pitch, roll=roll)


def cam(r=5000, incl=18, az=140, yaw=0, pitch=0, roll=0, fov=56):
    return dict(r=r, incl=incl, az=az, yaw=yaw, pitch=pitch, roll=roll, fov=fov)


CHASE = dict(ship=1, shipx=0.5, shipy=0.74, ships=250)
PEOPLE = dict(env="dusk", lit=0.45, billboards=False, people=30, crossers=5, traffic=3, carLights=1.0, parked=6, seed=3)

INTRO = mont(
    earth(light=[0.15, 0.9], pull=[1.12, 1.22], spin=[20, 23]),
    rel("launch", pull=[1.05, 1.5], spin=[23, 25], x0=0.48, x1=0.56, y0=0.70, y1=0.40, s0=220, s1=70),
    cock("back", window="warp", beta=0.0, readout="LEAVING EARTH ORBIT"),
    warp(beta=[0.0, 0.12], streak=[0.0, 0.08], **CHASE),
    fadeIn=2.5)

SHOTS = {
    # ------------------------------------------------------------------ 1 THE IMPOSSIBLE JOURNEY
    "s01": warp(beta=[0.12, 0.3], streak=[0.08, 0.3], bank=[-4, 3], **CHASE),
    "s02": mont(rel("launch", pull=[1.6, 3.2], spin=[25, 26], x0=0.52, x1=0.5, y0=0.5, y1=0.44, s0=90, s1=30),
                cock("back", window="warp", beta=[0.2, 0.4], streak=[0.1, 0.3], readout="ACCELERATING"),
                warp(beta=[0.4, 0.6], streak=[0.3, 0.6], yaw=[8, 0], **CHASE)),
    "s03": rel("starmap", zoom=[1.25, 1.0], rings=1.0, route=[0.0, 1.0], names=True),
    "s04": warp(beta=[0.6, 0.85], streak=[0.5, 0.8], tunnel=[0.0, 0.3], overlays=[hud("APPROACHING THE SPEED OF LIGHT")]),
    "s05": cock("watch", noSplit=True),
    "s06": warp(beta=[0.88, 0.99], streak=[0.8, 1.0], tunnel=[0.3, 0.7], glow=[0.0, 0.4], **CHASE),

    # ------------------------------------------------------------------ 2 HOW FAST IS LIGHT?
    "s07": rel("lightpath", mode="beam", speed=1.3,
               overlays=[counter("SPEED OF LIGHT", 0, 299792, " KM/S", 0.1, 0.6, note="≈ 300,000 KM EVERY SECOND")]),
    "s08": rel("lightpath", mode="circle", noSplit=True),
    "s09": rel("lightpath", mode="sun", noSplit=True),
    "s10": galaxy([0.45, 0.85], overlays=[hud("MILKY WAY  ·  ≈ 100,000 LIGHT-YEARS ACROSS")]),
    "s11": rel("starmap", zoom=[1.0, 1.15], route=[0.0, 1.0], rings=0.6, names=False),
    "s12": rel("starmap", zoom=1.15, route=1.0, rings=0.4, names=False, travel=[0.0, 0.004],
               overlays=[counter("AT VOYAGER 1's SPEED (17 KM/S)", 0, 77000, " YEARS", 0.1, 0.75, note="TO ALPHA CENTAURI")]),
    "s13": warp(beta=[0.3, 0.9], streak=[0.2, 0.8], tunnel=[0.0, 0.4], **CHASE,
                overlays=[hud("CHANGES THE EQUATION")]),

    # ------------------------------------------------------------------ 3 TIME STARTS CHANGING
    "s14": warp(beta=0.0, dim=1.0, yaw=[20, 26], pitch=8, fov=60,
                overlays=[title("SPECIAL RELATIVITY", 0.15), tag("ALBERT EINSTEIN  ·  1905", 0.35)]),
    "s15": warp(beta=[0.85, 0.9], streak=0.5, **CHASE, overlays=[twin([0, 2.3], 2.29, 0.1, 0.9)]),
    "s16": rel("lightclock", beta=0.8, noSplit=True),
    "s17": warp(beta=[0.95, 0.99], streak=[0.7, 0.9], tunnel=[0.3, 0.5], **CHASE,
                overlays=[hud("99% OF LIGHT SPEED  ·  γ ≈ 7.1")]),
    "s18": rel("starmap", zoom=1.1, route=1.0, rings=0.3, names=False, travel=[0.0, 1.0],
               overlays=[twin([0, 4.4], 7.09, 0.05, 0.95, right="ABOARD  ·  0.99 c", lsub="4.37 light-years at 0.99 c")]),
    "s19": cock("side", window="warp", beta=0.99, tunnel=0.4, noSplit=True,
                overlays=[twin([0, 7.1], 7.09, 0.05, 0.95, fmt="{:.1f} S", lsub="seconds on Earth")]),
    "s20": cock("back", window="warp", beta=0.99, tunnel=0.5, readout="VELOCITY  99.0% c  ·  ALL SYSTEMS NORMAL"),
    "s21": cock("heart"),
    "s22": cock("watch", t0=40.0),
    "s23": earth(light=[0.6, 0.85], pull=[1.15, 1.3], spin=[40, 46], cities=1.0,
                 overlays=[twin([0, 71], 7.09, 0.08, 0.9, fmt="{:.0f} YRS", right="YOU, AT 0.99 c", lsub="the people you left")]),

    # ------------------------------------------------------------------ 4 WHAT WOULD YOU SEE?
    "s24": warp(beta=[0.0, 0.5], yaw=0, fov=90, overlays=[tag("SIMULATED VIEW  ·  LOOKING FORWARD", 0.15)]),
    "s25": warp(beta=[0.5, 0.8], yaw=[30, 18], fov=95),
    "s26": warp(split=True, beta2=0.9, fov=100),
    "s27": warp(beta=[0.85, 0.95], fov=95, tunnel=[0.1, 0.3], overlays=[hud("AHEAD  ·  SHIFTED TOWARD BLUE")]),
    "s28": rel("doppler", beta=0.55, noSplit=True, overlays=[tag("RELATIVISTIC DOPPLER EFFECT", 0.1)]),
    "s29": warp(beta=0.7, yaw=180, fov=95, dim=9.0, band=3.0, overlays=[hud("LOOKING BACK  ·  REDDER AND DIMMER")]),
    "s30": warp(beta=[0.97, 0.995], fov=100, tunnel=[0.2, 0.6]),

    # ------------------------------------------------------------------ 5 THE JOURNEY TO ANOTHER STAR
    "s31": rel("system", mode="far", overlays=[hud("ALPHA CENTAURI  ·  4.37 LIGHT-YEARS")]),
    "s32": rel("starmap", zoom=[1.0, 1.2], route=1.0, rings=1.0, names=True,
               overlays=[hud("NEAREST STAR: PROXIMA CENTAURI  ·  4.24 LIGHT-YEARS")]),
    "s33": rel("starmap", zoom=1.15, route=1.0, rings=0.3, names=False, travel=[0.0, 1.0],
               overlays=[twin([0, 6.0], 1.67, 0.05, 0.95, right="ABOARD  ·  1 g THERE", rsub="≈ 3.6 years aboard",
                              lsub="≈ 6 years on Earth")]),
    "s34": street(**PEOPLE, camz=[0, 6], overlays=[hud("BACK ON EARTH  ·  TIME PASSES FASTER")]),
    "s35": rel("system", mode="close", overlays=[tag("ARTIST'S IMPRESSION", 0.2)]),
    "s36": mont(cock("back", window="system", beta=0.0, readout="ARRIVAL  ·  ALPHA CENTAURI", ax=0.28),
                rel("system", mode="orbit", overlays=[tag("ARTIST'S IMPRESSION", 0.1)]),
                street(**PEOPLE, camz=[2, 8], camy=[1.7, 2.0])),

    # ------------------------------------------------------------------ 6 WHY YOU CANNOT REACH LIGHT SPEED
    "s37": warp(beta=0.99, streak=0.9, tunnel=0.5, **dict(CHASE, shipy=0.7, ships=300), bank=[0, -8]),
    "s38": rel("gauge", nines=[1.0, 2.0], overlays=[hud("ANYTHING WITH MASS  ·  ALWAYS BELOW c")]),
    "s39": rel("energy", beta=[0.5, 0.99]),
    "s40": rel("energy", beta=[0.99, 0.9999]),
    "s41": warp(beta=0.999, streak=1.0, tunnel=[0.5, 0.9], glow=[0.4, 1.0], **CHASE),
    "s42": rel("gauge", nines=[3.0, 5.0], strain=1.0),
    "s43": warp(beta=0.0, dim=0.35, band=0.4, yaw=[0, 4], fov=60, overlays=[title("THE COSMIC SPEED LIMIT", 0.08, 480)]),

    # ------------------------------------------------------------------ 7 WHAT HAPPENS WHEN YOU RETURN?
    "s44": rel("turn", heading=[0, 180], thrust=[0.3, 1.0], ships=200),
    "s45": cock("back", window="earth", beta=0.0, readout="APPROACHING EARTH"),
    "s46": earth(light=[0.3, 0.55], pull=[1.7, 1.5], spin=[0, 400], cities=1.0,
                 overlays=[twin([0, 71], 7.09, 0.05, 0.9, fmt="{:.0f} YRS", right="ABOARD", lsub="years passed on Earth", rsub="years passed aboard")]),
    "s47": street(env="day", lit=0.0, lampsOn=0.0, tlOn=1.0, billboards=False, people=42, crossers=9, traffic=4,
                  carLights=0.0, parked=6, clouds=0.4, seed=7, camz=[0, 7], overlays=[hud("A NEW GENERATION")]),
    "s48": rel("timeline", jump=0.0, past=[0.0, 1.0]),
    "s49": rel("platform", overlays=[twin([71, 71], 7.09, 0.0, 0.05, fmt="{:.0f} YRS", right="YOU", rsub="years you lived",
                                          lsub="years they lived")]),
    "s50": mont(rel("platform", dolly=[330, 360], pan=[6, -4]),
                sky(env="golden", lit=0.3, dolly=[200, 280], pan=[-20, 10], sun=[0.8, 0.35, 1.0, 26], fog=0.0004, clouds=0.3),
                rel("timeline", jump=[0.0, 1.0], past=1.0, label="EARTH'S FUTURE")),

    # ------------------------------------------------------------------ 8 FINAL REVELATION
    "s51": rel("lightpath", mode="beam", speed=1.0, q0=0.1, overlays=[hud("c = 299,792,458 M/S")]),
    "s52": earth(light=[0.85, 0.85], pull=[1.4, 3.0], spin=[60, 64]),
    "s53": galaxy([0.6, 0.9]),
    "s54": rel("lightclock", beta=0.6, noSplit=True),
    "s55": {"kind": "space", "bh": False, "dust": 0.9, "exposure": 0.75,
            "cam": {"from": cam(az=60, yaw=-6, pitch=-3, fov=60, roll=-4), "to": cam(az=60, yaw=-2, pitch=-2, fov=52, roll=-1)},
            "astro": {"from": P(-1.4, -0.9, 5.8, 200, 12, -6), "to": P(-1.2, -0.8, 5.4, 206, 10, -3), "pose": "reach"}},
    "s56": galaxy([0.9, 1.0]),
    "s57": warp(beta=[0.97, 0.99], fov=95, tunnel=[0.2, 0.5]),
    "s58": rel("lightpath", mode="beam", speed=0.9, q0=0.0, fadeOut=2.0),
}

OUTRO = {"kind": "black", "cards": [{"text": "EVEN TIME ITSELF|DEPENDS ON HOW YOU MOVE.", "accent": "HOW YOU MOVE.",
                                     "t0": 1.0, "t1": 14.0, "y": 0.5}]}
