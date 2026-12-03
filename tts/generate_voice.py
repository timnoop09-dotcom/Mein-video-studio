"""Audio-first step 1: synthesize every sentence locally and derive frame-exact scene timing for Remotion.

Engine (script.json voice.engine):
  "kokoro" (default) -- Kokoro ONNX (local tts/models), CLAUDE.md narrator am_michael at speed 0.95
  "edge"             -- edge-tts, fixed narrator en-US-AndrewMultilingualNeural (rate -5%, pitch -2Hz) with exact
                        word boundaries; also writes public/audio/<ep>/voiceover.mp3 (CLAUDE.md default)
  "piper" -- Piper VITS with the pre-installed voices/en_US-ryan-medium.onnx (onnxruntime + espeak-ng
                        phonemes; nothing is downloaded)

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

ROOT = Path(__file__).resolve().parent.parent
EP = sys.argv[1] if len(sys.argv) > 1 else "echowick"
DATA = ROOT / "src/videos" / EP
AUDIO = ROOT / "public/audio" / EP
AUDIO.mkdir(parents=True, exist_ok=True)
SCRIPT = json.loads((DATA / "script.json").read_text())
FPS = SCRIPT["fps"]
VCFG = SCRIPT["voice"]
ENGINE = VCFG.get("engine", "kokoro")
WORDS = None  # engines that report word timing set synth_words
SPEED_SCALE = VCFG.get("speedScale", 1.0)
LANG = VCFG.get("lang", "en-us")

if ENGINE == "edge":
    import asyncio
    import os
    import subprocess

    import edge_tts

    SR = 24000
    VOICE = VCFG.get("name", "en-US-AndrewMultilingualNeural")
    RATE = VCFG.get("rate", "-5%")
    PITCH_HZ = VCFG.get("pitchHz", "-2Hz")
    PROXY = os.environ.get("HTTPS_PROXY") or os.environ.get("https_proxy")

    async def _edge(text: str):
        com = edge_tts.Communicate(text, VOICE, rate=RATE, pitch=PITCH_HZ, boundary="WordBoundary", proxy=PROXY)
        mp3, words = bytearray(), []
        async for c in com.stream():
            if c["type"] == "audio":
                mp3 += c["data"]
            elif c["type"] == "WordBoundary":
                words.append([c["text"], c["offset"] / 1e7, (c["offset"] + c["duration"]) / 1e7])
        return bytes(mp3), words

    def decode_mp3(mp3: bytes) -> np.ndarray:
        pcm = subprocess.run(["ffmpeg", "-v", "error", "-i", "pipe:0", "-f", "f32le", "-ac", "1", "-ar", str(SR), "pipe:1"],
                             input=mp3, capture_output=True, check=True).stdout
        return np.frombuffer(pcm, dtype=np.float32).copy()

    def synth_words(text: str, cache_key: str):
        """returns (trimmed audio, [[word, start_s, end_s], ...]) relative to the trimmed audio"""
        mp3p, wp = cache_dir / f"{cache_key}.mp3", cache_dir / f"{cache_key}.words.json"
        if mp3p.exists() and wp.exists():
            mp3, words = mp3p.read_bytes(), json.loads(wp.read_text())
        else:
            mp3, words = asyncio.run(_edge(text))
            if not mp3:
                raise RuntimeError(f"edge-tts returned no audio for: {text}")
            mp3p.write_bytes(mp3)
            wp.write_text(json.dumps(words))
        x = decode_mp3(mp3)
        idx = np.where(np.abs(x) > 0.01)[0]
        a = max(0, idx[0] - int(0.03 * SR)) if len(idx) else 0
        b = min(len(x), idx[-1] + int(0.06 * SR)) if len(idx) else len(x)
        off = a / SR
        return x[a:b], [[w, max(0.0, s0 - off), max(0.0, s1 - off)] for w, s0, s1 in words]

    def synth(text: str, speed: float) -> np.ndarray:
        raise NotImplementedError

    def word_weight(w: str) -> int:
        return max(1, len(w))
elif ENGINE == "piper":
    import os

    import espeakng_loader
    import onnxruntime as ort
    from phonemizer.backend.espeak.wrapper import EspeakWrapper

    EspeakWrapper.set_library(espeakng_loader.get_library_path())
    os.environ["ESPEAK_DATA_PATH"] = espeakng_loader.get_data_path()
    from phonemizer.backend import EspeakBackend

    MODEL = ROOT / VCFG.get("model", "voices/en_US-ryan-medium.onnx")
    PCFG = json.loads(Path(str(MODEL) + ".json").read_text())
    SR = PCFG["audio"]["sample_rate"]
    PMAP = PCFG["phoneme_id_map"]
    INF = {**PCFG["inference"], **VCFG.get("inference", {})}
    SESSION = ort.InferenceSession(str(MODEL), providers=["CPUExecutionProvider"])
    ESPEAK = EspeakBackend(PCFG["espeak"]["voice"], preserve_punctuation=True, with_stress=True)
    VOICE = MODEL.stem

    def phonemes(text: str) -> str:
        return ESPEAK.phonemize([text.replace("…", "...")], strip=True)[0]

    def piper_ids(ph: str) -> list:
        ids = [PMAP["^"][0], PMAP["_"][0]]
        for c in ph:
            if c in PMAP:
                ids += [PMAP[c][0], PMAP["_"][0]]
        return ids + [PMAP["$"][0]]

    def synth(text: str, speed: float) -> np.ndarray:
        ids = np.array([piper_ids(phonemes(text))], dtype=np.int64)
        scales = np.array([INF["noise_scale"], 1.0 / speed, INF["noise_w"]], dtype=np.float32)
        out = SESSION.run(None, {"input": ids, "input_lengths": np.array([ids.shape[1]], dtype=np.int64), "scales": scales})[0]
        return out.squeeze().astype(np.float32)

    def word_weight(w: str) -> int:
        """phoneme count of a word (for placing the highlight inside a chunk)"""
        return max(1, len(re.sub(r"[ˈˌ.,!?;:…'\"-]", "", phonemes(w))))
else:
    from kokoro_onnx import Kokoro

    SR = 24000
    kokoro = Kokoro(str(ROOT / "tts/models/kokoro-v1.0.onnx"), str(ROOT / "tts/models/voices-v1.0.bin"))
    VOICE = VCFG["name"]
    # optional blend of several Kokoro voices (style vectors are mixed linearly)
    STYLE = sum(w * kokoro.get_voice_style(n) for n, w in VCFG["blend"].items()) if "blend" in VCFG else VOICE

    def synth(text: str, speed: float) -> np.ndarray:
        audio, sr = kokoro.create(text, voice=STYLE, speed=speed, lang=LANG)
        assert sr == SR
        return audio.astype(np.float32)

    def word_weight(w: str) -> int:
        return max(1, len(w))


def trim(x: np.ndarray, thresh=0.012, pad=0.03) -> np.ndarray:
    """Cut the engine's leading/trailing silence so our own pauses are exact."""
    idx = np.where(np.abs(x) > thresh)[0]
    if len(idx) == 0:
        return x
    a = max(0, idx[0] - int(pad * SR))
    b = min(len(x), idx[-1] + int(pad * SR * 2))
    return x[a:b]


