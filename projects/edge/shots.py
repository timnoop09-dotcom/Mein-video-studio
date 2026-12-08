"""Shot list for "What Is at the Edge of the Universe?" (one shot per sentence).
Kinds: space (astronaut / spacecraft, optional galaxy field), cosmos (galaxy field / cosmic web),
bubble (observable universe), cmb, timeline, balloon, moon, tv, earth, solar, galaxy, abstract."""


def cam(r=5000, incl=18, az=140, yaw=0, pitch=0, roll=0, fov=56):
    return dict(r=r, incl=incl, az=az, yaw=yaw, pitch=pitch, roll=roll, fov=fov)


def mv(a, b):
    return {"from": a, "to": b}


def P(x, y, z, yaw=0, pitch=0, roll=0):
    return dict(x=x, y=y, z=z, yaw=yaw, pitch=pitch, roll=roll)


def cos(pos0, pos1, yaw0=0, yaw1=None, pitch0=0, pitch1=None, fov0=60, fov1=None, roll0=0, roll1=None, **kw):
    s = {"kind": "cosmos", "field": kw.pop("field", "web"),
         "cam": {"from": dict(pos=pos0, yaw=yaw0, pitch=pitch0, fov=fov0, roll=roll0),
                 "to": dict(pos=pos1, yaw=yaw0 if yaw1 is None else yaw1, pitch=pitch0 if pitch1 is None else pitch1,
                            fov=fov0 if fov1 is None else fov1, roll=roll0 if roll1 is None else roll1)}}
    s.update(kw)
    return s


def title(text, t0=0.2, y=None):
    o = {"type": "title", "text": text, "t0": t0}
    if y is not None:
        o["y"] = y
    return o


def tag(text, t0=0.2):
    return {"type": "tag", "text": text, "t0": t0}


def hud(text, at=(0.5, 0.82), t0=0.25):
    return {"type": "hud", "text": text, "at": list(at), "t0": t0}


def label(anchor, text, sub, at, t0=0.3):
    return {"type": "label", "anchor": anchor, "text": text, "sub": sub, "at": list(at), "t0": t0}


def counter(lab, a, b, suffix, t0=0.15, t1=0.7, note=None, decimals=0):
    o = {"type": "counter", "label": lab, "from": a, "to": b, "suffix": suffix, "t0": t0, "t1": t1, "decimals": decimals}
    if note:
        o["note"] = note
    return o


def pin(anchor, text, t0=0.3, sub=None):
    o = {"type": "pin", "anchor": anchor, "text": text, "t0": t0}
    if sub:
        o["sub"] = sub
    return o


INTRO = cos([0, 0, 0], [6, 1, 0.5], 18, 21, 4, 3, 64, 60, zred=0.003, fadeIn=3.5, bright=0.9)

