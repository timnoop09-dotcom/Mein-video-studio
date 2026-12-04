"""Audio-first step 1: Kokoro narration (am_michael, speed 0.95, en-us) + frame-exact timing.

usage: .venv/bin/python tts/generate_voice.py <video-id>

Reads  src/videos/<id>/script.json
Writes public/audio/<id>/voice.wav, public/audio/<id>/voiceover.mp3
       src/videos/<id>/timing.json  (scene start/duration, per-word frames, highlight frame)

Kokoro reports no word timestamps for this model, so each chunk is split at its audible
pauses (commas) and words are placed inside each segment by spoken length.
"""
import json
import re
import subprocess
import sys
from pathlib import Path

import numpy as np
import soundfile as sf
from kokoro_onnx import Kokoro

ROOT = Path(__file__).resolve().parent.parent
VID = sys.argv[1] if len(sys.argv) > 1 else "choice"
DATA = ROOT / "src/videos" / VID
AUDIO = ROOT / "public/audio" / VID
AUDIO.mkdir(parents=True, exist_ok=True)
CACHE = ROOT / "tts/cache"
CACHE.mkdir(exist_ok=True)

S = json.loads((DATA / "script.json").read_text())
FPS = S["fps"]
V = S["voice"]
assert V["engine"] == "kokoro" and V["name"] == "am_michael", "CLAUDE.md: Kokoro am_michael only"
SPEED = float(V.get("fixedSpeed", 0.95))
LANG = V.get("lang", "en-us")
SR = 24000

MODELS = ROOT / "tts/models"
kokoro = Kokoro(str(MODELS / "kokoro-v1.0.onnx"), str(MODELS / "voices-v1.0.bin"))


def norm(w: str) -> str:
    return re.sub(r"[^a-z0-9']", "", w.lower().replace("’", "'"))


def trim(x: np.ndarray, thresh=0.01, pad=0.03) -> np.ndarray:
    idx = np.where(np.abs(x) > thresh)[0]
    if len(idx) == 0:
        return x
    return x[max(0, idx[0] - int(pad * SR)): min(len(x), idx[-1] + int(pad * 2 * SR))]


def synth(text: str) -> np.ndarray:
    key = re.sub(r"[^a-z0-9]+", "_", f"am_michael_{SPEED}_{LANG}_{text}".lower())[:150]
    p = CACHE / f"{key}.wav"
    if p.exists():
        return sf.read(p, dtype="float32")[0]
    a, sr = kokoro.create(text, voice="am_michael", speed=SPEED, lang=LANG)
    assert sr == SR
    a = trim(a.astype(np.float32))
    sf.write(p, a, SR)
    return a


def gaps(x: np.ndarray, min_gap=0.07):
    """(start_s, end_s) of silent stretches inside speech, longest first"""
    hop = int(0.01 * SR)
    env = np.array([np.sqrt(np.mean(x[i:i + hop] ** 2)) for i in range(0, len(x) - hop, hop)])
    quiet = env < max(env.max() * 0.04, 1e-4)
    out, i = [], 0
    while i < len(quiet):
        if quiet[i]:
            j = i
            while j < len(quiet) and quiet[j]:
                j += 1
            if i > 3 and j < len(quiet) - 3 and (j - i) * 0.01 >= min_gap:
                out.append((i * 0.01, j * 0.01))
            i = j
        else:
            i += 1
    return sorted(out, key=lambda g: g[0] - g[1])


def weight(w: str) -> float:
    w = norm(w)
    syl = max(1, len(re.findall(r"[aeiouy]+", w)) - (1 if w.endswith("e") and len(w) > 3 else 0))
    return syl * 1.0 + len(w) * 0.12


def word_times(text: str, audio: np.ndarray):
    """[(word, start_s, end_s)] inside the chunk audio"""
    dur = len(audio) / SR
    parts = [p.strip() for p in re.split(r"(?<=,)\s+", text) if p.strip()]
    bounds = []
    if len(parts) > 1:
        # expected boundary = cumulative spoken-length fraction; snap each to the nearest real pause
        pw = [sum(weight(w) for w in p.split()) for p in parts]
        cand = gaps(audio, 0.04)
        used = set()
        for k in range(len(parts) - 1):
            exp = dur * sum(pw[: k + 1]) / sum(pw)
            best = min((g for g in cand if g not in used), key=lambda g: abs((g[0] + g[1]) / 2 - exp), default=None)
            if best and abs((best[0] + best[1]) / 2 - exp) < 0.22 * dur:
                used.add(best)
                bounds.append(best)
            else:
                bounds.append((exp - 0.02, exp + 0.02))
        bounds.sort()
    segs = []
    if bounds:
        t0 = 0.0
        for k, p in enumerate(parts):
            t1 = bounds[k][0] if k < len(bounds) else dur
            segs.append((p, t0, t1))
            if k < len(bounds):
                t0 = bounds[k][1]
    else:
        segs = [(text, 0.0, dur)]
    out = []
    for p, a, b in segs:
        ws = p.split()
        wt = [weight(w) for w in ws]
        tot, acc = sum(wt), 0.0
        for w, x in zip(ws, wt):
            s0 = a + (b - a) * acc / tot
            acc += x
            out.append((w, s0, a + (b - a) * acc / tot))
    return out


scenes, parts, cursor = [], [], 0
for sc in S["scenes"]:
    t = sc.get("leadIn", 0.1)
    pieces = [np.zeros(int(t * SR), np.float32)]
    words = []
    for ch in sc["chunks"]:
        a = synth(ch["t"])
        for w, s0, s1 in word_times(ch["t"], a):
            words.append({"w": w, "start": t + s0, "end": t + s1})
        pieces.append(a)
        t += len(a) / SR
        p = ch.get("pause", 0.3)
        pieces.append(np.zeros(int(p * SR), np.float32))
        t += p
    if sc is S["scenes"][-1]:
        t += S.get("tailHold", 1.5)
    dur_f = int(round(t * FPS))
    aud = np.concatenate(pieces)
    target = int(round(dur_f / FPS * SR))
    aud = np.pad(aud, (0, max(0, target - len(aud))))[:target]
    parts.append(aud)

    shown = [w for w in sc["text"].split() if re.search(r"[A-Za-z0-9]", w)]
    assert len(shown) == len(words), f"{sc['id']}: on-screen words {len(shown)} != spoken {len(words)}"
    hl = next(i for i, w in enumerate(words) if norm(w["w"]) == norm(sc["highlight"]))
    wf = [{"w": s, "f": int(round(w["start"] * FPS)), "end": int(round(w["end"] * FPS))} for s, w in zip(shown, words)]
    scenes.append({
        "id": sc["id"], "visual": sc["visual"], "text": sc["text"], "highlight": sc["highlight"],
        "start": cursor, "duration": dur_f,
        "highlightFrame": wf[hl]["f"] + 2,
        "words": wf,
    })
    print(f"{sc['id']:12s} start={cursor / FPS:6.2f}s dur={dur_f / FPS:5.2f}s hl@{wf[hl]['f'] / FPS:4.2f}s")
    cursor += dur_f

voice = np.concatenate(parts)
sf.write(AUDIO / "voice.wav", voice, SR)
subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", str(AUDIO / "voice.wav"), "-c:a", "libmp3lame", "-b:a", "192k",
                str(AUDIO / "voiceover.mp3")], check=True)
(DATA / "timing.json").write_text(json.dumps({"fps": FPS, "totalFrames": cursor, "scenes": scenes}, indent=1))
print(f"TOTAL {cursor / FPS:.2f}s ({cursor} frames)")
