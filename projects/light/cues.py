"""Music cue sheet + sound design for "What If You Traveled at the Speed of Light?".
Mysterious opening -> tension builds with the acceleration -> curious/wondrous (how fast is light) ->
reflective (time dilation) -> ethereal/strange (what you would see) -> hopeful journey ->
tense and epic (the cosmic speed limit) -> emotional return -> inspiring finale with a final chord.
Sound design: engine ignition, warp hum, cockpit UI blips, watch ticks, heartbeat + ECG beep,
light-pulse shimmer, city ambience."""
import numpy as np


def cues(S, SENT, word, auto, END):
    e = lambda k: SENT[k]["speechEnd"]
    end = lambda k: SENT[k]["end"]
    lead = S["s01"]
    C = {}
    C["SECTIONS"] = [
        (0.0, ["Dm9", "Bbmaj7", "Gm9", "Asus"], 8.0),                      # intro: mystery
        (S["s04"], ["Dm", "Bb", "F", "C"], 6.0),                            # acceleration: tension builds
        (S["s07"], ["Dm9", "Gm9", "Bbmaj7", "Asus"], 7.0),                  # 2 how fast is light: curious
        (S["s14"], ["Dm", "F", "C", "Bb"], 6.5),                            # 3 time dilation: reflective
        (S["s24"], ["Dm9", "Bbmaj7", "Gm9", "Asus"], 8.0),                  # 4 what you would see: ethereal
        (S["s31"], ["Bb", "F", "C", "Dm"], 6.0),                            # 5 journey: hopeful
        (S["s37"], ["Dm", "Eb", "Dm", "Cdim"], 5.5),                        # 6 the problem: tension
        (S["s40"], ["Dm", "Bb", "Gm", "A"], 5.0),                           #   unlimited energy: epic
        (S["s44"], ["Bb", "F", "Gm", "Dm"], 6.5),                           # 7 return: emotional
        (S["s51"], ["Bb", "F", "C", "Dm", "Bb", "F", "Gm", "A"], 5.5),      # 8 finale: inspiring
    ]
    C["FINAL_CHORD_T"] = e("s58") + 0.6
    C["PIANO_FINAL"] = end("s58") + 1.0
    C["DRONE_K"] = 0.6
    C["LV"] = {
        "piano": auto([(0, 0), (1.5, 0.7), (lead - 1, 0.75), (S["s02"], 0.5), (S["s04"], 0.3), (S["s07"], 0.55),
                       (S["s14"], 0.6), (S["s20"], 0.75), (S["s24"], 0.25), (S["s31"], 0.5), (S["s37"], 0.25),
                       (S["s40"], 0.1), (S["s43"], 0.45), (S["s44"], 0.75), (S["s50"], 0.8), (S["s51"], 0.6),
                       (S["s56"], 0.85), (END - 4, 0.9), (END, 0)]),
        "pad": auto([(0, 0), (4, 0.3), (S["s02"], 0.45), (S["s04"], 0.55), (S["s07"], 0.4), (S["s14"], 0.45),
                     (S["s24"], 0.65), (S["s31"], 0.45), (S["s37"], 0.55), (S["s44"], 0.45), (S["s51"], 0.5),
                     (END - 5, 0.5), (END, 0)]),
        "strings": auto([(0, 0), (S["s02"], 0.0), (S["s03"], 0.25), (S["s04"], 0.45), (S["s06"], 0.65), (S["s07"], 0.2),
                         (S["s12"], 0.35), (S["s13"], 0.5), (S["s14"], 0.25), (S["s23"], 0.5), (S["s24"], 0.2),
                         (S["s30"], 0.45), (S["s31"], 0.4), (S["s33"], 0.55), (S["s36"], 0.6), (S["s37"], 0.35),
                         (S["s39"], 0.6), (S["s40"], 0.8), (S["s42"], 0.6), (S["s43"], 0.3), (S["s44"], 0.45),
                         (S["s47"], 0.7), (S["s50"], 0.8), (S["s51"], 0.5), (S["s55"], 0.7), (S["s57"], 0.85),
                         (END - 3, 0.6), (END, 0)]),
        "brass": auto([(0, 0), (S["s05"], 0.0), (S["s06"], 0.35), (S["s07"], 0.0), (S["s39"], 0.0), (S["s40"], 0.55),
                       (S["s41"], 0.6), (S["s42"], 0.3), (S["s43"], 0.5), (S["s44"], 0.0), (S["s57"], 0.0),
                       (S["s57"] + 1, 0.4), (S["s58"], 0.3), (END - 6, 0.0), (END, 0)]),
        "drums": auto([(0, 0), (S["s03"], 0), (S["s04"], 0.35), (S["s06"], 0.5), (S["s07"], 0.0), (S["s13"], 0.0),
                       (S["s13"] + 1, 0.35), (S["s14"], 0.0), (S["s37"], 0.0), (S["s38"], 0.4), (S["s40"], 0.65),
                       (S["s42"], 0.45), (S["s43"], 0.0), (S["s57"], 0.0), (S["s57"] + 1, 0.45), (S["s58"], 0.0), (END, 0)]),
        "ostinato": auto([(0, 0), (S["s02"], 0.0), (S["s02"] + 2, 0.4), (S["s06"], 0.5), (S["s07"], 0.0),
                          (S["s12"], 0.0), (S["s13"], 0.35), (S["s14"], 0.0), (S["s17"], 0.25), (S["s19"], 0.0),
                          (S["s37"], 0.3), (S["s41"], 0.5), (S["s43"], 0.0), (END, 0)]),
        "shimmer": auto([(0, 0), (2, 0.4), (S["s04"], 0.25), (S["s07"], 0.35), (S["s14"], 0.3), (S["s24"], 0.6),
                         (S["s31"], 0.45), (S["s37"], 0.15), (S["s44"], 0.35), (S["s51"], 0.5), (END - 3, 0.55), (END, 0)]),
        "rumble": auto([(0, 0), (3, 0.15), (S["s04"], 0.35), (S["s06"], 0.45), (S["s07"], 0.1), (S["s24"], 0.25),
                        (S["s37"], 0.4), (S["s41"], 0.55), (S["s43"], 0.2), (S["s44"], 0.1), (END, 0)]),
    }
    C["DIPS"] = [
        (S["s05"] - 0.3, e("s05") + 0.3, 2.0),                                  # "Time itself ..."
        (S["s16"] - 0.2, e("s16") + 0.3, 1.8),                                  # "time dilation"
        (word("s40", "unlimited") - 0.15, e("s40") + 0.3, 2.2),                 # unlimited energy
        (S["s50"] + 0.3, e("s50") + 0.4, 1.6),                                  # Earth's future
    ]
    C["BOOMS"] = [e("s06") + 0.2, word("s13", "changes"), word("s38", "cannot"), word("s40", "unlimited"),
                  S["s43"] + 0.3, S["s44"] + 0.2]
    C["WHOOSH"] = [S[k] for k in ("s01", "s04", "s06", "s07", "s13", "s14", "s17", "s24", "s30", "s31", "s37",
                                  "s41", "s44", "s51", "s57")]
    C["RISERS"] = [(S["s04"], S["s06"] + 0.5), (S["s12"] + 2.0, word("s13", "changes")),
                   (S["s39"], word("s40", "unlimited")), (S["s56"], S["s57"] + 0.1)]
    C["TICKS"] = None
    C["BLIP"] = None

    def mparts(sid, n):
        a, b = S[sid], end(sid)
        return [(a + (b - a) * i / n, a + (b - a) * (i + 1) / n) for i in range(n)]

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

        # ---- engine ignition + departure roar (intro part 2: launch)
        intro = [(0.0 + lead * i / 4, lead * (i + 1) / 4) for i in range(4)]
        t0, t1 = intro[1][0] - 0.3, intro[3][1]
        n = int((t1 - t0) * SR); tt = np.arange(n) / SR
        roar = lp(noise(n), 180) * 6 + bp(noise(n), 200, 900) * 0.8
        env = np.minimum(1, tt / 0.6) * np.exp(-np.maximum(0, tt - 2.5) / 4.0)
        put((roar * env * 0.10).astype(np.float32) * fade(n, 0.05, 1.5), t0, 0.5)

        # ---- warp hum: low drone whose pitch rises with the speed
        warps = [(intro[3][0], intro[3][1], 0.1, 0.2), (S["s01"], end("s01"), 0.15, 0.3), (mparts("s02", 3)[2][0], end("s02"), 0.4, 0.6),
                 (S["s04"], end("s04"), 0.6, 0.85), (S["s06"], end("s06"), 0.88, 1.0), (S["s13"], end("s13"), 0.3, 0.9),
                 (S["s15"], end("s15"), 0.85, 0.9), (S["s17"], end("s17"), 0.95, 1.0), (S["s37"], end("s37"), 1.0, 1.0),
                 (S["s41"], end("s41"), 1.0, 1.0), (S["s57"], end("s57"), 0.9, 1.0)]
        for a, b, v0, v1 in warps:
            n = int((b - a) * SR); tt = np.arange(n) / SR
            v = v0 + (v1 - v0) * tt / max(tt[-1], 1e-3)
            f = 38 + 50 * v
            hum = sine(f) * 0.5 + sine(f * 2.01) * 0.25 + sine(f * 3.0) * 0.08
            air = bp(noise(n), 400 + 900 * v.mean(), 2500 + 2000 * v.mean()) * (0.3 + 0.5 * v)
            y = (hum * 0.05 + air * 0.012) * fade(n, 0.8, 0.9)
            put(y.astype(np.float32), a, 0.5)

        # ---- cockpit UI blips
        cockpit = [intro[2], mparts("s02", 3)[1], (S["s19"], end("s19")), (S["s20"], end("s20")), (S["s45"], end("s45")),
                   mparts("s36", 3)[0]]
        for a, b in cockpit:
            tb = a + 0.5
            while tb < b - 0.4:
                f = r.choice([1568.0, 1760.0, 2093.0, 1318.5])
                n = int(0.07 * SR); tt = np.arange(n) / SR
                put((sine(np.full(n, f)) * np.sin(np.pi * tt / tt[-1]) * 0.012).astype(np.float32), tb, r.random())
                tb += 0.6 + 1.2 * r.random()
            n = int((b - a) * SR)   # soft air-conditioning hiss
            put((bp(noise(n), 900, 4000) * 0.006 * fade(n, 0.4, 0.4)).astype(np.float32), a, 0.5)

        # ---- watch ticks (s05, s22): one crisp tick per second, in step with the second hand
        for sid, off in (("s05", 12.0), ("s22", 40.0)):
            a, b = S[sid], end(sid)
            tb = a + (1.0 - (off % 1.0))
            n = int(0.03 * SR)
            click = hp(noise(n), 3500) * np.exp(-np.arange(n) / SR * 300) * 0.10
            while tb < b:
                put(click.astype(np.float32), tb, 0.55)
                tb += 1.0

        # ---- heartbeat + ECG beep (s21): 72 bpm
        a, b = S["s21"], end("s21")
        per = 60 / 72
        tb = a + 0.3 * per
        while tb < b:
            for dt, g in ((0.0, 1.0), (0.16, 0.6)):
                n = int(0.18 * SR); tt = np.arange(n) / SR
                thump = sine(55 - 20 * tt) * np.exp(-tt * 22) * 0.12 * g
                put(thump.astype(np.float32), tb + dt, 0.5)
            n = int(0.09 * SR); tt = np.arange(n) / SR
            put((sine(np.full(n, 987.8)) * np.sin(np.pi * tt / tt[-1]) * 0.02).astype(np.float32), tb, 0.6)
            tb += per

        # ---- light pulse shimmer (s07, s08, s09, s51, s58)
        for t0, dur in ((S["s07"] + 0.2, 2.5), (S["s08"] + 0.3, 3.0), (S["s09"] + 0.2, 4.0), (S["s51"] + 0.2, 2.5),
                        (S["s58"] + 0.2, 3.0)):
            n = int(dur * SR); tt = np.arange(n) / SR
            f = 1800 + 1400 * tt / dur
            y = (sine(f) * 0.25 + bp(noise(n), 3000, 9000) * 0.4) * np.sin(np.pi * tt / dur) ** 2 * 0.02
            put(y.astype(np.float32), t0, 0.5)

        # ---- city ambience: streets with people (s34, s36 part 3, s47) and the platform (s49, s50 part 1)
        for a, b, g in ((S["s34"], end("s34"), 1.0), (mparts("s36", 3)[2][0], end("s36"), 0.9), (S["s47"], end("s47"), 1.0),
                        (S["s49"], end("s49"), 0.7), mparts("s50", 3)[0] + (0.6,)):
            n = int((b - a) * SR)
            murmur = bp(noise(n), 250, 1400) * (0.6 + 0.4 * lp(noise(n), 3) * 10).clip(0.2, 1.5)
            traffic = lp(noise(n), 120) * 3
            y = (murmur * 0.012 + traffic * 0.01) * fade(n, 0.6, 0.6) * g
            put(y.astype(np.float32), a, 0.5)
            for k in range(int((b - a) / 1.8)):   # footsteps
                tb = a + 0.4 + k * 0.45 + 0.2 * r.random()
                n2 = int(0.05 * SR)
                put((bp(noise(n2), 300, 2000) * np.exp(-np.arange(n2) / SR * 80) * 0.02 * g).astype(np.float32), tb, r.random())

        # ---- ship turning around: thruster bursts (s44)
        for k in range(3):
            tb = S["s44"] + 0.6 + k * 1.4
            n = int(0.7 * SR); tt = np.arange(n) / SR
            put((bp(noise(n), 200, 1500) * np.exp(-tt * 4) * 0.05).astype(np.float32), tb, 0.3 + 0.2 * k)

    C["EXTRA_SFX"] = extra
    return C
