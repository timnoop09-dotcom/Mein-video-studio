"""World scenes for the 'humans' film: streets, skylines, interiors, corridors, landscapes,
macro close-ups. Mixed into Film; every kind resolves its spec (values given as [from, to]
are interpolated over the shot) and delegates the drawing to render/world/*."""
import math
import numpy as np
from .world import kit as WK

NUM_KEYS_SKIP = {"overlays", "kind", "rows", "animals", "crossings", "shots", "sun", "vanish", "items", "sub"}


def resolve(spec, k, defaults):
    """merge defaults + spec; 2-element numeric lists are interpolated with eased k"""
    p = dict(defaults)
    ek = WK.ease_io(k)
    for key, v in spec.items():
        if key in NUM_KEYS_SKIP:
            p[key] = v
        elif isinstance(v, list) and len(v) == 2 and all(isinstance(x, (int, float)) for x in v):
            p[key] = v[0] + (v[1] - v[0]) * ek
        else:
            p[key] = v
    return p


STREET_DEF = dict(env="night", fov=58, camx=0.0, camy=1.7, camz=0.0, yaw=0.0, pitch=0.0, length=160, half=12.0,
                  road=7.0, seed=3, kind="mix", lit=0.4, veg=0.0, decay=0.0, snow=0.0, season="summer", wet=0.0,
                  lampsOn=1.0, trees=0.0, parked=8, traffic=0, speed=8.0, carLights=0.0, people=0, crossers=0,
                  tlOn=1.0, tlState="cycle", clouds=0.0, stars=0.0)

SKY_ROWS = [(3200, 11, "tower", 260), (2400, 12, "mix", 240), (1800, 13, "tower", 260), (1350, 14, "mix", 220),
            (1000, 15, "tower", 250), (760, 16, "mix", 200), (580, 17, "mid", 120)]
SKY_DEF = dict(env="night", fov=55, horizon=0.30, camh=380, rows=SKY_ROWS, lit=0.4, veg=0.0, decay=0.0, snow=0.0,
               season="summer", fog=0.00035, dolly=0.0, pan=0.0, rise=0.0)


def alt_crop(img, sid, k):
    """second half of a split shot: cut to a tighter framing with its own slow drift"""
    import cv2
    H, W = img.shape[:2]
    h = WK.hash01(sum(map(ord, str(sid))), 7)
    z = 1.16 + 0.05 * k
    cx = W * (0.38 + 0.24 * h); cy = H * (0.45 + 0.1 * WK.hash01(sum(map(ord, str(sid))), 9))
    M = cv2.getRotationMatrix2D((cx, cy), 0.0, z)
    M[0, 2] += (W / 2 - cx) * 0.3
    return cv2.warpAffine(img, M, (W, H), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT)


