"""Music cue sheet + sound design for "What If Every Human Suddenly Disappeared?".
Mysterious piano opening -> silence + impact at the disappearance -> dark ambient (day 1) ->
emotional (week 1) -> haunting (year 1) -> epic (100 years) -> ethereal (1,000 years) ->
emotional piano ending with a final note. Ambience: wind, distant car alarms, electrical buzz,
birds, rain and thunder, creaking structures, flowing water."""
import math
import numpy as np


def cues(S, SENT, word, auto, END):
    e = lambda k: SENT[k]["speechEnd"]
    C = {}
    C["SECTIONS"] = [
        (0.0, ["Dm9", "Bbmaj7", "Gm9", "Asus"], 7.0),                       # 1 mystery
        (S["s13"], ["Dm", "Eb", "Dm", "Cdim"], 6.0),                         # 2 first hour: tension
        (S["s24"], ["Dm9", "Gm9", "Dm9", "Asus"], 8.0),                      # 3 dark ambient
        (S["s34"], ["Dm", "Bb", "F", "C"], 6.0),                             # 4 emotional
        (S["s42"], ["Dm", "Eb", "Gm", "A"], 7.0),                            # 5 haunting
        (S["s52"], ["Dm", "Bb", "Gm", "A"], 5.0),                            # 6 epic
        (S["s63"], ["Dm9", "Bbmaj7", "Gm9", "Asus"], 8.0),                   # 7 ethereal
        (S["s77"], ["Bb", "F", "C", "Dm", "Bb", "F", "Gm", "A"], 5.5),       # 8 emotional finale
    ]
    C["FINAL_CHORD_T"] = S["s91"] - 0.2
    C["PIANO_FINAL"] = SENT["s91"]["end"] + 1.1
    C["DRONE_K"] = 0.6
    C["LV"] = {
        "piano": auto([(0, 0), (1.0, 0.8), (S["s02"] - 0.5, 0.8), (S["s03"], 0.55), (S["s12"], 0.7), (S["s13"], 0.25),
                       (S["s24"], 0.12), (S["s33"], 0.35), (S["s34"], 0.45), (S["s42"], 0.5), (S["s52"], 0.2),
                       (S["s59"], 0.35), (S["s63"], 0.35), (S["s77"], 0.75), (S["s84"], 0.6), (S["s87"], 0.9),
                       (END - 4, 0.9), (END, 0)]),
        "pad": auto([(0, 0), (4, 0.25), (S["s05"], 0.35), (S["s13"], 0.45), (S["s24"], 0.6), (S["s34"], 0.45),
                     (S["s42"], 0.5), (S["s52"], 0.55), (S["s63"], 0.55), (S["s77"], 0.5), (END - 5, 0.5), (END, 0)]),
        "strings": auto([(0, 0), (S["s05"], 0), (S["s10"], 0.25), (S["s12"], 0.4), (S["s13"], 0.25), (S["s23"], 0.45),
                         (S["s24"], 0.15), (S["s32"], 0.35), (S["s34"], 0.5), (S["s38"], 0.75), (S["s41"], 0.6),
                         (S["s42"], 0.35), (S["s47"], 0.5), (S["s51"], 0.6), (S["s52"], 0.75), (S["s58"], 0.85),
                         (S["s59"], 0.4), (S["s63"], 0.45), (S["s74"], 0.6), (S["s77"], 0.5), (S["s84"], 0.85),
                         (S["s87"], 0.6), (END - 3, 0.6), (END, 0)]),
        "brass": auto([(0, 0), (S["s51"], 0), (S["s52"], 0.5), (S["s54"], 0.65), (S["s55"], 0.2), (S["s58"], 0.55),
                       (S["s59"], 0.0), (S["s84"], 0.0), (S["s84"] + 2, 0.45), (S["s85"], 0.2), (S["s86"], 0.0), (END, 0)]),
        "drums": auto([(0, 0), (S["s15"], 0), (S["s16"], 0.35), (S["s18"], 0.4), (S["s19"], 0.0), (S["s22"], 0.0),
                       (S["s23"], 0.4), (S["s24"], 0.0), (S["s51"], 0.0), (S["s52"], 0.7), (S["s55"], 0.3),
                       (S["s58"], 0.6), (S["s59"], 0.0), (S["s84"], 0.0), (S["s84"] + 2, 0.55), (S["s85"], 0.0), (END, 0)]),
        "ostinato": auto([(0, 0), (S["s13"], 0.0), (S["s14"], 0.45), (S["s19"], 0.3), (S["s23"], 0.15), (S["s24"], 0.0),
                          (S["s52"], 0.4), (S["s58"], 0.3), (S["s59"], 0.0), (END, 0)]),
        "shimmer": auto([(0, 0), (2, 0.35), (S["s02"], 0.2), (S["s05"], 0.3), (S["s13"], 0.1), (S["s34"], 0.35),
                         (S["s42"], 0.25), (S["s52"], 0.15), (S["s63"], 0.6), (S["s77"], 0.45), (END - 3, 0.5), (END, 0)]),
        "rumble": auto([(0, 0), (S["s02"], 0.0), (S["s03"], 0.25), (S["s13"], 0.35), (S["s24"], 0.5), (S["s34"], 0.15),
                        (S["s42"], 0.3), (S["s52"], 0.45), (S["s63"], 0.2), (S["s77"], 0.1), (END, 0)]),
    }
    C["DIPS"] = [
        (word("s02", "suddenly") - 0.1, word("s02", "disappeared") + 0.5, 2.8),   # silence + impact
        (S["s09"] - 0.3, e("s09") + 0.4, 2.0),
        (S["s33"] - 0.3, e("s33") + 0.3, 2.2),
        (S["s60"] - 0.3, e("s60") + 0.3, 2.0),
        (S["s87"] - 0.3, S["s87"] + 0.4, 2.5),
    ]
    C["BOOMS"] = [word("s02", "disappeared") + 0.05, word("s23", "losing"), S["s52"] + 0.1, e("s60") + 0.2, S["s63"] + 0.1]
    C["WHOOSH"] = [S[k] for k in ("s13", "s24", "s34", "s42", "s52", "s63", "s77", "s05", "s14", "s53", "s84")]
    C["RISERS"] = [(S["s22"], word("s23", "losing")), (S["s51"], S["s52"] + 0.1), (S["s62"] + 2.0, S["s63"] + 0.1)]
    C["TICKS"] = None
    C["BLIP"] = None

    def extra(out, SR, N, r, lp, hp, bp, sine):
        def put(y, t0, pan=0.5, g=1.0):
            a = int(t0 * SR)
            if a >= N or a + len(y) <= 0:
                return
            s0 = max(0, -a); a = max(0, a); n = min(N - a, len(y) - s0)
            out[a:a + n, 0] += y[s0:s0 + n] * (1 - pan) * 2 * g
            out[a:a + n, 1] += y[s0:s0 + n] * pan * 2 * g

        def fade(n, fi, fo):
            tt = np.arange(n) / SR
            return (np.minimum(1, tt / max(fi, 1e-3)) * np.minimum(1, (tt[-1] - tt) / max(fo, 1e-3))).astype(np.float32)

        def noise(n):
            return r.standard_normal(n).astype(np.float32)

        # ---- wind bed (grows as the world empties)
        t = np.arange(N) / SR
        w = lp(noise(N), 500)
        gust = lp(np.abs(lp(noise(N), 0.4)), 0.2)
        gust = gust / (gust.max() + 1e-9)
        wl = np.interp(t, [0, S["s05"], S["s10"], S["s24"], S["s42"], S["s52"], S["s63"], S["s77"], END - 2, END],
                       [0, 0.05, 0.12, 0.2, 0.25, 0.3, 0.22, 0.15, 0.12, 0]).astype(np.float32)
        wind = w * (0.4 + 0.9 * gust) * wl * 0.6
        out[:, 0] += wind; out[:, 1] += np.roll(wind, 2400)

        # ---- distant car alarms (ch2 / ch3)
        for t0, dur, pan in ((S["s17"] + 0.3, 6.5, 0.25), (S["s24"] + 0.5, 7.0, 0.7), (S["s25"] + 1.0, 5.0, 0.4)):
            n = int(dur * SR); tt = np.arange(n) / SR
            f = 820 + 260 * (np.sin(2 * np.pi * 2.4 * tt) > 0)
            y = (sine(f) + 0.3 * sine(f * 2)) * fade(n, 0.3, 1.5)
            y = lp(y, 2200) * 0.025
            put(y, t0, pan)

        # ---- crash impacts (s17)
        for dt, pan in ((0.4, 0.3), (1.3, 0.7)):
            n = int(1.6 * SR); tt = np.arange(n) / SR
            y = (lp(noise(n), 1800) * np.exp(-tt * 5) * 0.35 + np.sin(2 * np.pi * 48 * tt) * np.exp(-tt * 4) * 0.4)
            put(y.astype(np.float32), S["s17"] + dt, pan, 0.6)

        # ---- electrical buzz + crackle (grid trouble)
        for t0, t1, g in ((S["s19"], e("s19") + 0.8, 0.8), (S["s22"], e("s23") + 1.0, 0.6), (S["s25"], e("s25") + 0.5, 0.7),
                          (S["s28"], e("s28") + 0.6, 0.6), (S["s29"], e("s29") + 0.5, 0.4)):
            n = int((t1 - t0) * SR); tt = np.arange(n) / SR
            hum = sine(np.full(n, 50.0)) * 0.5 + sine(np.full(n, 100.0)) * 0.35 + sine(np.full(n, 150.0)) * 0.2 + sine(np.full(n, 250.0)) * 0.08
            flick = (lp(noise(n), 6) > 0).astype(np.float32)
            crack = (r.random(n) > 0.9992).astype(np.float32) * noise(n) * 4
            y = (hum * (0.4 + 0.6 * flick) + hp(crack, 2000)) * fade(n, 0.2, 0.6) * 0.05 * g
            put(y.astype(np.float32), t0, 0.5)

        # ---- cockpit master warning (s16)
        tt0 = S["s16"] + 0.3
        k = 0
        while tt0 + k * 0.5 < e("s16") + 0.8:
            n = int(0.22 * SR); tt = np.arange(n) / SR
            y = (sine(np.full(n, 880.0)) + 0.5 * sine(np.full(n, 1320.0))) * np.minimum(1, tt / 0.01) * np.minimum(1, (tt[-1] - tt) / 0.03) * 0.03
            put(y.astype(np.float32), tt0 + k * 0.5, 0.5)
            k += 1

        # ---- phone vibrating on the floor (s09)
        n = int(2.4 * SR); tt = np.arange(n) / SR
        y = lp(sine(np.full(n, 160.0)) * (np.sin(2 * np.pi * 1.6 * tt) > 0) * (1 + 0.5 * noise(n) * 0.2), 900) * 0.05 * fade(n, 0.05, 0.3)
        put(y.astype(np.float32), S["s09"] + 0.6, 0.5)

        # ---- birds (week 1 onwards)
        def chirp(t0, pan, g=1.0):
            m = int(r.integers(2, 6))
            for j in range(m):
                d = 0.06 + 0.08 * r.random()
                n = int(d * SR); tt = np.arange(n) / SR
                f0 = 2600 + 2400 * r.random(); f1 = f0 * (0.6 + 0.9 * r.random())
                f = f0 + (f1 - f0) * tt / d
                y = sine(f) * np.sin(np.pi * tt / d) ** 2 * 0.03 * g
                put(y.astype(np.float32), t0 + j * (d + 0.03 + 0.05 * r.random()), pan)
        for t0, t1, dens in ((S["s12"], S["s13"], 0.8), (S["s34"], S["s42"], 1.0), (S["s36"], e("s36") + 1, 3.0), (S["s42"], S["s45"], 0.8),
                             (S["s49"], S["s50"], 0.8), (S["s53"], S["s54"], 0.8), (S["s63"], S["s69"], 1.2), (S["s75"], S["s76"], 0.6),
                             (S["s77"], S["s84"], 1.3), (S["s89"], END - 6, 1.6)):
            tt = t0
            while tt < t1:
                chirp(tt, r.random(), 0.8 + 0.4 * r.random())
                tt += (0.6 + 1.6 * r.random()) / dens

        # ---- rain + thunder (s45, s48, s85)
        for t0, t1, g in ((S["s45"] - 0.2, e("s45") + 1.0, 1.0), (S["s48"], S["s48"] + 2.6, 0.7), (S["s85"] - 0.2, e("s85") + 1.2, 0.9),
                          (S["s41"] + 4.3, S["s41"] + 8.6, 0.5)):
            n = int((t1 - t0) * SR)
            rain = bp(noise(n), 1500, 9000) * 0.05
            drops = (r.random(n) > 0.9985).astype(np.float32) * noise(n) * 0.6
            y = (rain + hp(drops, 2500) * 0.1) * fade(n, 0.6, 1.0) * g
            put(y.astype(np.float32), t0, 0.5)
        for tb in (S["s45"] + 1.2, S["s85"] + 0.3, S["s85"] + 2.6):
            n = int(4.5 * SR); tt = np.arange(n) / SR
            y = lp(noise(n), 160) * (np.exp(-tt * 1.1) * np.minimum(1, tt / 0.05)) * 0.7 + lp(noise(n), 2500) * np.exp(-tt * 12) * 0.25
            put(y.astype(np.float32), tb, 0.4 + 0.2 * r.random(), 0.5)

        # ---- crackling fire (s48 second half)
        n = int(2.8 * SR)
        y = (hp((r.random(n) > 0.998).astype(np.float32) * noise(n), 1200) * 0.25 + lp(noise(n), 300) * 0.05) * fade(n, 0.3, 0.6)
        put(y.astype(np.float32), S["s48"] + (SENT["s48"]["end"] - S["s48"]) / 2, 0.55)

        # ---- creaking / groaning structures (100 years)
        def creak(t0, dur, pan, f0=70):
            n = int(dur * SR); tt = np.arange(n) / SR
            f = f0 * (1 + 0.25 * np.sin(2 * np.pi * 0.7 * tt) + 0.1 * lp(noise(n), 3) * 10)
            ph = np.cumsum(f) / SR
            saw = 2 * (ph % 1) - 1
            pulses = (np.sin(2 * np.pi * (9 + 6 * np.sin(tt)) * tt) > 0.6).astype(np.float32)
            y = bp(saw.astype(np.float32), 180, 1400) * (0.4 + 0.6 * pulses) * fade(n, 0.4, 0.6) * 0.06
            put(y.astype(np.float32), t0, pan)
        creak(S["s54"] + 0.3, 3.5, 0.3)
        creak(S["s54"] + 2.8, 3.0, 0.7, 52)
        creak(S["s46"] + 1.0, 3.0, 0.6, 90)
        creak(S["s56"] + 0.1, 1.8, 0.5, 120)
        # distant collapse rumble
        n = int(5 * SR); tt = np.arange(n) / SR
        put((lp(noise(n), 120) * np.minimum(1, tt / 0.4) * np.exp(-tt * 0.7) * 0.6).astype(np.float32), S["s54"] + 3.5, 0.5, 0.6)

        # ---- flowing water (flood, tunnel, rivers)
        for t0, t1, g in ((S["s45"], e("s45") + 0.8, 0.7), (S["s61"], e("s61") + 1.0, 1.0), (S["s64"] + 0.5, e("s64") + 0.8, 0.6),
                          (S["s67"], e("s67") + 0.8, 0.9), (S["s71"], e("s71") + 1.0, 0.9), (S["s79"], e("s79") + 0.8, 0.0)):
            if g <= 0:
                continue
            n = int((t1 - t0) * SR)
            base = bp(noise(n), 300, 2500)
            mod = 0.6 + 0.4 * lp(noise(n), 4) * 8
            gurg = bp(noise(n), 600, 1200) * (lp(noise(n), 12) * 15).clip(0, 1)
            y = (base * mod * 0.05 + gurg * 0.03) * fade(n, 0.6, 0.8) * g
            put(y.astype(np.float32), t0, 0.5)
        # tunnel drips
        for k in range(14):
            tb = S["s61"] + 0.4 + k * 0.55 + 0.3 * r.random()
            n = int(0.25 * SR); tt = np.arange(n) / SR
            f = 1400 * np.exp(-tt * 9) + 700
            put((sine(f) * np.exp(-tt * 28) * 0.04).astype(np.float32), tb, r.random())

        # ---- ocean waves (s79)
        n = int((e("s79") + 1.2 - S["s79"]) * SR); tt = np.arange(n) / SR
        swell = (0.5 + 0.5 * np.sin(2 * np.pi * tt / 3.2 - 1.5)) ** 2
        y = bp(noise(n), 200, 5000) * swell * 0.07 * fade(n, 0.5, 0.8)
        put(y.astype(np.float32), S["s79"], 0.5)

        # ---- satellites: faint telemetry beeps (s73)
        for k in range(5):
            n = int(0.09 * SR); tt = np.arange(n) / SR
            put((sine(np.full(n, 1760.0)) * np.sin(np.pi * tt / tt[-1]) * 0.015).astype(np.float32), S["s73"] + 0.6 + k * 0.9, 0.6)

    C["EXTRA_SFX"] = extra
    return C
