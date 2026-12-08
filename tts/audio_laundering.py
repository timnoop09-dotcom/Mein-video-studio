"""Episode "laundering": investigative score + sound design synced to src/episodes/laundering/timing.json.

Score (D minor): sub drone throughout, low piano motif from the problem section, a ticking
pulse through the three stages, tremolo strings rising through detection, a resolving swell at the end.
SFX: brick thuds + counter ticks (hook), lamp crackle, riser, stamps, drum rumble, CCTV beeps,
coin pings, layer swooshes, data blips + alert, paper flight, pins, node blips, thread snap, final boom.
Writes public/laundering/mix.wav via audiolib.finish().
"""
import numpy as np
import audiolib

audiolib.setup("laundering")
from audiolib import *  # noqa: E402,F401,F403

SHS = SH
TOT = T["total"]
w = word


def S(i):
    return SHS[i]["start"]


# ── instruments ─────────────────────────────────────────────
def drone(t0, t1, notes=(38, 45), gain=1.0, cut=380):
    d = t1 - t0
    t = tt(d)
    x = sum(saw(hz(n), t, det) for n in notes for det in (-0.003, 0.0, 0.004))
    x = lp(x, cut, 2) / (len(notes) * 3)
    x *= (0.75 + 0.25 * np.sin(2 * np.pi * 0.11 * t))
    e = np.minimum(t / 2.0, 1) * np.minimum((d - t) / 1.5, 1).clip(0)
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
    seg = 512
    for i in range(0, len(t), seg):
        fc = 300 + 4000 * (i / len(t)) ** 2
        out[i:i + seg] = bp(x[i:i + seg], fc * 0.8, fc * 1.25, 1)
    out *= (t / dur) ** 2
    add(sfx, t_end - dur, out / (np.abs(out).max() + 1e-9), g)


def tick(t, g=0.12, f=3200):
    add(sfx, t, np.sin(2 * np.pi * f * tt(0.03)) * env(int(0.03 * SR), 0.001, 0.008), g)


def blip(t, n=84, g=0.1, pan=0.0):
    add(sfx, t, np.sin(2 * np.pi * hz(n) * tt(0.12)) * env(int(0.12 * SR), 0.003, 0.05), g, pan)


def stamp(t, g=0.6):
    add(sfx, t, thump(90, 0.3, 0.07), g)
    add(sfx, t, noise(0.12, 300, 3000, 0.001, 0.03), g * 0.6)


def paper(t, dur=0.35, g=0.25):
    add(sfx, t, noise(dur, 1500, 7000, 0.02, dur * 0.4), g)


def strings(t0, t1, notes, gain=1.0):
    x = strings_trem(notes, t1 - t0, rate=9)
    n = len(x)
    e = np.minimum(np.arange(n) / SR / 1.2, 1) * np.minimum((n - np.arange(n)) / SR / 0.8, 1)
    add(music, t0, x * e, gain)


BPMp = 96
BT = 60 / BPMp

# ── score ───────────────────────────────────────────────────
drone(0.0, TOT, (38, 45), 0.9, 360)                       # D2 + A2 bed for the whole film
drone(S("bank"), S("stages"), (50,), 0.35, 900)              # thin D3 layer in the problem section
# piano motif (D minor): sparse, every two beats
motif = [62, 65, 69, 64, 62, 60, 57, None]
t, k = S("bank") - 0.2, 0
while t < S("stages") - 0.3:
    n_ = motif[k % len(motif)]
    if n_:
        add(music, t, piano(hz(n_)), 0.42, -0.15 + 0.1 * (k % 3))
    t += 2 * BT
    k += 1
# ticking pulse through the stages
t, k = S("stages"), 0
while t < S("trailBack") - 0.1:
    add(music, t, thump(55, 0.35, 0.09), 0.55 if k % 2 == 0 else 0.3)
    add(music, t + BT / 2, np.sin(2 * np.pi * 2400 * tt(0.02)) * env(int(0.02 * SR), 0.001, 0.006), 0.18, 0.3)
    t += BT
    k += 1
for i, (a, b, ch) in enumerate([("s1", "s2", [50, 53, 57]), ("s2", "s3", [48, 52, 55]), ("s3", "trailBack", [46, 50, 53])]):
    add(music, S(a) + 0.1, sum(piano(hz(n_), 2.6) for n_ in ch) / 2.5, 0.5)
# detection: faster pulse + rising tremolo strings
t, k = S("trailBack"), 0
while t < S("board") - 0.2:
    add(music, t, thump(52, 0.3, 0.08), 0.6 if k % 2 == 0 else 0.35)
    t += BT / 2 if t > S("graph") else BT
    k += 1
