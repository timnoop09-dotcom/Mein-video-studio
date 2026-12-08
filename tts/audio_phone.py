"""Episode "phone": music + sound design synced to src/episodes/phone/timing.json.

  - playful bed that stops dead on "gone", pocket pats, moth flutter
  - cushion whooshes + coin jingles, fridge hum + door suction (episode 1 callback)
  - frantic chaos bed with a tape-stop "upside down" warp
  - heartbeat thumps speeding up with the ECG beeps
  - shimmering pad for "your entire life", card swipes, streak fire whoosh
  - phone ringing at mom's ear, then dead silence, crickets and a tumbleweed
  - under-bed: muffled room tone, flashlight click, freeze + record scratch on "hits"
  - "dun" realisation sting, boing punchline
Writes public/phone/mix.wav via audiolib.finish().
"""
import numpy as np
import audiolib

audiolib.setup("phone")
from audiolib import *  # noqa: E402,F401,F403

EV_ = EV


def pat(t, g=0.25):
    add(sfx, t, noise(0.06, 150, 1200, 0.002, 0.02), g)


def jingle(t, g=0.1):
    for j, f in enumerate((3900, 4700, 5300)):
        d = tt(0.25)
        add(sfx, t + j * 0.04, np.sin(2 * np.pi * f * d) * env(len(d), 0.001, 0.07), g, -0.3 + j * 0.3)


def heartbeat(t, g=0.6):
    add(sfx, t, thump(55, 0.25, 0.06), g)
    add(sfx, t + 0.14, thump(48, 0.25, 0.05), g * 0.7)


def beep(t, g=0.05):
    d = tt(0.08)
    add(sfx, t, np.sin(2 * np.pi * 1500 * d) * env(len(d), 0.002, 0.05), g, 0.4)


def crickets(t0, t1, g=0.06):
    t, k = t0, 0
    while t < t1:
        for j in range(3):
            c = np.sin(2 * np.pi * 4300 * tt(0.05)) * (0.5 + 0.5 * np.sin(2 * np.pi * 70 * tt(0.05))) * env(int(0.05 * SR), 0.004, 0.018)
            add(sfx, t + j * 0.07, c, g, 0.5 if k % 2 else -0.4)
        t += 0.55
        k += 1


def phone_ring(t0, t1, g=0.08):
    """Distant ringback tone from mom's phone."""
    t = t0
    while t < t1:
        d = tt(min(0.9, t1 - t))
        x = (np.sin(2 * np.pi * 440 * d) + np.sin(2 * np.pi * 480 * d)) * 0.5 * np.minimum(d / 0.02, 1)
        add(sfx, t, bp(x, 300, 3000), g, -0.4)
        t += 1.6


