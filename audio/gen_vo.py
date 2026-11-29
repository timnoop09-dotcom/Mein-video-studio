import soundfile as sf, sys
from kokoro_onnx import Kokoro
k=Kokoro("kokoro.onnx","voices.bin")
lines=["Final second. Tie game.",
"Ten thousand people screaming —",
"yet inside his mind, everything goes dead silent.",
"This is the flow state.",
"His brain filters out every distraction, locks onto a single target, and makes time feel like it's slowing down.",
"No more overthinking.",
"Just muscle memory, breath, and that glowing rim.",
"When the mind lets go completely, the body hits the shot on its own."]
voice=sys.argv[1]; speed=float(sys.argv[2])
for i,l in enumerate(lines):
    s,sr=k.create(l,voice=voice,speed=speed,lang="en-us")
    sf.write(f"out/{voice}_{i}.wav",s,sr); print(i,round(len(s)/sr,2))
