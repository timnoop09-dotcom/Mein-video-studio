"""Episode "ponzi": score + sound design synced to src/episodes/ponzi/timing.json.

Arc: warm, too-good-to-be-true major piano (hook) -> cut to a dark D-minor drone on "trap" ->
1920s swing pizzicato with record crackle (Boston) -> ticking "mechanism" pulse with coin clinks ->
dead stop + crack on "catch" -> rising pyramid tension, crash on "collapses" -> Madoff: city hum,
market crash, vault, prison clang -> minor reprise of the hook motif, final hit.
Writes public/ponzi/mix.wav via audiolib.finish().
"""
import numpy as np
import audiolib

audiolib.setup("ponzi")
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


BT = 60 / 100

# ── score ───────────────────────────────────────────────────
trap = W("l3", "trap")
# 1) too-good-to-be-true: bright C major piano arpeggios
arp = [60, 64, 67, 72, 67, 64]
chords = [[48, 60, 64, 67], [45, 57, 60, 64], [41, 57, 60, 65], [43, 55, 59, 62]]
t, k = 0.15, 0
while t < trap - 0.1:
    ch = chords[(k // 6) % 4]
    add(music, t, piano(hz(ch[1 + k % 3] + 12), 1.4), 0.32, -0.2 + 0.2 * (k % 3))
    if k % 6 == 0:
        add(music, t, piano(hz(ch[0]), 2.4), 0.45)
    t += BT / 2
    k += 1
# 2) cut to darkness on "trap"
add(sfx, trap - 0.05, np.sin(2 * np.pi * np.cumsum(900 * np.exp(-tt(0.5) * 6) + 60) / SR) * env(int(0.5 * SR), 0.005, 0.25), 0.18)  # downward "tape stop"
boom(trap, 0.8)
drone(trap, S("boston") + 0.4, (38, 45), 0.9, 360, 0.3)
boom(W("l4", "Ponzi"), 0.6)
# 3) 1920s swing: walking pizzicato bass + offbeat chord stabs, record crackle
walk_ = [50, 53, 55, 57, 58, 57, 55, 53, 45, 48, 50, 52, 53, 52, 50, 48]
t, k = S("boston"), 0
sw = BT * 0.62
while t < S("empty1") - 0.1:
    add(music, t, pluck(hz(walk_[k % 16] - 12), 0.5, 0.3), 0.75, -0.15)
    if k % 2 == 1:
        add(music, t + sw * 0.4, sum(pluck(hz(n), 0.25, 0.6) for n in (62, 65, 69)) / 3, 0.28, 0.3)
    t += BT
    k += 1
crk = tt(S("empty1") - S("boston"))
cr = (rng.random(len(crk)) > 0.9993) * rng.uniform(-1, 1, len(crk))
cr = hp(cr, 1500) + 0.04 * lp(rng.standard_normal(len(crk)), 1200)
add(sfx, S("boston"), cr / (np.abs(cr).max() + 1e-9) * np.minimum(crk / 0.5, 1), 0.16)
# 4) back-room reveal: drone only
drone(S("empty1") - 0.2, S("early") + 0.5, (38, 45, 50), 0.8, 420, 0.4)
# 5) the mechanism: ticking pulse + low bass
t, k = S("early"), 0
while t < W("l12", "catch") - 0.05:
    add(music, t, thump(55, 0.3, 0.08), 0.5 if k % 2 == 0 else 0.28)
    tick(t + BT / 2, 0.09, 2400)
    if k % 4 == 0:
        add(music, t, piano(hz([50, 48, 46, 45][(k // 4) % 4]), 2.4), 0.4)
    t += BT
    k += 1
drone(S("early"), W("l12", "catch") - 0.02, (38, 45), 0.55, 300, 1.0)
# 6) catch: dead stop, crack
c = W("l12", "catch")
add(sfx, c, noise(0.35, 1500, 9000, 0.0005, 0.08), 0.45)
for i in range(6):
    add(sfx, c + 0.02 + i * 0.03, noise(0.04, 3000, 9000, 0.0005, 0.01), 0.18)
boom(c, 0.6)
# 7) pyramid: rising tension
drone(S("pyramid"), S("collapse") + 1.0, (38, 45, 50), 0.8, 500, 0.8)
strings(S("pyramid"), W("l15", "collapses"), [62, 65, 69], 0.5)
t, k = S("pyramid"), 0
while t < W("l15", "collapses") - 0.05:
    add(music, t, thump(52, 0.3, 0.08), 0.6)
    t += BT / (1 if t < S("levels") else 2)
    k += 1
# 8) collapse -> losers: sad minor piano
for i, n_ in enumerate([62, 60, 57, 58, 57, 55, 53]):
    add(music, S("losers") + 0.3 + i * 0.75, piano(hz(n_), 2.5), 0.42)
drone(S("losers"), S("madoff") + 0.5, (38, 45), 0.6, 300, 0.5)
# 9) Madoff: dark drone + low piano motif + strings toward the crash
drone(S("madoff"), S("lesson") + 0.5, (36, 43), 0.85, 360, 1.0)
for i, n_ in enumerate([50, 53, 57, 55, 50, 53, 58, 57]):
    add(music, S("madoff") + 0.2 + i * 2 * BT, piano(hz(n_), 2.2), 0.38)
strings(S("crash"), S("vault"), [62, 65, 70], 0.55)
strings(S("billions"), S("lesson"), [50, 57, 62], 0.45)
# 10) lesson: the hook motif returns in minor
t, k = S("lesson"), 0
arpm = [57, 60, 64, 69, 64, 60]
while t < S("end") - 0.1:
    add(music, t, piano(hz(arpm[k % 6] + 12), 1.6), 0.3, -0.2 + 0.2 * (k % 3))
    if k % 6 == 0:
        add(music, t, piano(hz(45), 2.6), 0.5)
    t += BT / 2
    k += 1
strings(S("someone"), TOT - 0.2, [57, 64, 69, 72], 0.5)
add(music, S("end"), sum(piano(hz(n_), 4.0) for n_ in (33, 45, 52, 57, 60)) / 2.4, 0.7)

# ── effects ─────────────────────────────────────────────────
# hook: coin drops land on the stack
a = W("l1", "pays") - 4 * F
for k in range(12):
    tl = a + k * 7 * F + 5 * F
    if tl < S("smooth"):
        clink(tl, 0.12, 0.2)
    add(sfx, a + k * 7 * F, noise(0.05, 4000, 9000, 0.001, 0.02), 0.04)  # calendar page flick
# smooth: chips stamp in, shimmer on "Ever"
for wd in ("losses", "years"):
    add(sfx, W("l2", wd), thump(240, 0.12, 0.03), 0.35)
add(sfx, W("l2", "Ever"), bell(hz(88), 1.6), 0.08)
add(sfx, W("l2", "Ever"), whoosh(0.6, True), 0.1)
# trap: fishing line whip
add(sfx, trap - 0.1, whoosh(0.25, True), 0.25)
# title: people popping in
at = W("l4", "called") - 4 * F
for lv in range(4):
    blip(at + lv * 6 * F, 72 + lv * 4, 0.07)
# boston: gas lamps hiss, distant murmur
crowd(S("boston"), S("promise"), 0.05)
add(sfx, W("l5", "Boston"), bell(hz(79), 1.2), 0.06)
# promise: poster hits, eager queue
add(sfx, W("l6", "fifty"), thump(90, 0.35, 0.08), 0.5)
add(sfx, W("l6", "fifty"), bell(hz(84), 1.0), 0.07)
add(sfx, W("l6", "forty"), thump(110, 0.3, 0.07), 0.4)
crowd(S("promise") + 0.3, S("paid"), 0.07)
# paid: notes flutter, cheer
for i in range(8):
    paper(S("paid") + (8 + i * 5) * F, 0.2, 0.08)
crowd(W("l7", "paid") + 0.05, S("empty1"), 0.16, cheer=True)
# empty1: door creak, bulb hum
cr_ = tt(1.2)
add(sfx, W("l8", "no") - 8 * F, bp(saw(110 + 50 * np.sin(2 * np.pi * 1.7 * cr_), cr_), 250, 1800) * env(len(cr_), 0.1, 0.6), 0.12)
add(sfx, S("empty1") + 0.3, np.sin(2 * np.pi * 120 * tt(2.5)) * 0.5 * np.minimum(tt(2.5) / 0.5, 1), 0.03)
boom(W("l8", "business"), 0.45)
# early / newer / flows: coin clinks where coins land
a = W("l9", "put") - 4 * F
for t0 in np.arange(a, a + 40 * F, 6 * F):
    clink(t0 + 16 * F, 0.08, -0.3)
p_ = W("l10", "paid") - 2 * F
for t0 in np.arange(p_ - 10 * F, p_ + 40 * F, 6 * F):
    clink(t0 + 16 * F, 0.06, 0.4)
for t0 in np.arange(p_ + 6 * F, p_ + 56 * F, 6 * F):
    clink(t0 + 16 * F, 0.06, -0.4)
blip(W("l10", "newer"), 81, 0.08)
fr = W("l11", "friends")
for i in range(7):
    blip(fr - 4 * F + i * 3 * F, 76 + i * 2, 0.06, -0.6 + i * 0.2)
for i in range(20):
    clink(W("l11", "flows") + i * 0.14 + rng.uniform(0, 0.05), 0.05, rng.uniform(-0.7, 0.7))
crowd(W("l11", "flows"), S("catch"), 0.06, cheer=True)
# pyramid: ascending blips per level
keys = [S("pyramid"), W("l13", "everyone") - 4 * F, W("l13", "scheme") - 4 * F, W("l13", "more", 0) - 4 * F, W("l13", "more", 1) - 4 * F]
for i, kt in enumerate(keys):
    blip(kt, 69 + i * 5, 0.09)
    add(sfx, kt, whoosh(0.3, True), 0.06)
# levels: counter accelerating, hit at the end
a, b = W("l14", "level") - 4 * F, W("l14", "before")
for i in range(17):
    u = i / 16
    tick(a + (b - a) * (np.sin(u * np.pi / 2)), 0.09, 2200 + i * 80)
boom(b, 0.6)
add(sfx, b, bell(hz(70), 1.6), 0.08)
# collapse: rumble -> crash -> debris
add(sfx, W("l15", "slows"), lp(rng.standard_normal(int(1.6 * SR)), 120) * np.minimum(tt(1.6) / 1.2, 1), 0.35)
col = W("l15", "collapses")
boom(col - 0.15, 1.0)
for i in range(18):
    add(sfx, col + i * 0.06 + rng.uniform(0, 0.04), noise(0.08, 300, 3000, 0.001, 0.03), 0.18, rng.uniform(-0.8, 0.8))
for i in range(10):
    clink(col + 0.2 + i * 0.09, 0.06, rng.uniform(-0.8, 0.8))
# losers: wind
wnd = tt(S("madoff") - S("losers"))
wn = bp(rng.standard_normal(len(wnd)), 300, 1200) * (0.5 + 0.5 * np.sin(2 * np.pi * 0.3 * wnd))
add(sfx, S("losers"), wn / np.abs(wn).max() * np.minimum(wnd / 0.6, 1), 0.08)
# madoff: city hum, distant siren
ct = tt(S("chart") - S("madoff"))
add(sfx, S("madoff"), lp(rng.standard_normal(len(ct)), 200) * np.minimum(ct / 0.6, 1), 0.12)
add(sfx, S("madoff") + 0.8, np.sin(2 * np.pi * np.cumsum(700 + 200 * np.sin(2 * np.pi * 0.5 * tt(2.4))) / SR) * env(int(2.4 * SR), 0.6, 1.2), 0.012)
# chart: data blips as the lines draw
t = S("chart") + 0.15
while t < S("crash"):
    blip(t, 88 + int(rng.integers(0, 5)), 0.025, rng.uniform(-0.5, 0.5))
    t += 0.13
add(sfx, W("l18", "smooth"), bell(hz(86), 1.2), 0.06)
# crash: impact + alarm + crowd
crs = W("l19", "crashed")
boom(crs - 0.05, 0.9)
for k in range(3):
    add(sfx, crs + 0.2 + k * 0.35, np.sin(2 * np.pi * 880 * tt(0.2)) * env(int(0.2 * SR), 0.003, 0.1) + 0.6 * np.sin(2 * np.pi * 660 * tt(0.2)) * env(int(0.2 * SR), 0.003, 0.1), 0.06)
crowd(W("l19", "investors") - 0.2, S("vault"), 0.14)
steps_(W("l19", "investors"), S("vault"), 0.12, 0.08)
# vault: dial ratchet, heavy clunk, hollow open
for i in range(16):
    tick(S("vault") + i * 0.045, 0.1, 1600)
op = W("l20", "money") - 4 * F
add(sfx, op, thump(70, 0.5, 0.12), 0.6)
add(sfx, op, noise(0.1, 500, 3000, 0.001, 0.03), 0.3)
add(sfx, op + 0.1, bp(saw(70 + 20 * tt(1.0), tt(1.0)), 150, 900) * env(int(1.0 * SR), 0.1, 0.5), 0.1)
add(sfx, W("l20", "wasn't"), bell(hz(64), 2.0), 0.06)
# billions: paper piling, counter, disintegration
for i in range(14):
    paper(S("billions") + i * 0.1, 0.15, 0.05)
ab = W("l21", "about")
t = ab
while t < W("l21", "billion") + 0.2:
    tick(t, 0.05, 2600)
    t += 0.05
nev = W("l21", "never")
add(sfx, nev, whoosh(1.2, True), 0.2)
add(sfx, nev, noise(1.0, 2000, 8000, 0.2, 0.4), 0.08)
# prison: bars slam, counter
sen = W("l22", "sentenced")
add(sfx, sen - 2 * F, whoosh(0.3, False), 0.2)
clang(sen + 8 * F, 0.5)
boom(sen + 8 * F, 0.5)
t = W("l22", "hundred") - 4 * F
while t < W("l22", "years") + 4 * F:
    tick(t, 0.06, 2000)
    t += 0.07
# lesson: magnifier glide, reveal shimmer
add(sfx, S("lesson") + 0.1, whoosh(1.2, True), 0.06)
add(sfx, W("l23", "too"), bell(hz(81), 1.6), 0.07)
# someone: coins rising
for i in range(10):
    clink(S("someone") + 0.2 + i * 0.25, 0.04, rng.uniform(-0.6, 0.6))
riser(S("end"), 1.3, 0.14)
boom(S("end"), 0.9)

finish(music_gain=0.3, sfx_gain=0.34)
