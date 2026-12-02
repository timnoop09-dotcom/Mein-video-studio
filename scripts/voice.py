"""Generate the voiceover lines from src/data/script.json with Kokoro TTS.

Output:
  public/audio/vo/<id>.wav          processed (deep, gritty, roomy) voice lines
  src/data/voice-timing.json        measured durations per line (audio-first timing)

Model files are downloaded to ~/.cache/kokoro if missing
(KOKORO_DIR overrides the location).
"""
import json
import os
import subprocess
import urllib.request
from pathlib import Path

import numpy as np
import soundfile as sf
from kokoro_onnx import Kokoro

ROOT = Path(__file__).resolve().parent.parent
SCRIPT = json.loads((ROOT / "src/data/script.json").read_text())
OUT_DIR = ROOT / "public/audio/vo"
RAW_DIR = ROOT / "out/vo_raw"
MODEL_DIR = Path(os.environ.get("KOKORO_DIR", Path.home() / ".cache/kokoro"))
PAUSE_SEC = 0.42
BASE = "https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/"

# Per-style post-processing: extra filters appended to the shared voice chain.
STYLE_FX = {
    "calm": "aecho=0.8:0.55:90|160:0.25|0.15",
    "intense": "aecho=0.8:0.5:70|130:0.22|0.12",
    "power": "aecho=0.8:0.6:110|220:0.3|0.2",
    "cold": "aecho=0.8:0.6:120|240:0.28|0.18",
    "whisper": "highpass=f=140,aecho=0.8:0.7:140|300:0.35|0.25",
}


def ensure_models() -> tuple[Path, Path]:
    MODEL_DIR.mkdir(parents=True, exist_ok=True)
    paths = []
    for name in ("kokoro-v1.0.onnx", "voices-v1.0.bin"):
        p = MODEL_DIR / name
        if not p.exists():
            print(f"downloading {name} ...")
            urllib.request.urlretrieve(BASE + name, p)
        paths.append(p)
    return paths[0], paths[1]


def trim_silence(samples: np.ndarray, sr: int, thresh: float = 0.01) -> np.ndarray:
    idx = np.where(np.abs(samples) > thresh)[0]
    if len(idx) == 0:
        return samples
    pad = int(0.04 * sr)
    return samples[max(0, idx[0] - pad): min(len(samples), idx[-1] + pad)]


def main() -> None:
    model, voices = ensure_models()
    kokoro = Kokoro(str(model), str(voices))
    v = SCRIPT["voice"]
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    RAW_DIR.mkdir(parents=True, exist_ok=True)
    timing = {}

    for line in SCRIPT["lines"]:
        # "|" in the tts text marks a dramatic pause between phrases.
        parts, phrases = [], []
        sr, pos = 24000, 0
        for i, phrase in enumerate(line.get("tts", line["text"]).split("|")):
            seg, sr = kokoro.create(phrase.strip(), voice=v["name"], speed=v["speed"], lang="en-us")
            if i:
                parts.append(np.zeros(int(PAUSE_SEC * sr), dtype=np.float32))
                pos += int(PAUSE_SEC * sr)
            seg = trim_silence(seg, sr)
            parts.append(seg)
            phrases.append({"text": phrase.strip(), "t0": round(pos / sr, 3), "t1": round((pos + len(seg)) / sr, 3)})
            pos += len(seg)
        samples = np.concatenate(parts)
        raw = RAW_DIR / f"{line['id']}.wav"
        sf.write(raw, samples, sr)

        out = OUT_DIR / f"{line['id']}.wav"
        chain = ",".join([
            f"rubberband=pitch={v['pitch']}:formant=shifted",
            "highpass=f=55",
            "equalizer=f=110:t=q:w=1.0:g=4",      # chest
            "equalizer=f=2600:t=q:w=1.2:g=2.5",   # presence / rasp
            "asoftclip=type=atan:threshold=0.6",  # grit
            "acompressor=threshold=0.1:ratio=4:attack=5:release=120:makeup=2",
            STYLE_FX[line["style"]],
            f"volume={line['gain']}dB",
            "aresample=48000",
        ])
        subprocess.run(
            ["ffmpeg", "-y", "-loglevel", "error", "-i", str(raw), "-af", chain, "-ac", "1", str(out)],
            check=True,
        )
        info = sf.info(out)
        timing[line["id"]] = {"start": line["start"], "duration": round(info.duration, 3), "phrases": phrases}
        end = line["start"] + info.duration
        print(f"{line['id']}: {info.duration:5.2f}s  [{line['start']:.2f} -> {end:.2f}]  {line['text']}")

    (ROOT / "src/data/voice-timing.json").write_text(json.dumps(timing, indent=2) + "\n")


if __name__ == "__main__":
    main()