def frantic(t0, t1, gain=1.0):
    t, i = t0, 0
    q = BEAT / 2
    while t < t1 - 0.05:
        root, ch = PROG[(i // 8) % 4]
        add(music, t, pluck(hz(root + (12 if i % 2 else 0)), 0.25, 0.7), 0.55 * gain, -0.2)
        if i % 2 == 1:
            add(music, t, sum(marimba(hz(n), 0.2) for n in ch) / 3, 0.3 * gain, 0.25)
        if i % 4 == 0:
            add(sfx, t, noise(0.06, 1500, 7000, 0.001, 0.03), 0.08 * gain)
        t += q
        i += 1


def tape_stop(t, dur=0.6, g=0.25):
    """A falling-pitch warp ("everything flips")."""
    d = tt(dur)
    f = 220 * (1 - d / dur) ** 2 + 30
    x = sum(saw(f * m, d) for m in (1, 1.5, 2)) / 3
    add(music, t, lp(x, 1500) * np.minimum(d / 0.02, 1) * (1 - d / dur), g)


# ── music ───────────────────────────────────────────────────
playful(0.0, EV_["gone"] - 0.02, 1.0)
add(music, EV_["gone"], timp(60, 0.9), 0.5)
sneaky(SH["pocket"]["start"] + 0.05, SH["fridge"]["start"], 0.8)
add(sfx, SH["fridge"]["start"], lp(rng.standard_normal(int(2.4 * SR)), 180) * 0.6, 0.12)  # fridge hum
frantic(SH["chaos"]["start"], EV_["upside"] - 0.05, 1.1)
tape_stop(EV_["upside"] - 0.05, 0.7, 0.3)
frantic(EV_["upside"] + 0.6, SH["heart"]["start"] - 0.02, 1.0)
add(music, SH["heart"]["start"], strings_trem([50, 53, 57], 1.8), 0.32)
add(music, SH["life"]["start"], choir([60, 64, 67, 72], 1.7, 0.4), 0.3)
add(music, EV_["thing"], timp(52, 1.0), 0.6)
add(music, EV_["thing"], strings_trem([49, 52, 55, 61], 0.9), 0.3)
playful(SH["items"]["start"] + 0.03, SH["mom"]["start"] - 0.03, 1.0, hook=False)
sneaky(SH["bed"]["start"] + 0.1, EV_["hits"] - 0.05, 0.6)
add(music, EV_["phone"], sum(pluck(hz(n), 1.2, 0.3) for n in (38, 45, 50)) / 2, 0.8)  # "dun"
add(music, EV_["punch"], sum(marimba(hz(n_), 0.8) for n_ in (60, 64, 67, 72)) / 3, 0.6)
add(music, EV_["punch"], pluck(hz(36), 0.8), 0.7)
playful(EV_["punch"] + 0.25, T["total"] - 0.05, 0.85)

# ── effects ─────────────────────────────────────────────────
steps_(0.05, EV_["pat"] - 0.1, 0.27, 0.16)
for k in range(6):
    pat(EV_["pat"] + k * 0.11, 0.22)
add(sfx, EV_["gone"] - 0.05, whoosh(0.2, True), 0.2)
# pocket: moth flutter
for k in range(14):
    add(sfx, EV_["pocket"] - 0.1 + k * 0.045, noise(0.03, 300, 1500, 0.002, 0.01), 0.08, 0.3)
# couch
add(sfx, SH["couch"]["start"] + 0.06, whoosh(0.3, True), 0.25)
add(sfx, EV_["couch"] - 0.2, whoosh(0.3, True), 0.25)
jingle(EV_["couch"] + 0.05)
jingle(EV_["couch"] + 0.25, 0.07)
# fridge: suction + bulb, pizza
add(sfx, SH["fridge"]["start"] + 0.02, noise(0.25, 200, 1500, 0.01, 0.08), 0.3)
add(sfx, EV_["reason"] - 0.05, bell(hz(91), 0.5), 0.05)
# chaos
for k in range(5):
    add(sfx, SH["chaos"]["start"] + 0.1 + k * 0.4, whoosh(0.3, k % 2 == 0), 0.18, -0.5 + k * 0.25)
add(sfx, EV_["upside"] + 0.4, thump(60, 0.5, 0.1), 0.5)
# heart
t, k = SH["heart"]["start"] + 0.05, 0
while t < SH["heart"]["end"]:
    heartbeat(t, 0.55)
    beep(t + 0.05)
    fast = min(1, max(0, (t - EV_["racing"] + 0.2) / 0.4))
    t += 0.62 - 0.3 * fast
# life: icons swoosh in, shimmer, then the vault empties
for k in range(6):
    add(sfx, SH["life"]["start"] + k * 0.1, whoosh(0.18, True), 0.08, -0.6 + k * 0.24)
for i, n_ in enumerate([84, 88, 91, 96]):
    add(sfx, EV_["life"] + i * 0.05, bell(hz(n_), 0.9), 0.05, -0.3 + i * 0.2)
add(sfx, EV_["thing"] - 0.05, whoosh(0.5, False), 0.2)
# cards
for e in ("photos", "passwords", "streak"):
    add(sfx, EV_[e] - 0.12, whoosh(0.2, False), 0.2)
    add(sfx, EV_[e], thump(400, 0.08, 0.02), 0.2)
add(sfx, EV_["streak"] + 0.05, noise(0.6, 200, 3000, 0.05, 0.25), 0.25)  # fire whoosh
# mom calls: ringback, then silence + crickets + tumbleweed
phone_ring(EV_["call"] + 0.1, EV_["silent"] - 0.1)
crickets(EV_["silent"] - 0.1, SH["bed"]["start"])
add(sfx, SH["silent"]["start"] + 0.1, noise(1.3, 300, 2500, 0.3, 0.6), 0.06, -0.6)  # tumbleweed rustle
# under the bed
add(sfx, SH["bed"]["start"], noise(0.5, 200, 1500, 0.05, 0.2), 0.18)  # sliding on the floor
add(sfx, EV_["flash"] - 0.08, hp(noise(0.03, 2500, 9000, 0.0005, 0.008), 2000), 0.5)  # click
add(sfx, EV_["flash"] - 0.05, bell(hz(96), 0.5), 0.04)
# freeze + record scratch on "hits"
sc = tt(0.35)
add(sfx, EV_["hits"] - 0.15, bp(rng.standard_normal(len(sc)), 600, 3000) * np.sin(2 * np.pi * 6 * sc) ** 2 * np.exp(-sc * 5), 0.35)
add(sfx, EV_["hits"] + 0.3, np.sin(2 * np.pi * np.cumsum(300 + 900 * (tt(0.5) / 0.5) ** 2) / SR) * env(int(0.5 * SR), 0.05, 0.3), 0.06)
add(sfx, EV_["turnPhone"], whoosh(0.15, True), 0.15)
# punch: boing
tb = tt(0.9)
fb = 180 * (1 + 0.6 * np.sin(2 * np.pi * 11 * tb) * np.exp(-tb * 4)) * (1 + tb * 0.6)
add(sfx, EV_["punch"], np.sin(2 * np.pi * np.cumsum(fb) / SR) * env(len(tb), 0.004, 0.4), 0.5)

finish()
