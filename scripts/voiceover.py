"""Generate the English voiceover for the Buzzer Beater short with Kokoro TTS.

Usage: python scripts/voiceover.py <model-dir> <out-wav>
<model-dir> must contain kokoro-v1.0.onnx and voices-v1.0.bin
(https://github.com/thewh1teagle/kokoro-onnx/releases/tag/model-files-v1.0).
Each line is placed at its start time and squeezed if it would overrun its slot.
"""
import sys

import numpy as np
import soundfile as sf
from kokoro_onnx import Kokoro

VOICE = "am_michael"
SR = 24000
TOTAL = 30.0

# (start sec, latest end sec, speed, text)
LINES = [
    (0.5, 7.6, 1.0, "Four seconds left. Down by one. Everybody in this building knows who's taking the last shot."),
    (8.2, 11.4, 1.05, "He plants... and rises."),
    (12.2, 19.6, 1.0, "Watch the release. A fifty-two degree launch angle sends it high, so it drops in at a steep angle, and the rim looks bigger."),
    (20.0, 24.9, 1.05, "And the backspin keeps the ball steady through the air. Locked on line."),
    (26.35, 29.9, 1.12, "Nothing but net, at the buzzer! Chicago wins it!"),
]


def main() -> None:
    model_dir, out = sys.argv[1], sys.argv[2]
    tts = Kokoro(f"{model_dir}/kokoro-v1.0.onnx", f"{model_dir}/voices-v1.0.bin")
    track = np.zeros(int(TOTAL * SR), dtype=np.float32)
    for start, end, speed, text in LINES:
        samples, sr = tts.create(text, voice=VOICE, speed=speed, lang="en-us")
        slot = end - start
        dur = len(samples) / sr
        if dur > slot:  # re-render faster so it fits the scene
            samples, sr = tts.create(text, voice=VOICE, speed=min(1.5, speed * dur / slot * 1.02), lang="en-us")
            dur = len(samples) / sr
        print(f"{start:5.2f}s  {dur:4.2f}s / {slot:4.2f}s  {text}")
        i = int(start * SR)
        seg = samples[: max(0, len(track) - i)]
        track[i : i + len(seg)] += seg
    sf.write(out, track, SR)


if __name__ == "__main__":
    main()
