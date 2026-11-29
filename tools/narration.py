"""Generate narrator voiceover lines with Kokoro TTS (offline, neural).
Usage: python3 tools/narration.py <model_dir> <out_dir>
Writes line_XX.wav files plus timing.json (durations in seconds)."""
import json, sys, os
import soundfile as sf
from kokoro_onnx import Kokoro

LINES = [
    "Slam Dunk... versus Bicycle Kick.",
    "Both iconic. Both incredibly difficult.",
    "The Dunk requires raw vertical power, and precise downward force at the apex of the jump.",
    "The Bicycle Kick demands complex backward rotation, perfect eye-foot coordination while inverted, and flawless mid-air balance.",
    "While the Dunk is a test of controlled power above the rim, the Fahl-rook-tsee-er is arguably a harder feat of gymnastics, and coordination mid-flight.",
    "Which one is truly tougher?",
    "That... remains open for debate.",
]

model_dir, out_dir = sys.argv[1], sys.argv[2]
voice = os.environ.get("VOICE", "am_michael")
os.makedirs(out_dir, exist_ok=True)
k = Kokoro(os.path.join(model_dir, "kokoro-v1.0.onnx"), os.path.join(model_dir, "voices-v1.0.bin"))
timing = []
for i, line in enumerate(LINES):
    samples, sr = k.create(line, voice=voice, speed=float(os.environ.get("SPEED", "1.0")), lang="en-us")
    path = os.path.join(out_dir, f"line_{i:02d}.wav")
    sf.write(path, samples, sr)
    timing.append({"i": i, "text": line, "dur": len(samples) / sr})
    print(i, round(len(samples) / sr, 2), line)
json.dump(timing, open(os.path.join(out_dir, "timing.json"), "w"), indent=1)
