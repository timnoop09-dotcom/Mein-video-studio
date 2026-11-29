"""Synthetisiert alle Foley-Sounds (keine Musik) und mischt sie mit der Erzählstimme.
Ergebnis: public/audio/mix.wav  (48 kHz, Stereo, 30 s)
Die Zeitpunkte müssen zu src/timeline.ts passen.
"""
import json
import numpy as np
import soundfile as sf
from scipy import signal

SR = 48000
DUR = 30.0
N = int(SR * DUR)
rng = np.random.default_rng(10)

T = json.load(open("src/timeline.json"))


def t2i(t):
    return int(round(t * SR))


def env_adsr(n, a, d, s_level, r):
    """Einfache Hüllkurve, Längen in Samples (a+d+r <= n)."""
    e = np.zeros(n)
    a, d, r = int(a), int(d), int(r)
    sus = max(n - a - d - r, 0)
    e[:a] = np.linspace(0, 1, a, endpoint=False) if a else []
    e[a:a + d] = np.linspace(1, s_level, d, endpoint=False) if d else []
    e[a + d:a + d + sus] = s_level
    e[a + d + sus:a + d + sus + r] = np.linspace(s_level, 0, r) if r else []
    return e


def bp(x, lo, hi, order=2):
    sos = signal.butter(order, [lo, hi], btype="band", fs=SR, output="sos")
    return signal.sosfilt(sos, x)


def lp(x, f, order=2):
    return signal.sosfilt(signal.butter(order, f, "low", fs=SR, output="sos"), x)


def hp(x, f, order=2):
    return signal.sosfilt(signal.butter(order, f, "high", fs=SR, output="sos"), x)


def norm(x, peak=1.0):
    m = np.max(np.abs(x)) + 1e-9
    return x / m * peak


def db(v):
    return 10 ** (v / 20)


# ---------- Hall (Arena-Reverb) ----------
def make_ir(length, decay, bright=4000):
    n = int(length * SR)
    t = np.arange(n) / SR
    ir = rng.standard_normal((2, n)) * np.exp(-t / decay)
    ir = np.stack([lp(ch, bright) for ch in ir])
    ir[:, : int(0.012 * SR)] *= np.linspace(0, 1, int(0.012 * SR))
    return ir / np.sqrt(np.sum(ir**2, axis=1, keepdims=True))


IR_ARENA = make_ir(2.6, 0.75, 3500)
IR_ROOM = make_ir(0.9, 0.22, 6000)


def reverb(mono, ir, wet=0.3):
    out = np.stack([signal.fftconvolve(mono, ir[c])[: len(mono)] for c in range(2)])
    return np.stack([mono, mono]) * (1 - wet) + out * wet


# ---------- Spuren ----------
dry = np.zeros((2, N))
hall = np.zeros(N)       # Mono-Bus, der in den Arena-Hall geht
room = np.zeros(N)       # trockener, "intimer" Bus


def place(bus, x, t, gain=1.0):
    i = t2i(t)
    j = min(i + len(x), N)
    if i >= N:
        return
    bus[i:j] += x[: j - i] * gain


def place_st(x2, t, gain=1.0, pan=0.0):
    i = t2i(t)
    j = min(i + x2.shape[-1], N)
    l, r = np.sqrt((1 - pan) / 2), np.sqrt((1 + pan) / 2)
    if x2.ndim == 1:
        x2 = np.stack([x2 * l * 1.414, x2 * r * 1.414])
    dry[:, i:j] += x2[:, : j - i] * gain


# Ball-Aufprall auf Parkett
def bounce():
    n = int(0.45 * SR)
    t = np.arange(n) / SR
    f = 95 * np.exp(-t * 6) + 55          # Pitch fällt
    body = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 22)
    modes = sum(a * np.sin(2 * np.pi * fr * t) * np.exp(-t * dk)
                for fr, a, dk in [(212, .45, 30), (418, .3, 45), (760, .18, 60), (1290, .1, 80)])
    click = hp(rng.standard_normal(n), 1800) * np.exp(-t * 260) * 0.6
    ping = np.sin(2 * np.pi * 2350 * t) * np.exp(-t * 55) * 0.05  # Ballhülle
    return norm(body * 1.0 + modes + click + ping)


