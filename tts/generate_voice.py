"""Audio-first step 1: synthesize every sentence with Kokoro (local ONNX, af_heart)
and derive frame-exact scene timing for Remotion.

Output:
  public/audio/voice.wav   -- full narration track (24 kHz mono)
  src/data/timing.json     -- scene starts/durations, chunk spans, highlight frames
"""
import json
import re
import sys
from pathlib import Path

import numpy as np
import soundfile as sf
from kokoro_onnx import Kokoro

ROOT = Path(__file__).resolve().parent.parent
EP = sys.argv[1] if len(sys.argv) > 1 else "echowick"
DATA = ROOT / "src/videos" / EP
AUDIO = ROOT / "public/audio" / EP
AUDIO.mkdir(parents=True, exist_ok=True)
SCRIPT = json.loads((DATA / "script.json").read_text())
FPS = SCRIPT["fps"]
SR = 24000

kokoro = Kokoro(str(ROOT / "tts/models/kokoro-v1.0.onnx"), str(ROOT / "tts/models/voices-v1.0.bin"))
VCFG = SCRIPT["voice"]
VOICE = VCFG["name"]
LANG = VCFG["lang"]
SPEED_SCALE = VCFG.get("speedScale", 1.0)
# optional blend of several Kokoro voices (style vectors are mixed linearly)
STYLE = sum(w * kokoro.get_voice_style(n) for n, w in VCFG["blend"].items()) if "blend" in VCFG else VOICE


def trim(x: np.ndarray, thresh=0.012, pad=0.03) -> np.ndarray:
    """Cut Kokoro's leading/trailing silence so our own pauses are exact."""
    idx = np.where(np.abs(x) > thresh)[0]
    if len(idx) == 0:
        return x
    a = max(0, idx[0] - int(pad * SR))
    b = min(len(x), idx[-1] + int(pad * SR * 2))
    return x[a:b]


def norm_word(w: str) -> str:
    return re.sub(r"[^a-z']", "", w.lower())


cache_dir = ROOT / "tts/cache"
cache_dir.mkdir(exist_ok=True)

scenes_out = []
voice_parts = []
cursor_frames = 0

for scene in SCRIPT["scenes"]:
    sid = scene["id"]
    t = scene.get("leadIn", 0.1)
    pieces = [np.zeros(int(t * SR), dtype=np.float32)]
    chunks_out = []
    highlight_at = None
    hl = norm_word(scene["highlight"])
    for ci, ch in enumerate(scene["chunks"]):
        spd = round(ch["speed"] * SPEED_SCALE, 3)
        key = re.sub(r"[^a-z0-9]+", "_", f"{VOICE}_{spd}_{ch['t']}".lower())[:120]
        cpath = cache_dir / f"{key}.wav"
        if cpath.exists():
            audio, _ = sf.read(cpath, dtype="float32")
        else:
            audio, sr = kokoro.create(ch["t"], voice=STYLE, speed=spd, lang=LANG)
            assert sr == SR
            audio = trim(audio.astype(np.float32))
            sf.write(cpath, audio, SR)
        dur = len(audio) / SR
        chunks_out.append({"text": ch["t"], "start": round(t, 3), "end": round(t + dur, 3)})
        # highlight word timing: proportional position of the word's centre inside the chunk
        if highlight_at is None:
            words = ch["t"].split()
            norm = [norm_word(w) for w in words]
            if hl in norm:
                wi = norm.index(hl)
                before = len(" ".join(words[:wi]))
                centre = before + len(words[wi]) * 0.35
                frac = centre / max(1, len(ch["t"]))
                # speech is front-loaded slightly; bias a touch earlier
                highlight_at = t + dur * frac * 0.97
        pieces.append(audio)
        t += dur
        pause = ch.get("pause", 0.3)
        pieces.append(np.zeros(int(pause * SR), dtype=np.float32))
        t += pause
    if highlight_at is None:
        print(f"!! highlight '{scene['highlight']}' not found in {sid}", file=sys.stderr)
        highlight_at = 0.5
    dur_frames = int(round(t * FPS))
    scene_audio = np.concatenate(pieces)
    target = int(dur_frames / FPS * SR)
    scene_audio = np.pad(scene_audio, (0, max(0, target - len(scene_audio))))[:target]
    voice_parts.append(scene_audio)
    scenes_out.append(
        {
            "id": sid,
            "visual": scene["visual"],
            "start": cursor_frames,
            "duration": dur_frames,
            "highlightFrame": int(round(highlight_at * FPS)),
            "chunks": chunks_out,
        }
    )
    print(f"{sid:20s} start={cursor_frames/FPS:6.2f}s dur={dur_frames/FPS:5.2f}s hl@{highlight_at:4.2f}s")
    cursor_frames += dur_frames

voice = np.concatenate(voice_parts)
sf.write(AUDIO / "voice.wav", voice, SR)

# Wheel timing: spin starts shortly into the intro and creeps to a stop just before the name is spoken
w = SCRIPT["wheel"]
by_id = {s["id"]: s for s in scenes_out}
spin_start = by_id[w["spinStartScene"]]["start"] + int(w["spinStartOffset"] * FPS)
lock = by_id[w["spinEndScene"]]
spin_end = lock["start"] + lock["highlightFrame"] - int(0.3 * FPS)

timing = {
    "fps": FPS,
    "totalFrames": cursor_frames,
    "wheel": {
        "spinStart": spin_start,
        "spinEnd": spin_end,
        "lockFrame": lock["start"] + lock["highlightFrame"],
        "turns": w["turns"],
        "winnerIndex": w["winnerIndex"],
    },
    "scenes": scenes_out,
}
(DATA / "timing.json").write_text(json.dumps(timing, indent=2))
print(f"TOTAL {cursor_frames/FPS:.2f}s ({cursor_frames} frames)")
