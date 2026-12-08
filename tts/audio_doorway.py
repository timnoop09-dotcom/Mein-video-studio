"""Episode "doorway": music + sound design synced to src/episodes/doorway/timing.json.

  - playful bed that stops dead every time the thought bubble pops
  - footsteps, bubble "plop", crickets in the blank silences, slow-blink tick
  - BRAIN.EXE: window pop, drag whoosh, trash crunch, delete beeps
  - BOOM hit, marching snare, sad "wah wah" on "Again."
  - curious marimba arpeggios for the science part, clapperboard snap, drawer slide + slam
  - sneaky villain plucks, light-bulb ding, wood crack when the door comes off, triumphant strut
  - "boing" punchline sting + closing bed (same as episode 1)
Writes public/doorway/mix.wav via audiolib.finish().
"""
import numpy as np
import audiolib

audiolib.setup("doorway")
from audiolib import *  # noqa: E402,F401,F403


def plop(t, g=0.4):
    d = tt(0.18)
    f = 900 * np.exp(-d * 14) + 180
    add(sfx, t, np.sin(2 * np.pi * np.cumsum(f) / SR) * env(len(d), 0.002, 0.05), g)


def crickets(t0, t1, g=0.06):
    t = t0
    k = 0
    while t < t1:
        for j in range(3):
            c = np.sin(2 * np.pi * 4300 * tt(0.05)) * (0.5 + 0.5 * np.sin(2 * np.pi * 70 * tt(0.05))) * env(int(0.05 * SR), 0.004, 0.018)
            add(sfx, t + j * 0.07, c, g, 0.5 if k % 2 else -0.4)
        t += 0.55
        k += 1


def wahwah(t, g=0.22):
    for k, (n_, d) in enumerate(((55, 0.26), (54, 0.26), (53, 0.65))):
        tt_ = tt(d)
        f = hz(n_) * (1 + 0.012 * np.sin(2 * np.pi * 6 * tt_))
        x = lp(sum(saw(f, tt_, dd) for dd in (-0.003, 0.004)), 900) * np.minimum(tt_ / 0.03, 1) * np.minimum((d - tt_) / 0.08, 1).clip(0)
        add(music, t + k * 0.28, x, g)


def snare(t, g=0.3):
    add(sfx, t, noise(0.14, 1500, 7000, 0.001, 0.05), g)
    add(sfx, t, thump(180, 0.1, 0.03), g * 0.6)


