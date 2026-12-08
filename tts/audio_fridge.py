"""Episode "fridge": music + sound design synced to src/episodes/fridge/timing.json.

  - playful pizzicato/marimba bed (stops dead for comedic pauses)
  - fridge open/close/hum, footsteps, shelf swishes, item scrapes, clock ticks, evidence pops
  - sneaky detective bass, suspense tremolo + timpani roll on the third check
  - heavenly choir + sparkles for the pizza, record scratch on the stop, "boing" punchline sting
Writes public/fridge/mix.wav via audiolib.finish().
"""
import numpy as np
import audiolib

audiolib.setup("fridge")
from audiolib import *  # noqa: E402,F401,F403

# 0 → door1Close: playful bed
playful(0.0, EV["door1Close"] + 0.05, 1.0)
# comedic button at the door slam, then silence (sigh) — a sad two-note "wah wah"
for k, (n_, d) in enumerate(((55, 0.28), (54, 0.28), (53, 0.7))):
    tt_ = tt(d)
    f = hz(n_) * (1 + 0.012 * np.sin(2 * np.pi * 6 * tt_)) * (1 - 0.03 * tt_ / d * (k == 2))
    x = lp(sum(saw(f, tt_, dd) for dd in (-0.003, 0.004)), 900) * np.minimum(tt_ / 0.03, 1) * np.minimum((d - tt_) / 0.08, 1).clip(0)
    add(music, EV["sigh"] - 0.05 + k * 0.3, x, 0.22)
# ticking clock from tick1 to door2
per = (EV["door2"] - EV["tick1"]) / 3
for i in range(3):
    tk = EV["tick1"] + i * per
    add(sfx, tk, noise(0.05, 2500, 7000, 0.001, 0.012), 0.35, 0.3)
    add(sfx, tk + per / 2, noise(0.05, 1800, 5000, 0.001, 0.01), 0.22, 0.3)
# slow-motion: low drone + riser into the second door, sneaky bass during the inspection
t0, t1 = SH["reopen"]["start"], EV["door2"]
d = tt(t1 - t0 + 0.4)
drone = (np.sin(2 * np.pi * 55 * d) + 0.5 * np.sin(2 * np.pi * 82.4 * d)) * np.minimum(d / 0.4, 1) * np.exp(-np.maximum(0, d - (t1 - t0)) * 8)
add(music, t0, drone, 0.25)
add(sfx, t1 - 0.9, whoosh(0.95, True), 0.25)
add(music, t1, timp(55, 1.2), 0.6)
sneaky(SH["inspect"]["start"] + 0.1, EV["door2Close"] - 0.05, 1.0)
# third check: suspense tremolo + timpani roll crescendo, hit on "spot"
t0, t1 = EV["door3"], EV["spot"]
add(music, t0 - 0.1, strings_trem([57, 60, 63, 66], t1 - t0 + 0.3), 0.32)
roll = t0
while roll < t1:
    k = (roll - t0) / (t1 - t0)
    add(music, roll, timp(62, 0.3), 0.12 + 0.35 * k)
    roll += 0.07
add(music, t1, timp(45, 1.4), 0.75)
add(music, t1, thump(40, 0.9, 0.35), 0.6)
# pizza: heavenly choir + harp-ish arpeggio + sparkles until the grab
t0 = EV["reveal"] - 0.05
t1 = EV["grab"]
add(music, t0, choir([60, 64, 67, 72], t1 - t0 + 0.2, 0.18), 0.5)
add(music, EV["choir"] - 0.05, choir([65, 69, 72, 77], t1 - EV["choir"] + 0.25, 0.3), 0.3)
for i, n_ in enumerate([72, 76, 79, 84, 88, 91, 96]):
    add(music, t0 + i * 0.05, bell(hz(n_), 1.4), 0.12, -0.5 + i * 0.15)
for k in range(14):
    add(sfx, EV["reveal"] + 0.2 + k * 0.27, bell(hz(96 + (k * 5) % 12), 0.6), 0.05, (k % 5) / 2 - 1)
# proud strut: bouncy bed until the stop
playful(EV["grab"], EV["stop"] - 0.02, 1.05)
# record scratch on "not"
n = int(0.32 * SR)
ph = np.cumsum(900 + 2600 * np.abs(np.sin(np.linspace(0, 3 * np.pi, n)))) / SR
scr = bp(rng.standard_normal(n), 600, 5000) * (0.6 + 0.4 * np.sin(2 * np.pi * ph * 0.08)) * np.sin(np.pi * np.arange(n) / n)
add(sfx, EV["stop"] - 0.05, scr / np.abs(scr).max(), 0.38)
# crickets in the awkward silence
for k in range(6):
    tc = EV["stop"] + 0.35 + k * 0.17
    c = np.sin(2 * np.pi * 4300 * tt(0.06)) * (0.5 + 0.5 * np.sin(2 * np.pi * 70 * tt(0.06))) * env(int(0.06 * SR), 0.004, 0.02)
    add(sfx, tc, c, 0.06, 0.6)