class WorldShots:
    def _street(self, spec, sh, t, k, info):
        from .world import street as ST
        p = resolve(spec, k, STREET_DEF)
        if sh.get("alt"):
            p["camx"] += 2.5; p["yaw"] -= 60; p["camz"] += 6
        tt = t - sh["start"]
        if "vanish" in spec:
            p["vanish"] = (spec["vanish"][0] * (sh["end"] - sh["start"]), spec["vanish"][1])
        img = ST.render_street(self.W, self.H, p, tt, info)
        info["glint"] = 0.0
        info["exposure"] = spec.get("exposure", 1.0)
        info["bloom"] = spec.get("bloom", 0.09)
        return img

    def _skyline(self, spec, sh, t, k, info):
        from .world import skyline as SK
        p = resolve(spec, k, SKY_DEF)
        if p["env"] in ("day", "golden", "dawn", "dusk", "overcast", "storm"):
            p["fog"] = p["fog"] * 0.35
        if sh.get("alt"):
            p["pan"] += 120; p["dolly"] += 80
        img = SK.render_skyline(self.W, self.H, p, t - sh["start"], info)
        info["glint"] = 0.0
        info["exposure"] = spec.get("exposure", 1.0)
        info["bloom"] = spec.get("bloom", 0.08)
        return img

    def _vignette(self, spec, sh, t, k, info):
        from .world import interiors as IN
        p = resolve(spec, k, {})
        if sh.get("alt"):
            p["alt"] = True
        img = IN.render(self.W, self.H, spec["sub"], p, t - sh["start"], k, info)
        if sh.get("alt"):
            img = alt_crop(img, sh.get("sid"), k)
        info["glint"] = 0.0
        info.setdefault("exposure", spec.get("exposure", 1.0))
        info.setdefault("bloom", spec.get("bloom", 0.08))
        return img

    def _corridor(self, spec, sh, t, k, info):
        from .world import corridor as CO
        p = resolve(spec, k, {})
        if sh.get("alt"):
            p["alt"] = True
        img = CO.render(self.W, self.H, spec["sub"], p, t - sh["start"], k, info)
        if sh.get("alt"):
            img = alt_crop(img, sh.get("sid"), k)
        info["glint"] = 0.0
        info["exposure"] = spec.get("exposure", 1.0)
        info["bloom"] = spec.get("bloom", 0.08)
        return img

    def _land(self, spec, sh, t, k, info):
        from .world import landscape as LA
        p = resolve(spec, k, {})
        if sh.get("alt"):
            p["alt"] = True
        img = LA.render(self.W, self.H, spec["sub"], p, t - sh["start"], k, info)
        if sh.get("alt"):
            img = alt_crop(img, sh.get("sid"), k)
        info["glint"] = 0.0
        info.setdefault("exposure", spec.get("exposure", 1.0))
        info.setdefault("bloom", spec.get("bloom", 0.08))
        return img

    def _macro(self, spec, sh, t, k, info):
        from .world import macro as MA
        p = resolve(spec, k, {})
        if sh.get("alt"):
            p["alt"] = True
        img = MA.render(self.W, self.H, spec["sub"], p, t - sh["start"], k, info)
        if sh.get("alt"):
            img = alt_crop(img, sh.get("sid"), k)
        info["glint"] = 0.0
        info.setdefault("exposure", spec.get("exposure", 1.0))
        info.setdefault("bloom", spec.get("bloom", 0.07))
        return img

    def _rel(self, spec, sh, t, k, info):
        """relativity scenes (render/world/relativity.py); diagrams carry crisp labels in info["texts"]"""
        from .world import relativity as RL
        p = resolve(spec, k, {})
        if sh.get("alt"):
            p["alt"] = True
        info["film"] = self; info["sh"] = sh; info["tabs"] = t
        img = RL.render(self.W, self.H, spec["sub"], p, t - sh["start"], k, info)
        for key in ("film", "sh", "tabs"):
            info.pop(key, None)
        info["glint"] = 0.0
        info.setdefault("exposure", spec.get("exposure", 1.0))
        info.setdefault("bloom", spec.get("bloom", 0.08))
        return img

    def _seti(self, spec, sh, t, k, info):
        """alien-life scenes (render/world/seti*.py); labels in info["texts"] follow the camera"""
        from .world import seti as SE
        p = resolve(spec, k, {})
        if sh.get("alt"):
            p["alt"] = True
        info["film"] = self; info["sh"] = sh; info["tabs"] = t
        img = SE.render(self.W, self.H, spec["sub"], p, t - sh["start"], k, info)
        for key in ("film", "sh", "tabs"):
            info.pop(key, None)
        info["glint"] = 0.0
        info.setdefault("exposure", spec.get("exposure", 1.0))
        info.setdefault("bloom", spec.get("bloom", 0.08))
        return img

    def _montage(self, spec, sh, t, k, info):
        """several sub-shots in one sentence (equal parts)"""
        parts = spec["shots"]
        n = len(parts)
        kk = min(max(k, 0.0), 0.9999)
        i = int(kk * n)
        sub = dict(sh)
        dur = sh["end"] - sh["start"]
        sub["start"] = sh["start"] + dur * i / n
        sub["end"] = sh["start"] + dur * (i + 1) / n
        sub["spec"] = parts[i]
        sub["part"] = (0.0, 1.0)
        sub.pop("alt", None)
        img, inf = self.render_shot(sub, t)
        info.update(inf)
        # quick dip between parts
        loc = (kk * n) % 1.0
        info["fade"] = info.get("fade", 1.0) * min(1.0, 0.35 + 0.65 * min(1.0, loc / 0.06))
        return img

    def _black(self, spec, sh, t, k, info):
        info["glint"] = 0.0
        return np.zeros((self.H, self.W, 3), np.float32)
