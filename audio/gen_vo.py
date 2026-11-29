"""Generates the narrator lines with Kokoro TTS (kokoro-onnx).

Needs kokoro-v1.0.onnx + voices-v1.0.bin from
https://github.com/thewh1teagle/kokoro-onnx/releases (model-files-v1.0).
Usage: python3 audio/gen_vo.py <kokoro.onnx> <voices.bin>  ->  audio/vo/line_<i>.wav

To sound more human than a single stock voice:
- blends two of Kokoro's most natural male voices (calm, deep documentary tone),
- speaks each line as short phrases with real pauses between them,
- uses a slightly slower, per-line pace, sped up only when a line must fit its slot.
"""
import sys
from pathlib import Path

import numpy as np
import soundfile as sf
from kokoro_onnx import Kokoro

OUT = Path(__file__).resolve().parent / "vo"
OUT.mkdir(exist_ok=True)

# (phrases, pause after each phrase in s, preferred speed, max length in s = slot in the video)
LINES = [
    (["Final second.", "Tie game."], [0.42], 0.9, 2.4),
    (["Ten thousand people, screaming..."], [], 0.92, 2.5),
    (["Yet inside his mind,", "everything goes dead silent."], [0.32], 0.9, 3.85),
    (["This is the flow state."], [], 0.86, 2.2),
    (["His brain filters out every distraction,", "locks onto a single target,", "and makes time feel like it's slowing down."], [0.22, 0.2], 0.95, 6.85),
    (["No more overthinking."], [], 0.88, 2.0),
    (["Just muscle memory,", "breath,", "and that glowing rim."], [0.18, 0.26], 0.9, 3.45),
    (["When the mind lets go completely,", "the body hits the shot on its own."], [0.3], 0.9, 4.6),
]


def trim(x, sr, thr=0.012):
    idx = np.where(np.abs(x) > thr)[0]
    if len(idx) == 0:
        return x
    a = max(0, idx[0] - int(0.02 * sr))
    b = min(len(x), idx[-1] + int(0.06 * sr))
    return x[a:b]


def main(model, voices):
    k = Kokoro(model, voices)
    style = 0.6 * k.get_voice_style("am_michael") + 0.4 * k.get_voice_style("am_fenrir")
    for i, (phrases, pauses, speed, max_len) in enumerate(LINES):
        sp = speed
        while True:
            parts = []
            for j, ph in enumerate(phrases):
                audio, sr = k.create(ph, voice=style, speed=sp, lang="en-us")
                parts.append(trim(audio, sr))
                if j < len(pauses):
                    parts.append(np.zeros(int(pauses[j] * sr)))
            line = np.concatenate(parts)
            if len(line) / sr <= max_len or sp > 1.25:
                break
            sp += 0.03
        sf.write(OUT / f"line_{i}.wav", line, sr)
        print(f"line {i}: {len(line) / sr:.2f}s (speed {sp:.2f})")


if __name__ == "__main__":
    main(*sys.argv[1:3])