# sneaky tiptoe as he turns back
sneaky(EV["turn"] - 0.1, EV["punch"] - 0.05, 0.85)
# punchline: boing + sting chord, then the final card bed
tb = tt(0.9)
fb = 180 * (1 + 0.6 * np.sin(2 * np.pi * 11 * tb) * np.exp(-tb * 4)) * (1 + tb * 0.6)
boing = np.sin(2 * np.pi * np.cumsum(fb) / SR) * env(len(tb), 0.004, 0.4)
add(sfx, EV["punch"], boing, 0.5)
add(music, EV["punch"], sum(marimba(hz(n_), 0.8) for n_ in (60, 64, 67, 72)) / 3, 0.6)
add(music, EV["punch"], pluck(hz(36), 0.8), 0.7)
playful(EV["punch"] + 0.25, T["total"] - 0.05, 0.85)

# ── sound effects ───────────────────────────────────────────


def fridge_open(t):
    add(sfx, t - 0.02, noise(0.12, 200, 1200, 0.002, 0.03), 0.4)  # seal pop
    add(sfx, t, thump(90, 0.3, 0.05), 0.35)
    add(sfx, t + 0.03, noise(0.5, 1500, 6000, 0.01, 0.18), 0.12, 0.3)  # air hiss
    add(sfx, t + 0.02, bell(hz(91), 0.4), 0.03, 0.4)  # bulb "tink"


def fridge_close(t):
    add(sfx, t, thump(60, 0.5, 0.09), 0.7)
    add(sfx, t, noise(0.2, 120, 900, 0.001, 0.05), 0.4)
    for k in range(3):  # bottles rattle
        add(sfx, t + 0.04 + k * 0.05, bell(hz(88 + k * 3), 0.25), 0.05, 0.3)


def hum(t0, t1, g=0.05):
    d = tt(max(0.01, t1 - t0))
    x = (np.sin(2 * np.pi * 60 * d) + 0.5 * np.sin(2 * np.pi * 120 * d) + 0.2 * np.sin(2 * np.pi * 180 * d))
    x *= np.minimum(d / 0.15, 1) * np.minimum((d[-1] - d) / 0.08, 1).clip(0)
    add(sfx, t0, x, g)


steps_(0.05, EV["door1"] - 0.2, 0.2)
fridge_open(EV["door1"])
hum(EV["door1"], EV["door1Close"])
for e, p in (("shelf1", -0.4), ("shelf2", 0.3), ("shelf3", 0.0)):
    add(sfx, EV[e] - 0.04, whoosh(0.18), 0.14, p)
add(sfx, EV["move1"] + 0.05, noise(0.28, 300, 2500, 0.02, 0.12), 0.28, -0.4)  # carton scrape
add(sfx, EV["move2"] + 0.05, noise(0.3, 400, 3000, 0.02, 0.12), 0.28, 0.3)
add(sfx, EV["move2"] + 0.2, bell(hz(84), 0.3), 0.06)
for k in range(5):
    add(sfx, EV["peek"] + k * 0.08, bell(hz(88 + [0, 4, 7, 12, 16][k]), 0.8), 0.07, -0.4 + k * 0.2)
fridge_close(EV["door1Close"] + 0.12)
fridge_open(EV["door2"])
hum(EV["door2"], EV["door2Close"])
for w in ("evidence",):
    add(sfx, EV[w], thump(300, 0.12, 0.03), 0.3)
for wd in ("fridge", "updated"):
    t = next(x["t"] for x in LN["l8"]["words"] if x["w"].lower() == wd)
    add(sfx, t, thump(330, 0.12, 0.03), 0.3)
fridge_close(EV["door2Close"])
fridge_open(EV["door3"])
add(sfx, EV["door3"], noise(0.25, 2000, 6000, 0.001, 0.15) * (np.sin(2 * np.pi * 60 * tt(0.25)) > 0), 0.08)  # bulb flicker buzz
hum(EV["door3"], EV["door3Close"])
add(sfx, EV["grab"] - 0.12, whoosh(0.3, True), 0.25)
steps_(EV["grab"] + 0.1, EV["stop"] - 0.1, 0.19, 0.22)
fridge_close(EV["door3Close"])
add(sfx, EV["turn"] - 0.1, whoosh(0.35, False), 0.15)
steps_(EV["turn"] + 0.15, EV["reach"] + 0.2, 0.22, 0.18)
add(sfx, EV["reach"] + 0.25, noise(0.06, 1500, 5000, 0.001, 0.02), 0.25)  # hand on handle
for k in range(4):  # update chirps
    add(sfx, EV["reach"] + 0.45 + k * 0.22, np.sin(2 * np.pi * (1300 + 200 * k) * tt(0.05)) * env(int(0.05 * SR), 0.002, 0.02), 0.05, 0.4)

finish()
