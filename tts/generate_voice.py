"""Voiceover: kokoro-onnx, voice am_michael, speed 0.95, lang en-us (fixed, see CLAUDE.md).

Reads script.json, renders every sentence separately, trims silence with soft
tails, inserts the scripted pauses and writes
  build/voice.wav     - dry narration track (24 kHz mono)
  build/timing.json   - per sentence: start / speechEnd / end and an estimated
                        onset for every word (used for captions and highlights)
Kokoro returns no word timings, so word onsets are estimated: the sentence is
split into phrases at punctuation, phrases are matched to the pauses found in
the audio, and inside a phrase onsets are spread by syllable weight.
"""
import json, os, re, sys
import numpy as np
import soundfile as sf

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MODEL_DIR = os.environ.get("KOKORO_DIR", os.path.join(ROOT, "tts", "models"))
MODEL = os.path.join(MODEL_DIR, "kokoro-v1.0.onnx")
VOICES = os.path.join(MODEL_DIR, "voices-v1.0.bin")
for p in (MODEL, VOICES):
    if not os.path.exists(p):
        sys.exit(f"Missing {p}. Download it from the 'kokoro-voice' release (see CLAUDE.md).")

from kokoro_onnx import Kokoro

script = json.load(open(os.path.join(ROOT, "script.json")))
V = script["voice"]
kokoro = Kokoro(MODEL, VOICES)
SR = 24000


def say(text):
    x, sr = kokoro.create(text, voice=V["voice"], speed=V["speed"], lang=V["lang"])
    assert sr == SR
    return np.asarray(x, dtype=np.float32)


def trim_soft(x, thr=0.008, head=0.03, tail=0.14):
    idx = np.where(np.abs(x) > thr)[0]
    if len(idx) == 0:
        return x, 0.0
    a = max(0, idx[0] - int(head * SR))
    b = min(len(x), idx[-1] + int(tail * SR))
    y = x[a:b].copy()
    n = int(0.09 * SR)  # soft release instead of a hard cut
    if len(y) > n:
        y[-n:] *= np.linspace(1, 0, n) ** 1.5
    return y, a / SR


def spans(x, thr=0.012, min_gap=0.13):
    win = int(0.01 * SR)
    env = np.array([np.abs(x[i:i + win]).max() for i in range(0, len(x) - win, win)]) > thr
    out, start, quiet = [], None, 0
    for i, loud in enumerate(env):
        if loud:
            if start is None:
                start = i
            elif quiet * 0.01 >= min_gap:
                out.append((start * 0.01, (i - quiet) * 0.01)); start = i
            quiet = 0
        else:
            quiet += 1
    if start is not None:
        out.append((start * 0.01, (len(env) - quiet) * 0.01))
    return out


def syllables(w):
    w = re.sub(r"[^a-z]", "", w.lower())
    if not w:
        return 1
    n = len(re.findall(r"[aeiouy]+", w))
    if w.endswith("e") and not w.endswith(("le", "ee")) and n > 1:
        n -= 1
    return max(1, n)


def word_times(text, x):
    """Estimated onset of each word (seconds from chunk start)."""
    words = [(m.start(), m.group()) for m in re.finditer(r"\S+", text)]
    sp = spans(x)
    # phrases split at punctuation that usually produces an audible pause
    phrases, cur = [], []
    for i, (pos, w) in enumerate(words):
        cur.append(i)
        if re.search(r"[,.:;?!]$", w) and i < len(words) - 1:
            phrases.append(cur); cur = []
    if cur:
        phrases.append(cur)
    t = [0.0] * len(words)
    if len(phrases) == len(sp):
        groups = list(zip(phrases, sp))
    else:  # fall back: one span for the whole sentence
        groups = [(list(range(len(words))), (sp[0][0], sp[-1][1]))]
    for idx, (a, b) in groups:
        wts = [syllables(words[i][1]) + 0.35 for i in idx]
        tot = sum(wts)
        acc = 0.0
        for i, wt in zip(idx, wts):
            t[i] = a + (b - a) * acc / tot
            acc += wt
    return [{"w": w, "t": round(tt, 3)} for (pos, w), tt in zip(words, t)]


out, timing = [], []
t = script["leadIn"]
out.append(np.zeros(int(t * SR), np.float32))
for s in script["sentences"]:
    raw = say(s.get("tts", s["text"]))
    x, _ = trim_soft(raw)
    dur = len(x) / SR
    words = word_times(s["text"], x)
    for w in words:
        w["t"] = round(t + w["t"], 3)
    timing.append({"id": s["id"], "start": round(t, 3), "speechEnd": round(t + dur, 3), "words": words})
    out.append(x)
    t += dur
    out.append(np.zeros(int(s["pause"] * SR), np.float32))
    t += s["pause"]
    print(f"{s['id']} {dur:5.2f}s  {s['text'][:60]}", flush=True)
out.append(np.zeros(int(script["tail"] * SR), np.float32))
t += script["tail"]
for i, s in enumerate(timing):
    s["end"] = timing[i + 1]["start"] if i + 1 < len(timing) else round(t - script["tail"], 3)

audio = np.concatenate(out)
audio = audio / max(1e-6, np.abs(audio).max()) * 0.9
os.makedirs(os.path.join(ROOT, "build"), exist_ok=True)
sf.write(os.path.join(ROOT, "build", "voice.wav"), audio, SR)
json.dump({"total": round(t, 3), "leadIn": script["leadIn"], "tail": script["tail"], "sentences": timing},
          open(os.path.join(ROOT, "build", "timing.json"), "w"), indent=1)
print("TOTAL", round(t, 2), "s")
