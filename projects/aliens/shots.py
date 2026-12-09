"""Shot list for "What If We Discovered Alien Life Tomorrow?" — one shot per sentence.
Kinds: seti (render/world/seti*.py: dish, nightsky, ctrl, verify, conference, square, news, feed, facade, lab,
emptysky, launchpad, deep, waves, transit, spectrum, pattern, beam, alien, globe, construct, microbe, split),
rel (relativity scenes reused: starmap, warp, energy), earth, galaxy, montage. Values given as [a, b] are
animated over the shot.

Science kept on screen:
  radio searches (narrow-band signals), transits + transmission spectra (H2O, O2, CH4, CO2 as biosignature clues),
  ambiguity: pulsars / satellites / interference; geology / volcanoes can mimic biosignatures
  light-speed delay: 20 ly -> 40 yr round trip, 200 ly -> 400 yr, 2,000 ly -> 4,000 yr
  nearest star (Alpha Centauri 4.37 ly)
Every fictional discovery is labelled HYPOTHETICAL / SPECULATIVE / FICTIONAL."""


def se(sub, **kw):
    s = {"kind": "seti", "sub": sub}; s.update(kw); return s


def rel(sub, **kw):
    s = {"kind": "rel", "sub": sub}; s.update(kw); return s


def tag(text, t0=0.15):
    return {"type": "tag", "text": text, "t0": t0}


def hud(text, at=(0.6, 0.91), t0=0.25):
    return {"type": "hud", "text": text, "at": list(at), "t0": t0}


def mont(*shots, **kw):
    s = {"kind": "montage", "shots": list(shots), "noSplit": True}; s.update(kw); return s


def earth(**kw):
    s = {"kind": "earth"}; s.update(kw); return s


def galaxy(pull, **kw):
    s = {"kind": "galaxy", "pull": pull}; s.update(kw); return s


HYPO = [tag("HYPOTHETICAL SCENARIO")]
SPEC = [tag("SPECULATIVE ILLUSTRATION")]
CHASE = dict(ship=1, shipx=0.5, shipy=0.74, ships=250)

INTRO = mont(
    se("deep", zoom=[1.0, 1.18]),
    earth(light=[0.5, 0.9], pull=[2.6, 1.5], spin=[40, 44]),
    se("dish", mode="single", tilt=[-30, -22], zoom=[1.0, 1.08], cy=0.6),
    se("ctrl", view="wide", sig=0.0, zoom=[1.0, 1.06]),
    fadeIn=2.5)

