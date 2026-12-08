"""Music cue sheet + sound design for "What Is at the Edge of the Universe?".
Called by audio/score.py with the timing helpers; returns the overrides."""
import math
import numpy as np


def cues(S, SENT, word, auto, END):
    e = lambda k: SENT[k]["speechEnd"]
    C = {}
    C["SECTIONS"] = [
        (0.0, ["Dm9", "Bbmaj7", "Gm9", "Asus"], 8.0),                       # 1 hook: mystery
        (S["s12"], ["Dm", "F", "C", "Bb"], 7.0),                            # 2 light / time
        (S["s20"], ["Dm", "Bb", "F", "C"], 6.0),                            # 3 observable universe
        (S["s32"], ["Dm9", "Gm9", "Bbmaj7", "Asus"], 7.0),                  # 4 oldest light
        (S["s42"], ["Dm", "Bb", "Gm", "A"], 5.0),                           # 5 faster than light
        (S["s54"], ["Dm9", "Bbmaj7", "Gm9", "Asus"], 8.0),                  # 6 is there an edge (ethereal)
        (S["s64"], ["Dm", "Eb", "Dm", "Cdim"], 6.0),                        # 7 expanding into what
        (S["s75"], ["Bb", "F", "C", "Dm", "Bb", "F", "Gm", "A"], 5.5),      # 8 finale
    ]
    C["FINAL_CHORD_T"] = S["s84"] + 1.0
    C["LV"] = {
        "pad": auto([(0, 0), (3, 0), (10, 0.45), (S["s06"], 0.5), (S["s12"], 0.5), (S["s20"], 0.55), (S["s26"], 0.65),
                     (S["s32"], 0.55), (S["s42"], 0.6), (S["s54"], 0.55), (S["s64"], 0.55), (S["s75"], 0.6),
                     (S["s81"], 0.8), (END - 6, 0.8), (END, 0)]),
        "strings": auto([(0, 0), (S["s06"], 0), (S["s07"], 0.3), (S["s09"], 0.4), (S["s12"], 0.3), (S["s20"], 0.4),
                         (S["s24"], 0.55), (S["s26"], 0.75), (S["s27"], 0.35), (S["s32"], 0.35), (S["s35"], 0.6),
                         (S["s37"], 0.45), (S["s42"], 0.5), (S["s44"], 0.85), (S["s46"], 0.4), (S["s50"], 0.55),
                         (S["s54"], 0.3), (S["s57"], 0.45), (S["s63"], 0.6), (S["s64"], 0.3), (S["s75"], 0.45),
                         (S["s78"], 0.7), (S["s81"], 1.0), (END - 4, 1.0), (END, 0)]),
        "brass": auto([(0, 0), (S["s24"], 0), (S["s26"], 0.4), (S["s27"], 0.0), (S["s35"], 0.0), (S["s36"], 0.3),
                       (S["s37"], 0.0), (S["s43"], 0.0), (S["s44"], 0.65), (S["s46"], 0.0), (S["s62"], 0.0),
                       (S["s63"], 0.4), (S["s64"], 0.0), (S["s78"], 0.0), (S["s79"], 0.4), (S["s81"], 0.8),
                       (END - 5, 0.9), (END, 0)]),
        "drums": auto([(0, 0), (S["s06"], 0), (S["s07"], 0.5), (S["s08"], 0.0), (S["s20"], 0.0), (S["s22"], 0.4),
                       (S["s26"], 0.7), (S["s27"], 0.0), (S["s42"], 0.0), (S["s43"], 0.7), (S["s44"], 1.0),
                       (S["s46"], 0.0), (S["s57"], 0.0), (S["s59"], 0.4), (S["s62"], 0.0), (S["s80"], 0.0),
                       (S["s81"], 0.8), (S["s84"], 0.8), (S["s84"] + 4, 0.0), (END, 0)]),
        "ostinato": auto([(0, 0), (S["s05"], 0), (S["s06"], 0.4), (S["s08"], 0.3), (S["s11"], 0.0), (S["s12"], 0.35),
                          (S["s20"], 0.45), (S["s27"], 0.25), (S["s32"], 0.2), (S["s38"], 0.4), (S["s40"], 0.0),
                          (S["s42"], 0.5), (S["s47"], 0.3), (S["s54"], 0.0), (S["s59"], 0.35), (S["s63"], 0.0),
                          (S["s67"], 0.3), (S["s73"], 0.0), (S["s79"], 0.4), (S["s83"], 0.4), (S["s84"], 0.0), (END, 0)]),
        "shimmer": auto([(0, 0), (4, 0.3), (S["s03"], 0.5), (S["s12"], 0.4), (S["s20"], 0.3), (S["s32"], 0.6),
                         (S["s42"], 0.2), (S["s54"], 0.8), (S["s64"], 0.4), (S["s75"], 0.4), (S["s81"], 0.7),
                         (END - 3, 0.7), (END, 0)]),
        "rumble": auto([(0, 0), (S["s04"], 0), (S["s05"], 0.35), (S["s12"], 0.1), (S["s20"], 0.3), (S["s26"], 0.5),
                        (S["s32"], 0.2), (S["s42"], 0.5), (S["s44"], 0.8), (S["s46"], 0.4), (S["s54"], 0.2),
                        (S["s64"], 0.3), (S["s75"], 0.3), (END - 3, 0.2), (END, 0)]),
    }
    # silence at revelations: (dip start, silent until, recovery seconds)
    C["DIPS"] = [
        (S["s11"] - 0.3, word("s11", "stranger") + 0.3, 2.5),
        (S["s26"] - 0.3, word("s26", "observable") + 0.1, 2.0),
        (S["s30"] - 0.3, e("s30") + 0.1, 2.0),
        (S["s33"] - 0.4, e("s33") + 0.2, 2.0),
        (S["s45"] - 0.3, e("s45") + 0.1, 1.5),
        (S["s53"] - 0.2, word("s53", "wrong") + 0.3, 2.0),
        (S["s71"] - 0.3, e("s71") + 0.1, 1.5),
        (S["s75"] - 0.6, S["s75"] + 0.3, 2.5),
    ]
    C["BOOMS"] = [word("s11", "stranger") + 0.3, word("s26", "observable") + 0.1, word("s30", "horizon"),
                  word("s35", "cosmic"), word("s44", "faster"), word("s53", "wrong") + 0.3, S["s75"] + 0.3,
                  S["s81"] + 0.05, S["s84"] + 0.2]
    C["WHOOSH"] = [S[k] for k in ("s12", "s20", "s32", "s42", "s54", "s64", "s75", "s07", "s22", "s61", "s78")]
    C["RISERS"] = [(S["s10"], word("s11", "stranger") + 0.2), (S["s43"], word("s44", "faster")), (S["s80"], S["s81"])]
    C["TICKS"] = None
    C["BLIP"] = None

    def extra(out, SR, N, r, lp, hp, bp, sine):
        # old analog TV static under s40-s41
        t0, t1 = S["s40"] + 0.2, e("s41") + 0.3
        a, b = int(t0 * SR), min(N, int(t1 * SR)); n = b - a
        tt = np.arange(n) / SR
        hiss = bp(r.standard_normal(n).astype(np.float32), 900, 7000)
        crackle = (r.random(n) > 0.9993).astype(np.float32) * r.standard_normal(n).astype(np.float32) * 3
        hum = sine(np.full(n, 60.0)) * 0.05 + sine(np.full(n, 15734.0)) * 0.01
        env = np.minimum(1, tt / 0.25) * np.minimum(1, (tt[-1] - tt) / 0.8)
        y = (hiss * 0.5 + hp(crackle, 1500) + hum) * env * 0.16
        out[a:b, 0] += y; out[a:b, 1] += y * 0.9
        # photon swishes: light racing across the frame
        for tw, d in ((word("s12", "light"), 1), (word("s13", "fast"), -1)):
            n = int(1.1 * SR); a = int((tw - 0.2) * SR)
            tt = np.arange(n) / SR
            f = 900 * 2 ** (tt * 2.6)
            tone = sine(f) * np.exp(-((tt - 0.45) / 0.22) ** 2) * 0.10
            air = hp(r.standard_normal(n).astype(np.float32), 4000) * np.exp(-((tt - 0.5) / 0.18) ** 2) * 0.12
            y = (tone + air).astype(np.float32)
            pan = np.linspace(0.1, 0.9, n) if d > 0 else np.linspace(0.9, 0.1, n)
            e2 = min(N - a, n)
            out[a:a + e2, 0] += (y * (1 - pan))[:e2]; out[a:a + e2, 1] += (y * pan)[:e2]
    C["EXTRA_SFX"] = extra
    return C