# Herzschlag (lub-dub)
def heartbeat(strength=1.0):
    n = int(0.75 * SR)
    t = np.arange(n) / SR

    def thump(t0, f0, amp):
        tt = np.clip(t - t0, 0, None)
        e = (tt > 0) * (1 - np.exp(-tt * 300)) * np.exp(-tt * 18)
        return amp * np.sin(2 * np.pi * (f0 * tt - 8 * tt**2)) * e

    x = thump(0.0, 52, 1.0) + thump(0.24, 44, 0.7)
    x = lp(x + 0.15 * lp(rng.standard_normal(n), 120) * np.exp(-t * 12), 160)
    return norm(np.tanh(x * 1.6)) * strength


# Atem (Ein-/Ausatmen)
def breath(dur, inhale=True):
    n = int(dur * SR)
    t = np.linspace(0, 1, n)
    noise = rng.standard_normal(n)
    if inhale:
        x = bp(noise, 700, 3800) * 0.7 + bp(noise, 2500, 6000) * 0.3
        e = np.sin(np.pi * t) ** 1.4 * (0.6 + 0.4 * t)
    else:
        x = bp(noise, 250, 1900) * 0.8 + bp(noise, 1500, 3000) * 0.2
        e = np.sin(np.pi * np.clip(t * 1.15, 0, 1)) ** 0.9 * (1 - 0.5 * t)
    # leichte Formant-Färbung
    x += 0.25 * bp(noise, 1000, 1300, 3)
    return norm(x * e)


# Turnschuh setzt auf (leiser Quietscher + Scharren)
def sneaker(squeak=True):
    n = int(0.35 * SR)
    t = np.arange(n) / SR
    scuff = bp(rng.standard_normal(n), 900, 5000) * np.exp(-t * 25) * 0.6
    thud = np.sin(2 * np.pi * 80 * t) * np.exp(-t * 40) * 0.6
    x = scuff + thud
    if squeak:
        f = 2650 + 180 * np.sin(2 * np.pi * 38 * t) + 400 * t
        sq = np.sin(2 * np.pi * np.cumsum(f) / SR)
        sq = np.tanh(sq * 2) * env_adsr(n, 0.01 * SR, 0.04 * SR, 0.5, 0.12 * SR) * 0.25
        sq[int(0.17 * SR):] = 0
        x = x + sq
    return norm(x)


# Weiches Abrollen von den Fingerspitzen
def fingertip():
    n = int(0.3 * SR)
    t = np.arange(n) / SR
    rub = bp(rng.standard_normal(n), 1500, 7000) * np.exp(-((t - 0.05) / 0.035) ** 2)
    tick = hp(rng.standard_normal(n), 3000) * np.exp(-t * 400) * 0.4
    spin = bp(rng.standard_normal(n), 400, 1200) * np.exp(-t * 18) * 0.25
    return norm(rub + tick + spin)


# Langsames Luft-Whoosh (Slow-Motion)
def whoosh(dur):
    n = int(dur * SR)
    t = np.linspace(0, 1, n)
    noise = rng.standard_normal(n)
    out = np.zeros(n)
    block = 2048
    for k in range(0, n, block):
        u = k / n
        fc = 220 + 900 * np.sin(np.pi * u) ** 1.5
        seg = noise[max(0, k - 512): k + block]
        y = bp(seg, fc * 0.6, fc * 1.6)[-min(block, n - k):]
        out[k:k + len(y)] = y
    e = np.sin(np.pi * t) ** 1.2
    # tiefes Rumpeln für Gewicht
    rumble = lp(noise, 90) * 2.5
    return norm(out * e + rumble * e * 0.4)


# Netz-Swish (nylon)
def swish():
    n = int(0.9 * SR)
    t = np.arange(n) / SR
    noise = rng.standard_normal(n)
    core = hp(noise, 2200) * (np.exp(-((t - 0.07) / 0.06) ** 2) + 0.55 * np.exp(-((t - 0.19) / 0.09) ** 2))
    grain = bp(noise, 3500, 11000) * (rng.random(n) < 0.08) * np.exp(-t * 7) * 1.4
    body = bp(noise, 500, 1800) * np.exp(-((t - 0.1) / 0.08) ** 2) * 0.5
    snap = hp(noise, 5000) * np.exp(-t * 120) * 0.5
    tail = hp(noise, 4000) * np.exp(-t * 5) * 0.12
    return norm(core + grain + body + snap + tail)