def arps(t0, t1, gain=1.0):
    """Curious 'explainer' marimba arpeggios (A minor -> F -> C -> G)."""
    chords = [[57, 60, 64, 69], [53, 57, 60, 65], [48, 52, 55, 60], [55, 59, 62, 67]]
    t, i = t0, 0
    while t < t1 - 0.05:
        ch = chords[(i // 8) % 4]
        add(music, t, marimba(hz(ch[i % 4] + 12), 0.35), 0.3 * gain, -0.3 + (i % 4) * 0.2)
        if i % 8 == 0:
            add(music, t, pluck(hz(ch[0] - 12), 0.8), 0.55 * gain)
        t += BEAT / 2
        i += 1


EV_ = EV
# ── music ───────────────────────────────────────────────────
playful(0.0, EV_["pop1"] - 0.02, 1.0)                      # hook + first crossing
sneaky(SH["walkBack"]["start"], EV_["boom"] - 0.05, 0.8)  # tiptoe back
add(music, EV_["boom"], sum(marimba(hz(n), 0.8) for n in (60, 64, 67, 72)) / 3, 0.6)
playful(EV_["boom"] + 0.1, EV_["pop2"] - 0.02, 1.1)        # remembered! back to the bouncy bed
wahwah(EV_["twitch"] + 0.15)
arps(SH["science"]["start"] + 0.05, SH["scheme"]["start"] - 0.05, 1.0)
sneaky(SH["scheme"]["start"] + 0.05, EV_["rip"] - 0.05, 1.0)
playful(EV_["rip"] + 0.15, EV_["strutEnd"], 1.15)          # triumphant strut
add(music, EV_["punch"], sum(marimba(hz(n_), 0.8) for n_ in (60, 64, 67, 72)) / 3, 0.6)
add(music, EV_["punch"], pluck(hz(36), 0.8), 0.7)
playful(EV_["punch"] + 0.25, T["total"] - 0.05, 0.85)

# ── effects ─────────────────────────────────────────────────
# hook: phone buzz + low-battery beeps
for k in range(3):
    add(sfx, 0.02 + k * 0.14, np.sin(2 * np.pi * 150 * tt(0.1)) * np.sign(np.sin(2 * np.pi * 30 * tt(0.1))) * env(int(0.1 * SR), 0.005, 0.06), 0.12)
for k in range(2):
    add(sfx, 0.05 + k * 0.2, np.sin(2 * np.pi * 1400 * tt(0.09)) * env(int(0.09 * SR), 0.003, 0.04), 0.1, 0.2)
add(sfx, EV_["bubble1"] - 0.06, bell(hz(84), 0.8), 0.1)
add(sfx, EV_["bubble1"] - 0.08, whoosh(0.2, True), 0.12)
steps_(EV_["bubble1"] + 0.1, SH["cross1"]["start"] + 0.05, 0.25, 0.2)
# first crossing
steps_(SH["cross1"]["start"] + 0.1, EV_["pop1"] + 0.25, 0.29, 0.18)
plop(EV_["pop1"])
add(sfx, EV_["pop1"] + 0.3, np.sin(2 * np.pi * np.cumsum(500 + 300 * tt(0.4)) / SR) * env(int(0.4 * SR), 0.02, 0.2), 0.06)  # "huh?" slide
crickets(EV_["pop1"] + 0.5, SH["brainDelete"]["start"])
add(sfx, EV_["blink"] + 0.15, noise(0.04, 2000, 6000, 0.001, 0.01), 0.12)
# BRAIN.EXE
add(sfx, SH["brainDelete"]["start"] + 0.02, thump(400, 0.12, 0.03), 0.3)
add(sfx, EV_["drag"], whoosh(0.5, True), 0.2)
add(sfx, EV_["trash"], noise(0.25, 300, 4000, 0.002, 0.08), 0.35)
for k, n_ in enumerate((79, 74)):
    add(sfx, EV_["trash"] + 0.12 + k * 0.14, np.sign(np.sin(2 * np.pi * hz(n_) * tt(0.11))) * env(int(0.11 * SR), 0.002, 0.06), 0.06)
# walk back
steps_(SH["walkBack"]["start"] + 0.05, SH["boom"]["start"], 0.29, 0.16)
# BOOM
add(sfx, EV_["boom"] - 0.25, whoosh(0.28, True), 0.25)
add(sfx, EV_["boom"], thump(48, 0.8, 0.25), 0.8)
add(sfx, EV_["boom"], noise(0.5, 80, 1200, 0.002, 0.18), 0.45)
for i, n_ in enumerate([84, 88, 91, 96]):
    add(sfx, EV_["boom"] + 0.05 + i * 0.04, bell(hz(n_), 1.0), 0.06, -0.3 + i * 0.2)
add(sfx, EV_["remember"], bell(hz(91), 0.6), 0.06)
# march + snare
t = SH["march"]["start"] + 0.05
while t < EV_["pop2"]:
    snare(t, 0.22)
    t += 0.23
plop(EV_["pop2"], 0.45)
crickets(EV_["pop2"] + 0.3, SH["science"]["start"])
# science
add(sfx, SH["science"]["start"] + 0.03, thump(400, 0.12, 0.03), 0.25)
add(sfx, EV_["title"], thump(500, 0.12, 0.03), 0.25)
add(sfx, EV_["title"], bell(hz(88), 0.6), 0.05)
steps_(SH["science"]["start"] + 0.3, EV_["title"] + 0.4, 0.25, 0.08)
# scene change: clapper
steps_(SH["scene"]["start"] + 0.05, EV_["clap"], 0.29, 0.16)
add(sfx, EV_["clap"], hp(noise(0.08, 2000, 9000, 0.0005, 0.015), 1500), 0.6)
add(sfx, EV_["clap"], thump(220, 0.15, 0.03), 0.4)
add(sfx, EV_["clap"] + 0.45, whoosh(0.3, False), 0.15)
# filing
add(sfx, SH["fileAway"]["start"] + 0.08, noise(0.35, 300, 2500, 0.05, 0.15), 0.25)  # drawer slides out
add(sfx, EV_["file"], whoosh(0.4, False), 0.15)
add(sfx, EV_["drawer"], thump(70, 0.4, 0.08), 0.6)
add(sfx, EV_["drawer"], noise(0.15, 500, 4000, 0.001, 0.04), 0.35)
# scheme: bulb ding
add(sfx, EV_["idea"], bell(hz(88), 1.0), 0.12)
add(sfx, EV_["idea"] + 0.08, bell(hz(95), 0.8), 0.07)
# rip the door off
add(sfx, EV_["rip"], noise(0.3, 200, 3000, 0.001, 0.09), 0.5)
add(sfx, EV_["rip"], thump(60, 0.5, 0.12), 0.6)
cr = tt(0.35)
add(sfx, EV_["rip"] - 0.3, bp(saw(140 + 60 * np.sin(2 * np.pi * 3 * cr), cr), 300, 1500) * env(len(cr), 0.05, 0.2), 0.1)  # creak
steps_(EV_["rip"] + 0.35, EV_["strutEnd"], 0.25, 0.2)
# twist: silence, crickets, question slide
crickets(EV_["strutEnd"] + 0.1, EV_["punch"] - 0.05, 0.07)
qs = tt(0.35)
add(sfx, EV_["huh"], np.sin(2 * np.pi * np.cumsum(400 + 700 * (qs / 0.35) ** 2) / SR) * env(len(qs), 0.02, 0.25), 0.12)
# punch: boing (same sting as episode 1)
tb = tt(0.9)
fb = 180 * (1 + 0.6 * np.sin(2 * np.pi * 11 * tb) * np.exp(-tb * 4)) * (1 + tb * 0.6)
add(sfx, EV_["punch"], np.sin(2 * np.pi * np.cumsum(fb) / SR) * env(len(tb), 0.004, 0.4), 0.5)

finish()