SHOTS = {
    # ------------------------------------------------------------------ 1 THE HOOK
    "s01": {"kind": "space", "bh": False, "dust": 0.9,
            "cam": mv(cam(az=140, yaw=8, pitch=2, fov=56), cam(az=140, yaw=2, pitch=1, fov=50)),
            "craft": {"from": P(-9, 0.6, 30, 60, 10, 8), "to": P(4, -0.6, 24, 78, 12, 14)},
            "overlays": [hud("VELOCITY: 99.9% OF LIGHT SPEED", (0.5, 0.84), 0.3)]},
    "s02": {"kind": "space", "bh": False, "dust": 1.0,
            "cam": mv(cam(az=60, yaw=-6, pitch=-3, fov=60, roll=-4), cam(az=60, yaw=-2, pitch=-2, fov=52, roll=-1)),
            "astro": {"from": P(-1.4, -0.9, 5.8, 200, 12, -6), "to": P(-1.2, -0.8, 5.4, 206, 10, -3), "pose": "reach"}},
    "s03": {"kind": "moon", "dist": [3.4, 1.9], "az": [-55, -10], "el": [8, 2], "fov": 52, "light": [-0.4, -0.9, 0.15],
            "overlays": [hud("MOON  ·  PASSED IN 1.3 SECONDS", (0.5, 0.84), 0.15)]},
    "s04": {"kind": "moon", "style": "neptune", "dist": [4.6, 3.2], "az": [20, 50], "el": [10, 4], "fov": 46,
            "light": [0.2, -0.95, 0.2], "overlays": [hud("NEPTUNE  ·  4 HOURS", (0.5, 0.84), 0.15)]},
    "s05": {"kind": "galaxy", "pull": [0.55, 0.95], "overlays": [hud("T + 30,000 YEARS", (0.5, 0.86), 0.3)]},
    "s06": cos([0, 0, 0], [26, 2, 1], 0, 2, 2, 1, 64, 58, roll0=-3, roll1=2),
    "s07": cos([30, 0, 0], [110, 6, 4], 4, 0, 1, 2, 70, 76, zred=0.004,
               overlays=[counter("GALAXIES PASSED", 1_000_000, 1_000_000_000, "", 0.05, 0.9)]),
    "s08": {"kind": "earth", "light": [0.04, 0.0], "pull": [1.3, 1.15], "spin": [40, 48]},
    "s09": {"kind": "space", "bh": False, "dust": 0.4,
            "cam": mv(cam(az=210, yaw=0, pitch=0, fov=54), cam(az=210, yaw=-2, pitch=1, fov=50)),
            "field": {"name": "web", "from": [140, 0, 0], "to": [150, 0, 0], "bright": 0.9},
            "craft": {"from": P(0.5, -1.2, 16, 172, -8, 0), "to": P(0.0, -0.4, 60, 178, -4, 6)},
            "overlays": [title("THE EDGE OF THE UNIVERSE?", 0.35)]},
    "s10": cos([150, 0, 0], [176, 0, 0], 0, 0, 0, 0, 62, 58, wall=[0.0, 1.0], wallX=200,
               overlays=[hud("SORRY, WE'RE CLOSED", (0.5, 0.55), 0.62)]),
    "s11": {"kind": "bubble", "dist": [8.0, 4.8], "az": [10, 24], "el": [12, 16], "outside": 0.35, "fov": 50},

    # ------------------------------------------------------------------ 2 LOOKING BACK IN TIME
    "s12": cos([300, 0, 0], [304, 0, 0], 40, 44, 6, 6, 60, 58, bright=0.7,
               photon={"from": [0.02, 0.62], "to": [0.98, 0.42], "dur": 0.85}),
    "s13": cos([310, 20, 0], [312, 20, 0], 120, 124, -4, -4, 60, 58, bright=0.6,
               photon={"from": [0.05, 0.40], "to": [0.95, 0.40], "dur": 0.6},
               overlays=[counter("SPEED OF LIGHT", 0, 299_792, " km/s", 0.1, 0.6)]),
    "s14": {"kind": "moon", "dist": [3.0, 2.8], "az": [-40, -36], "el": [4, 5], "fov": 50, "light": [-0.6, -0.8, 0.1],
            "offset": [-0.25, 0.0],
            "overlays": [label("moon", "1.3 SECONDS AGO", "light travel time Moon → Earth", (0.72, 0.24), 0.3)]},
    "s15": {"kind": "solar", "swapAt": 5.0, "overlays": [hud("SUNLIGHT  ·  8 MIN 20 S OLD", (0.5, 0.84), 0.2)]},
    "s16": {"kind": "galaxy", "pull": [0.78, 0.68],
            "overlays": [counter("ANDROMEDA'S LIGHT IS THIS OLD", 0, 2_500_000, " years", 0.15, 0.75)]},
    "s17": cos([420, 0, 0], [424, 0, 0], 0, 0, 0, 0, 56, 30, zred=0.006, overlays=[tag("LOOKBACK TIME", 0.2)]),
    "s18": {"kind": "space", "bh": False, "dust": 0.5,
            "cam": mv(cam(az=300, yaw=10, pitch=-4, fov=50), cam(az=300, yaw=7, pitch=-3, fov=47)),
            "astro": {"from": P(0.9, -0.9, 5.0, 20, 6, 4), "to": P(0.8, -0.9, 4.8, 28, 6, 6), "pose": "shrug"}},
    "s19": cos([500, 0, 0], [506, 0, 0], 0, 0, 0, 0, 60, 54, zred=0.004, bright=0.75,
               heroes={"g1": {"pos": [516, -4, 1.0], "r": 1.6, "lum": 1.6},
                       "g2": {"pos": [560, 9, 3.5], "r": 1.6, "lum": 1.4, "n": [0.8, 0.2, 0.55]},
                       "g3": {"pos": [660, -10, -6], "r": 1.4, "lum": 1.2, "type": "ell"}},
               overlays=[label("g1", "2.5 MILLION YEARS AGO", None, (0.30, 0.74), 0.1),
                         label("g2", "1 BILLION YEARS AGO", None, (0.70, 0.30), 0.35),
                         label("g3", "10 BILLION YEARS AGO", None, (0.72, 0.72), 0.6)]),

    # ------------------------------------------------------------------ 3 THE OBSERVABLE UNIVERSE
    "s20": {"kind": "timeline", "pan": [3.0, 5.5], "reveal": [2.0, 10.0], "dist": [11, 12.5],
            "overlays": [counter("AGE OF THE UNIVERSE", 0, 13.8, " billion years", 0.1, 0.7, decimals=1)]},
    "s21": {"kind": "bubble", "radius": 0.3, "dist": [2.0, 1.7], "az": [40, 52], "el": 14, "outside": 0.3, "shell": 0.9,
            "overlays": [label("edge", "13.8 BILLION LIGHT-YEARS?", "the naive guess", (0.6, 0.22), 0.35)]},
    "s22": cos([0, -150, 60], [0, -150, 60], 90, 92, -21, -21, 55, 52, field="hubble", scale=[1.0, 1.32], arrows=1.0,
               overlays=[tag("SPACE IS EXPANDING", 0.2)]),
    "s23": {"kind": "bubble", "radius": [0.3, 1.0], "dist": [3.2, 3.0], "az": [60, 76], "el": 18, "rays": 1.0, "outside": 0.0},
    "s24": {"kind": "bubble", "dist": [4.6, 4.2], "az": [90, 100], "el": 16,
            "overlays": [counter("DISTANCE TO THE EDGE OF WHAT WE CAN SEE", 0, 46, " billion light-years", 0.15, 0.7)]},
    "s25": {"kind": "bubble", "dist": [3.0, 4.4], "az": [110, 140], "el": [16, 24],
            "overlays": [title("93 BILLION LIGHT-YEARS ACROSS", 0.3, y=880)]},
    "s26": {"kind": "bubble", "dist": [4.2, 3.8], "az": [150, 160], "el": 22,
            "overlays": [title("THE OBSERVABLE UNIVERSE", 0.15, y=880)]},
    "s27": {"kind": "bubble", "dist": [3.4, 1.3], "az": [170, 185], "el": [22, 30], "shell": [1.0, 0.6],
            "overlays": [pin("center", "YOU ARE HERE", 0.15)]},
    "s28": {"kind": "bubble", "dist": [3.6, 6.2], "az": [200, 230], "el": [24, 30], "multi": [0.0, 1.0], "outside": 0.5, "fov": 55},
    "s29": cos([176, 0, 0], [182, 0, 0], 0, 0, 0, 0, 58, 56, wall=[1.0, 0.0], wallX=200,
               overlays=[tag("NOT A WALL", 0.3)]),
    "s30": {"kind": "bubble", "dist": [1.9, 1.7], "az": [200, 206], "el": 10, "fov": 56,
            "overlays": [title("A HORIZON", 0.05, y=860)]},
    "s31": {"kind": "earth", "light": [0.8, 0.8], "pull": [1.2, 1.3], "spin": [4, 12]},

    # ------------------------------------------------------------------ 4 THE OLDEST LIGHT
    "s32": cos([800, 0, 0], [806, 0, 0], 200, 200, 4, 4, 62, 26, zred=0.008, bright=0.8),
    "s33": {"kind": "cmb", "stretch": 1.0, "starsk": 0.6, "dim": [0.0, 0.38], "yaw": [0, 6], "fov": 70},
    "s34": {"kind": "cmb", "stretch": 1.0, "starsk": 0.5, "dim": 0.4, "yaw": [20, 80], "pitch": [5, 20], "fov": 72,
            "overlays": [tag("FROM EVERY DIRECTION", 0.3)]},
    "s35": {"kind": "cmb", "stretch": 1.0, "map": [0.0, 1.0], "mapW": [620, 780], "dim": 0.6,
            "overlays": [title("COSMIC MICROWAVE BACKGROUND", 0.3, y=880), tag("ILLUSTRATION", 0.1)]},
    "s36": {"kind": "timeline", "pan": [1.2, 2.2], "dist": [6.5, 7.5], "az": [-70, -60], "el": 16, "highlight": "cmb",
            "overlays": [label("cmb", "380,000 YEARS", "the oldest light is released", (0.62, 0.26), 0.35)]},
    "s37": {"kind": "cmb", "fog": 1.0, "stretch": 0.0, "yaw": [0, 8], "fov": 64, "exposure": 0.75,
            "overlays": [tag("HOT, OPAQUE PLASMA", 0.3)]},
    "s38": {"kind": "cmb", "fog": [1.0, 0.0], "stretch": [0.0, 0.15], "yaw": [8, 16], "fov": 64, "exposure": 0.9},
    "s39": {"kind": "cmb", "fog": 0.0, "stretch": [0.15, 1.0], "dim": [1.0, 0.45], "yaw": [16, 30], "fov": 64,
            "wave": [70, 520], "overlays": [tag("WAVELENGTH STRETCHED ~1,100×", 0.35)]},
    "s40": {"kind": "tv", "zoom": [0.92, 1.05], "cmb": [0.0, 1.0],
            "overlays": [label("screen", "~1% OF THE STATIC", "photons from the Big Bang", (0.78, 0.2), 0.45)]},
    "s41": {"kind": "tv", "zoom": [1.05, 0.8], "cmb": 1.0,
            "overlays": [label("antenna", "NOT BROKEN", "just picking up the Big Bang", (0.72, 0.32), 0.55)]},

    # ------------------------------------------------------------------ 5 FASTER THAN LIGHT?
    "s42": cos([900, 0, 0], [908, 4, 2], 60, 75, -8, 4, 60, 56, roll0=-6, roll1=6, zred=0.003),
    "s43": cos([0, -150, 60], [0, -150, 60], 90, 92, -21, -21, 55, 52, field="hubble", scale=[1.0, 1.25], arrows=1.4,
               heroes={"us": {"pos": [0, 0, 0], "r": 0.5, "bright": 0.0}},
               overlays=[pin("us", "US", 0.1), tag("HUBBLE'S LAW", 0.4)]),
    "s44": {"kind": "bubble", "dist": [3.0, 2.8], "az": [40, 50], "el": 20, "shell": 0.45, "hubbleSphere": 0.31, "arrows": 1.0,
            "overlays": [label("hubble", "HUBBLE SPHERE", "beyond it: receding faster than light", (0.72, 0.2), 0.35)]},
    "s45": {"kind": "space", "bh": False, "dust": 0.6,
            "cam": mv(cam(az=20, yaw=-4, pitch=2, fov=44), cam(az=20, yaw=-2, pitch=2, fov=40)),
            "astro": {"from": P(0.6, -1.2, 6.2, 150, 4, -10), "to": P(0.55, -1.2, 6.0, 144, 4, -14), "pose": "shrug"}},
    "s46": {"kind": "balloon", "R": [0.75, 1.15], "az": [20, 34], "el": 18, "dist": 3.6, "links": [0.3, 1.0],
            "overlays": [tag("SPACE ITSELF STRETCHES", 0.25)]},
    "s47": {"kind": "bubble", "dist": [3.0, 3.3], "az": [70, 84], "el": 18, "shell": 0.45, "hubbleSphere": 0.355, "arrows": 1.0,
            "overlays": [label("hubble", "COSMIC EVENT HORIZON", "~16 billion light-years", (0.72, 0.22), 0.4)]},
    "s48": cos([1000, 0, 0], [1001, 0, 0], 0, 0, 0, 0, 40, 36, bright=0.6,
               heroes={"far": {"pos": [1090, 6, 4], "r": 2.5, "lum": 1.5}},
               photon={"from": [0.6, 0.38], "to": [0.2, 0.9], "dur": 0.7, "reach": 0.45},
               overlays=[label("far", "OUT OF REACH", "its new light never arrives", (0.75, 0.22), 0.3)]),
    "s49": {"kind": "space", "bh": False, "dust": 0.6,
            "cam": mv(cam(az=250, yaw=0, pitch=1, fov=52), cam(az=250, yaw=1, pitch=1, fov=48)),
            "field": {"name": "web", "from": [1100, 0, 0], "to": [1110, 0, 0], "bright": 0.9},
            "craft": {"from": P(-1.0, -1.0, 14, 165, -6, -4), "to": P(0.6, -0.2, 52, 178, -2, 10)},
            "overlays": [hud("TARGET STATUS: UNREACHABLE", (0.5, 0.84), 0.45)]},
    "s50": cos([1300, 0, 0], [1300, 0, 0], 0, 30, 6, 10, 70, 66, fade=[260, 45], fadeWidth=30,
               overlays=[tag("THE FAR FUTURE", 0.2)]),
    "s51": cos([1400, 0, 0], [1400, 0, 0], 0, 6, -2, 1, 58, 54, fade=12, fadeWidth=8,
               heroes={"milkomeda": {"pos": [1430, 5, 0], "r": 7.0, "type": "ell", "lum": 0.7}},
               overlays=[label("milkomeda", "ONE MERGED GALAXY", "the Milky Way and Andromeda", (0.73, 0.24), 0.35)]),
    "s52": cos([1400, -30, 6], [1400, -36, 8], 60, 64, -8, -9, 70, 74, fade=12, fadeWidth=8,
               heroes={"milkomeda": {"pos": [1430, 5, 0], "r": 7.0, "type": "ell", "lum": 0.7}}),
    "s53": cos([1400, -40, 8], [1398, -52, 10], 66, 70, -10, -8, 74, 80, fade=[12, 320], fadeWidth=40,
               heroes={"milkomeda": {"pos": [1430, 5, 0], "r": 7.0, "type": "ell", "lum": 0.7}}),

    # ------------------------------------------------------------------ 6 IS THERE AN EDGE AT ALL?
    "s54": {"kind": "bubble", "dist": [4.0, 7.0], "az": [250, 262], "el": [18, 22], "outside": [0.0, 0.6], "fov": 52},
    "s55": {"kind": "bubble", "dist": [7.0, 6.6], "az": [262, 270], "el": 22, "outside": 0.35, "fov": 52,
            "overlays": [tag("BEYOND: UNOBSERVABLE", 0.3)]},
    "s56": cos([1600, 0, 0], [1604, 2, 6], 30, 36, -6, -12, 66, 64),
    "s57": cos([1700, 0, 0], [1770, 0, 0], 0, 3, 0, 1, 72, 66, zred=0.004,
               overlays=[title("POSSIBILITY 1: INFINITE", 0.25, y=880)]),
    "s58": {"kind": "balloon", "R": 1.0, "az": [300, 315], "el": 22, "dist": 3.5,
            "overlays": [title("POSSIBILITY 2: FINITE, NO EDGE", 0.15, y=880)]},
    "s59": {"kind": "balloon", "R": 1.0, "az": [320, 340], "el": 24, "dist": 3.4, "ant": [0.0, 1.0],
            "overlays": [label("start", "START", None, (0.25, 0.3), 0.1)]},
    "s60": cos([17, -70, 12], [20, -64, 12], 80, 84, -8, -7, 60, 58, field="wrap", cells=1.0, fog=110,
               overlays=[tag("A 3D UNIVERSE THAT WRAPS AROUND", 0.25)]),
    "s61": cos([0, -26, 2], [34, -26, 2], 90, 90, 0, 0, 70, 70, field="wrap", cells=0.8, fog=110,
               heroes={"copy": {"pos": [34, 0, 0], "r": 2.2, "bright": 0.0}},
               overlays=[label("copy", "THE SAME GALAXY", "seen again, one lap later", (0.68, 0.3), 0.6)]),
    "s62": cos([1800, 0, 0], [1808, 0, 0], 0, 4, -6, -6, 66, 62, grid=1.0, gridZ=-12,
               overlays=[tag("MEASURED CURVATURE: ≈ 0", 0.3)]),
    "s63": {"kind": "bubble", "dist": [3.2, 10.5], "az": [280, 300], "el": [20, 28], "outside": 0.85, "fov": 50},

    # ------------------------------------------------------------------ 7 EXPANDING INTO WHAT?
    "s64": {"kind": "space", "bh": False, "dust": 0.6,
            "cam": mv(cam(az=100, yaw=-8, pitch=-2, fov=46), cam(az=100, yaw=-6, pitch=-2, fov=42)),
            "field": {"name": "web", "from": [1900, 0, 0], "to": [1901, 0, 0], "bright": 0.8},
            "astro": {"from": P(-0.5, -1.1, 6.0, 140, 2, 6), "to": P(-0.45, -1.1, 5.8, 146, 2, 8), "pose": "float"}},
    "s65": {"kind": "balloon", "R": [0.6, 0.95], "az": [40, 50], "el": 16, "dist": 4.4, "stars": 0.25,
            "overlays": [title("EXPANDING INTO... WHAT?", 0.3, y=880)]},
    "s66": cos([0, -40, 10], [0, -40, 10], 90, 92, -8, -8, 70, 66, field="hubble", scale=[1.0, 1.3]),
    "s67": {"kind": "balloon", "R": [0.9, 1.3], "az": [60, 75], "el": 20, "dist": 3.6, "links": 1.0,
            "overlays": [tag("EVERY DISTANCE GROWS", 0.3)]},
    "s68": {"kind": "abstract", "mode": "core", "overlays": [tag("NOT AN EXPLOSION IN SPACE", 0.3)]},
    "s69": {"kind": "cmb", "fog": 1.0, "stretch": 0.0, "yaw": [40, 48], "fov": 60, "exposure": 0.75,
            "overlays": [tag("EVERYWHERE AT ONCE", 0.2)]},
    "s70": {"kind": "abstract", "mode": "bubble", "overlays": [tag("SPECULATION", 0.25)]},
    "s71": {"kind": "abstract", "mode": "bubble2", "overlays": [tag("SPECULATION · NO EVIDENCE", 0.2)]},
    "s72": cos([0, -40, -6], [10, -40, -6], 95, 100, 6, 6, 66, 64, field="wrap", cells=0.0, fog=140,
               overlays=[tag("SPECULATION", 0.3)]),
    "s73": {"kind": "space", "bh": False, "dust": 0.5, "mirror": True,
            "cam": mv(cam(az=170, yaw=0, pitch=0, fov=52), cam(az=170, yaw=0, pitch=0, fov=50)),
            "astro": {"from": P(-1.7, -1.0, 6.2, 60, 4, 4), "to": P(-1.6, -1.0, 6.0, 66, 4, 6), "pose": "wave"},
            "overlays": [label("twin", "ANOTHER YOU", "(speculative)", (0.78, 0.24), 0.35)]},
    "s74": {"kind": "space", "bh": False, "dust": 0.5,
            "cam": mv(cam(az=170, yaw=4, pitch=-2, fov=42), cam(az=170, yaw=3, pitch=-2, fov=38)),
            "astro": {"from": P(0.5, -1.5, 6.6, 200, 4, -4), "to": P(0.45, -1.5, 6.3, 196, 4, -6), "pose": "wave"},
            "overlays": [hud("SUBSCRIBED", (0.22, 0.84), 0.35)]},

    # ------------------------------------------------------------------ 8 THE FINAL ANSWER
    "s75": cos([2000, 0, 0], [2040, 0, 0], 0, 2, 0, 1, 66, 60, zred=0.005),
    "s76": cos([2100, 0, 0], [2104, -6, 8], 40, 52, -10, -18, 74, 72),
    "s77": {"kind": "bubble", "dist": [5.6, 5.2], "az": [300, 320], "el": 18, "fov": 56,
            "overlays": [label("edge", "THE HORIZON", "set by light speed and cosmic age", (0.74, 0.3), 0.35)]},
    "s78": {"kind": "bubble", "dist": [3.4, 9.0], "az": [320, 350], "el": [18, 26], "outside": [0.0, 0.9], "fov": 50},
    "s79": {"kind": "bubble", "dist": [9.0, 8.4], "az": [350, 354], "el": 26, "outside": [0.9, 0.12], "fov": 50},
    "s80": {"kind": "space", "bh": False, "dust": 0.6,
            "cam": mv(cam(az=80, yaw=0, pitch=0, fov=60), cam(az=80, yaw=3, pitch=1, fov=56)),
            "field": {"name": "web", "from": [2200, 0, 0], "to": [2203, 0, 0], "bright": 1.0},
            "astro": {"from": P(0.2, -0.3, 11, 170, 10, 0), "to": P(0.1, -0.25, 12, 176, 12, 6), "pose": "float"}},
    "s81": {"kind": "bubble", "dist": [5.0, 4.6], "az": [10, 20], "el": 14, "rays": 1.0, "fov": 56},
    "s82": {"kind": "bubble", "radius": [0.94, 1.0], "dist": [4.8, 5.4], "fov": 56, "az": [20, 30], "el": 16, "glow": 0.9},
    "s83": {"kind": "galaxy", "pull": [0.95, 0.75]},
    "s84": {"kind": "earth", "light": [0.04, 0.0], "pull": [1.25, 1.4], "spin": [60, 66], "fadeOut": 1.2},
}

OUTRO = dict(cos([2400, 0, 0], [2412, 2, 1], 20, 26, 4, 6, 62, 58, zred=0.003, fadeIn=1.5, fadeOut=2.0),
             cards=[{"text": "THE UNIVERSE IS BIGGER THAN WHAT WE CAN SEE.", "accent": "BIGGER", "t0": 1.5, "t1": 6.0},
                    {"text": "SUBSCRIBE FOR MORE SPACE MYSTERIES.", "accent": "SPACE MYSTERIES", "t0": 6.6, "t1": 11.2}])
