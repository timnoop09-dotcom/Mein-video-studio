"""Generate the voiceover lines from src/data/script.json with Kokoro TTS.

Each sentence is synthesised in one pass (punctuation such as "..." and ","
creates the natural pauses), with no pitch shifting, so the voice keeps its
human prosody. Phrase timestamps for the on-screen word sync are found by
detecting those pauses in the audio.

Output:
  public/audio/vo/<id>.wav          voice lines (light EQ, compression, room)
  src/data/voice-timing.json        durations + phrase timestamps (audio-first timing)

Model files are downloaded to ~/.cache/kokoro if missing (KOKORO_DIR overrides).
"""
import json
import os
import re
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
BASE = "https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/"

# Per-style finishing: a subtle room, a bit more space for the big lines.
STYLE_FX = {
    "calm": "aecho=0.9:0.5:35|70:0.12|0.06",
    "intense": "aecho=0.9:0.5:30|60:0.1|0.05",
    "power": "aecho=0.9:0.55:60|120:0.16|0.08",
    "cold": "aecho=0.9:0.55:60|120:0.14|0.08",
    "whisper": "aecho=0.9:0.6:80|160:0.2|0.12",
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


def trim(samples: np.ndarray, sr: int, thresh: float = 0.01) -> np.ndarray:
    idx = np.where(np.abs(samples) > thresh)[0]
    if len(idx) == 0:
        return samples
    pad = int(0.05 * sr)
    return samples[max(0, idx[0] - pad): min(len(samples), idx[-1] + pad)]


def phrases_of(text: str) -> list[str]:
    parts = re.split(r"(?<=[,.?!…])\s+", text.replace("...", "…"))
    return [p.replace("…", "...").strip() for p in parts if p.strip()]


def find_phrases(samples: np.ndarray, sr: int, texts: list[str]) -> list[dict]:
    """Split the audio at its N-1 longest pauses (N = punctuation phrases)."""
    hop = int(0.01 * sr)
    rms = np.array([np.sqrt((samples[i:i + hop] ** 2).mean()) for i in range(0, len(samples) - hop, hop)])
    quiet = rms < max(0.008, rms.max() * 0.06)
    runs, start = [], None
    for i, q in enumerate(quiet):
        if q and start is None:
            start = i
        if not q and start is not None:
            if start > 0 and i - start >= 8:  # >= 80 ms inside the line
                runs.append((i - start, start, i))
            start = None
    n = len(texts)
    cuts = sorted(sorted(runs, reverse=True)[: n - 1], key=lambda r: r[1])
    dur = len(samples) / sr
    if len(cuts) != n - 1:  # fallback: proportional to text length
        total = sum(len(t) for t in texts)
        out, acc = [], 0.0
        for t in texts:
            out.append({"text": t, "t0": round(acc, 3), "t1": round(acc + dur * len(t) / total, 3)})
            acc += dur * len(t) / total
        return out
    bounds = [(0.0, None)]
    out = []
    t0 = 0.05
    for (_, a, b), text in zip(cuts, texts):
        out.append({"text": text, "t0": round(t0, 3), "t1": round(a * hop / sr, 3)})
        t0 = b * hop / sr
    out.append({"text": texts[-1], "t0": round(t0, 3), "t1": round(dur - 0.05, 3)})
    del bounds
    return out


def main() -> None:
    model, voices = ensure_models()
    kokoro = Kokoro(str(model), str(voices))
    v = SCRIPT["voice"]
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    RAW_DIR.mkdir(parents=True, exist_ok=True)
    timing = {}

    for line in SCRIPT["lines"]:
        tts = line.get("tts", line["text"])
        samples, sr = kokoro.create(tts, voice=v["name"], speed=line.get("speed", v["speed"]), lang="en-us")
        samples = trim(samples, sr)
        raw = RAW_DIR / f"{line['id']}.wav"
        sf.write(raw, samples, sr)
        phrases = find_phrases(samples, sr, phrases_of(tts))

        out = OUT_DIR / f"{line['id']}.wav"
        chain = ",".join([
            "highpass=f=70",
            "equalizer=f=130:t=q:w=1.0:g=3",      # warmth / chest
            "equalizer=f=3200:t=q:w=1.4:g=1.5",   # presence
            "acompressor=threshold=0.12:ratio=2.5:attack=8:release=150:makeup=1.6",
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
        print(f"{line['id']}: {info.duration:5.2f}s  [{line['start']:.2f} -> {end:.2f}]  " + " | ".join(
            f"{p['text']} @{line['start'] + p['t0']:.2f}" for p in phrases))

    (ROOT / "src/data/voice-timing.json").write_text(json.dumps(timing, indent=2) + "\n")


if __name__ == "__main__":
    main()
