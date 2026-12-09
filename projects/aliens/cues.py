"""Music cue sheet + sound design for "What If We Discovered Alien Life Tomorrow?".
Mysterious, sparse opening -> the signal (tension, music drops out on "not alone") -> curious/scientific search ->
building confirmation -> busy world reaction -> awe and unease (intelligence) -> sober speculation (visits) ->
hopeful change -> quiet, emotional final question with a resolving chord.
Sound design: radio static + detector beeps, repeating pulse beeps, crowd cheer/murmur, phone notifications,
camera flashes, news sting, lab ambience, mountain wind, rocket roar."""
import numpy as np


def cues(S, SENT, word, auto, END):
    e = lambda k: SENT[k]["speechEnd"]
    end = lambda k: SENT[k]["end"]
    lead = S["s01"]
    C = {}
    C["SECTIONS"] = [
        (0.0, ["Dm9", "Bbmaj7", "Gm9", "Asus"], 9.0),                      # intro: deep space, mystery
        (S["s03"], ["Dm", "Eb", "Dm", "Cdim"], 6.0),                        # the signal: tension
        (S["s06"], ["Dm9", "Bbmaj7", "Gm9", "Asus"], 7.0),                  # what happens next?
        (S["s11"], ["Dm", "F", "C", "Bb"], 7.0),                            # 2 searching: curious
        (S["s17"], ["Dm9", "Gm9", "Bbmaj7", "Asus"], 7.0),                  #   difficult: doubt
        (S["s20"], ["Dm", "Bb", "F", "C"], 6.0),                            # 3 confirmation: building
        (S["s24"], ["Dm", "Bb", "Gm", "A"], 5.0),                           #   news spreads: big
        (S["s29"], ["Dm9", "Bbmaj7", "Gm9", "Asus"], 8.0),                  #   who is out there
        (S["s30"], ["Bb", "F", "C", "Dm"], 6.0),                            # 4 reaction: busy, human
        (S["s37"], ["Dm9", "Gm9", "Bbmaj7", "Asus"], 7.0),                  #   distinction: thoughtful
        (S["s40"], ["Dm", "Eb", "Dm", "Cdim"], 6.0),                        # 5 intelligent: awe + unease
        (S["s47"], ["Dm9", "Bbmaj7", "Gm9", "Asus"], 8.0),                  #   distance: vast, slow
        (S["s51"], ["Dm", "Bb", "Gm", "A"], 6.0),                           # 6 visits: tension
        (S["s57"], ["Dm9", "Gm9", "Bbmaj7", "Asus"], 8.0),                  #   no evidence: sober
        (S["s59"], ["Bb", "F", "C", "Dm"], 6.0),                            # 7 humanity changes: hopeful
        (S["s68"], ["Dm9", "Bbmaj7", "Gm9", "Asus"], 8.0),                  # 8 final question: intimate
        (S["s72"], ["Bb", "F", "C", "Dm", "Bb", "F", "Gm", "A"], 5.5),      #   finale: emotional
    ]
    C["FINAL_CHORD_T"] = e("s76") + 0.6
    C["PIANO_FINAL"] = end("s76") + 1.0
    C["DRONE_K"] = 0.8
    C["LV"] = {
        "piano": auto([(0, 0), (3, 0.0), (8, 0.55), (lead - 1, 0.6), (S["s03"], 0.25), (S["s06"], 0.6), (S["s11"], 0.5),
                       (S["s17"], 0.6), (S["s20"], 0.35), (S["s24"], 0.25), (S["s29"], 0.7), (S["s30"], 0.4),
                       (S["s37"], 0.65), (S["s40"], 0.2), (S["s47"], 0.6), (S["s51"], 0.25), (S["s57"], 0.6),
                       (S["s59"], 0.6), (S["s66"], 0.8), (S["s68"], 0.85), (S["s72"], 0.7), (S["s76"], 0.9),
                       (END - 4, 0.9), (END, 0)]),
        "pad": auto([(0, 0), (3, 0.35), (S["s01"], 0.45), (S["s03"], 0.55), (S["s06"], 0.45), (S["s11"], 0.4),
                     (S["s20"], 0.45), (S["s29"], 0.6), (S["s30"], 0.4), (S["s40"], 0.6), (S["s47"], 0.65),
                     (S["s51"], 0.5), (S["s59"], 0.45), (S["s68"], 0.6), (END - 5, 0.6), (END, 0)]),
        "strings": auto([(0, 0), (S["s02"], 0.0), (S["s03"], 0.3), (S["s04"], 0.5), (S["s06"], 0.25), (S["s07"], 0.4),
                         (S["s10"], 0.5), (S["s11"], 0.25), (S["s16"], 0.35), (S["s17"], 0.3), (S["s20"], 0.35),
                         (S["s23"], 0.6), (S["s24"], 0.7), (S["s28"], 0.55), (S["s29"], 0.35), (S["s30"], 0.45),
                         (S["s36"], 0.5), (S["s37"], 0.3), (S["s40"], 0.45), (S["s43"], 0.65), (S["s46"], 0.4),
                         (S["s47"], 0.3), (S["s51"], 0.4), (S["s56"], 0.6), (S["s57"], 0.3), (S["s59"], 0.45),
                         (S["s64"], 0.65), (S["s67"], 0.75), (S["s68"], 0.35), (S["s72"], 0.5), (S["s74"], 0.75),
                         (S["s76"], 0.9), (END - 3, 0.7), (END, 0)]),
        "brass": auto([(0, 0), (S["s23"], 0.0), (S["s24"], 0.4), (S["s26"], 0.3), (S["s28"], 0.0), (S["s40"], 0.0),
                       (S["s43"], 0.45), (S["s44"], 0.2), (S["s47"], 0.0), (S["s59"], 0.0), (S["s60"], 0.4),
                       (S["s61"], 0.0), (S["s67"], 0.0), (S["s67"] + 1, 0.35), (S["s68"], 0.0), (S["s74"], 0.0),
                       (S["s75"], 0.3), (S["s76"], 0.5), (END - 6, 0.0), (END, 0)]),
        "drums": auto([(0, 0), (S["s03"], 0.0), (S["s04"], 0.3), (S["s05"], 0.0), (S["s20"], 0.0), (S["s21"], 0.3),
                       (S["s23"], 0.45), (S["s24"], 0.6), (S["s28"], 0.4), (S["s29"], 0.0), (S["s30"], 0.3),
                       (S["s33"], 0.0), (S["s40"], 0.0), (S["s42"], 0.3), (S["s43"], 0.5), (S["s44"], 0.0),
                       (S["s51"], 0.0), (S["s53"], 0.35), (S["s56"], 0.45), (S["s57"], 0.0), (S["s60"], 0.0),
                       (S["s60"] + 1, 0.4), (S["s61"], 0.0), (S["s74"], 0.0), (S["s75"], 0.35), (S["s76"], 0.5),
                       (S["s76"] + 4, 0.0), (END, 0)]),
        "ostinato": auto([(0, 0), (S["s02"], 0.0), (S["s02"] + 2, 0.35), (S["s05"], 0.0), (S["s11"], 0.0),
                          (S["s12"], 0.3), (S["s17"], 0.0), (S["s20"], 0.3), (S["s24"], 0.45), (S["s29"], 0.0),
                          (S["s30"], 0.35), (S["s37"], 0.0), (S["s41"], 0.35), (S["s44"], 0.45), (S["s47"], 0.0),
                          (S["s53"], 0.35), (S["s57"], 0.0), (S["s60"], 0.35), (S["s63"], 0.0), (END, 0)]),
        "shimmer": auto([(0, 0), (2, 0.45), (S["s03"], 0.3), (S["s06"], 0.4), (S["s11"], 0.35), (S["s17"], 0.4),
                         (S["s20"], 0.25), (S["s29"], 0.55), (S["s30"], 0.25), (S["s37"], 0.35), (S["s40"], 0.5),
                         (S["s47"], 0.6), (S["s51"], 0.3), (S["s57"], 0.4), (S["s59"], 0.4), (S["s68"], 0.6),
                         (END - 3, 0.6), (END, 0)]),
        "rumble": auto([(0, 0), (3, 0.15), (S["s03"], 0.3), (S["s04"], 0.45), (S["s06"], 0.1), (S["s24"], 0.3),
                        (S["s29"], 0.15), (S["s40"], 0.35), (S["s43"], 0.5), (S["s44"], 0.2), (S["s51"], 0.3),
                        (S["s53"], 0.45), (S["s57"], 0.1), (S["s60"], 0.2), (S["s61"], 0.05), (END, 0)]),
    }
    C["DIPS"] = [
        (word("s05", "we") - 0.3, e("s05") + 0.5, 3.0),                         # "...we are not alone" — music drops out
        (S["s29"] - 0.2, e("s29") + 0.2, 2.2),                                  # "Who... or what... is out there?"
        (S["s46"] - 0.2, e("s46") + 0.3, 1.8),                                  # "Are they still alive?"
        (S["s58"] - 0.2, e("s58") + 0.3, 1.6),                                  # "this remains speculation"
        (S["s66"] - 0.3, e("s66") + 0.4, 2.0),                                  # "Are we alone?"
        (S["s71"] - 0.3, e("s71") + 0.4, 2.0),                                  # "We don't know."
    ]
    C["BOOMS"] = [e("s05") + 0.5, word("s23", "extraterrestrial"), S["s24"] + 0.1, word("s40", "intelligent"),
                  S["s43"] + 0.2, word("s53", "enormous"), e("s67") + 0.3, S["s76"] + 0.2]
    C["WHOOSH"] = [S[k] for k in ("s01", "s06", "s11", "s17", "s20", "s24", "s30", "s37", "s40", "s47", "s51",
                                  "s57", "s59", "s68", "s72")]
    C["RISERS"] = [(S["s03"] + 0.5, word("s05", "we") - 0.3), (S["s22"], word("s23", "extraterrestrial")),
                   (S["s42"], S["s43"] + 0.2), (S["s75"], S["s76"] + 0.1)]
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

        def beep(f, dur, g, t0, pan=0.5):
            n = int(dur * SR); tt = np.arange(n) / SR
            y = sine(np.full(n, f)) * np.minimum(1, tt / 0.004) * np.exp(-tt / (dur * 0.6))
            put((y * g).astype(np.float32), t0, pan)

        intro = [(lead * i / 4, lead * (i + 1) / 4) for i in range(4)]

        # ---- radio static under the telescope / control-room scenes
        for a, b, g in ((intro[2][0], intro[3][1], 0.8), (S["s01"], end("s01"), 0.6), (S["s02"], end("s05"), 1.0),
                        (S["s11"], end("s12"), 0.6), (S["s18"], end("s18"), 0.8), (S["s20"], end("s22"), 0.7),
                        (S["s41"], end("s42"), 0.7), (S["s62"], end("s62"), 0.5), (S["s73"], end("s73"), 0.5)):
            n = int((b - a) * SR)
            hiss = bp(noise(n), 1500, 6000) * (0.7 + 0.3 * lp(noise(n), 6) * 8).clip(0.3, 1.4)
            crackle = (r.random(n) < 0.0009) * noise(n) * 2.0
            y = (hiss * 0.006 + hp(crackle, 2000) * 0.012) * fade(n, 0.8, 0.8) * g
            put(y.astype(np.float32), a, 0.5)

        # ---- control-room UI blips (s02, s20, s22)
        for a, b in ((S["s02"], end("s02")), (S["s20"], end("s20")), (S["s22"], end("s22")), (S["s33"], end("s33"))):
            tb = a + 0.4
            while tb < b - 0.3:
                beep(float(r.choice([1568.0, 1760.0, 2093.0, 1318.5])), 0.07, 0.010, tb, r.random())
                tb += 0.7 + 1.3 * r.random()

        # ---- the repeating signal: regular detector pings (s03 mark, s04 pulses), then the prime pulses (s41)
        for a, b, per in ((S["s03"] + 1.0, end("s03"), 0.9), (S["s04"], end("s04"), 0.6)):
            tb = a
            while tb < b - 0.2:
                beep(880.0, 0.16, 0.035, tb, 0.5)
                beep(1760.0, 0.08, 0.010, tb, 0.5)
                tb += per
        tb = S["s41"] + 0.4
        for grp in (1, 2, 3, 5, 7):
            for k in range(grp):
                if tb > end("s42") - 0.3:
                    break
                beep(988.0, 0.11, 0.03, tb, 0.5)
                tb += 0.17
            tb += 0.55

        # ---- crowds: cheer (s07, s31), murmur (s25, s32), phones (s30)
        def crowd(a, b, g, cheer):
            n = int((b - a) * SR); tt = np.arange(n) / SR
            mur = bp(noise(n), 250, 1600) * (0.6 + 0.4 * lp(noise(n), 3) * 10).clip(0.2, 1.6)
            y = mur * 0.016
            if cheer:
                swell = np.minimum(1, tt / 1.2) * (0.75 + 0.25 * np.sin(tt * 1.7))
                roar = (bp(noise(n), 500, 3500) * 0.03 + bp(noise(n), 1500, 5000) * 0.012) * swell
                y = y + roar
                for k in range(int((b - a) * 2.5)):   # claps / whistles
                    t0 = 0.8 + r.random() * max(0.1, b - a - 1.2)
                    n2 = int(0.03 * SR)
                    put((hp(noise(n2), 1200) * np.exp(-np.arange(n2) / SR * 160) * 0.02).astype(np.float32), a + t0, r.random())
            put((y * fade(n, 0.5, 0.8) * g).astype(np.float32), a, 0.5)

        crowd(S["s07"], end("s07"), 1.0, True)
        crowd(S["s25"], end("s25"), 0.6, False)
        crowd(S["s30"], end("s30"), 0.8, False)
        crowd(S["s31"], end("s31"), 1.0, True)
        crowd(S["s32"], end("s32"), 0.9, False)
        crowd(*mparts("s36", 3)[0], 0.4, False)

        # ---- phone notifications (s24 globe, s28 feed, s30 phones)
        for a, b, cnt in ((S["s24"] + 0.8, end("s24"), 5), (S["s28"], end("s28"), 7), (S["s30"], end("s30"), 6)):
            for k in range(cnt):
                tb = a + (b - a - 0.4) * (k + 0.3 * r.random()) / cnt
                f = float(r.choice([1318.5, 1568.0, 1174.7]))
                beep(f, 0.09, 0.016, tb, r.random())
                beep(f * 1.5, 0.12, 0.012, tb + 0.09, r.random())

        # ---- press conference: camera shutters + flashes (s23)
        for k in range(14):
            tb = S["s23"] + 0.6 + r.random() * max(0.5, end("s23") - S["s23"] - 1.2)
            n = int(0.06 * SR)
            clk = hp(noise(n), 2500) * np.exp(-np.arange(n) / SR * 120) * 0.035
            put(clk.astype(np.float32), tb, r.random())
            put((clk * 0.6).astype(np.float32), tb + 0.05, r.random())
            n3 = int(0.35 * SR); tt3 = np.arange(n3) / SR
            put((sine(4200 - 2000 * tt3) * np.exp(-tt3 * 14) * 0.004).astype(np.float32), tb, r.random())

        # ---- breaking-news sting (s26)
        t0 = S["s26"] + 0.15
        for k, (f, dt) in enumerate(((587.3, 0.0), (880.0, 0.16), (1174.7, 0.32))):
            n = int(0.8 * SR); tt = np.arange(n) / SR
            y = (sine(np.full(n, f)) + 0.4 * sine(np.full(n, f * 2.0))) * np.minimum(1, tt / 0.01) * np.exp(-tt * 3.5)
            put((y * 0.03).astype(np.float32), t0 + dt, 0.5)
        n = int(1.4 * SR); tt = np.arange(n) / SR
        put((lp(noise(n), 140) * 4 * np.exp(-tt * 3) * 0.05).astype(np.float32), t0, 0.5)

        # ---- lab ambience: hum + ventilation (s33, s61, s60 part 1)
        for a, b in ((S["s33"], end("s33")), (S["s61"], end("s61")), mparts("s60", 3)[0]):
            n = int((b - a) * SR)
            hum = sine(np.full(n, 60.0)) * 0.4 + sine(np.full(n, 120.0)) * 0.25
            y = (hum * 0.006 + bp(noise(n), 600, 3000) * 0.005) * fade(n, 0.5, 0.5)
            put(y.astype(np.float32), a, 0.5)

        # ---- rocket launch roar (s60 part 3: launchpad)
        a, b = mparts("s60", 3)[2]
        n = int((b - a + 2.0) * SR); tt = np.arange(n) / SR
        roar = lp(noise(n), 160) * 6 + bp(noise(n), 150, 800) * 0.9 + bp(noise(n), 800, 3000) * 0.15
        env = np.minimum(1, tt / 0.5) * np.exp(-np.maximum(0, tt - (b - a) * 0.6) / 1.2)
        put((roar * env * 0.08).astype(np.float32) * fade(n, 0.05, 1.0), a - 0.1, 0.5)

        # ---- mountain wind (night sky scenes) + soft crickets
        for sid, g in (("s09", 0.8), ("s29", 1.0), ("s69", 0.8), ("s70", 0.8), ("s71", 1.0), ("s76", 0.9),
                       ("s51", 0.5), ("s57", 0.5), ("s64", 0.5)):
            a, b = S[sid], end(sid)
            n = int((b - a) * SR); tt = np.arange(n) / SR
            gust = (0.55 + 0.45 * np.sin(tt * 0.6 + r.random() * 6)) * (0.8 + 0.2 * np.sin(tt * 1.9))
            wind = bp(noise(n), 180, 900) * gust * 0.02 + bp(noise(n), 900, 2600) * gust ** 2 * 0.004
            put((wind * fade(n, 0.9, 0.9) * g).astype(np.float32), a, 0.5)
            tb = a + 0.5
            while tb < b - 0.5:   # crickets
                for k in range(3):
                    beep(4400.0, 0.025, 0.0025 * g, tb + k * 0.05, 0.3 + 0.4 * r.random())
                tb += 0.9 + 0.8 * r.random()

        # ---- spacecraft drone (s52 approach, s44 swarm, s56 swarm)
        for a, b in ((S["s52"], end("s52")), (S["s44"], end("s44")), (S["s56"], end("s56"))):
            n = int((b - a) * SR); tt = np.arange(n) / SR
            f = 46 + 4 * np.sin(tt * 0.5)
            y = (sine(f) * 0.5 + sine(f * 1.5) * 0.25 + sine(f * 2.02) * 0.15) * 0.04
            put((y * fade(n, 1.0, 1.0)).astype(np.float32), a, 0.5)

    C["EXTRA_SFX"] = extra
    return C
