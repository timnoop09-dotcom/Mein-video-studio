import soundfile as sf, json
from kokoro_onnx import Kokoro
k = Kokoro("kokoro.onnx", "voices.bin")
lines = [
 (0.5,  "Four seconds left. Chicago's number ten, with the ball."),
 (3.9,  "He sells the drive, hard to the rim!"),
 (5.6,  "Now watch the feet. Plant... shift the weight..."),
 (9.8,  "and step back! Behind the arc."),
 (13.3, "The defender is still sliding. That's daylight. Two full meters of it."),
 (17.9, "He rises... high release..."),
 (20.3, "Right over the outstretched hand..."),
 (24.1, "Bang! Splash!"),
 (26.2, "Cold blooded. Just a little grin on the way back."),
]
out = []
for i, (t, txt) in enumerate(lines):
    s, sr = k.create(txt, voice="am_michael", speed=1.05, lang="en-us")
    sf.write(f"l{i}.wav", s, sr)
    out.append((t, len(s)/sr, txt))
for t, d, txt in out: print(f"{t:5.1f} -> {t+d:5.1f}  {txt}")
json.dump(out, open("lines.json","w"))
