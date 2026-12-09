"""Episode "chapo": score + sound design synced to src/episodes/wirecard/timing.json.

Arc: tense prison night (drone, ticking CCTV, heartbeat) -> desert-noir guitar for the boss ->
ticking clock for the blind spot -> digging pulse, hammering, alarms for the escape -> helicopters
and a raid for the manhunt -> courtroom gavel, cold supermax drone and a final hit.
Writes public/chapo/mix.wav via audiolib.finish().
"""
import numpy as np
import audiolib

audiolib.setup("chapo")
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


BT = 60 / 96


def guitar(t, n, g=0.3, pan=0.0):
    add(music, t, pluck(hz(n), 0.9, 0.45), g, pan)


DM = [[50, 57, 62, 65], [46, 58, 62, 65], [48, 55, 60, 64], [45, 57, 61, 64]]


def ostinato(t0, t1, g=0.26):
    t, k = t0, 0
    while t < t1 - 0.05:
        ch = DM[(k // 8) % 4]
        guitar(t, ch[1 + (k % 3)] + 12 * (k % 2), g, -0.2 + 0.2 * (k % 3))
        if k % 4 == 0:
            add(music, t, pluck(hz(ch[0] - 12), 1.2, 0.3), 0.6)
        t += BT / 2
        k += 1


# ── score ───────────────────────────────────────────────────
nv = W("l2", "never")
drone(0.0, S("boss") + 0.4, (38, 45), 0.85, 320, 1.0)
heartbeat(0.3, nv - 0.1, 64, 0.4)
t = 0.2
while t < S("title"):
    tick(t, 0.05, 2000)
    t += 1.0
boom(nv, 0.8)
add(music, W("l3", "Chapo"), piano(hz(38), 3.0), 0.6)
boom(W("l3", "Chapo") - 0.05, 0.5)
# the boss: desert-noir guitar + pulse
ostinato(S("boss"), S("laundry"), 0.25)
t, k = S("boss"), 0
while t < S("laundry") - 0.05:
    add(music, t, thump(52, 0.25, 0.06), 0.42 if k % 2 == 0 else 0.2)
    t += BT
    k += 1
strings(S("shorty"), S("laundry") + 0.3, [62, 65, 69], 0.35)
# first escape -> caught: lighter, then a hit
drone(S("laundry"), S("watched") + 0.4, (38, 45), 0.7, 360, 0.5)
ostinato(S("laundry"), W("l8", "caught") - 0.1, 0.2)
boom(W("l8", "caught"), 0.6)
# blind spot: clock ticking, suspense strings
drone(S("watched"), S("tunnel") + 0.4, (36, 43), 0.8, 340, 0.5)
t = S("watched")
while t < S("tunnel"):
    tick(t, 0.07, 1800)
    t += 0.5
strings(S("blind"), S("hole") + 1.5, [60, 63, 67], 0.4)
boom(W("l11", "hole"), 0.5)
# the tunnel: digging pulse building to the alarm
drone(S("tunnel"), S("manhunt") + 0.4, (33, 40, 45), 0.85, 420, 0.5)
t, k = S("tunnel"), 0
while t < S("gone") - 0.05:
    add(music, t, thump(50, 0.25, 0.06), 0.45 if k % 2 == 0 else 0.25)
    if k % 4 == 2:
        tick(t, 0.05, 2600)
    t += BT / (1 if t < S("noise") else 2)
    k += 1
strings(S("noise"), S("gone") + 0.6, [62, 65, 69], 0.5)
# manhunt: heavy pulse, strings
drone(S("manhunt"), S("usa") + 0.4, (31, 38), 0.9, 380, 0.4)
t, k = S("manhunt"), 0
while t < S("usa") - 0.05:
    add(music, t, thump(48, 0.3, 0.07), 0.5 if k % 2 == 0 else 0.28)
    t += BT / 2
    k += 1
strings(S("marines"), S("usa") + 0.3, [57, 60, 65], 0.45)
# the end: cold piano, strings, final hit
drone(S("usa"), TOT - 0.3, (33, 40), 0.75, 300, 0.6)
for i, n_ in enumerate([62, 60, 57, 58, 57, 55, 53, 50, 53, 55, 57, 50]):
    add(music, S("usa") + 0.3 + i * 1.0, piano(hz(n_), 2.4), 0.36)
strings(S("adx"), TOT - 0.2, [50, 57, 62, 65], 0.45)
add(music, S("outro"), sum(piano(hz(n_), 4.0) for n_ in (38, 50, 57, 62, 65)) / 2.4, 0.7)

# ── effects ─────────────────────────────────────────────────
# hook: night crickets, searchlight hum
ck = tt(S("shower"))
cr = np.sin(2 * np.pi * 4200 * ck) * (np.sin(2 * np.pi * 18 * ck) > 0.6) * (0.5 + 0.5 * np.sin(2 * np.pi * 0.7 * ck))
add(sfx, 0, cr, 0.012)
add(sfx, W("l1", "secure"), bell(hz(76), 1.4), 0.05)
# shower: CCTV hum, footsteps, water
add(sfx, S("shower"), np.sin(2 * np.pi * 60 * tt(3.6)) * 0.5 * np.minimum(tt(3.6) / 0.3, 1), 0.03)
steps_(W("l2", "walks") - 0.1, nv - 0.2, 0.32, 0.08)
add(sfx, W("l2", "shower") + 0.2, noise(1.2, 2000, 8000, 0.2, 0.5), 0.05)
# title: whoosh
add(sfx, S("title"), whoosh(0.6, True), 0.12)
# boss: map blips + routes
add(sfx, W("l4", "Sinaloa"), bell(hz(79), 1.4), 0.07)
add(sfx, W("l4", "global") - 0.1, whoosh(1.0, True), 0.14)
for i in range(6):
    blip(W("l4", "global") + i * 0.1, 84 + i, 0.05, -0.5 + i * 0.2)
# shorty: shadow grows
add(sfx, W("l5", "empire") - 0.2, whoosh(1.6, True), 0.12)
add(sfx, W("l5", "small"), thump(60, 0.6, 0.12), 0.4)
# tunnels: digging
for i in range(8):
    add(sfx, W("l6", "tunnels") - 0.2 + i * 0.3, noise(0.12, 300, 2500, 0.005, 0.08), 0.1, rng.uniform(-0.4, 0.4))
# laundry: squeaky wheels, door
t = W("l7", "laundry") - 0.8
while t < S("caught") - 0.2:
    add(sfx, t, np.sin(2 * np.pi * (1800 + rng.uniform(0, 300)) * tt(0.06)) * env(int(0.06 * SR), 0.005, 0.03), 0.03)
    t += 0.26
# caught: year ticks, stamp
t = S("caught") + 0.1
while t < W("l8", "caught") - 0.1:
    tick(t, 0.05, 2200)
    t += 0.13
stamp(W("l8", "caught"), 0.8)
# watched: monitors switching on
for i in range(9):
    blip(W("l9", "cameras") - 0.25 + i * 0.07, 90, 0.04, -0.6 + i * 0.15)
add(sfx, S("watched"), np.sin(2 * np.pi * 60 * tt(3.0)) * 0.5, 0.025)
# blind: alert ping
add(sfx, W("l10", "corner"), bell(hz(81), 1.4), 0.08)
blip(W("l10", "shower"), 72, 0.08)
# hole: tile scrape
add(sfx, W("l11", "hole") - 0.3, noise(0.4, 600, 4000, 0.05, 0.2), 0.25)
# tunnel: counter, rumble
t = W("l12", "one")
while t < W("l12", "long") + 0.15:
    tick(t, 0.04, 2600)
    t += 0.06
add(sfx, S("tunnel"), lp(rng.standard_normal(int(3.0 * SR)), 120) * np.minimum(tt(3.0) / 1.0, 1), 0.18)
# motor: lights clunk on, air hiss, engine pass
for i in range(6):
    add(sfx, W("l13", "lights") - 0.2 + i * 0.1, thump(140, 0.1, 0.03), 0.18)
add(sfx, W("l13", "air"), noise(1.6, 2000, 7000, 0.3, 0.8), 0.04)
eg = tt(2.6)
en_ = np.sign(np.sin(2 * np.pi * np.cumsum(70 + 30 * eg / 2.6) / SR)) * 0.3 + bp(rng.standard_normal(len(eg)), 200, 1500)
add(sfx, W("l13", "motorcycle") - 0.3, lp(en_, 1500) * np.minimum(eg / 0.8, 1) * np.minimum((2.6 - eg) / 0.8, 1), 0.12, 0.3)
# noise: hammering on the audio meter
for i in range(10):
    th = W("l14", "loud") - 0.1 + i * 0.16
    add(sfx, th, noise(0.06, 400, 5000, 0.001, 0.04), 0.3, rng.uniform(-0.3, 0.3))
    add(sfx, th, thump(110, 0.12, 0.03), 0.3)
# gone: alarm, running guards
for k in range(4):
    add(sfx, W("l15", "guards") + k * 0.5, (np.sin(2 * np.pi * 800 * tt(0.25)) + 0.6 * np.sin(2 * np.pi * 1000 * tt(0.25))) * env(int(0.25 * SR), 0.01, 0.1), 0.05)
steps_(W("l15", "guards"), W("l15", "gone"), 0.14, 0.12)
boom(W("l15", "gone"), 0.6)
# house: whip pan, wind
add(sfx, W("l16", "house") - 0.35, whoosh(0.5, True), 0.16)
wd = tt(2.5)
add(sfx, W("l16", "house"), bp(rng.standard_normal(len(wd)), 300, 1200) * env(len(wd), 0.4, 1.2) * 0.4, 0.1)
# manhunt: helicopters
hl = tt(S("marines") - S("manhunt"))
rot = (0.5 + 0.5 * np.sign(np.sin(2 * np.pi * 11 * hl))) * lp(rng.standard_normal(len(hl)), 300)
add(sfx, S("manhunt"), rot / (np.abs(rot).max() + 1e-9) * np.minimum(hl / 0.5, 1), 0.18)
# marines: raid flash
add(sfx, W("l18", "stormed"), noise(0.3, 200, 6000, 0.001, 0.15), 0.35)
boom(W("l18", "stormed"), 0.6)
steps_(W("l18", "marines") - 0.3, W("l18", "stormed"), 0.12, 0.1)
# drain: water drips, sirens on the highway
for i in range(7):
    add(sfx, S("drain") + 0.2 + i * 0.32, np.sin(2 * np.pi * (900 + rng.uniform(0, 500)) * tt(0.06)) * env(int(0.06 * SR), 0.002, 0.03), 0.06)
sr = tt(2.0)
add(sfx, W("l19", "highway") - 0.2, np.sin(2 * np.pi * np.cumsum(650 + 180 * np.sign(np.sin(2 * np.pi * 1.2 * sr))) / SR) * env(len(sr), 0.2, 0.8), 0.02)
add(sfx, W("l19", "highway") - 0.3, noise(0.5, 2000, 7000, 0.01, 0.3), 0.1)
# usa: jet
je = tt(3.0)
jn = bp(rng.standard_normal(len(je)), 300, 3000)
add(sfx, W("l20", "sent") - 0.3, jn / np.abs(jn).max() * np.minimum(je / 1.0, 1) * np.minimum((3.0 - je) / 1.2, 1), 0.12, 0.3)
# life: gavel, stamp
add(sfx, W("l21", "sentenced") + 0.2, thump(160, 0.25, 0.04), 0.6)
add(sfx, W("l21", "sentenced") + 0.2, noise(0.05, 1000, 5000, 0.001, 0.02), 0.4)
stamp(W("l21", "life"), 0.9)
# adx: wind, steel door
add(sfx, S("adx"), bp(rng.standard_normal(int(3.0 * SR)), 300, 1000) * env(int(3.0 * SR), 0.5, 1.5) * 0.4, 0.12)
clang(W("l22", "secure") + 0.3, 0.4)
# end: drill grinding, stops dead
dr = tt(1.4)
add(sfx, S("end") + 0.2, bp(saw(140 + 20 * np.sin(2 * np.pi * 7 * dr), dr), 300, 3000) * env(len(dr), 0.1, 0.1), 0.06)
boom(W("l23", "no"), 0.6)
riser(S("outro"), 1.2, 0.12)
boom(S("outro"), 0.9)

finish(music_gain=0.3, sfx_gain=0.34)
