"""Episode "wirecard": score + sound design synced to src/episodes/wirecard/timing.json.

Arc: cold-open heartbeat drone, boom on "vanished" -> confident tech pulse for the rise (DAX cheer,
strings on the peak) -> suspicious ticking drone over the map -> press clicks, searchlight hum and a
stamp on "banned" -> collapse: clock, FAKE stamp, vault, lights-off clunks, crash -> police, jet engine,
shimmer as Marsalek vanishes -> a minor piano lesson and a final hit.
Writes public/wirecard/mix.wav via audiolib.finish().
"""
import numpy as np
import audiolib

audiolib.setup("wirecard")
from audiolib import *  # noqa: E402,F401,F403

TOT = T["total"]
F = 1 / 30


def S(i):
    return SH[i]["start"]


def W(line, wd, nth=0):
    return [x["t"] for x in LN[line]["words"] if x["w"].lower() == wd.lower()][nth]


# ── instruments ─────────────────────────────────────────────
def drone(t0, t1, notes=(38, 45), gain=1.0, cut=380, att=2.0):
    d = t1 - t0
    t = tt(d)
    x = sum(saw(hz(n), t, det) for n in notes for det in (-0.003, 0.0, 0.004))
    x = lp(x, cut, 2) / (len(notes) * 3)
    x *= 0.75 + 0.25 * np.sin(2 * np.pi * 0.11 * t)
    e = np.minimum(t / att, 1) * np.minimum((d - t) / 1.0, 1).clip(0)
    add(music, t0, x * e, gain)


def piano(f, dur=2.2):
    t = tt(dur)
    x = sum(a * np.sin(2 * np.pi * f * m * t) * np.exp(-t * (1.6 + m * 0.9)) for m, a in ((1, 1), (2, 0.45), (3, 0.2), (4.1, 0.08)))
    return x * env(len(t), 0.004, 1.2)


def boom(t, g=1.0):
    add(sfx, t, thump(42, 1.6, 0.45), 0.9 * g)
    add(sfx, t, noise(1.2, 40, 600, 0.002, 0.4), 0.4 * g)
    add(music, t, lp(saw(hz(26), tt(2.0)), 200) * env(int(2.0 * SR), 0.01, 0.9), 0.5 * g)


def riser(t_end, dur=1.2, g=0.3):
    t = tt(dur)
    x = rng.standard_normal(len(t))
    out = np.zeros(len(t))
    for i in range(0, len(t), 512):
        fc = 300 + 4000 * (i / len(t)) ** 2
        out[i:i + 512] = bp(x[i:i + 512], fc * 0.8, fc * 1.25, 1)
    out *= (t / dur) ** 2
    add(sfx, t_end - dur, out / (np.abs(out).max() + 1e-9), g)


def tick(t, g=0.12, f=3200):
    add(sfx, t, np.sin(2 * np.pi * f * tt(0.03)) * env(int(0.03 * SR), 0.001, 0.008), g)


def blip(t, n=84, g=0.1, pan=0.0):
    add(sfx, t, np.sin(2 * np.pi * hz(n) * tt(0.12)) * env(int(0.12 * SR), 0.003, 0.05), g, pan)


def clink(t, g=0.1, pan=0.0):
    f0 = 2600 + rng.uniform(-300, 300)
    x = sum(a * np.sin(2 * np.pi * f0 * m * tt(0.25)) * np.exp(-tt(0.25) * (18 + 10 * m)) for m, a in ((1, 1), (1.47, 0.6), (2.09, 0.35)))
    add(sfx, t, x, g, pan)


def paper(t, dur=0.35, g=0.25):
    add(sfx, t, noise(dur, 1500, 7000, 0.02, dur * 0.4), g)


def crowd(t0, t1, g=0.1, cheer=False):
    x = tt(t1 - t0)
    n = bp(rng.standard_normal(len(x)), 300, 2200) * (0.7 + 0.3 * np.sin(2 * np.pi * 0.7 * x))
    if cheer:
        n *= np.exp(-x / 0.9) * 2 + 0.3
    e = np.minimum(x / 0.3, 1) * np.minimum((x[-1] - x) / 0.3, 1)
    add(sfx, t0, n / (np.abs(n).max() + 1e-9) * e, g)


def clang(t, g=0.5):
    x = sum(a * np.sin(2 * np.pi * f * tt(2.0)) * np.exp(-tt(2.0) * d) for f, a, d in ((180, 1, 1.5), (243, 0.7, 2), (417, 0.5, 3), (733, 0.3, 4), (1190, 0.2, 6)))
    add(sfx, t, x * env(int(2.0 * SR), 0.001, 1.0), g)
    add(sfx, t, noise(0.1, 1000, 8000, 0.001, 0.03), g * 0.6)