# ------------------------------------------------------------------ emotion DSP
# Kokoro has no emotion control, so each chunk can carry an "emo" tag that is
# rendered as performance: whisper (breathy, soft), tremble (fearful vibrato +
# tremolo), intense (pushed, slightly gritty), and optional audible breaths.
RNG = np.random.default_rng(7)


def fft_band(x: np.ndarray, lo=None, hi=None) -> np.ndarray:
    X = np.fft.rfft(x)
    fr = np.fft.rfftfreq(len(x), 1 / SR)
    m = np.ones_like(fr)
    if lo:
        m *= 1 / (1 + (lo / np.maximum(fr, 1)) ** 4)
    if hi:
        m *= 1 / (1 + (fr / hi) ** 4)
    return np.fft.irfft(X * m, len(x)).astype(np.float32)


def envelope(x: np.ndarray, ms=12) -> np.ndarray:
    k = max(1, int(SR * ms / 1000))
    return np.convolve(np.abs(x), np.ones(k) / k, mode="same").astype(np.float32)


def rms(x):
    return float(np.sqrt(np.mean(x ** 2)) + 1e-9)


def emo_whisper(x, amount=1.0):
    r = rms(x)
    air = fft_band(RNG.standard_normal(len(x)).astype(np.float32), 1200, 6500) * envelope(fft_band(x, 900))
    air *= (r * 0.9) / rms(air)
    thin = fft_band(x, 140)  # drop some chest resonance
    y = (1 - 0.3 * amount) * thin + 0.28 * amount * air  # breathy, but little hiss
    return y * (r / rms(y)) * (1 - 0.42 * amount)  # close and soft


