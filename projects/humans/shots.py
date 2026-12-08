"""Shot list for "What If Every Human Suddenly Disappeared?" — one shot per sentence.
World kinds (render/film_world.py): street, skyline, vignette (interiors), corridor, land (landscapes),
macro (close-ups), montage (several sub-shots in one sentence), earth, black.
Values given as [a, b] are animated over the shot."""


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


def street(**kw):
    s = {"kind": "street"}; s.update(kw); return s


def sky(**kw):
    s = {"kind": "skyline"}; s.update(kw); return s


def vig(sub, **kw):
    s = {"kind": "vignette", "sub": sub}; s.update(kw); return s


def cor(sub, **kw):
    s = {"kind": "corridor", "sub": sub}; s.update(kw); return s


def land(sub, **kw):
    s = {"kind": "land", "sub": sub}; s.update(kw); return s


def mac(sub, **kw):
    s = {"kind": "macro", "sub": sub}; s.update(kw); return s


def mont(*shots, **kw):
    s = {"kind": "montage", "shots": list(shots), "noSplit": True}; s.update(kw); return s


def earth(**kw):
    s = {"kind": "earth"}; s.update(kw); return s


# busy Times-Square-like avenue at night (unbranded billboards)
BUSY = dict(env="night", lit=0.55, billboards=True, people=34, crossers=6, traffic=12, carLights=1.0, parked=6, seed=3)
EMPTY = dict(env="night", lit=0.55, billboards=True, people=0, crossers=0, traffic=0, carLights=0.0, parked=10, seed=3)
DAY = dict(env="day", lit=0.0, lampsOn=0.0, tlOn=0.0, people=0, crossers=0, traffic=0, carLights=0.0, parked=10, clouds=0.5)

INTRO = sky(env="night", lit=0.5, dolly=[0, 260], pan=[-60, 40], rise=[60, 0], fog=0.0003, fadeIn=3.0, birds=0)

