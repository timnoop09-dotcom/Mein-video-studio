"""Episode "snooze": music + sound design synced to src/episodes/snooze/timing.json.

  - digital alarm beeps that cut dead on every snooze slam (thump + plastic click)
  - dreamy music-box lullaby while the brain whispers, snores in between
  - courtroom: sneaky bass + gavel bang; deal scale: swipes, coin dings, scale clunk
  - morning birds on the one-eye shot, dramatic tremolo stab on "8:47"
  - frantic bed for the panic run: fabric swish, toast crunch, door bang, fast clock ticks
  - skid, sudden silence, birds, question slide on "Saturday", toast thud, boing sting
Writes public/snooze/mix.wav via audiolib.finish().
"""
import numpy as np
import audiolib

audiolib.setup("snooze")
from audiolib import *  # noqa: E402,F401,F403

EV_ = EV


def beeps(t0, t1, g=0.12):
    """Classic digital alarm: four short square beeps, pause, repeat."""
    t = t0
    while t < t1:
        for j in range(4):
            tb = t + j * 0.11
            if tb >= t1:
                return
            d = tt(0.065)
            x = np.sign(np.sin(2 * np.pi * 2350 * d)) * env(len(d), 0.002, 0.2)
            add(sfx, tb, lp(x, 6000), g, 0.15)
        t += 0.8


def slam(t, g=1.0):
    add(sfx, t, thump(90, 0.4, 0.07), 0.7 * g)
    add(sfx, t, noise(0.08, 800, 6000, 0.001, 0.02), 0.45 * g)
    add(sfx, t + 0.03, hp(noise(0.03, 3000, 9000, 0.0005, 0.008), 2500), 0.35 * g)  # plastic click


def snore(t, g=0.1):
    d = tt(0.7)
    x = bp(rng.standard_normal(len(d)), 120, 700) * (0.5 + 0.5 * np.sin(2 * np.pi * 28 * d)) * np.sin(np.pi * d / 0.7) ** 2
    add(sfx, t, x / (np.abs(x).max() + 1e-9), g)


def music_box(t0, t1, g=0.5):
    mel = [76, 79, 84, 83, 79, 76, 74, 76, 72, 74, 76, 79]
    t, i = t0, 0
    while t < t1 - 0.1:
        add(music, t, bell(hz(mel[i % len(mel)]), 1.0), 0.12 * g, -0.2 + (i % 3) * 0.2)
        if i % 4 == 0:
            add(music, t, choir([60, 64, 67], 1.1, 0.4), 0.18 * g)
        t += BEAT * 0.75
        i += 1


def birds(t0, t1, g=0.05):
    t = t0
    k = 0
    while t < t1:
        for j in range(2 + k % 2):
            d = tt(0.07)
            f = 3200 + 1400 * np.sin(np.pi * d / 0.07) + 300 * k
            add(sfx, t + j * 0.09, np.sin(2 * np.pi * np.cumsum(f) / SR) * env(len(d), 0.004, 0.03), g, 0.6 if k % 2 else -0.5)
        t += 0.45 + 0.15 * (k % 3)
        k += 1


def ding(t, n_=88, g=0.1):
    add(sfx, t, bell(hz(n_), 0.8), g)
    add(sfx, t + 0.07, bell(hz(n_ + 7), 0.7), g * 0.7)


def swipe(t, g=0.18):
    add(sfx, t, whoosh(0.22, True), g)


def ticks(t0, t1, every, g=0.12):
    t, k = t0, 0
    while t < t1:
        add(sfx, t, hp(noise(0.02, 2500, 8000, 0.0005, 0.006), 2000), g * (1 if k % 2 else 0.7), 0.4)
        t += every
        k += 1


