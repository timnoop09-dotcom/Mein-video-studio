"""Kokoro-onnx voiceover (am_michael), German via espeak phonemes.
One clip per scene with soft edges, scripted pauses, per-scene speed for emotion,
and a light room reverb + warmth so the voice sounds less dry.
Writes public/voiceover.wav and src/timing.json (scene start/speechEnd/end in seconds)."""
import json, sys, pathlib
import numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
from kokoro_onnx import tokenizer as T

root = pathlib.Path(__file__).resolve().parent.parent
model_dir = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else root)
cfg = json.loads((root / "tts/script.json").read_text())
v = cfg["voice"]
k = Kokoro(str(model_dir / "kokoro-v1.0.onnx"), str(model_dir / "voices-v1.0.bin"))
VOCAB = k.tokenizer.vocab

# German sounds Kokoro has no token for, mapped to the closest one it knows
FIX = [("ɔø", "ɔɪ"), ("ʏ", "y")]

def phonemes(text):
    if not v["lang"].startswith("de"):
        return k.tokenizer.phonemize(text, v["lang"])
    p = T.phonemizer.phonemize(text.replace("…", "..."), "de", preserve_punctuation=True, with_stress=True)
    for a, b in FIX: p = p.replace(a, b)
    return "".join(c for c in p if c in VOCAB).strip()

def soft_trim(a, sr, thr=0.006):
    idx = np.where(np.abs(a) > thr)[0]
    if len(idx) == 0: return a
    s = max(idx[0] - int(0.05 * sr), 0); e = min(idx[-1] + int(0.2 * sr), len(a))
    a = a[s:e].copy(); n = int(0.12 * sr)
    a[-n:] *= np.linspace(1, 0, n) ** 2              # let the last syllable breathe out
    a[: int(0.01 * sr)] *= np.linspace(0, 1, int(0.01 * sr))
    return a

def tighten(a, sr, keep=0.4, thr=0.006):
    """Shorten over-long silences inside a clip (Kokoro stops too long at full stops)."""
    win = int(0.02 * sr); loud = np.convolve(np.abs(a) > thr, np.ones(win), "same") > 0
    out, i, n = [], 0, len(a)
    while i < n:
        j = i
        while j < n and loud[j] == loud[i]: j += 1
        seg = a[i:j]
        if not loud[i] and (j - i) > keep * sr and i > 0 and j < n:
            h = int(keep * sr / 2); seg = np.concatenate([seg[:h], seg[-h:]])
        out.append(seg); i = j
    return np.concatenate(out)

def room(x, sr):
    rng = np.random.default_rng(3); n = int(0.7 * sr); t = np.arange(n) / sr
    ir = rng.standard_normal(n) * np.exp(-t * 7.5)
    ir = np.convolve(ir, np.ones(12) / 12, "same")    # darker tail
    ir[: int(0.018 * sr)] = 0; ir /= np.abs(ir).sum() ** 0.5 * 8
    L = len(x) + n - 1; F = 1 << (L - 1).bit_length()
    wet = np.fft.irfft(np.fft.rfft(x, F) * np.fft.rfft(ir, F), F)[: len(x)]
    # gentle low-mid warmth: add a smoothed copy
    warm = np.convolve(x, np.ones(9) / 9, "same")
    return x * 0.92 + warm * 0.12 + wet * 0.16

sr = 24000; t = cfg["lead_in"]; out = [np.zeros(int(t * sr), np.float32)]; timing = []
for sc in cfg["scenes"]:
    ph = phonemes(sc["text"])
    audio, sr = k.create(ph, voice=v["voice"], speed=sc.get("speed", v["speed"]), lang=v["lang"], is_phonemes=True)
    audio = tighten(soft_trim(audio.astype(np.float32), sr), sr)
    start = t; t += len(audio) / sr
    out.append(audio)
    gap = sc["pause_after"]; out.append(np.zeros(int(gap * sr), np.float32))
    timing.append({**sc, "phonemes": ph, "start": round(start, 3), "speechEnd": round(t - 0.12, 3), "end": round(t + gap, 3)})
    t += gap
full = room(np.concatenate(out), sr); full = full / (np.abs(full).max() + 1e-9) * 0.89
sf.write(root / "public/voiceover.wav", full.astype(np.float32), sr)
(root / "src").mkdir(exist_ok=True)
(root / "src/timing.json").write_text(json.dumps({"total": round(t, 3), "scenes": timing}, indent=1, ensure_ascii=False))
for s in timing: print(f'{s["start"]:6.2f}-{s["end"]:6.2f}  {s["text"]}   [{s["phonemes"]}]')
print("total", round(t, 2))
