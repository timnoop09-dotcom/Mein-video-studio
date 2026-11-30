"""Generate narrator + coach voice lines with Kokoro (offline neural TTS).
Usage: python3 scripts/voice.py <model_dir> <out_dir>"""
import sys, json, numpy as np, soundfile as sf
from kokoro_onnx import Kokoro

model_dir, out_dir = sys.argv[1], sys.argv[2]
k = Kokoro(f"{model_dir}/kokoro-v1.0.onnx", f"{model_dir}/voices-v1.0.bin")
NARR, COACH = "am_michael", "am_fenrir"
LINES = [
    ("n01", NARR, "Tomorrow night... the biggest game of their lives begins.", 0.88),
    ("n02", NARR, "The N B A Finals.", 0.85),
    ("n03", NARR, "Five players. One dream. One championship.", 0.9),
    ("n04", NARR, "But tonight... something went terribly wrong.", 0.88),
    ("n05", NARR, "Someone leaked the team's secret game plan to their biggest rivals.", 0.98),
    ("n06", NARR, "The coach knows the information could only have come from one of these five players.", 1.02),
    ("n07", NARR, "He looks at them and says:", 0.95),
    ("c01", COACH, "One of you... betrayed this team.", 0.82),
    ("n08", NARR, "Nobody speaks. Nobody moves.", 0.9),
    ("n09", NARR, "But one of them is hiding a secret.", 0.9),
    ("n10", NARR, "Who is the traitor?", 0.85),
    ("n11", NARR, "You decide.", 0.8),
]
meta = {}
for name, voice, text, speed in LINES:
    s, sr = k.create(text, voice=voice, speed=speed, lang="en-us")
    s = np.asarray(s, dtype=np.float32)
    # trim leading/trailing silence
    idx = np.where(np.abs(s) > 0.01)[0]
    s = s[max(idx[0] - 600, 0): idx[-1] + 2400]
    sf.write(f"{out_dir}/{name}_raw.wav", s, sr)
    meta[name] = round(len(s) / sr, 3)
    print(name, meta[name])
json.dump(meta, open(f"{out_dir}/raw_durations.json", "w"), indent=1)
