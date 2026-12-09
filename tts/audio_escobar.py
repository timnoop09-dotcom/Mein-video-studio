"""Episode "escobar": score + sound design synced to src/episodes/wirecard/timing.json.

Arc: noir nylon-guitar ostinato in A minor (rubber bands, cash) -> driving pulse for the empire,
cheer-free cartel machine -> lush strings for the king of Medellín -> silence + hits on "silver or lead",
candles -> prison clang, lounge for La Catedral -> hunt pulse, radio static, a hard stop on the rooftop
-> lone guitar and a final hit.
Writes public/escobar/mix.wav via audiolib.finish().
"""
import numpy as np
import audiolib

audiolib.setup("escobar")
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


BT = 60 / 92


def guitar(t, n, g=0.3, pan=0.0):
    add(music, t, pluck(hz(n), 0.9, 0.45), g, pan)


AM_ = [[45, 57, 60, 64], [50, 57, 62, 65], [52, 56, 59, 64], [45, 57, 60, 64]]


def ostinato(t0, t1, g=0.28, bass=True):
    t, k = t0, 0
    while t < t1 - 0.05:
        ch = AM_[(k // 8) % 4]
        guitar(t, ch[1 + (k % 3)] + 12 * (k % 2), g, -0.2 + 0.2 * (k % 3))
        if bass and k % 4 == 0:
            add(music, t, pluck(hz(ch[0] - 12), 1.2, 0.3), 0.6)
        t += BT / 2
        k += 1


# ── score ───────────────────────────────────────────────────
drone(0.0, S("start") + 0.3, (33, 40), 0.7, 300, 1.0)
ostinato(0.2, S("start"), 0.26)
add(music, W("l3", "Escobar"), piano(hz(33), 3.0), 0.6)
boom(W("l3", "Pablo") - 0.05, 0.6)
# empire: pulse + ostinato
ostinato(S("start"), S("richest"), 0.24)
t, k = S("start"), 0
while t < S("richest") - 0.05:
    add(music, t, thump(52, 0.25, 0.06), 0.45 if k % 2 == 0 else 0.22)
    if k % 2 == 1:
        tick(t, 0.04, 5200)
    t += BT
    k += 1
drone(S("cartel"), S("richest") + 0.4, (33, 40, 45), 0.6, 360, 0.8)
# king of Medellín: warm strings + guitar
strings(S("richest"), S("choice") + 0.3, [57, 64, 69, 72], 0.42)
ostinato(S("richest"), S("choice") - 0.2, 0.22, bass=True)
# plata o plomo: drone, heartbeat, hits
drone(S("choice"), S("deal") + 0.5, (31, 38), 0.9, 300, 0.3)
heartbeat(S("choice") + 0.2, W("l13", "silver") - 0.1, 70, 0.4)
boom(W("l13", "silver"), 0.5)
boom(W("l13", "lead"), 0.8)
strings(S("killed"), S("deal") + 0.4, [57, 60, 63], 0.45)
# the cathedral: clang, then a lazy lounge groove
drone(S("deal"), S("hunt") + 0.4, (33, 40), 0.6, 320, 0.5)
t, k = S("jacuzzi"), 0
while t < S("walked") + 1.0:
    add(music, t, piano(hz([57, 60, 64, 62][k % 4] + 12), 1.2), 0.2, 0.2)
    if k % 2 == 0:
        add(music, t, pluck(hz([45, 41][(k // 2) % 2] - 12), 1.0, 0.3), 0.5)
    t += BT
    k += 1
# hunt: driving pulse, strings to the rooftop
drone(S("hunt"), S("rooftop") + 0.2, (31, 38, 43), 0.85, 420, 0.5)
strings(S("hunt"), W("l21", "died"), [57, 60, 64], 0.45)
t, k = S("hunt"), 0
while t < W("l21", "died") - 0.05:
    add(music, t, thump(50, 0.25, 0.06), 0.5 if k % 2 == 0 else 0.3)
    tick(t + BT / 4, 0.04, 2200)
    t += BT / 2
    k += 1
# end: lone guitar
for i, n_ in enumerate([69, 67, 64, 62, 60, 57, 59, 57]):
    guitar(W("l21", "died") + 0.6 + i * 0.75, n_, 0.32)
drone(W("l21", "died") + 0.3, TOT - 0.3, (33, 40), 0.6, 280, 1.5)
strings(S("end"), TOT - 0.2, [57, 64, 69, 72], 0.45)
add(music, S("outro"), sum(piano(hz(n_), 4.0) for n_ in (33, 45, 52, 57, 60)) / 2.4, 0.7)

# ── effects ─────────────────────────────────────────────────
# hook: rubber band snaps, counter ticks
for i in range(6):
    tb = S("hook") + (12 + i * 16) / 30
    add(sfx, tb, noise(0.05, 1500, 6000, 0.001, 0.02), 0.18)
    add(sfx, tb, np.sin(2 * np.pi * 180 * tt(0.08)) * env(int(0.08 * SR), 0.001, 0.03), 0.12)
t = W("l1", "twenty")
while t < W("l1", "dollars") + 0.15:
    tick(t, 0.05, 2600)
    t += 0.06
add(sfx, W("l1", "rubber"), bell(hz(84), 1.2), 0.06)
# cash: whoosh pull-back
add(sfx, S("cash"), whoosh(0.9, False), 0.14)
# map: plane drone
pl = tt(3.2)
add(sfx, W("l4", "smuggling") - 0.1, lp(saw(95 + 6 * np.sin(2 * np.pi * 0.5 * pl), pl), 900) * np.minimum(pl / 0.6, 1) * np.minimum((3.2 - pl) / 0.8, 1), 0.07, 0.2)
# cartel: machine clatter
t = S("cartel")
while t < S("peak"):
    add(sfx, t, noise(0.04, 800, 3000, 0.001, 0.02), 0.07, rng.uniform(-0.5, 0.5))
    t += 0.17
add(sfx, W("l5", "industry"), whoosh(0.5, True), 0.12)
# peak: data blips, donut sweep
t = S("peak") + 0.1
while t < W("l6", "reportedly"):
    blip(t, 86 + int(rng.integers(0, 5)), 0.02, rng.uniform(-0.5, 0.5))
    t += 0.15
add(sfx, W("l6", "eighty") - 0.3, whoosh(1.0, True), 0.12)
add(sfx, W("l6", "percent") + 0.3, bell(hz(81), 1.4), 0.07)
# hide: bundles thudding down
for i in range(30):
    add(sfx, S("hide") + i * 1.6 / 30 + 0.15, thump(140 + rng.uniform(-20, 20), 0.08, 0.03), 0.08, rng.uniform(-0.6, 0.6))
# buried: shovel digs, whip pan, wall
for i in range(4):
    add(sfx, S("buried") + 0.2 + i * 0.6, noise(0.18, 300, 2500, 0.01, 0.1), 0.14)
add(sfx, W("l8", "stuffed") - 0.3, whoosh(0.4, True), 0.15)
# rats: squeaks + scratching
for i in range(5):
    tq = S("rats") + 0.3 + i * 0.32
    add(sfx, tq, np.sin(2 * np.pi * np.cumsum(3200 + 900 * np.sin(2 * np.pi * 9 * tt(0.09))) / SR) * env(int(0.09 * SR), 0.005, 0.04), 0.04, rng.uniform(-0.6, 0.6))
t = S("rats")
while t < S("richest"):
    add(sfx, t, noise(0.03, 3000, 9000, 0.001, 0.01), 0.04, rng.uniform(-0.6, 0.6))
    t += 0.08
# richest: magazine slap, shimmer
add(sfx, S("richest") + 0.2, whoosh(0.35, False), 0.15)
add(sfx, S("richest") + 0.35, noise(0.1, 600, 5000, 0.001, 0.05), 0.3)
add(sfx, W("l10", "richest"), bell(hz(88), 1.6), 0.07)
# zoo: plane drop, hippo grunts, birds
add(sfx, W("l11", "planes") - 0.1, thump(90, 0.4, 0.08), 0.4)
for i in range(2):
    gr = tt(0.5)
    add(sfx, W("l11", "hippos") + i * 0.5, lp(saw(55 + 10 * np.sin(2 * np.pi * 3 * gr), gr), 400) * env(len(gr), 0.05, 0.3), 0.12)
for i in range(6):
    add(sfx, S("zoo") + 0.3 + i * 0.5, np.sin(2 * np.pi * np.cumsum(2500 + 800 * np.sin(2 * np.pi * 14 * tt(0.12))) / SR) * env(int(0.12 * SR), 0.01, 0.05), 0.02, rng.uniform(-0.8, 0.8))
# poor: houses pop, kids cheering
for i in range(4):
    blip(S("poor") + (14 + i * 14) / 30, 72 + i * 3, 0.07)
crowd(W("l12", "football") - 0.2, S("choice"), 0.1, cheer=True)
# bribe: envelope slide, bullet clink
add(sfx, W("l14", "bribe") - 0.25, noise(0.4, 1500, 6000, 0.05, 0.2), 0.18)
clink(W("l14", "bullet"), 0.18)
add(sfx, W("l14", "bullet"), thump(70, 0.5, 0.1), 0.4)
# killed: lights going out, candle hush
for i in range(3):
    add(sfx, W("l15", "killed") + i * 0.2, thump(60, 0.3, 0.05), 0.3)
add(sfx, W("l15", "killed") + 0.3, noise(1.8, 200, 1200, 0.5, 0.8), 0.05)
# deal: bars clang, stamp, wind on the mountain
clang(W("l16", "American"), 0.4)
stamp(W("l16", "deal"), 0.8)
add(sfx, W("l16", "Colombia") - 0.3, whoosh(0.6, True), 0.15)
wd = tt(2.4)
add(sfx, W("l16", "Colombia"), bp(rng.standard_normal(len(wd)), 300, 1200) * env(len(wd), 0.5, 1.0) * 0.4, 0.12)
# jacuzzi: glass clink, bubbles
clink(W("l17", "bar"), 0.12)
for i in range(18):
    add(sfx, W("l17", "jacuzzi") + i * 0.09, np.sin(2 * np.pi * (600 + rng.uniform(0, 600)) * tt(0.05)) * env(int(0.05 * SR), 0.002, 0.02), 0.03, rng.uniform(-0.5, 0.5))
# walked: truck rumble, marching, footsteps away
tr_ = tt(2.0)
add(sfx, W("l18", "government") - 0.2, lp(rng.standard_normal(len(tr_)), 150) * env(len(tr_), 0.4, 0.8), 0.25)
steps_(W("l18", "walked") - 0.1, S("hunt") - 0.1, 0.24, 0.12)
# hunt: radio chatter static
for i in range(4):
    add(sfx, S("hunt") + 0.4 + i * 0.8, noise(0.25, 800, 3500, 0.01, 0.05), 0.08, rng.uniform(-0.5, 0.5))
t = W("l19", "hunted")
while t < W("l19", "months") + 0.2:
    tick(t, 0.05, 2400)
    t += 0.09
# call: phone ring tone, triangulation sweep
for k in range(2):
    tk = S("call") + 0.3 + k * 0.9
    add(sfx, tk, (np.sin(2 * np.pi * 440 * tt(0.4)) + np.sin(2 * np.pi * 480 * tt(0.4))) * env(int(0.4 * SR), 0.01, 0.05) * 0.5, 0.05)
add(sfx, W("l20", "traced"), whoosh(0.8, True), 0.12)
blip(W("l20", "phone") + 0.3, 88, 0.08)
# rooftop: distant sirens, then a hard stop
sr = tt(3.0)
add(sfx, S("rooftop"), np.sin(2 * np.pi * np.cumsum(650 + 180 * np.sign(np.sin(2 * np.pi * 0.9 * sr))) / SR) * env(len(sr), 0.4, 1.2), 0.012)
boom(W("l21", "died") + 0.2, 0.7)
add(sfx, W("l21", "birthday"), bell(hz(69), 2.0), 0.06)
# end: bars slam
clang(W("l22", "But") + 0.35, 0.45)
riser(S("outro"), 1.2, 0.12)
boom(S("outro"), 0.9)

finish(music_gain=0.3, sfx_gain=0.34)