strings(S("trailBack"), S("graph"), [62, 65, 69], 0.5)
strings(S("graph"), S("board") + 0.3, [64, 67, 70], 0.65)
# ending: open D minor swell, piano on the last line, final low hit
strings(S("board"), TOT - 0.2, [50, 57, 62, 65], 0.55)
for i, n_ in enumerate([62, 69, 65, 62]):
    add(music, S("board") + 0.2 + i * 1.6, piano(hz(n_), 3.0), 0.45)
add(music, S("end"), sum(piano(hz(n_), 4.0) for n_ in (38, 50, 57, 62)) / 2.2, 0.7)

# ── effects ─────────────────────────────────────────────────
F = 1 / 30
# hook: bricks landing + counter ticks
for i in range(10):
    tl = (14 + i * 3.2) * F
    add(sfx, tl, thump(130, 0.18, 0.04), 0.35, -0.3 + 0.06 * i)
    add(sfx, tl, noise(0.08, 800, 5000, 0.001, 0.025), 0.15)
a, b = w("l1", "making"), w("l1", "activities") + 8 * F
t = a
while t < b:
    tick(t, 0.06, 2600)
    t += 0.06
add(sfx, b, bell(hz(81), 1.2), 0.08)
boom(w("l1", "millions"), 0.6)
# problem: lamp crackle + hit
pw = w("l2", "problem")
for k in range(6):
    add(sfx, pw - 0.07 + k * 0.066, noise(0.04, 2000, 8000, 0.001, 0.012), 0.22)
add(sfx, pw - 0.05, np.sin(2 * np.pi * 100 * tt(0.4)) * np.sign(np.sin(2 * np.pi * 50 * tt(0.4))) * env(int(0.4 * SR), 0.005, 0.15), 0.05)
boom(pw, 0.8)
riser(w("l3", "explain"), 1.0, 0.18)
add(sfx, w("l3", "where"), bell(hz(76), 1.4), 0.07)
# bank: checkmark ticks, profile slide
paper(w("l4", "know") - 0.25, 0.4, 0.2)
for i in range(3):
    blip(w("l4", "know") + (4 + i * 5) * F + 0.1, 88, 0.07, 0.3)
blip(w("l4", "customers"), 76, 0.08)
# tax: magnifier glide, question sting
add(sfx, w("l5", "expect"), whoosh(0.6, True), 0.06)
add(sfx, w("l5", "source"), bell(hz(74), 1.4), 0.1)
# flags: pops
for k, wd in enumerate(["fortune", "nowhere"]):
    add(sfx, w("l6", wd), thump(160, 0.2, 0.05), 0.35)
    add(sfx, w("l6", wd), whoosh(0.25, True), 0.12)
r = w("l6", "red")
for k, d in enumerate([0, 4, 8, 11]):
    add(sfx, r + d * F, noise(0.12, 600, 4000, 0.003, 0.05), 0.2, -0.5 + k * 0.33)
add(sfx, r, bell(hz(70), 1.6), 0.08)
# disguise: cloth falls
add(sfx, w("l7", "try"), whoosh(0.7, False), 0.22)
add(sfx, w("l7", "disguise") + 0.2, noise(0.4, 150, 1500, 0.005, 0.15), 0.35)
# title: drum rumble
t0 = S("title")
x = tt(S("stages") - t0)
rumble = lp(rng.standard_normal(len(x)), 140) * (0.6 + 0.4 * np.sin(2 * np.pi * (1.5 + x * 0.8) * x))
rumble *= np.minimum(x / 0.5, 1) * np.minimum((x[-1] - x) / 0.4, 1)
add(sfx, t0, rumble / np.abs(rumble).max(), 0.3)
for k in range(10):
    add(sfx, t0 + 0.3 + k * 0.28, noise(0.05, 1500, 5000, 0.002, 0.02), 0.06, 0.4 if k % 2 else -0.4)
boom(w("l8", "laundering"), 0.55)
# stages: draw + stage title hits
add(sfx, w("l9", "describe"), whoosh(0.8, True), 0.12)
for i, wd in enumerate(["three", "stages"]):
    blip(w("l9", wd), 74 + i * 5, 0.08)
for ln, wd in (("l10", "placement"), ("l13", "layering"), ("l16", "integration")):
    riser(w(ln, wd), 0.8, 0.15)
    boom(w(ln, wd), 0.7)
# placement: bills fly in, network lights
st = w("l11", "cash") - 6 * F
for i in range(7):
    add(sfx, st + i * 6 * F, whoosh(0.3, True), 0.08, -0.4 + i * 0.12)
for i in range(5):
    blip(w("l11", "financial") + i * 3 * F, 81 + (i % 3) * 3, 0.07, -0.5 + i * 0.25)
