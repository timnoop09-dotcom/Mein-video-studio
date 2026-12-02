"""Builds the voice-over with Piper TTS (voice en-us-ryan-high), one caption chunk at a time,
so caption timings are exact. Writes public/audio/vo{0..5}.wav (vo0 = intro hook) and src/vo-timings.json.
Requires: pip install piper-tts, ffmpeg."""
import json, os, subprocess, tarfile, urllib.request, wave
import numpy as np

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
VOICE_DIR = os.environ.get("VOICE_DIR", os.path.join(ROOT, ".voices"))
MODEL = os.path.join(VOICE_DIR, "en-us-ryan-high.onnx")
URL = "https://github.com/rhasspy/piper/releases/download/v0.0.2/voice-en-us-ryan-high.tar.gz"
SR = 44100
MAX_LEN = 8.5  # seconds of speech per 9 s clip
# Deeper, warmer narrator: drop pitch + formants a little (bigger chest voice), then pitch only
# with formants preserved (keeps it sounding human), tame the digital top end, add body.
FILTER = ("asetrate=22050*0.94,aresample=44100,atempo=1.0638,"
          "rubberband=pitch=0.87:formant=preserved:transients=smooth,"
          "highpass=f=55,bass=g=5:f=110:w=0.8,equalizer=f=320:t=q:w=1.2:g=-2,"
          "equalizer=f=2800:t=q:w=1.5:g=2,lowpass=f=9500")
PIPER_ARGS = ["--noise_scale", "0.8", "--noise_w", "0.95", "--length_scale", "1.06"]

if not os.path.exists(MODEL):
    os.makedirs(VOICE_DIR, exist_ok=True)
    tgz = os.path.join(VOICE_DIR, "v.tar.gz")
    urllib.request.urlretrieve(URL, tgz)
    tarfile.open(tgz).extractall(VOICE_DIR); os.remove(tgz)

def synth(text):
    subprocess.run(["piper", "-m", MODEL, *PIPER_ARGS, "-f", "/tmp/_chunk.wav"], input=text.encode(),
                   check=True, capture_output=True)
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", "/tmp/_chunk.wav", "-af", FILTER,
                    "-ac", "1", "-ar", str(SR), "-f", "s16le", "/tmp/_chunk.raw"], check=True)
    a = np.fromfile("/tmp/_chunk.raw", dtype="<i2").astype(np.float32) / 32768
    # trim leading/trailing silence
    idx = np.where(np.abs(a) > 0.01)[0]
    return a[max(0, idx[0] - 400): idx[-1] + 1500] if len(idx) else a

script = json.load(open(os.path.join(ROOT, "scripts", "script.json")))
timings = {"intro": None, "clips": []}
for li, line in [(0, script["intro"])] + list(enumerate(script["clips"], 1)):
    parts, chunks, pos = [], [], 0.0
    for text, pause in line:
        a = synth(text.replace("...", ","))
        chunks.append({"text": text, "start": round(pos, 3), "end": round(pos + len(a) / SR, 3)})
        parts += [a, np.zeros(int(pause * SR), np.float32)]
        pos += len(a) / SR + pause
    audio = np.concatenate(parts)
    # each clip is 9 s: squeeze lines that would run too long (exact, timings scaled too)
    speed = 1.0 if li == 0 else max(1.0, pos / MAX_LEN)
    for c in chunks:
        c["start"] = round(c["start"] / speed, 3); c["end"] = round(c["end"] / speed, 3)
    pos /= speed
    raw = f"/tmp/_line{li}.raw"
    (np.clip(audio, -1, 1) * 32767).astype("<i2").tofile(raw)
    out = os.path.join(ROOT, "public", "audio", f"vo{li}.wav")
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-f", "s16le", "-ar", str(SR), "-ac", "1",
                    "-i", raw, "-af", f"atempo={speed:.4f},acompressor=threshold=-20dB:ratio=3,loudnorm=I=-15:TP=-1.5",
                    "-ar", str(SR), out], check=True)
    entry = {"duration": round(pos, 3), "chunks": chunks}
    if li == 0: timings["intro"] = entry
    else: timings["clips"].append(entry)
    print(f"vo{li}: {pos:.2f}s")
json.dump(timings, open(os.path.join(ROOT, "src", "vo-timings.json"), "w"), indent=1)
