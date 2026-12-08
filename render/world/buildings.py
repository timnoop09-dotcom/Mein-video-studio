"""Procedural NYC-style facades and skylines.

`facade_strip` builds the *maps* of a row of buildings (albedo, glass, per-window random id,
ledges, storefronts, vine growth field ...). `shade` turns maps into a lit RGBA layer for a
given environment, and is cheap enough to call every frame, so power (lit windows),
vegetation, decay and snow can all animate."""
import math
from functools import lru_cache
import numpy as np
import cv2
from .kit import lin, noise, mixc, hash01, smooth

PALETTE = {
    "brick": ["#6b3a2c", "#7a4634", "#5d3428", "#83503a", "#6e4130"],
    "stone": ["#9a8f7e", "#a89c88", "#8c8273", "#b3a892", "#7f776b"],
    "concrete": ["#7c7f82", "#8a8c8d", "#6d7073", "#979896"],
    "glass": ["#24333d", "#2b3b47", "#1e2a33", "#31434f"],
    "dark": ["#3a3a3e", "#323236", "#444348"],
}

ENV = {
    #            ambient (facade)  key side   win-night  win-day-refl   shop      lamp
    "night":    ("#2a3346", 0.55, 1.0, "#0e1622", 1.0),
    "blackout": ("#1b2333", 0.55, 0.0, "#0a101a", 0.0),
    "dusk":     ("#a58a80", 0.65, 0.55, "#5a6a80", 0.8),
    "dawn":     ("#b29a8c", 0.65, 0.2, "#6d7f96", 0.2),
    "day":      ("#e6e2da", 0.7, 0.0, "#6f8aa3", 0.0),
    "overcast": ("#a9aeb2", 0.85, 0.0, "#76838e", 0.0),
    "storm":    ("#59616a", 0.85, 0.0, "#3c4650", 0.0),
    "golden":   ("#ffd3a4", 0.55, 0.0, "#c99a78", 0.0),
}


