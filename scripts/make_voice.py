"""Generate the voiceover (Kokoro neural TTS, offline) + ambience and write public/timing.json.
Usage: python3 scripts/make_voice.py   (KOKORO_DIR must contain kokoro-v1.0.onnx + voices-v1.0.bin)"""
import json, os, re, subprocess, numpy as np, soundfile as sf
from kokoro_onnx import Kokoro

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
KDIR = os.environ.get("KOKORO_DIR", os.path.join(ROOT, ".kokoro"))
script = json.load(open(os.path.join(ROOT, "src/script.json")))
k = Kokoro(os.path.join(KDIR, "kokoro-v1.0.onnx"), os.path.join(KDIR, "voices-v1.0.bin"))
SR = 24000

def trim(a, thr=0.004):
    idx = np.where(np.abs(a) > thr)[0]
    return a[max(0, idx[0] - 240): idx[-1] + 1200] if len(idx) else a

out, t, timing = [], 0.0, []
out.append(np.zeros(int(script["leadIn"] * SR), dtype=np.float32)); t = script["leadIn"]
for s in script["sentences"]:
    a, sr = k.create(s.get("speak", s["text"]), voice=script["voice"], speed=s["speed"], lang="en-us")
    a = trim(a.astype(np.float32)); d = len(a) / SR
    # estimated start of highlight word (character-proportional within the spoken sentence)
    txt = s["text"]; pos = txt.lower().find(s["highlight"].lower())
    hl = t + d * max(0.0, (pos - 2) / len(txt))
    timing.append({"id": s["id"], "start": round(t, 3), "speechEnd": round(t + d, 3), "highlightAt": round(hl, 3)})
    out.append(a); t += d
    gap = np.zeros(int(s["pauseAfter"] * SR), dtype=np.float32); out.append(gap); t += s["pauseAfter"]
out.append(np.zeros(int(script["tail"] * SR), dtype=np.float32)); t += script["tail"]
voice = np.concatenate(out); voice /= max(1e-6, np.abs(voice).max()) / 0.9
tmp = os.path.join(ROOT, "public/voice_dry.wav"); sf.write(tmp, voice, SR)
for i, x in enumerate(timing):
    x["end"] = round(timing[i + 1]["start"] if i + 1 < len(timing) else t, 3)
json.dump({"total": round(t, 3), "scenes": timing}, open(os.path.join(ROOT, "public/timing.json"), "w"), indent=1)

# Mix: intimate voice (subtle room reverb) over a low drone, faint hiss and a slow heartbeat-like sub pulse.
dur = f"{t:.3f}"
fc = ("[0:a]aresample=48000,highpass=f=70,acompressor=threshold=-20dB:ratio=3:attack=5:release=120,"
      "aecho=0.8:0.5:60|110:0.18|0.10,volume=1.0[v];"
      "[1:a]volume=0.05[d1];[2:a]volume=0.035[d2];[3:a]lowpass=f=900,volume=0.012[n];"
      "[4:a]volume='0.10*(0.5+0.5*sin(2*PI*t*0.92))^24':eval=frame,lowpass=f=120[hb];"
      "[d1][d2][n][hb]amix=inputs=4:normalize=0,afade=t=in:d=2,afade=t=out:st=%f:d=2.5[bed];"
      "[v][bed]amix=inputs=2:normalize=0,loudnorm=I=-16:TP=-1.5:LRA=11,aresample=48000[out]") % (t - 2.5)
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", tmp,
    "-f", "lavfi", "-t", dur, "-i", "sine=f=55:sample_rate=48000",
    "-f", "lavfi", "-t", dur, "-i", "sine=f=82.4:sample_rate=48000",
    "-f", "lavfi", "-t", dur, "-i", "anoisesrc=c=brown:a=0.5:r=48000",
    "-f", "lavfi", "-t", dur, "-i", "sine=f=48:sample_rate=48000",
    "-filter_complex", fc, "-map", "[out]", "-ac", "2", os.path.join(ROOT, "public/voice.wav")], check=True)
os.remove(tmp)
print(json.dumps({"total": t, "scenes": [(x["id"], x["start"], x["end"]) for x in timing]}, indent=0))