def strings(t0, t1, notes, gain=1.0):
    x = strings_trem(notes, t1 - t0, rate=9)
    n = len(x)
    e = np.minimum(np.arange(n) / SR / 1.2, 1) * np.minimum((n - np.arange(n)) / SR / 0.8, 1)
    add(music, t0, x * e, gain)


def stamp(t, g=0.6):
    add(sfx, t - 0.08, whoosh(0.2, False), 0.15 * g)
    add(sfx, t, thump(80, 0.4, 0.06), 0.9 * g)
    add(sfx, t, noise(0.08, 400, 4000, 0.001, 0.03), 0.4 * g)


def heartbeat(t0, t1, bpm=62, g=0.5):
    t = t0
    while t < t1:
        add(music, t, thump(48, 0.3, 0.07), g)
        add(music, t + 0.22, thump(44, 0.3, 0.07), g * 0.6)
        t += 60 / bpm


BT = 60 / 112

# ── score ───────────────────────────────────────────────────
v = W("l1", "vanished")
# 1) cold open: low drone + heartbeat, boom on "vanished", "never existed" hit
drone(0.0, S("hq") + 0.4, (33, 40), 0.9, 320, 0.6)
heartbeat(0.2, v - 0.1, 66, 0.45)
riser(v, 0.9, 0.16)
boom(v, 0.9)
add(sfx, v + 0.05, whoosh(1.0, True), 0.16)
add(sfx, v + 0.1, noise(1.3, 3000, 9000, 0.2, 0.6), 0.05)
heartbeat(S("never") + 0.1, W("l2", "never") - 0.2, 66, 0.35)
boom(W("l2", "never"), 0.6)
add(music, W("l2", "existed"), piano(hz(45), 2.6), 0.4)
# 2) the rise: confident tech pulse (A minor -> C -> F -> G), arpeggiated plucks
prog_ = [[45, 57, 60, 64], [48, 55, 60, 64], [41, 57, 60, 65], [43, 55, 59, 62]]
t, k = S("hq"), 0
while t < S("asia") - 0.1:
    ch = prog_[(k // 8) % 4]
    add(music, t, pluck(hz(ch[1 + k % 3] + 12), 0.35, 0.7), 0.3, -0.25 + 0.25 * (k % 3))
    if k % 2 == 0:
        add(music, t, thump(52, 0.25, 0.06), 0.45 if k % 4 == 0 else 0.25)
    if k % 8 == 0:
        add(music, t, piano(hz(ch[0]), 2.4), 0.38)
    if k % 4 == 2:
        tick(t, 0.05, 6000)
    t += BT / 2
    k += 1
strings(S("peak"), S("asia") + 0.3, [57, 64, 69, 72], 0.4)
# 3) the money: suspicious drone + ticking
drone(S("asia") - 0.2, S("ft") + 0.5, (38, 45), 0.8, 380, 0.5)
t, k = S("asia"), 0
while t < S("ft") - 0.1:
    tick(t, 0.07 if k % 2 == 0 else 0.04, 2400)
    if k % 8 == 0:
        add(music, t, piano(hz([50, 53, 52, 48][(k // 8) % 4]), 2.4), 0.32)
    t += BT
    k += 1
# 4) the warnings: tension strings over a pulse
drone(S("ft"), S("audit") + 0.5, (36, 43), 0.8, 360, 0.5)
strings(S("journos"), S("ban") + 0.6, [60, 63, 67], 0.4)
t, k = S("ft"), 0
while t < W("l10", "banned") - 0.05:
    add(music, t, thump(50, 0.25, 0.06), 0.4 if k % 2 == 0 else 0.2)
    t += BT
    k += 1
# 5) the collapse: clock + low pulse, rising strings, crash
drone(S("audit"), S("braun") + 0.6, (33, 40, 45), 0.85, 420, 0.5)
t = S("audit")
while t < S("gone"):
    tick(t, 0.08, 1800)
    t += 0.5
strings(S("gone"), S("insolvent") + 0.5, [57, 60, 64], 0.45)
for i, n_ in enumerate([57, 55, 53, 52, 50, 48]):
    add(music, S("insolvent") + 0.3 + i * 0.7, piano(hz(n_), 2.5), 0.38)
# 6) the men at the top: dark drone, low piano motif
drone(S("braun"), S("why") + 0.5, (31, 38), 0.85, 340, 0.6)
for i, n_ in enumerate([45, 48, 52, 50, 45, 48, 53, 52, 45, 48, 52, 50]):
    add(music, S("braun") + 0.2 + i * 1.3, piano(hz(n_), 2.2), 0.34)
strings(S("russia"), S("why") + 0.3, [57, 60, 65], 0.42)
# 7) the lesson: minor arpeggio, final hit
t, k = S("why"), 0
arpm = [57, 60, 64, 69, 64, 60]
while t < S("end") - 0.1:
    add(music, t, piano(hz(arpm[k % 6] + 12), 1.6), 0.28, -0.2 + 0.2 * (k % 3))
    if k % 6 == 0:
        add(music, t, piano(hz([45, 41, 43, 45][(k // 6) % 4]), 2.6), 0.48)
    t += 0.3
    k += 1
strings(S("lesson"), TOT - 0.2, [57, 64, 69, 72], 0.5)
add(music, S("end"), sum(piano(hz(n_), 4.0) for n_ in (33, 45, 52, 57, 60)) / 2.4, 0.7)

# ── effects ─────────────────────────────────────────────────
# hook: counter ticks
t = 0.25
while t < W("l1", "euros") + 0.1:
    tick(t, 0.05, 2600)
    t += 0.06
# never: ghost outlines glitch off
nv = W("l2", "never")
for i in range(12):
    blip(nv - 0.05 + i * 0.05, 90 + int(rng.integers(-4, 4)), 0.035, rng.uniform(-0.6, 0.6))
# hq: card swooshes, terminal beep
for i in range(3):
    add(sfx, W("l3", "payment") + i * 4 * F, whoosh(0.3, True), 0.08)
blip(W("l3", "giant") + 0.1, 93, 0.09)
blip(W("l3", "giant") + 0.22, 98, 0.09)
# dax: board flip, crowd cheer
add(sfx, W("l4", "Dax") - 0.15, whoosh(0.4, True), 0.12)
for i in range(6):
    tick(W("l4", "Dax") - 0.1 + i * 0.04, 0.06, 3000)
crowd(W("l4", "Dax") + 0.1, S("peak") + 0.2, 0.14, cheer=True)
# peak: rising tower whoosh, shimmer
add(sfx, W("l5", "worth") - 0.2, whoosh(1.2, True), 0.1)
add(sfx, W("l5", "Bank"), bell(hz(88), 1.6), 0.07)
# asia: data blips along the routes, question pings
t = S("asia") + 0.1
while t < S("trust"):
    blip(t, 86 + int(rng.integers(0, 6)), 0.02, rng.uniform(-0.5, 0.5))
    t += 0.15
add(sfx, W("l6", "supposedly"), bell(hz(76), 1.4), 0.06)
# trust: zoom whoosh, statement slides up, highlight
add(sfx, S("trust") + 0.1, whoosh(1.0, True), 0.12)
paper(W("l7", "cash") - 0.05, 0.4, 0.2)
add(sfx, W("l7", "Philippines"), bell(hz(84), 1.2), 0.06)
# ft: newspaper slap, typing
add(sfx, S("ft") + 0.15, whoosh(0.3, False), 0.15)
add(sfx, S("ft") + 0.3, noise(0.12, 600, 5000, 0.001, 0.05), 0.4)
add(sfx, S("ft") + 0.3, thump(120, 0.2, 0.04), 0.3)
t = S("ft") + 0.8
while t < S("journos"):
    tick(t, 0.04, 1400 + int(rng.integers(0, 500)))
    t += rng.uniform(0.07, 0.16)
# journos: searchlight hum + swing
add(sfx, S("journos"), np.sin(2 * np.pi * 100 * tt(4.0)) * 0.5 * np.minimum(tt(4.0) / 0.5, 1), 0.03)
add(sfx, W("l9", "investigated") - 0.1, whoosh(0.7, False), 0.14)
add(sfx, W("l9", "journalists"), bell(hz(72), 1.4), 0.07)
# ban: stamp
stamp(W("l10", "banned"), 0.8)
boom(W("l10", "banned"), 0.4)
# audit: footsteps, focus ping
steps_(W("l11", "auditors") - 0.5, W("l11", "auditors") + 0.5, 0.18, 0.16)
add(sfx, W("l11", "proof"), bell(hz(81), 1.2), 0.07)
# fake: papers, stamp
paper(W("l12", "documents") - 0.2, 0.35, 0.2)
stamp(W("l12", "fake"), 1.0)
boom(W("l12", "fake"), 0.5)
# gone: vault unlock and swing, counter ticking down
for i in range(14):
    tick(S("gone") + 0.15 + i * 0.045, 0.09, 1600)
add(sfx, S("gone") + 0.9, thump(70, 0.5, 0.12), 0.5)
add(sfx, S("gone") + 1.0, bp(saw(70 + 20 * tt(1.4), tt(1.4)), 150, 900) * env(int(1.4 * SR), 0.1, 0.6), 0.1)
t = W("l13", "never") - 0.05
while t < W("l13", "there") + 0.2:
    tick(t, 0.05, 2600)
    t += 0.05
# insolvent: calendar flips, lights off clunks, badge hit
for i in range(7):
    add(sfx, W("l14", "days") - 0.2 + i * 0.1, noise(0.05, 3000, 9000, 0.001, 0.02), 0.08)
br = W("l14", "bankrupt")
for i in range(6):
    add(sfx, br + i * 0.16, thump(60 - i * 2, 0.3, 0.05), 0.3)
boom(br, 0.6)
add(sfx, W("l14", "first"), bell(hz(76), 1.4), 0.07)
# shares: crash
fl = W("l15", "fell")
add(sfx, fl, whoosh(1.0, False), 0.2)
boom(fl + 0.25, 0.9)
for k in range(3):
    add(sfx, fl + 0.5 + k * 0.35, np.sin(2 * np.pi * 880 * tt(0.2)) * env(int(0.2 * SR), 0.003, 0.1) + 0.6 * np.sin(2 * np.pi * 660 * tt(0.2)) * env(int(0.2 * SR), 0.003, 0.1), 0.05)
crowd(fl + 0.2, S("braun"), 0.1)
# braun: distant siren, cuffs click, steps
sr = tt(4.0)
add(sfx, S("braun"), np.sin(2 * np.pi * np.cumsum(650 + 180 * np.sign(np.sin(2 * np.pi * 0.9 * sr))) / SR) * env(len(sr), 0.6, 1.5), 0.012)
steps_(S("braun"), W("l16", "arrested"), 0.2, 0.12)
for i in range(2):
    add(sfx, W("l16", "arrested") + 0.1 + i * 0.12, noise(0.03, 3000, 9000, 0.0005, 0.01), 0.3)
add(sfx, W("l16", "denied"), bell(hz(70), 1.6), 0.06)
# jet: engine roar rising and passing
je = tt(4.0)
jn = bp(rng.standard_normal(len(je)), 200, 2500)
jn += 0.4 * np.sin(2 * np.pi * np.cumsum(1800 + 800 * je / 4) / SR)
add(sfx, W("l17", "fled") - 0.4, jn / np.abs(jn).max() * np.minimum(je / 1.2, 1) * np.minimum((4.0 - je) / 1.5, 1), 0.2, 0.3)
blip(W("l17", "Belarus") - 0.05, 86, 0.07)
# vanish: shimmer dissolve
d = W("l18", "disappeared")
add(sfx, d, noise(1.2, 3000, 10000, 0.05, 0.7), 0.08)
add(sfx, d, bell(hz(91), 1.8), 0.06)
add(sfx, d, whoosh(0.8, True), 0.1)
# russia: map ping, poster slide
add(sfx, W("l19", "Russia"), bell(hz(79), 1.4), 0.07)
blip(W("l19", "Russia"), 84, 0.07)
add(sfx, W("l19", "still") - 0.25, whoosh(0.4, True), 0.14)
paper(W("l19", "still") - 0.1, 0.3, 0.15)
# why: years ticking, footsteps
for i in range(6):
    tick(S("why") + 0.15 + i * 0.35, 0.07, 2000 + i * 100)
steps_(S("why"), S("blind"), 0.28, 0.06)
# blind: stamp, whip pans, crowd cheer
stamp(W("l21", "signed") + 0.07, 0.5)
add(sfx, W("l21", "Regulators") - 0.25, whoosh(0.4, True), 0.16)
add(sfx, W("l21", "Investors") - 0.25, whoosh(0.4, True), 0.16)
crowd(W("l21", "believed") - 0.1, S("lesson") + 0.3, 0.12, cheer=True)
# lesson: light switch on, crowd walk-by
add(sfx, W("l22", "biggest") - 0.2, thump(90, 0.4, 0.06), 0.4)
add(sfx, W("l22", "biggest") - 0.2, bell(hz(81), 1.6), 0.06)
steps_(S("lesson"), S("checked"), 0.22, 0.05)
# checked: two ticks, empty box ping
for i, tk in enumerate((S("checked") + 0.1, S("checked") + 0.3)):
    add(sfx, tk, noise(0.06, 1500, 6000, 0.001, 0.03), 0.18)
add(sfx, W("l23", "never"), bell(hz(76), 1.6), 0.08)
riser(S("end"), 1.2, 0.12)
boom(S("end"), 0.9)

finish(music_gain=0.3, sfx_gain=0.34)