@lru_cache(6)
def facade_strip(w, h, seed=1, kind="mid", ground=True, floor_px=34, hmin=0.35, hmax=0.95, ruin=0.0,
                 sides=False, density=1.0):
    """maps of a row of buildings standing on the bottom edge of a (h, w) texture.
    kind: 'mid' (5-20 storeys, brick/stone, fire escapes), 'tower' (glass/stone high-rises),
    'mix'. ruin>0 breaks tops off and opens holes (100+ years)."""
    rng = np.random.default_rng(seed)
    alb = np.zeros((h, w, 3), np.float32)
    alpha = np.zeros((h, w), np.float32)
    glass = np.zeros((h, w), np.float32)
    wid = np.ones((h, w), np.float32)
    ledge = np.zeros((h, w), np.float32)
    shop = np.zeros((h, w), np.float32)
    side = np.zeros((h, w), np.float32)       # 1 on side faces (shaded darker)
    ux = np.zeros((h, w), np.float32)         # 0..1 across each building
    bid = np.zeros((h, w), np.float32)        # per-building random
    fe = np.zeros((h, w), np.uint8)           # fire escapes / details (dark)
    tops = np.full(w, h, np.int32)
    x = int(rng.integers(-40, 0))
    fp = floor_px
    while x < w:
        if kind == "tower" or (kind == "mix" and rng.random() < 0.45):
            style = rng.choice(["glass", "stone", "concrete", "dark"], p=[0.4, 0.3, 0.2, 0.1])
            bw = int(rng.integers(int(fp * 5), int(fp * 11)))
            bh = int(h * rng.uniform(max(hmin, 0.55), hmax))
        else:
            style = rng.choice(["brick", "stone", "concrete"], p=[0.55, 0.3, 0.15])
            bw = int(rng.integers(int(fp * 3.5), int(fp * 8)))
            bh = int(h * rng.uniform(hmin, min(hmax, 0.7)))
        bh = max(int(fp * 3), min(bh, h - 4))
        gap = int(rng.integers(0, max(1, int(fp * 0.25)))) if density >= 1 else int(rng.integers(0, int(fp * 3)))
        x0, x1 = x, min(w, x + bw)
        if x1 <= 0:
            x = x1 + gap
            continue
        xa = max(0, x0)
        base = lin(rng.choice(PALETTE[style])) * rng.uniform(0.85, 1.12)
        y_top = h - bh
        tiers = [(x0, x1, y_top)]
        if style in ("stone", "concrete", "dark") and bh > h * 0.45 and rng.random() < 0.7:
            # setbacks (wedding cake)
            n = int(rng.integers(1, 4))
            cx0, cx1, cy = x0, x1, y_top
            tiers = []
            seg = bh / (n + 1.5)
            yb = h - int(seg * 1.8)
            tiers.append((x0, x1, yb))
            for i in range(n):
                ins = int((cx1 - cx0) * rng.uniform(0.08, 0.16))
                cx0 += ins; cx1 -= ins
                yb2 = yb - int(seg * rng.uniform(0.7, 1.0))
                if i == n - 1:
                    yb2 = y_top
                tiers.append((cx0, cx1, yb2))
                yb = yb2
        # ruin: jagged broken top
        br = rng.random()
        for (tx0, tx1, ty) in tiers:
            tx0c, tx1c = max(0, tx0), min(w, tx1)
            if tx1c <= tx0c:
                continue
            alb[ty:, tx0c:tx1c] = base
            ux[ty:, tx0c:tx1c] = ((np.arange(tx0c, tx1c) - tx0) / max(1, tx1 - tx0))[None, :]
            bid[ty:, tx0c:tx1c] = br
            # pilasters / horizontal bands for facade relief
            if style in ("stone", "brick", "concrete") and tx1 - tx0 > fp * 3:
                for px_ in range(tx0, tx1, max(fp * 2, 8)):
                    pa, pb = max(0, px_), min(w, px_ + max(2, fp // 7))
                    if pb > pa:
                        alb[ty:, pa:pb] = base * 1.12
            alpha[ty:, tx0c:tx1c] = 1.0
            tops[tx0c:tx1c] = np.minimum(tops[tx0c:tx1c], ty)
            # cornice / ledge at the tier top
            ledge[ty:ty + max(2, fp // 8), tx0c:tx1c] = 1.0
            alb[ty:ty + max(2, fp // 8), tx0c:tx1c] = base * 1.25
        # side face for depth (right side)
        if sides:
            sw = max(3, int(bw * 0.12))
            sx0, sx1 = max(0, x1 - sw), x1
            if sx1 > sx0:
                side[y_top:, sx0:sx1] = 1.0
        # windows
        gy0 = h - (int(fp * 1.35) if ground else 0)
        if style == "glass":
            mull = max(2, fp // 6)
            for (tx0, tx1, ty) in tiers:
                y = ty + fp // 2
                while y + fp - mull <= gy0:
                    xx = tx0 + mull
                    while xx + fp // 2 <= tx1 - mull:
                        xa_, xb_ = max(0, xx), min(w, xx + int(fp * 0.75) - mull)
                        if xb_ > xa_:
                            r = rng.random()
                            glass[y:y + fp - mull, xa_:xb_] = 1.0
                            wid[y:y + fp - mull, xa_:xb_] = r
                        xx += int(fp * 0.75)
                    y += fp
        else:
            ww = int(fp * rng.uniform(0.38, 0.55)); wh = int(fp * rng.uniform(0.5, 0.66))
            pitch = int(ww * rng.uniform(1.6, 2.1))
            for (tx0, tx1, ty) in tiers:
                y = ty + int(fp * 0.6)
                while y + wh <= gy0 - fp * 0.15:
                    xx = tx0 + (pitch - ww) // 2 + 2
                    while xx + ww <= tx1 - 2:
                        xa_, xb_ = max(0, xx), min(w, xx + ww)
                        if xb_ > xa_:
                            r = rng.random()
                            glass[y:y + wh, xa_:xb_] = 1.0
                            wid[y:y + wh, xa_:xb_] = r
                            ledge[y + wh:y + wh + max(1, fp // 12), max(0, xa_ - 2):min(w, xb_ + 2)] = 1.0
                        xx += pitch
                    y += fp
            # fire escape on brick mid-rises
            if style == "brick" and bh < h * 0.75 and rng.random() < 0.6 and x1 - x0 > fp * 3:
                fx0 = max(0, x0 + int(bw * 0.25)); fx1 = min(w, x0 + int(bw * 0.62))
                y = y_top + int(fp * 0.95)
                k = 0
                while y < gy0 - fp:
                    cv2.line(fe, (fx0, y), (fx1, y), 255, max(2, fp // 10))
                    if k % 2 == 0:
                        cv2.line(fe, (fx0 + 4, y), (fx1 - 4, y + fp), 255, max(1, fp // 18))
                    else:
                        cv2.line(fe, (fx1 - 4, y), (fx0 + 4, y + fp), 255, max(1, fp // 18))
                    for rx in range(fx0, fx1, max(4, fp // 5)):
                        cv2.line(fe, (rx, y), (rx, y - fp // 3), 255, 1)
                    cv2.line(fe, (fx0, y - fp // 3), (fx1, y - fp // 3), 255, 1)
                    y += fp; k += 1
        # water tower
        if style == "brick" and rng.random() < 0.35 and y_top > fp * 3:
            cx = int(x0 + bw * rng.uniform(0.3, 0.7)); r = int(fp * 0.75)
            ty = y_top - int(fp * 2.3)
            if 0 <= cx - r and cx + r < w:
                alb[ty:y_top, cx - r:cx + r] = lin("#4a3a2e"); alpha[ty:y_top, cx - r:cx + r] = 1
                pts = np.array([[cx - r - 2, ty], [cx, ty - int(fp * 0.8)], [cx + r + 2, ty]], np.int32)
                m = np.zeros((h, w), np.uint8); cv2.fillPoly(m, [pts], 255, cv2.LINE_AA)
                mm = m > 0
                alb[mm] = lin("#3a2e26"); alpha[mm] = 1
                for lx in (cx - r + 3, cx + r - 3):
                    alb[y_top - 4:y_top, lx - 1:lx + 1] = lin("#2a2420"); alpha[y_top - 4:y_top, lx - 1:lx + 1] = 1
                tops[cx - r:cx + r] = np.minimum(tops[cx - r:cx + r], ty)
        # antenna / spire on towers
        if bh > h * 0.7 and rng.random() < 0.5:
            tx0, tx1, ty = tiers[-1]
            cx = (max(0, tx0) + min(w, tx1)) // 2
            sh = int(fp * rng.uniform(2, 5))
            if 0 < cx < w - 2 and ty - sh > 0:
                alb[ty - sh:ty, cx - 1:cx + 2] = lin("#2a2a2e"); alpha[ty - sh:ty, cx - 1:cx + 2] = 1
                tops[cx - 1:cx + 2] = np.minimum(tops[cx - 1:cx + 2], ty - sh)
        # storefronts
        if ground and x1 - x0 > fp * 2:
            sy0 = h - int(fp * 1.25)
            sx = max(0, x0 + fp // 4)
            while sx + fp < min(w, x1) - fp // 4:
                sw_ = int(fp * rng.uniform(1.2, 2.2))
                sxe = min(min(w, x1) - fp // 4, sx + sw_)
                shop[sy0 + fp // 6:h - 2, sx:sxe] = rng.uniform(0.2, 1.0)
                # awning
                alb[sy0:sy0 + fp // 6, sx - 2:sxe + 2] = lin(rng.choice(["#2c2a28", "#3d2a22", "#22302c"]))
                sx = sxe + fp // 3
            alb[h - int(fp * 1.35):sy0, max(0, x0):min(w, x1)] = base * 0.7
        x = x1 + gap
    # broken tops for ruins
    if ruin > 0:
        n = noise(h, w, 30, 3, seed + 5)
        cut = np.zeros(w, np.int32)
        cutn = noise(1, w, 40, 3, seed + 9)[0]
        for xx in range(w):
            if tops[xx] < h:
                cut[xx] = int((h - tops[xx]) * ruin * (0.25 + 0.75 * cutn[xx]) * 0.6)
        yy = np.arange(h)[:, None]
        broken = yy < (tops + cut)[None, :]
        holes = (n < 0.18 * ruin) & (alpha > 0)
        alpha[broken] = 0; alpha[holes] = 0
    # surface detail: grime streaks, brick noise
    gr = noise(h, w, 18, 3, seed + 21)
    streak = cv2.resize(np.random.default_rng(seed + 3).random((8, w // 3 + 1)).astype(np.float32), (w, h),
                        interpolation=cv2.INTER_CUBIC)
    alb *= (0.86 + 0.22 * gr)[..., None] * (0.9 + 0.12 * streak)[..., None]
    alb[fe > 0] = alb[fe > 0] * 0.25
    # vine growth field: grows from the ground and ledges upward, clumpy
    yrel = np.linspace(1, 0, h, dtype=np.float32)[:, None]
    vn = noise(h, w, 22, 4, seed + 31, 0.55)
    vfield = 0.55 * (1 - yrel) ** 0.0 * 0 + 0.62 * yrel ** 0.8 + 0.5 * vn - 0.25 * cv2.GaussianBlur(ledge, (0, 0), 6) * 3
    vfield = (vfield - vfield.min()) / (vfield.max() - vfield.min() + 1e-6)
    # vegetation field: clumps that start at the ground and on ledges, hanging curtains
    hang = cv2.resize(np.random.default_rng(seed + 77).random((6, w // 6 + 1)).astype(np.float32), (w, h),
                      interpolation=cv2.INTER_CUBIC)
    clump = noise(h, w, 46, 4, seed + 33, 0.6)
    yrel = np.linspace(1, 0, h, dtype=np.float32)[:, None]
    led = np.clip(cv2.GaussianBlur(ledge, (0, 0), 3) * 4, 0, 1)
    led = np.maximum(led, cv2.dilate(led, np.ones((int(fp * 1.2), 1), np.uint8), anchor=(0, 0)) * 0.6)
    vfield = 0.55 * yrel + 0.55 * (1 - clump) - 0.18 * led - 0.18 * hang * (1 - yrel)
    vfield = (vfield - vfield.min()) / (vfield.max() - vfield.min() + 1e-6)
    return dict(alb=alb, alpha=alpha, glass=glass, wid=wid, ledge=ledge, shop=shop, side=side, ux=ux, bid=bid,
                vine=vfield.astype(np.float32), tops=tops, vn=vn, h=h, w=w, seed=seed)


SEASON_VEG = {
    "spring": ["#5f8a3a", "#7da64a", "#4c7a33"],
    "summer": ["#3d6b2a", "#2f5a24", "#4f7d34"],
    "autumn": ["#b5652a", "#c98a34", "#8a4a24"],
    "winter": ["#4a4034", "#3a3530", "#5a4e40"],
}


def shade(m, env="night", lit=1.0, veg=0.0, decay=0.0, snow=0.0, season="summer", t=0.0, flicker=0.0,
          win_gain=1.0, shop_gain=1.0, tint=None, sun_left=True):
    """lit premultiplied RGBA of facade maps. lit: fraction of windows with lights on."""
    amb, sidek, winN, refl, shopN = ENV[env]
    amb = lin(amb) if tint is None else lin(amb) * np.asarray(tint, np.float32)
    h, w = m["h"], m["w"]
    a = m["alpha"]
    yy = np.linspace(0, 1, h, dtype=np.float32)[:, None]
    night = env in ("night", "blackout")
    ux = m["ux"] if sun_left else 1 - m["ux"]
    if night:
        key = 0.35 + 0.15 * (1 - ux)
        up = np.exp(-(1 - yy) / 0.12) * (0.9 if env == "night" else 0.15)
        light = amb[None, None, :] * key[..., None] + up[..., None] * lin("#ff9a52") * 0.35
    else:
        key = 0.62 + 0.55 * (1 - ux) ** 1.5
        sky = 0.85 + 0.25 * (1 - yy)
        light = amb[None, None, :] * (key * sky)[..., None]
    ao = 1 - 0.45 * np.exp(-(1 - yy) / 0.05)
    light = light * ao[..., None] * (1 - (1 - sidek) * m["side"])[..., None] * (0.9 + 0.2 * m["bid"])[..., None]
    rgb = m["alb"] * light
    g = m["glass"]
    wid = m["wid"]
    # windows: sky reflection (vertical gradient, varies per window)
    rv = (0.45 + 0.45 * ((wid * 3.7) % 1.0))[..., None] * (0.7 + 0.5 * (1 - yy))[..., None]
    rgbw = lin(refl) * rv * (1.0 if night else (0.75 + 0.6 * (1 - ux))[..., None])
    rgb = rgb * (1 - g)[..., None] + rgbw * g[..., None]
    if winN > 0 and lit > 0:
        on = (wid < lit).astype(np.float32) * g
        if flicker > 0:
            fl = (np.sin(t * 37 + wid * 900) > 1 - 2 * flicker).astype(np.float32)
            on *= 1 - fl * 0.8
        r2 = (wid * 13.7) % 1.0
        col = np.where(r2[..., None] < 0.6, lin("#ffb46a"), np.where(r2[..., None] < 0.85, lin("#ffe2b8"), lin("#bcd6ff")))
        inten = (0.35 + 1.4 * ((wid * 7.31) % 1.0) ** 2) * winN * win_gain
        rgb += on[..., None] * col * inten[..., None]
    if shopN > 0 and lit > 0:
        s = m["shop"]
        son = (s > 0) * (s < 0.2 + lit)
        sc = np.where(((s * 9.1) % 1)[..., None] < 0.5, lin("#ffd29a"), lin("#e8f1ff"))
        rgb += (son * s)[..., None] * sc * 2.0 * shopN * shop_gain
    else:
        s = (m["shop"] > 0).astype(np.float32)
        rgb = rgb * (1 - 0.6 * s)[..., None] + s[..., None] * lin(refl) * 0.25
    if decay > 0:
        broken = (((wid * 5.77) % 1.0) < decay * 0.7).astype(np.float32) * g
        rgb = rgb * (1 - broken * 0.92)[..., None]
        stains = np.clip((m["vn"] - 0.45) * 3, 0, 1) * decay
        rgb *= (1 - 0.5 * stains)[..., None]
    if veg > 0:
        vcols = [lin(c) for c in SEASON_VEG.get(season, SEASON_VEG["summer"])]
        leaf = noise(h, w, 3.0, 2, m["seed"] + 41)
        leaf2 = noise(h, w, 9.0, 3, m["seed"] + 42)
        cover = veg * 0.92 - m["vine"]
        vm = np.clip(cover * 6 + (leaf - 0.5) * 1.2, 0, 1)
        vc = vcols[0] * (1 - leaf2)[..., None] + vcols[2] * leaf2[..., None]
        vc = vc + (vcols[1] - vc) * np.clip(leaf - 0.6, 0, 1)[..., None] * 2
        shadeL = (0.35 + 0.9 * leaf ** 1.5) * (0.6 + 0.6 * np.clip(cover * 3, 0, 1))
        vlight = (light if light.ndim == 3 else amb) * shadeL[..., None] * 1.25
        rgb = rgb * (1 - vm)[..., None] + (vc * vlight) * vm[..., None]
    if snow > 0:
        sm = np.clip(cv2.GaussianBlur(m["ledge"], (0, 0), 1.2) * 1.6 * snow, 0, 1)
        rgb = rgb * (1 - sm)[..., None] + sm[..., None] * lin("#e9eef3") * amb * 1.4
        rgb = rgb * (1 - 0.2 * snow) + 0.2 * snow * lin("#c9d2db") * amb * 0.6
    return (rgb * a[..., None]).astype(np.float32), a
