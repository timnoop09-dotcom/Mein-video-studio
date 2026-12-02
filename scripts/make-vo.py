"""Builds the voice-over with Kokoro TTS (neural, human-sounding), one caption chunk at a time
so caption timings are exact. Narrator = blend of the deep "am_onyx" and the expressive "am_puck" voice.
Writes public/audio/vo{0..5}.wav (vo0 = intro hook) and src/vo-timings.json.
Requires: pip install kokoro-onnx soundfile, ffmpeg. Model files are downloaded on first run."""
import json, os, subprocess, urllib.request
import numpy as np
from kokoro_onnx import Kokoro

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MODEL_DIR = os.environ.get("KOKORO_DIR", os.path.join(ROOT, ".voices"))
BASE = "https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/"
SR_OUT = 44100
MAX_LEN = 8.5      # seconds of speech per 9 s clip
VOICE_MIX = {"am_onyx": 0.45, "am_puck": 0.55}  # deep + expressive (measured ~99 Hz, ~3.2 st pitch range)
SPEED = 1.0
PAUSE_SCALE = 0.8  # Kokoro already breathes at phrase ends; keep extra pauses short

os.makedirs(MODEL_DIR, exist_ok=True)
for f in ("kokoro-v1.0.onnx", "voices-v1.0.bin"):
    if not os.path.exists(os.path.join(MODEL_DIR, f)):
        urllib.request.urlretrieve(BASE + f, os.path.join(MODEL_DIR, f))
tts = Kokoro(os.path.join(MODEL_DIR, "kokoro-v1.0.onnx"), os.path.join(MODEL_DIR, "voices-v1.0.bin"))
style = sum(tts.get_voice_style(v) * w for v, w in VOICE_MIX.items())

def synth(text, speed):
    a, sr = tts.create(text, voice=style, speed=speed, lang="en-us")
    a = a.astype(np.float32)
    idx = np.where(np.abs(a) > 0.01)[0]
    a = a[max(0, idx[0] - int(0.01 * sr)): idx[-1] + int(0.03 * sr)] if len(idx) else a
    return a, sr

script = json.load(open(os.path.join(ROOT, "scripts", "script.json")))
timings = {"intro": None, "clips": []}
for li, line in [(0, script["intro"])] + list(enumerate(script["clips"], 1)):
    # group caption chunks into sentences (spoken whole => natural intonation)
    groups, cur = [], []
    for ch in line:
        cur.append(ch)
        if ch[0].rstrip().endswith((".", "!", "?")):
            groups.append(cur); cur = []
    if cur: groups.append(cur)
    speed = SPEED
    for _ in range(5):  # speed up slightly if a line would overrun its 9 s clip
        parts, chunks, pos = [], [], 0.0
        for g in groups:
            gspeed = speed * (g[0][2] if len(g[0]) > 2 else 1.0)
            a, sr = synth(" ".join(c[0] for c in g), gspeed)
            dur = len(a) / sr
            weights = np.array([len(c[0]) + 6 * c[0].count("...") + 4 for c in g], float)
            edges = np.concatenate([[0], np.cumsum(weights) / weights.sum()]) * dur
            for c, s0, s1 in zip(g, edges[:-1], edges[1:]):
                chunks.append({"text": c[0], "start": round(pos + s0, 3), "end": round(pos + s1, 3)})
            pause = g[-1][1] * PAUSE_SCALE
            parts += [a, np.zeros(int(pause * sr), np.float32)]
            pos += dur + pause
        if li == 0 or pos <= MAX_LEN:
            break
        speed *= pos / MAX_LEN * 1.01
    raw = f"/tmp/_line{li}.raw"
    np.clip(np.concatenate(parts), -1, 1).astype("<f4").tofile(raw)
    out = os.path.join(ROOT, "public", "audio", f"vo{li}.wav")
    # light, natural mastering only: warmth, de-harsh, gentle compression, loudness
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-f", "f32le", "-ar", str(sr), "-ac", "1", "-i", raw,
                    "-af", "highpass=f=60,bass=g=3:f=120:w=0.8,equalizer=f=6500:t=q:w=2:g=-2,"
                           "acompressor=threshold=-18dB:ratio=1.8:attack=15:release=200,loudnorm=I=-15:TP=-1.5",
                    "-ar", str(SR_OUT), out], check=True)
    entry = {"duration": round(pos, 3), "chunks": chunks}
    if li == 0: timings["intro"] = entry
    else: timings["clips"].append(entry)
    print(f"vo{li}: {pos:.2f}s (speed {speed:.2f})")
json.dump(timings, open(os.path.join(ROOT, "src", "vo-timings.json"), "w"), indent=1)