# cctv: beep, zoom servo, alert
add(sfx, S("cctv") + 0.1, np.sin(2 * np.pi * 1800 * tt(0.15)) * env(int(0.15 * SR), 0.002, 0.08), 0.08)
rk = w("l12", "riskiest")
add(sfx, rk - 0.1, bp(saw(220 + 140 * tt(0.3) / 0.3, tt(0.3)), 400, 2500) * env(int(0.3 * SR), 0.02, 0.2), 0.1)
for k in range(3):
    add(sfx, w("l12", "caught") + k * 0.18, np.sin(2 * np.pi * 1300 * tt(0.1)) * env(int(0.1 * SR), 0.002, 0.05), 0.08)
# network: coin pings per hop
a = w("l14", "moved") - 6 * F
b = S("bury") + 6 * F
for k in range(12):
    u = (k + 1) / 12
    tu = a + (b - a) * (np.sqrt(0.36 + 1.6 * u) - 0.6) / 0.8  # inverse of the coin's easing
    add(sfx, tu, bell(hz(88 + (k % 4) * 2), 0.5), 0.05, -0.6 + (k % 5) * 0.3)
# bury: layers slide
bb = w("l15", "bury") - 4 * F
for i in range(5):
    add(sfx, bb + i * 5 * F, whoosh(0.35, i % 2 == 0), 0.13, -0.5 if i % 2 == 0 else 0.5)
add(sfx, w("l15", "crime"), thump(60, 0.8, 0.3), 0.4)
# legit: footsteps + callout
steps_(S("legit") + 0.2, S("spent") - 0.1, 0.36, 0.12)
blip(w("l17", "legitimate"), 79, 0.08)
# spent: three pops
for wd in ("property", "cars", "businesses"):
    add(sfx, w("l18", wd), thump(150, 0.2, 0.05), 0.35)
    add(sfx, w("l18", wd), bell(hz(86), 0.7), 0.05)
# trail back: ignition up the line + pin
nv = w("l19", "never") - 6 * F
for i in range(6):
    add(sfx, nv + i * 4 * F, noise(0.12, 1200 + i * 500, 3000 + i * 800, 0.003, 0.05), 0.1)
add(sfx, nv, whoosh(0.9, False), 0.12)
add(sfx, w("l19", "disappears"), thump(110, 0.3, 0.06), 0.35)
# monitor: data blips + alert
t = S("monitor") + 0.2
k = 0
while t < S("report") - 0.2:
    blip(t, 90 + (k * 5) % 7, 0.025, 0.4 if k % 2 else -0.4)
    t += 0.17
    k += 1
un = w("l20", "unusual")
for k in range(2):
    add(sfx, un + k * 0.2, np.sin(2 * np.pi * 1000 * tt(0.14)) * env(int(0.14 * SR), 0.003, 0.08) + 0.5 * np.sin(2 * np.pi * 1500 * tt(0.14)) * env(int(0.14 * SR), 0.003, 0.08), 0.1)
# report: paper flight + stamp
add(sfx, w("l21", "activity"), whoosh(1.4, True), 0.12)
paper(w("l21", "activity"), 0.5, 0.15)
stamp(w("l21", "units") + 6 * F + 0.1, 0.6)
# desk: pins
fo = w("l22", "follow")
for i in range(4):
    add(sfx, fo + i * 6 * F, thump(400, 0.08, 0.02), 0.25)
    add(sfx, fo + i * 6 * F, noise(0.03, 3000, 8000, 0.001, 0.01), 0.1)
# graph: node blips on the words
for i, (wd, nth) in enumerate((("account", 0), ("account", 1), ("company", 0), ("company", 1))):
    hits = [x["t"] for x in LN["l23"]["words"] if x["w"].lower() == wd]
    blip(hits[nth], 76 + i * 3, 0.1, -0.3 + i * 0.2)
# unravel: tension, snap, identification
add(sfx, w("l24", "thread") - 0.2, bp(saw(180 + 400 * tt(0.8), tt(0.8)), 500, 3000) * env(int(0.8 * SR), 0.3, 0.4), 0.06)
add(sfx, w("l24", "unravel"), noise(0.06, 2000, 9000, 0.0005, 0.02), 0.5)
add(sfx, w("l24", "unravel"), whoosh(0.6, False), 0.2)
boom(w("l24", "network") - 0.05, 0.85)
# board: cards fly onto the board
d = w("l25", "dirty")
for i in range(10):
    paper(d - 0.3 + i * 2.2 * F, 0.25, 0.08)
for i in range(6):
    add(sfx, d + i * 0.14, thump(380, 0.06, 0.015), 0.15)
add(sfx, w("l26", "hide"), bell(hz(74), 2.0), 0.08)
riser(S("end"), 1.4, 0.15)
boom(S("end"), 0.9)

finish(music_gain=0.3, sfx_gain=0.34)