def emo_tremble(x, amount=1.0):
    n = np.arange(len(x), dtype=np.float32)
    t = n / SR
    rate = 5.6
    drift = 1 + 0.25 * np.sin(2 * np.pi * 0.7 * t)  # unsteady, like a shaky breath
    A = 0.014 * amount * SR / (2 * np.pi * rate)
    y = np.interp(n - A * (1 + np.sin(2 * np.pi * rate * t * drift)), n, x).astype(np.float32)
    trem = 1 - 0.13 * amount * (0.5 + 0.5 * np.sin(2 * np.pi * 6.4 * t + 1.1))
    return y * trem


def emo_intense(x, amount=1.0):
    r = rms(x)
    y = np.tanh(x / (np.abs(x).max() + 1e-9) * (1.6 + 1.4 * amount))
    y = y + 0.25 * amount * fft_band(y, 1800, 5000)  # presence: pushed delivery
    return y * (r * (1 + 0.65 * amount) / rms(y))  # sudden emotional surge


def breath(ref_rms: float, d=0.42) -> np.ndarray:
    n = int(d * SR)
    t = np.linspace(0, 1, n, dtype=np.float32)
    shape = np.sin(np.pi * np.clip(t * 1.15, 0, 1)) ** 2 * (0.6 + 0.4 * t)
    nz = fft_band(RNG.standard_normal(n).astype(np.float32), 500, 3200)
    nz += 0.4 * fft_band(RNG.standard_normal(n).astype(np.float32), 2500, 7000)
    b = nz * shape
    return (b * (ref_rms * 0.22) / rms(b)).astype(np.float32)


def emo_soft(x, amount=1.0):
    """natural whisper-ish delivery: quieter and a little less chest, no synthetic noise"""
    return fft_band(x, 90 + 60 * amount) * (1 - 0.3 * amount)


def perform(audio: np.ndarray, ch: dict) -> np.ndarray:
    if NATURAL:
        # Piper already carries real prosody; only shape loudness so it never sounds processed
        for tag in ch.get("emo", "").split("+"):
            name, _, amt = tag.partition(":")
            a = float(amt) if amt else 1.0
            if name == "whisper":
                audio = emo_soft(audio, a)
            elif name == "intense":
                audio = audio * (1 + 0.25 * a)
        return audio.astype(np.float32)
    for tag in ch.get("emo", "").split("+"):
        name, _, amt = tag.partition(":")
        a = float(amt) if amt else 1.0
        if name == "whisper":
            audio = emo_whisper(audio, a)
        elif name == "tremble":
            audio = emo_tremble(audio, a)
        elif name == "intense":
            audio = emo_intense(audio, a)
    return audio.astype(np.float32)


def norm_word(w: str) -> str:
    return re.sub(r"[^a-z']", "", w.lower())


NATURAL = VCFG.get("natural", ENGINE in ("piper", "edge"))
FIXED_SPEED = VCFG.get("fixedSpeed")  # one constant narrator speed (e.g. Kokoro am_michael 0.95)


def merge_phrases(chunks: list) -> list:
    """Piper sounds most human on whole phrases: join chunks separated by short pauses,
    keep the long dramatic pauses as real breaks."""
    out = []
    for ch in chunks:
        if out and out[-1]["pause"] < 0.36 and not ch.get("breath"):
            prev = out[-1]
            prev["t"] = prev["t"] + " " + ch["t"]
            prev["speeds"].append(ch["speed"])
            prev["pause"] = ch.get("pause", 0.3)
            emos = [e for e in (prev.get("emo", ""), ch.get("emo", "")) if e]
            prev["emo"] = max(emos, key=lambda e: ("whisper" in e, e)) if emos else ""
        else:
            out.append({**ch, "pause": ch.get("pause", 0.3), "speeds": [ch["speed"]]})
    for ph in out:
        ph["speed"] = sum(ph["speeds"]) / len(ph["speeds"])
    return out


def natural_speed(speed: float) -> float:
    """compress the script's dramatic speed range: VITS gets robotic when stretched hard"""
    ls = min(1.16, max(0.98, 1.0 + (0.86 - speed) * 0.8)) / SPEED_SCALE
    return 1.0 / ls


cache_dir = ROOT / "tts/cache"
cache_dir.mkdir(exist_ok=True)

scenes_out = []
voice_parts = []
cursor_frames = 0

