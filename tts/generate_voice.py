"""Kokoro-onnx voiceover: one clip per scene, joined with scripted pauses.
Writes public/voiceover.wav and src/timing.json (scene start/end in seconds)."""
import json, sys, pathlib
import numpy as np, soundfile as sf
from kokoro_onnx import Kokoro

root = pathlib.Path(__file__).resolve().parent.parent
model_dir = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else root)
cfg = json.loads((root / "tts/script.json").read_text())
v = cfg["voice"]
k = Kokoro(str(model_dir / "kokoro-v1.0.onnx"), str(model_dir / "voices-v1.0.bin"))

def trim(a, sr, thr=0.01):
    idx = np.where(np.abs(a) > thr)[0]
    if len(idx) == 0: return a
    s = max(idx[0] - int(0.03 * sr), 0); e = min(idx[-1] + int(0.08 * sr), len(a))
    return a[s:e]

out, t, timing, sr = [], cfg["lead_in"], [], 24000
out.append(np.zeros(int(t * sr), dtype=np.float32))
for sc in cfg["scenes"]:
    audio, sr = k.create(sc["text"], voice=v["voice"], speed=v["speed"], lang=v["lang"])
    audio = trim(audio.astype(np.float32), sr)
    start = t; t += len(audio) / sr; speech_end = t
    out.append(audio)
    gap = sc["pause_after"]; out.append(np.zeros(int(gap * sr), dtype=np.float32)); t += gap
    timing.append({**sc, "start": round(start, 3), "speechEnd": round(speech_end, 3), "end": round(t, 3)})
full = np.concatenate(out); full = full / (np.abs(full).max() + 1e-9) * 0.89
sf.write(root / "public/voiceover.wav", full, sr)
(root / "src").mkdir(exist_ok=True)
(root / "src/timing.json").write_text(json.dumps({"total": round(t, 3), "scenes": timing}, indent=1))
for s in timing: print(f'{s["start"]:6.2f}-{s["end"]:6.2f}  {s["text"]}')
print("total", round(t, 2))
