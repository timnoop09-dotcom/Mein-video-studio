"""Voice-over: Kokoro neural TTS, natural and unprocessed.

In script.json "say" lines carry phrase marks: "[w]Oh no...|[L]They found me!".
The sentence is synthesised in one take (natural intonation, no voice effects); the marks only
set the pace and a soft loudness curve, so the voice gets quieter or louder inside a sentence.
Model files (kokoro-v1.0.onnx, voices-v1.0.bin from github.com/thewh1teagle/kokoro-onnx releases)
are expected in $KOKORO_DIR.
"""
import json, os, re, sys
import numpy as np, soundfile as sf
from kokoro_onnx import Kokoro

ROOT = os.path.dirname(os.path.abspath(__file__))
KD = os.environ.get("KOKORO_DIR", "/tmp/claude-0/kokoro")
VOICE = sys.argv[1] if len(sys.argv) > 1 else "am_michael"
SCRIPT_PATH = os.path.join(ROOT, sys.argv[2] if len(sys.argv) > 2 else "script.json")
OUT_DIR = os.path.join(ROOT, sys.argv[3] if len(sys.argv) > 3 else "assets/voice")
os.makedirs(OUT_DIR, exist_ok=True)
SR = 24000
k = Kokoro(os.path.join(KD, "kokoro.onnx"), os.path.join(KD, "voices.bin"))
rng = np.random.default_rng(1)

# Natural delivery: no voice effects. Each sentence is spoken in ONE take (natural intonation);
# the [code] marks only set pace and a gentle loudness curve (quiet <-> loud) across the sentence.
# code -> (speed, loudness)
STYLE = {
    "t": (0.92, 0.75), "s": (0.89, 0.68), "u": (0.92, 0.62), "w": (0.91, 0.46), "q": (0.88, 0.32),
    "r": (0.94, 0.60), "f": (1.03, 0.88), "fw": (0.96, 0.50), "L": (1.05, 1.12), "P": (1.08, 1.25),
    "radio": (0.95, 0.85),
}
RADIO_VOICE = "af_heart"     # the woman on the radio (band-limited later in audio.py)

info = []
for i, line in enumerate(json.load(open(SCRIPT_PATH))):
    parts = [(m.group(1), m.group(2).strip()) for m in re.finditer(r"\[(\w+)\]([^|]+)", line["say"])]
    if not parts:                          # silent scene (e.g. the end card)
        sf.write(os.path.join(OUT_DIR, f"s{i:02d}.wav"), np.zeros(int(1.5 * SR), np.float32), SR)
        info.append({"dur": 1.5, "key_t": 0.5, "silent": True})
        print(i, "silent", flush=True)
        continue
    text = " ".join(p for _, p in parts)
    voice = line.get("voice") or (RADIO_VOICE if line.get("radio") else VOICE)
    speed = sum(STYLE[c][0] * len(p) for c, p in parts) / len(text.replace(" ", "")) 
    y, _ = k.create(text, voice=voice, speed=speed, lang="en-us")
    y = y.astype(np.float64)
    env = np.convolve(np.abs(y), np.ones(480) / 480, "same")
    on = np.where(env > 0.05 * env.max())[0]
    s0, s1 = on[0], on[-1]
    # loudness curve: each phrase gets its level, crossfaded softly at the phrase boundary
    g = np.ones(len(y)) * STYLE[parts[0][0]][1]
    pos = 0
    for c, p in parts:
        a_ = s0 + int((s1 - s0) * pos / len(text)); pos += len(p) + 1
        g[a_:] = STYLE[c][1]
    g = np.convolve(np.pad(g, 2400, mode="edge"), np.ones(4800) / 4800, "same")[2400:-2400]
    y = y / (np.abs(y).max() + 1e-9) * 0.85 * g
    pad = np.zeros(int(0.25 * SR))
    y = np.concatenate([pad, y, pad])
    key = line.get("say_key", line["key"]).lower()
    kp = text.lower().find(key)
    frac = (kp + 0.3 * len(key)) / len(text) if kp >= 0 else 0.8
    key_t = (len(pad) + s0 + frac * (s1 - s0)) / SR
    sf.write(os.path.join(OUT_DIR, f"s{i:02d}.wav"), np.clip(y, -1, 1).astype(np.float32), SR)
    info.append({"dur": round(len(y) / SR, 3), "key_t": round(key_t, 3), "radio": bool(line.get("radio"))})
    print(i, "+".join(c for c, _ in parts), info[-1], flush=True)
json.dump(info, open(os.path.join(OUT_DIR, "durations.json"), "w"))