for scene in SCRIPT["scenes"]:
    sid = scene["id"]
    t = scene.get("leadIn", 0.1) + scene.get("hold", 0.0)  # "hold": silent scene (e.g. end card)
    pieces = [np.zeros(int(t * SR), dtype=np.float32)]
    chunks_out = []
    highlight_at = None
    hl = norm_word(scene["highlight"])
    chunks = merge_phrases(scene["chunks"]) if NATURAL else scene["chunks"]
    for ci, ch in enumerate(chunks):
        if FIXED_SPEED:
            spd = float(FIXED_SPEED)
        else:
            spd = round(natural_speed(ch["speed"]) if NATURAL else ch["speed"] * SPEED_SCALE, 3)
        key = re.sub(r"[^a-z0-9]+", "_", f"{VOICE}_{spd}_{ch['t']}".lower())[:120]
        if ENGINE == "piper":
            key = re.sub(r"[^a-z0-9]+", "_", f"{VOICE}_{INF['noise_scale']}_{INF['noise_w']}_{spd}_{ch['t']}".lower())[:140]
        cpath = cache_dir / f"{key}.wav"
        words_t = None
        if ENGINE == "edge":
            key = re.sub(r"[^a-z0-9]+", "_", f"edge_{VOICE}_{RATE}_{PITCH_HZ}_{ch['t']}".lower())[:150]
            audio, words_t = synth_words(ch["t"], key)
        elif cpath.exists():
            audio, _ = sf.read(cpath, dtype="float32")
        else:
            audio = trim(synth(ch["t"], spd))
            sf.write(cpath, audio, SR)
        audio = perform(audio, ch)
        if ch.get("breath"):
            b = breath(rms(audio))
            prev = pieces[-1]
            if not prev.any() and len(prev) >= len(b) + int(0.06 * SR):
                prev[-len(b):] += b  # breathe inside the previous pause: no extra time
            else:
                pieces.append(b)
                t += len(b) / SR
        dur = len(audio) / SR
        cdata = {"text": ch["t"], "start": round(t, 3), "end": round(t + dur, 3)}
        if words_t:
            cdata["words"] = [{"w": w, "start": round(t + w0, 3), "end": round(t + w1, 3)} for w, w0, w1 in words_t]
        else:
            # estimated word timing (by spoken length) for word-synced captions
            ws = ch["t"].split()
            wt = [len(re.sub(r"[^A-Za-z0-9']", "", x)) + 1.5 for x in ws]
            tot, acc, est = sum(wt), 0.0, []
            for x, wgt in zip(ws, wt):
                a0 = t + dur * acc / tot
                acc += wgt
                est.append({"w": x, "start": round(a0, 3), "end": round(t + dur * acc / tot, 3)})
            cdata["words"] = est
        chunks_out.append(cdata)
        # highlight: exact word boundary when the engine reports it
        if highlight_at is None and words_t:
            for w, w0, w1 in words_t:
                if norm_word(w) == hl:
                    highlight_at = t + w0 + 0.25 * (w1 - w0)
                    break
        # otherwise: proportional position of the word's centre inside the chunk
        if highlight_at is None:
            words = ch["t"].split()
            norm = [norm_word(w) for w in words]
            if hl in norm:
                wi = norm.index(hl)
                ww = [word_weight(w) for w in words]
                centre = sum(ww[:wi]) + ww[wi] * 0.35
                frac = centre / max(1, sum(ww))
                # speech is front-loaded slightly; bias a touch earlier
                highlight_at = t + dur * frac * 0.97
        pieces.append(audio)
        t += dur
        pause = ch.get("pause", 0.3)
        pieces.append(np.zeros(int(pause * SR), dtype=np.float32))
        t += pause
    if highlight_at is None and not scene["chunks"]:
        highlight_at = 0.0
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
if ENGINE in ("edge", "kokoro"):
    import subprocess

    # the narration master the timing is synced to
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", str(AUDIO / "voice.wav"), "-c:a", "libmp3lame", "-b:a", "192k",
                    str(AUDIO / "voiceover.mp3")], check=True)

# Wheel timing: spin starts shortly into the intro and creeps to a stop just before the name is spoken
w = SCRIPT.get("wheel")
by_id = {s["id"]: s for s in scenes_out}
timing = {"fps": FPS, "totalFrames": cursor_frames, "scenes": scenes_out}
if w:
    spin_start = by_id[w["spinStartScene"]]["start"] + int(w["spinStartOffset"] * FPS)
    lock = by_id[w["spinEndScene"]]
    spin_end = lock["start"] + lock["highlightFrame"] - int(0.3 * FPS)
    timing["wheel"] = {
        "spinStart": spin_start,
        "spinEnd": spin_end,
        "lockFrame": lock["start"] + lock["highlightFrame"],
        "turns": w["turns"],
        "winnerIndex": w["winnerIndex"],
    }
(DATA / "timing.json").write_text(json.dumps(timing, indent=2))
print(f"TOTAL {cursor_frames/FPS:.2f}s ({cursor_frames} frames)")