# Publikum: Murmeln / Jubel aus vielen "Stimmen"
def crowd(dur, excitement=0.5, voices=120):
    n = int(dur * SR)
    t = np.arange(n) / SR
    out = np.zeros(n)
    formants = [(730, 1090), (570, 840), (300, 870), (660, 1700), (490, 1350)]
    for v in range(voices):
        f0 = rng.uniform(95, 260) * (1 + excitement * 0.5)
        vib = 1 + 0.03 * np.sin(2 * np.pi * rng.uniform(3, 7) * t + rng.uniform(0, 6))
        drift = 1 + 0.06 * np.sin(2 * np.pi * rng.uniform(0.1, 0.6) * t + rng.uniform(0, 6))
        ph = 2 * np.pi * np.cumsum(f0 * vib * drift) / SR
        saw = signal.sawtooth(ph)
        f1, f2 = formants[v % len(formants)]
        voice = bp(saw, f1 * 0.8, f1 * 1.2) + 0.6 * bp(saw, f2 * 0.85, f2 * 1.15)
        # Silben-Hüllkurve
        rate = rng.uniform(1.0, 3.5) * (0.6 + excitement)
        amp = np.clip(np.sin(2 * np.pi * rate * t + rng.uniform(0, 6)), 0, None) ** 0.6
        amp = 0.4 + 0.6 * amp if excitement > 0.7 else amp
        out += voice * amp * rng.uniform(0.4, 1.0)
    noise = rng.standard_normal(n)
    wash = bp(noise, 300, 3500) * (0.6 + excitement)
    return norm(out / np.sqrt(voices) + wash * 0.5)


def fade(n, fin, fout):
    e = np.ones(n)
    fi, fo = int(fin * SR), int(fout * SR)
    if fi:
        e[:fi] = np.linspace(0, 1, fi) ** 2
    if fo:
        e[-fo:] = np.linspace(1, 0, fo) ** 2
    return e


# ---------- Arrangement ----------
# 1) Angespannte Arena (0 s bis ~11 s ausgeblendet -> Stille)
amb_len = T["quietEnd"] + 0.5
amb = crowd(amb_len, 0.45, 90)
ta = np.arange(len(amb)) / SR
amb_env = np.interp(ta, [0, 0.5, T["quietStart"], T["quietEnd"]], [0.0, 1, 1, 0.0]) ** 1.6
# "Statisches Rauschen": Höhen verschwinden zuerst (wie ein Tiefpass, der zugeht)
amb_dark = lp(amb, 600)
mixk = np.interp(ta, [0, T["quietStart"], T["quietEnd"]], [0, 0, 1])
amb = amb * (1 - mixk) + amb_dark * mixk
place(hall, amb * amb_env, 0.0, db(-17))

# Pfiffe / Rufe im Publikum am Anfang
for tt in [1.4, 3.1, 4.6, 6.2]:
    n = int(0.5 * SR)
    t = np.arange(n) / SR
    f = rng.uniform(1600, 2400) + 400 * np.sin(2 * np.pi * 3 * t)
    wh = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * t / 0.5) ** 2
    place(hall, wh, tt, db(-36))

# 2) Schritte zur Linie + Turnschuh setzt auf
for k, tt in enumerate(T["steps"]):
    place(room, sneaker(squeak=False), tt, db(-26 + k))
place(room, sneaker(True), T["sneakerSet"], db(-20))
place(room, sneaker(True), T["sneakerSet2"], db(-22))

