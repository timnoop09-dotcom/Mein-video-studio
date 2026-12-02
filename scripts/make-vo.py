"""Builds the voice-over with Kokoro TTS (neural, human-sounding), one sentence at a time
(each sentence = one scene; timings are exact per sentence). Narrator = blend of the deep "am_onyx" and the expressive "am_puck" voice.
Usage: python3 scripts/make-vo.py ep2  (reads scripts/script-ep2.json)
Writes public/audio/<ep>/vo{0..5}.wav (vo0 = intro hook) and src/timings-<ep>.json.
Requires: pip install kokoro-onnx soundfile, ffmpeg. Model files are downloaded on first run."""
import json, os, re, subprocess, sys, urllib.request
import numpy as np
from kokoro_onnx import Kokoro

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MODEL_DIR = os.environ.get("KOKORO_DIR", os.path.join(ROOT, ".voices"))
BASE = "https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/"
SR_OUT = 44100
MAX_LEN = 11.5     # max seconds of speech per clip
FPS, VO_OFFSET, TAIL = 30, 10, 18  # frames: narration starts 10 frames in, 0.6 s breathing room after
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

EP = sys.argv[1] if len(sys.argv) > 1 else "ep1"
script = json.load(open(os.path.join(ROOT, "scripts", f"script-{EP}.json")))
os.makedirs(os.path.join(ROOT, "public", "audio", EP), exist_ok=True)
timings = {"intro": None, "clips": []}
for li, line in [(0, script["intro"])] + list(enumerate(script["clips"], 1)):
    speed = SPEED
    for _ in range(5):  # speed up slightly if a line would overrun its 9 s clip
        parts, sents, pos = [], [], 0.0
        for text, pause, sp in line:
            a, sr = synth(re.sub(r"[*~]", "", text), speed * sp)
            dur = len(a) / sr
            sents.append({"text": text, "start": round(pos, 3), "end": round(pos + dur, 3)})
            parts += [a, np.zeros(int(pause * PAUSE_SCALE * sr), np.float32)]
            pos += dur + pause * PAUSE_SCALE
        if li == 0 or pos <= MAX_LEN:
            break
        speed *= pos / MAX_LEN * 1.01
    raw = f"/tmp/_line{li}.raw"
    np.clip(np.concatenate(parts), -1, 1).astype("<f4").tofile(raw)
    out = os.path.join(ROOT, "public", "audio", EP, f"vo{li}.wav")
    # light, natural mastering only: warmth, de-harsh, gentle compression, loudness
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-f", "f32le", "-ar", str(sr), "-ac", "1", "-i", raw,
                    "-af", "highpass=f=60,bass=g=3:f=120:w=0.8,equalizer=f=6500:t=q:w=2:g=-2,"
                           "acompressor=threshold=-18dB:ratio=1.8:attack=15:release=200,loudnorm=I=-15:TP=-1.5",
                    "-ar", str(SR_OUT), out], check=True)
    frames = int(np.ceil(VO_OFFSET + pos * FPS + TAIL))
    entry = {"duration": round(pos, 3), "frames": frames, "sentences": sents}
    if li == 0: timings["intro"] = entry
    else: timings["clips"].append(entry)
    print(f"vo{li}: {pos:.2f}s (speed {speed:.2f})")
json.dump(timings, open(os.path.join(ROOT, "src", f"timings-{EP}.json"), "w"), indent=1)