SHOTS = {
    # ------------------------------------------------------------------ 1 THE MESSAGE
    "s01": se("dish", mode="single", tilt=[-22, -16], zoom=[1.04, 1.12], cy=0.55, overlays=HYPO),
    "s02": se("ctrl", view="wide", sig=[0.0, 0.6], zoom=[1.0, 1.08]),
    "s03": se("ctrl", view="screen", panel="waterfall", sig=[0.2, 1.0], mark=[0.0, 1.0], zoom=[1.0, 1.10], cx=0.6),
    "s04": se("ctrl", view="screen", panel="pulses", sig=1.0, mark=[0.0, 1.0], zoom=[1.08, 1.0]),
    "s05": se("ctrl", view="face", shock=0.18, alt_view="wide", stand=[0.0, 1.0], zoom=[1.0, 1.07], cx=0.45, cy=0.4),
    "s06": earth(light=[0.25, 0.4], pull=[1.25, 1.4], spin=[60, 62]),
    "s07": se("square", mood="cheer", zoom=[1.02, 1.10], cy=0.6),
    "s08": se("facade", bld="gov", env="night", people=5, zoom=[1.0, 1.08], cy=0.6),
    "s09": se("nightsky", mode="mountain", pan=0.05, zoom=[1.0, 1.10], cy=0.3),
    "s10": se("waves", label=False, zoom=[1.0, 1.08], cx=0.2),
    # ------------------------------------------------------------------ 2 HOW WOULD WE FIND ALIENS?
    "s11": se("dish", mode="array", env="dusk", tilt=[-18, -10], zoom=[1.0, 1.08], alt_mode="single"),
    "s12": se("waves", text="RADIO SIGNALS", zoom=[1.0, 1.08], altCam=False),
    "s13": se("transit", mode="system", orbits=0.5, ph0=-1.4, zoom=[1.0, 1.06]),
    "s14": se("transit", mode="planet", label="EXOPLANETS", zoom=[1.0, 1.08], overlays=[tag("ARTIST'S IMPRESSION")]),
    "s15": se("transit", mode="close", zoom=[1.0, 1.08], altCam=False),
    "s16": se("spectrum", mode="chart", label="ATMOSPHERIC BIOSIGNATURES", speed=1.4, alt_mode="screen", p0=0.0, altCam=False),
    "s17": se("deep", zoom=[1.25, 1.0]),
    "s18": se("ctrl", view="screen", panel="candidates", sig=0.8, zoom=[1.0, 1.05]),
    "s19": se("spectrum", mode="chart", doubt=1.0, p0=1.0, speed=0.0, alt_mode="chart", zoom=[1.0, 1.06]),
    # ------------------------------------------------------------------ 3 THE FIRST CONFIRMATION
    "s20": se("ctrl", view="team", panel="graphs", zoom=[1.0, 1.07], overlays=HYPO),
    "s21": se("verify", zoom=[1.0, 1.04]),
    "s22": se("ctrl", view="screen", panel="graphs", zoom=[1.0, 1.10], cx=0.4),
    "s23": se("conference", mode="press", alt_mode="press", zoom=[1.0, 1.08], cy=0.45, overlays=HYPO),
    "s24": se("globe", zoom=[1.0, 1.08]),
    "s25": se("square", mood="still", zoom=[1.0, 1.06], cy=0.4),
    "s26": se("news", mode="broadcast", zoom=[1.0, 1.04], overlays=HYPO),
    "s27": se("conference", mode="gov", zoom=[1.0, 1.08], cy=0.45),
    "s28": se("feed", speed=90, zoom=[1.0, 1.08]),
    "s29": se("nightsky", mode="mountain", pan=0.2, zoom=[1.0, 1.15], cy=0.35, cx=0.5),
    # ------------------------------------------------------------------ 4 HOW WOULD THE WORLD REACT?
    "s30": se("square", mood="phones", zoom=[1.10, 1.0], cy=0.55),
    "s31": se("square", mood="cheer", seed=45, zoom=[1.06, 1.16], cy=0.7),
    "s32": se("square", mood="worry", seed=46, zoom=[1.12, 1.04], cy=0.7),
    "s33": se("lab", zoom=[1.0, 1.08]),
    "s34": se("conference", mode="summit", label="INTERNATIONAL COORDINATION", zoom=[1.0, 1.06]),
    "s35": se("facade", bld="university", env="dusk", people=8, crew=True, zoom=[1.0, 1.08], cy=0.6),
    "s36": mont(se("facade", bld="temple", env="dusk", people=6, zoom=[1.0, 1.06], cy=0.6),
                se("facade", bld="dome", env="dusk", people=6, zoom=[1.04, 1.0], cy=0.6),
                se("news", mode="home", zoom=[1.0, 1.06])),
    "s37": se("microbe", zoom=[1.0, 1.08]),
    "s38": se("split", zoom=[1.0, 1.04], altCam=False, noSplit=True, overlays=SPEC),
    "s39": se("transit", mode="planet", seed=12, zoom=[1.1, 1.0], overlays=[tag("ARTIST'S IMPRESSION")]),
    # ------------------------------------------------------------------ 5 WHAT IF THEY ARE INTELLIGENT?
    "s40": se("alien", mode="far", zoom=[1.0, 1.25], cx=0.58, cy=0.46, overlays=SPEC),
    "s41": se("pattern", mode="pulses", speed=1.2, zoom=[1.0, 1.04], altCam=False),
    "s42": se("pattern", mode="grid", zoom=[1.0, 1.05]),
    "s43": se("alien", mode="ring", zoom=[1.0, 1.08], overlays=SPEC),
    "s44": se("alien", mode="swarm", zoom=[1.0, 1.10], overlays=SPEC),
    "s45": se("alien", mode="lights", alive=1.0, zoom=[1.0, 1.06], overlays=SPEC),
    "s46": se("alien", mode="lights", alive=[1.0, 0.15], zoom=[1.06, 1.12], cx=0.4, cy=0.7),
    "s47": se("beam", mode="where", zoom_=[1.25, 1.0], rings=[0.3, 1.0], route=[0.0, 1.0], zoom=1.0),
    "s48": se("beam", mode="where", zoom_=[1.0, 0.8], rings=1.0, route=1.0, dist="? LIGHT-YEARS", zoom=1.0),
    "s49": se("beam", mode="table", noSplit=True, zoom=[1.0, 1.04]),
    "s50": se("beam", mode="timeline", noSplit=True, zoom=[1.0, 1.03]),
    # ------------------------------------------------------------------ 6 WOULD THEY VISIT EARTH?
    "s51": se("emptysky", zoom=[1.0, 1.06], cy=0.3),
    "s52": se("alien", mode="approach", zoom=[1.0, 1.04], overlays=[tag("FICTIONAL SPACECRAFT")]),
    "s53": rel("starmap", zoom=[1.2, 1.0], rings=1.0, route=[0.0, 1.0], names=True, travel=[0.0, 0.1]),
    "s54": rel("starmap", zoom=[1.0, 0.7], rings=1.0, route=1.0, names=True),
    "s55": mont(rel("warp", beta=[0.05, 0.3], streak=[0.0, 0.25], **CHASE),
                rel("energy", beta=[0.1, 0.9])),
    "s56": se("alien", mode="swarm", zoom=[1.1, 1.0], cx=0.5, alt_mode="ring", overlays=SPEC),
    "s57": se("emptysky", env="dusk", seed=8, zoom=[1.04, 1.0], cy=0.3),
    "s58": se("nightsky", mode="dome", zoom=[1.0, 1.08], cy=0.6, alt_mode="dome"),
    # ------------------------------------------------------------------ 7 HOW WOULD HUMANITY CHANGE?
    "s59": earth(light=[0.15, 0.9], pull=[1.15, 1.25], spin=[30, 34]),
    "s60": mont(se("lab", zoom=[1.0, 1.06]), se("nightsky", mode="dome", zoom=[1.0, 1.06], cy=0.6),
                se("launchpad", t0=0.05, zoom=[1.0, 1.04])),
    "s61": se("lab", zoom=[1.08, 1.16], cx=0.45, cy=0.55),
    "s62": se("dish", mode="array", env="night", tilt=[-14, -24], zoom=[1.0, 1.08]),
    "s63": galaxy([0.5, 0.85], overlays=[hud("WE ARE HERE", at=(0.62, 0.62))]),
    "s64": se("nightsky", mode="students", zoom=[1.0, 1.10], cy=0.7, alt_mode="students"),
    "s65": se("microbe", seed=13, zoom=[1.0, 1.10], overlays=[tag("HYPOTHETICAL MICROBES · ILLUSTRATION")]),
    "s66": earth(light=[0.6, 0.6], pull=[1.6, 3.4], spin=[70, 72]),
    "s67": se("construct", zoom=[1.0, 1.08], cy=0.4, overlays=[tag("ARTIST'S IMPRESSION")]),
    # ------------------------------------------------------------------ 8 THE FINAL QUESTION
    "s68": se("alien", mode="surface", zoom=[1.0, 1.08], cx=0.3, cy=0.6, overlays=SPEC),
    "s69": se("nightsky", mode="mountain", pan=0.25, x=0.42, zoom=[1.0, 1.10], cx=0.42, cy=0.75),
    "s70": se("nightsky", mode="mountain", pan=0.3, x=0.5, zoom=[1.25, 1.45], cx=0.5, cy=0.82),
    "s71": se("nightsky", mode="mountain", pan=0.1, x=0.62, zoom=[1.0, 1.03], cx=0.5, cy=0.4),
    "s72": se("deep", zoom=[1.0, 1.25], cx=0.45),
    "s73": se("dish", mode="array", env="night", tilt=[-28, -18], waves=1.0, zoom=[1.0, 1.06]),
    "s74": se("alien", mode="far", zoom=[1.3, 1.5], cx=0.58, cy=0.46),
    "s75": se("waves", label=False, zoom=[1.05, 1.15], cx=0.8),
    "s76": se("nightsky", mode="mountain", pan=0.18, zoom=[1.12, 1.0], cy=0.6, noSplit=True, fadeOut=2.5),
}

OUTRO = {"kind": "black", "cards": [{"text": "WE ARE NOT ALONE?", "accent": "NOT ALONE?", "t0": 1.0, "t1": 14.0, "y": 0.5}]}