# 3) Herzschlag – wird lauter, wenn die Halle still wird
hb_t = T["heartStart"]
k = 0
while hb_t < T["release"] + 4.0:
    u = (hb_t - T["heartStart"]) / (T["release"] - T["heartStart"])
    vol = np.interp(hb_t, [T["heartStart"], T["quietEnd"], T["release"], T["release"] + 4], [-30, -13, -10, -16])
    place_st(heartbeat(), hb_t, db(vol))
    bpm = np.interp(hb_t, [T["heartStart"], T["release"], T["release"] + 4], [78, 60, 34])
    hb_t += 60.0 / bpm
    k += 1

# 4) Zwei Dribblings
for tt in T["bounces"]:
    place(room, bounce(), tt, db(-6))
    place(hall, bounce(), tt, db(-22))

# 5) Atmung
place_st(breath(T["inhale"][1] - T["inhale"][0], True), T["inhale"][0], db(-21))
place_st(breath(T["exhale"][1] - T["exhale"][0], False), T["exhale"][0], db(-19))
# ruhiger Atem früher im Close-up
place_st(breath(1.6, True), 4.1, db(-28))
place_st(breath(1.9, False), 5.9, db(-28))

# 6) Wurf
place(room, sneaker(False), T["kneeBend"] + 0.05, db(-28))
place(room, fingertip(), T["release"] - 0.04, db(-14))
wl = T["swish"] - T["release"]
place_st(whoosh(wl + 0.3), T["release"], db(-17))

# 7) Swish
place(room, swish(), T["swish"], db(-5))
place(hall, swish(), T["swish"], db(-16))

# 8) Explodierender Jubel
roar_len = DUR - T["roar"]
roar = crowd(roar_len, 1.0, 160)
tr = np.arange(len(roar)) / SR
roar_env = np.interp(tr, [0, 0.12, 0.6, roar_len - 1.2, roar_len], [0, 0.75, 1.0, 0.95, 0.0])
place(hall, roar * roar_env, T["roar"], db(+3))
# Bass-"Druckwelle" beim Einsetzen
n = int(1.6 * SR)
tb = np.arange(n) / SR
boom = lp(rng.standard_normal(n), 70) * np.exp(-tb * 2.2) * 3 + np.sin(2 * np.pi * 42 * tb) * np.exp(-tb * 3)
place(hall, norm(boom), T["roar"], db(-4))
# Klatschen
for _ in range(500):
    tt = T["roar"] + 0.25 + rng.random() * (roar_len - 1.5)
    n = int(0.05 * SR)
    c = bp(rng.standard_normal(n), 900, 4000) * np.exp(-np.arange(n) / SR * 120)
    place(hall, c, tt, db(-32))

# ---------- Erzähler ----------
voice = np.zeros(N)


def deepen(v, sr):
    # ~ -1 Halbton tiefer (und minimal ruhiger) pro Clip, damit die Einsätze stimmen
    return signal.resample_poly(v, int(SR * 1.06), sr)


for i, key in enumerate(["N0", "N1", "N2"]):
    v, sr = sf.read(f"public/audio/narr_{i}.wav")
    place(voice, deepen(v, sr), T[key])
v3, sr = sf.read("public/audio/narr_3.wav")
cut = int(0.94 * sr)
place(voice, deepen(v3[:cut], sr), T["N3a"])
place(voice, deepen(v3[cut:], sr), T["N3b"])
warm = voice + 0.35 * lp(voice, 220)
warm = np.tanh(norm(warm) * 1.8) / np.tanh(1.8)
voice_st = reverb(warm, IR_ROOM, 0.08)

# ---------- Master ----------
mix = dry.copy()
mix += reverb(room, IR_ROOM, 0.18)
mix += reverb(hall, IR_ARENA, 0.55)
mix += voice_st * db(-3)
mix = hp(mix, 25)
# sanfter Limiter: Pegel so wählen, dass die Stimme bei ~-1 dBFS liegt, Jubel wird weich begrenzt
vpeak = np.max(np.abs(voice_st)) * db(-3)
mix = mix / vpeak * db(-3.0)
mix = np.tanh(mix * 1.1) / np.tanh(1.1)
peak = np.max(np.abs(mix))
mix = mix / max(peak, 1.0) * db(-1.0)
sf.write("public/audio/mix.wav", mix.T.astype(np.float32), SR, subtype="PCM_16")
print("ok, peak before norm", round(float(peak), 3))