SHOTS = {
    # ------------------------------------------------------------------ 1 THE DISAPPEARANCE
    "s01": street(**BUSY, camz=[0, 8], yaw=[30, 0], pitch=[-20, 0], camy=[2.2, 1.8]),
    "s02": street(**BUSY, camz=[4, 10], camy=[6.0, 5.0], pitch=[-160, -140], vanish=[0.18, 1.1], noSplit=True),
    "s03": mont(vig("dinner", vanish=0.35, vdur=0.9), vig("cockpit", vanish=0.3, env="dusk"), vig("laptop", vanish=0.4),
                overlays=[tag("HYPOTHETICAL SCENARIO", 0.05)]),
    "s04": earth(light=[0.06, 0.04], pull=[1.0, 1.25], spin=[20, 32], cities=[1.0, 1.0],
                 overlays=[counter("PEOPLE ON EARTH", 8000000000, 0, "", 0.18, 0.62, note="≈ 8 BILLION")]),
    "s05": sky(env="night", lit=0.5, dolly=[0, 120], pan=[0, 30], fog=0.0003),
    "s06": street(**dict(EMPTY, traffic=8, carLights=1.0, stopCars=0.5), camy=[1.0, 1.4], camz=[0, 3], yaw=[-120, -80], hazard=0.0),
    "s07": vig("factory", fail=0.0),
    "s08": vig("office", spin0=3.5),
    "s09": vig("phone", drop=0.3),
    "s10": street(**EMPTY, camz=[14, 4], camy=[3.2, 2.0], pitch=[-60, -10]),
    "s11": earth(light=[0.35, 0.5], pull=[1.15, 1.05], spin=[40, 52]),
    "s12": sky(env="dawn", lit=[0.25, 0.05], dolly=[0, 140], pan=[30, -20], birds=14, sun=[0.7, 0.36, 1.0, 30], god=0.5,
               fog=0.0005, clouds=0.3),

    # ------------------------------------------------------------------ 2 THE FIRST HOUR
    "s13": vig("airliner", env="golden"),
    "s14": mont(vig("airliner", env="day"), land("highway", traffic=26, env="day", camz=[0, 20]), vig("factory")),
    "s15": vig("cockpit", pilots=False, env="dusk", overlays=[tag("AUTOPILOT", 0.25)]),
    "s16": vig("cockpit", pilots=False, warn=[0.3, 1.0], env="storm", overlays=[tag("NO PILOT", 0.25)]),
    "s17": land("highway", traffic=16, stopped=1.0, crashed=1.0, hazard=1.0, smoke=1.0, env="dusk", carLights=1.0,
                camz=[0, 15], camy=[18, 14]),
    "s18": vig("factory", fail=[0.4, 1.0]),
    "s19": land("pylons", env="dusk", sun=[0.72, 0.56, 1.0], flicker=[0.0, 0.9], city=0.6),
    "s20": land("power", env="dusk", sun=[0.82, 0.5, 1.0], overlays=[tag("MONITORING · MAINTENANCE · FUEL", 0.25)]),
    "s21": vig("doors"),
    "s22": vig("traffic", offAt=0.5),
    "s23": sky(env="night", lit=[0.42, 0.02], dolly=[0, 100], pan=[-20, 20], fog=0.0003, tl_flicker=0.0),

    # ------------------------------------------------------------------ 3 AFTER 24 HOURS
    "s24": street(**DAY, camz=[0, 10], yaw=[0, 40], camy=1.7, overlays=[hud("DAY 1", (0.9, 0.9), 0.2)]),
    "s25": land("pylons", env="dusk", sun=[0.75, 0.6, 0.6], power=[1.0, 0.0], flicker=[0.5, 1.0], city=[0.6, 0.0]),
    "s26": land("power", env="night", running=1.0, overlays=[tag("SOME KEEP RUNNING", 0.25)]),
    "s27": mont(land("wind", env="day", spin=1.0), land("power", env="dusk", running=0.6, sun=[0.82, 0.5, 1.0])),
    "s28": street(**dict(EMPTY, lit=0.12, billboards=False), lampsOn=[1.0, 0.25], camz=[0, 6], camy=2.2,
                  overlays=[tag("UNRELIABLE POWER", 0.3)]),
    "s29": cor("hospital", flicker=[0.2, 0.7], lights=[1.0, 0.7]),
    "s30": cor("aisle", fridge=[1.0, 0.0], lights=[1.0, 0.45]),
    "s31": cor("datacenter", leds=[1.0, 0.15], lights=[1.0, 0.1], overlays=[tag("BACKUP POWER RUNS OUT", 0.3)]),
    "s32": vig("control", alarm=[0.2, 1.0]),
    "s33": earth(light=[0.06, 0.04], pull=[1.0, 1.3], spin=[60, 70], cities=[1.0, 0.0]),

    # ------------------------------------------------------------------ 4 AFTER ONE WEEK
    "s34": sky(env="day", lit=0.0, dolly=[0, 140], pan=[0, 40], birds=10, clouds=0.5, fog=0.0004,
               overlays=[hud("DAY 7", (0.9, 0.9), 0.2)]),
    "s35": street(**DAY, veg=0.05, camz=[0, 4], camy=1.4,
                  animals=[dict(type="deer", x=-1.5, z=22, facing=1, walk=1.0, vz=-0.6), dict(type="deer", x=1.5, z=30, facing=-1, walk=0.0, graze=1.0)]),
    "s36": mac("nest", veg=0.3, land=1.0),
    "s37": street(**dict(DAY, env="overcast"), camz=[0, 3], camy=1.2,
                  animals=[dict(type="dog", x=-1.0, z=18, facing=1, walk=1.0, vz=-1.2, col="#4a3a2a"),
                           dict(type="dog", x=0.6, z=21, facing=1, walk=1.0, vz=-1.2, col="#2a2420"),
                           dict(type="deer", x=4.0, z=40, facing=-1, walk=0.0, graze=1.0)]),
    "s38": street(**dict(DAY, env="dusk", lampsOn=0.0), camz=[0, 2], camy=0.9, pitch=[20, 10],
                  animals=[dict(type="dog", x=0.5, z=9, facing=-1, walk=0.4, sniff=1.0, col="#6a4a2a", vx=-0.3)], noSplit=True),
    "s39": mac("crack", grow=[0.0, 0.55], hmax=160),
    "s40": mac("crack", grow=[0.2, 0.45], seeds=14, surface="concrete", seed=9),
    "s41": mont(land("highway", traffic=0, veg=0.4, decay=0.2, env="overcast", camz=[0, 8], camy=6, pitch=-120),
                mac("carrain", veg=0.0),
                street(**DAY, veg=0.3, decay=0.1, camz=[0, 4], camy=1.6, trees=0.4)),

    # ------------------------------------------------------------------ 5 AFTER ONE YEAR
    "s42": street(**dict(DAY, season="spring"), veg=0.35, decay=0.15, trees=0.7, camz=[0, 8], camy=2.0,
                  overlays=[hud("YEAR 1", (0.9, 0.9), 0.2)]),
    "s43": street(**DAY, veg=[0.35, 0.6], decay=0.2, trees=0.9, camz=[2, 8], camy=[5, 3], pitch=[-80, -30]),
    "s44": sky(env="day", lit=0.0, veg=[0.1, 0.55], dolly=[200, 260], pan=[0, 20], fog=0.0004, clouds=0.4),
    "s45": vig("house"),
    "s46": land("bridge", veg=0.45, decay=0.4, env="overcast", sun=None),
    "s47": sky(env="golden", lit=0.0, veg=0.2, decay=0.1, dolly=[300, 380], pan=[-20, 10], sun=[0.8, 0.35, 1.0, 26],
               fog=0.0005, clouds=0.3),
    "s48": mont(vig("house"), vig("fire")),
    "s49": land("highway", traffic=10, stopped=1.0, veg=0.5, decay=0.4, env="day", camz=[0, 6], camy=[12, 10],
                animals=[dict(type="deer", x=-14, z=50, facing=1, walk=1.0, vx=2.2), dict(type="deer", x=-17, z=54, facing=1, walk=1.0, vx=2.2),
                         dict(type="deer", x=-20, z=48, facing=1, walk=1.0, vx=2.2), dict(type="deer", x=-23, z=56, facing=1, walk=1.0, vx=2.2)]),
    "s50": street(**dict(DAY, env="overcast", season="winter"), veg=0.4, decay=0.3, snow=0.8, snowfall=0.8, trees=0.6, camz=[0, 5]),
    "s51": cor("mall", decay=0.6, veg=0.6, trees=0.8, dolly=[0, 14]),

    # ------------------------------------------------------------------ 6 AFTER 100 YEARS
    "s52": sky(env="day", lit=0.0, veg=[0.0, 0.85], decay=[0.0, 0.7], forest=[0.0, 0.9], dolly=[100, 180], fog=0.0004, clouds=0.4,
               noSplit=True, overlays=[counter("YEARS WITHOUT HUMANS", 1, 100, "", 0.05, 0.85)]),
    "s53": land("forest", env="day", ruins=0.8, camh=[30, 80], sun=[0.75, 0.25, 1.0], birds=8),
    "s54": sky(env="overcast", lit=0.0, veg=0.85, decay=0.8, forest=0.9, ruin=[0.2, 0.8], dolly=[150, 210], fog=0.0005, noSplit=True),
    "s55": mac("rust", rust=[0.3, 0.75]),
    "s56": mac("wood", rot=[0.4, 0.8]),
    "s57": mac("concrete", roots=[0.2, 0.75]),
    "s58": sky(env="golden", lit=0.0, veg=0.85, decay=0.7, forest=0.9, ruin=0.6, dolly=[240, 300], sun=[0.8, 0.35, 1.0, 26], fog=0.0005),
    "s59": mac("strata", depth=[0.0, 0.25], objects=[]),
    "s60": mac("strata", depth=[0.25, 0.4], objects=["bottle", "glass"]),
    "s61": cor("tunnel", water=[0.3, 0.8], lights=0.4, flicker=0.5, decay=0.8, drips=1, amb=1.2),
    "s62": mont(land("stadium", forest=1.0, birds=6), mac("buriedcar", buried=[0.3, 0.7])),

    # ------------------------------------------------------------------ 7 AFTER 1,000 YEARS
    "s63": land("forest", env="golden", camh=[60, 140], sun=[0.72, 0.34, 1.0], mist=0.15, birds=6,
                overlays=[hud("YEAR 1,000", (0.9, 0.9), 0.2)]),
    "s64": land("forest", env="day", river=1.0, camh=[120, 260], sun=[0.75, 0.25, 1.0]),
    "s65": land("forest", env="dawn", ruins=0.5, camh=[40, 60], sun=[0.3, 0.4, 1.0], mist=0.20),
    "s66": land("forest", env="day", ruins=0.25, camh=[80, 100], panv=10, overlays=[pin("center", "WHERE A CITY ONCE STOOD", 0.25)]),
    "s67": land("forest", env="golden", river=1.0, camh=[300, 220], sun=[0.7, 0.34, 1.0]),
    "s68": land("clearing", env="day", god=0.0),
    "s69": mac("strata", depth=[0.4, 0.55], objects=["can", "ceramic"]),
    "s70": mac("strata", depth=[0.55, 0.62], objects=["can", "ceramic", "brick"]),
    "s71": cor("tunnel", water=0.6, lights=0.35, flicker=0.3, decay=0.9, amb=1.3, dolly=[0, 10]),
    "s72": mac("strata", depth=[0.26, 0.32], objects=["bottle", "glass", "ceramic", "can"],
               overlays=[label("bottle", "PLASTIC", "breaks into fragments, persists", (0.22, 0.7), 0.1),
                         label("glass", "GLASS", "extremely slow to degrade", (0.82, 0.3), 0.35),
                         label("ceramic", "CERAMICS", "found intact after millennia", (0.66, 0.8), 0.6)], noSplit=True),
    "s73": land("orbit", sats=7, overlays=[tag("STILL IN ORBIT", 0.3)]),
    "s74": land("orbit", sats=10, tumble=1, drop=1.0),
    "s75": land("forest", env="dusk", camh=[50, 70], sun=[0.5, 0.4, 1.0], mist=0.20),
    "s76": sky(env="dusk", lit=0.0, veg=0.95, decay=0.85, forest=1.0, ruin=0.7, dolly=[260, 330], sun=[0.62, 0.32, 1.2, 30],
               god=0.8, fog=0.0005, birds=6),

    # ------------------------------------------------------------------ 8 THE FINAL MESSAGE
    "s77": land("forest", env="dawn", ruins=0.6, camh=[40, 90], sun=[0.62, 0.38, 1.2], god=0.6, mist=0.25),
    "s78": earth(light=[0.6, 0.7], pull=[1.2, 1.05], spin=[80, 92]),
    "s79": land("ocean", env="day", sun=[0.6, 0.3, 1.0, 26]),
    "s80": land("seasons", cycles=1.0),
    "s81": mac("crack", grow=[0.3, 1.0], surface="asphalt", seed=13, hmax=240),
    "s82": land("clearing", env="dawn", god=0.4),
    "s83": land("forest", env="golden", camh=[60, 90], sun=[0.66, 0.36, 1.2], birds=24, god=0.4),
    "s84": sky(env="night", lit=0.6, dolly=[0, 200], pan=[-40, 30], rise=[0, 40], fog=0.0003),
    "s85": sky(env="storm", lit=0.0, veg=0.9, decay=0.8, forest=1.0, ruin=0.6, dolly=[200, 240], fog=0.0006, clouds=0.9,
               lightning=1),
    "s86": earth(light=[0.7, 0.8], pull=[1.3, 1.6], spin=[100, 106]),
    "s87": street(env="dawn", lit=0.0, billboards=False, lampsOn=0.0, tlOn=0.0, people=0, crossers=0, traffic=0, carLights=0.0,
                  parked=8, veg=0.85, decay=0.75, trees=1.0, ruin=0.3, camz=[0, 6], camy=[2, 3], sun=[0.6, 0.4, 1.0], fogk=0.35,
                  seed=3),
    "s88": earth(light=[0.3, 0.45], pull=[1.1, 1.2], spin=[110, 124]),
    "s89": land("forest", env="dawn", ruins=0.6, camh=[50, 60], sun=[0.5, 0.42, 1.4], god=0.7),
    "s90": land("forest", env="golden", camh=[80, 120], sun=[0.65, 0.34, 1.2], birds=30),
    "s91": earth(light=[0.75, 0.75], pull=[1.4, 3.4], spin=[126, 130], fadeOut=1.6),
}

OUTRO = {"kind": "black", "cards": [{"text": "THE PLANET NEVER NEEDED US.|WE NEEDED IT.", "accent": "WE NEEDED IT.", "t0": 1.2, "t1": 11.0, "y": 0.5}]}