def frantic(t0, t1, gain=1.0):
    """Double-time bass + off-beat stabs (same key as the playful bed)."""
    t, i = t0, 0
    q = BEAT / 2
    while t < t1 - 0.05:
        root, ch = PROG[(i // 8) % 4]
        add(music, t, pluck(hz(root + (12 if i % 2 else 0)), 0.25, 0.7), 0.55 * gain, -0.2)
        if i % 2 == 1:
            add(music, t, sum(marimba(hz(n), 0.2) for n in ch) / 3, 0.3 * gain, 0.25)
        if i % 4 == 0:
            add(sfx, t, noise(0.06, 1500, 7000, 0.001, 0.03), 0.08 * gain)  # hat
        t += q
        i += 1


# ── music ───────────────────────────────────────────────────
music_box(SH["whisper"]["start"] + 0.1, EV_["snooze1"] - 0.05, 1.0)
sneaky(SH["lawyer"]["start"] + 0.02, SH["deal1"]["start"] - 0.02, 0.9)
playful(SH["deal1"]["start"] + 0.02, SH["eye"]["start"] - 0.05, 0.95)
add(music, SH["eye"]["start"], choir([64, 67, 72], 1.9, 0.6), 0.22)  # sleepy sunlit pad
add(music, EV_["time"], strings_trem([50, 53, 56, 62], 1.2), 0.55)  # dramatic stab
add(music, EV_["time"], timp(55, 1.0), 0.7)
frantic(EV_["panic"] - 0.05, SH["remember"]["start"], 1.1)
add(music, EV_["punch"], sum(marimba(hz(n_), 0.8) for n_ in (60, 64, 67, 72)) / 3, 0.6)
add(music, EV_["punch"], pluck(hz(36), 0.8), 0.7)
playful(EV_["punch"] + 0.25, T["total"] - 0.05, 0.85)

# ── effects ─────────────────────────────────────────────────
# hook: loud alarm, then quieter under the voice until the slam
beeps(0.0, 1.0, 0.2)
beeps(1.0, EV_["snooze1"], 0.09)
add(sfx, EV_["seven"] - 0.15, whoosh(0.18, True), 0.15)
add(sfx, EV_["seven"] - 0.15, thump(160, 0.15, 0.04), 0.3)  # jolt
add(sfx, EV_["whisper"] - 0.1, whoosh(0.5, False), 0.05)   # whisper breath
add(sfx, EV_["five"] + 0.05, noise(0.5, 300, 2500, 0.08, 0.2), 0.08)  # blanket rustle / reach
add(sfx, EV_["five"], bell(hz(91), 0.6), 0.05)
slam(EV_["snooze1"])
snore(EV_["snooze1"] + 0.35)
# five minutes later
add(sfx, SH["later"]["start"] + 0.05, whoosh(0.3, False), 0.12)  # time skip
add(sfx, EV_["later"] - 0.08, thump(300, 0.08, 0.02), 0.2)       # digit flip
beeps(EV_["later"] - 0.05, EV_["snooze2"], 0.14)
add(sfx, EV_["snooze2"] - 0.15, whoosh(0.16, True), 0.18)
slam(EV_["snooze2"])
snore(EV_["snooze2"] + 0.35, 0.08)
# courtroom
add(sfx, EV_["nego"] - 0.15, whoosh(0.25, False), 0.15)  # wig drop
add(sfx, EV_["nego"] + 0.05, thump(200, 0.1, 0.03), 0.2)
add(sfx, EV_["lawyerW"], thump(140, 0.3, 0.05), 0.7)      # gavel
add(sfx, EV_["lawyerW"], noise(0.08, 600, 3000, 0.001, 0.03), 0.5)
add(sfx, EV_["lawyerW"] + 0.22, thump(150, 0.25, 0.05), 0.35)
# the deal scale
swipe(EV_["breakfast"])
add(sfx, EV_["breakfast"] + 0.3, whoosh(0.4, False), 0.12)
ding(EV_["ten"])
add(sfx, EV_["ten"] + 0.14, thump(90, 0.3, 0.06), 0.35)    # scale clunk
swipe(EV_["shower"])
add(sfx, EV_["shower"] + 0.25, whoosh(0.4, False), 0.12)
ding(EV_["twenty"], 91, 0.12)
add(sfx, EV_["twenty"] + 0.1, thump(70, 0.5, 0.1), 0.55)   # sleep side slams down
# morning
birds(SH["eye"]["start"] + 0.1, SH["clock847"]["start"], 0.05)
add(sfx, EV_["eye"], hp(noise(0.05, 2000, 6000, 0.001, 0.015), 1500), 0.12)  # eyelid "blink"
add(sfx, EV_["time"] + 0.2, whoosh(0.2, True), 0.2)
# panic run
add(sfx, EV_["panic"] - 0.08, whoosh(0.35, True), 0.3)
add(sfx, EV_["panic"] + 0.2, noise(0.4, 200, 2000, 0.02, 0.15), 0.25)  # blanket flies
add(sfx, SH["panic"]["end"] - 0.05, thump(70, 0.3, 0.06), 0.4)        # landing
add(sfx, SH["hoodie"]["start"] + 0.05, noise(0.35, 400, 3000, 0.03, 0.12), 0.3)  # hoodie swish
add(sfx, EV_["back"] + 0.15, np.sin(2 * np.pi * np.cumsum(600 - 300 * tt(0.3)) / SR) * env(int(0.3 * SR), 0.02, 0.15), 0.06)  # "huh"
steps_(SH["toast"]["start"], SH["toast"]["end"], 0.12, 0.2)
add(sfx, EV_["toastW"] + 0.05, noise(0.12, 1500, 6000, 0.002, 0.04), 0.3)  # crunch
add(sfx, EV_["toastW"] + 0.18, noise(0.1, 1500, 6000, 0.002, 0.03), 0.22)
add(sfx, EV_["doorW"] - 0.05, thump(80, 0.4, 0.08), 0.6)    # door bursts open
add(sfx, EV_["doorW"] - 0.05, noise(0.12, 400, 3000, 0.001, 0.04), 0.4)
steps_(EV_["doorW"] + 0.05, SH["door"]["end"], 0.13, 0.2)
ticks(EV_["ninety"] + 0.1, SH["door"]["end"], 0.07, 0.12)
# skid -> silence
sk = tt(0.45)
add(sfx, SH["remember"]["start"] + 0.02, bp(rng.standard_normal(len(sk)), 900, 3500) * np.exp(-sk * 4) * 0.4, 0.5)
birds(SH["remember"]["start"] + 0.6, EV_["punch"] - 0.1, 0.045)
add(sfx, EV_["remember"] + 0.35, noise(0.4, 300, 1200, 0.05, 0.15), 0.06)  # neighbour sip
add(sfx, EV_["sat"] - 0.05, bell(hz(84), 0.9), 0.09)
qs = tt(0.4)
add(sfx, EV_["sat"] + 0.55, np.sin(2 * np.pi * np.cumsum(420 + 600 * (qs / 0.4) ** 2) / SR) * env(len(qs), 0.02, 0.28), 0.1)
add(sfx, EV_["drop"] + 0.45, thump(110, 0.2, 0.04), 0.35)  # toast hits the ground
add(sfx, EV_["drop"] + 0.45, noise(0.06, 800, 3000, 0.001, 0.02), 0.2)
# punch: boing (same sting as episodes 1 and 2)
tb = tt(0.9)
fb = 180 * (1 + 0.6 * np.sin(2 * np.pi * 11 * tb) * np.exp(-tb * 4)) * (1 + tb * 0.6)
add(sfx, EV_["punch"], np.sin(2 * np.pi * np.cumsum(fb) / SR) * env(len(tb), 0.004, 0.4), 0.5)

finish()
