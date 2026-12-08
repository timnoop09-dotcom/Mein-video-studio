"""Voiceover with kokoro-onnx (am_michael, speed 0.95, en-us) + all timing.

Usage: python3 tts/generate_voice.py <episode>
Reads episodes/<episode>/script.json, renders every caption line separately, trims silence with a soft
tail, places the lines back to back with the scripted gaps and pads the track to
exactly `total` seconds. Writes:
  public/<episode>/voiceover.wav        the narration (mono, 24 kHz)
  src/episodes/<episode>/timing.json    lines (start/end + per-word onsets), shots and sound events (seconds)

Kokoro returns no word timings for this model, so word onsets are estimated: each
line is split into phrases at its internal pauses (found in the audio), and words
inside a phrase are placed by syllable weight.
"""
import json, os, re, sys
import numpy as np
import soundfile as sf
from kokoro_onnx import Kokoro

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MODEL_DIR = os.environ.get("KOKORO_DIR", os.path.join(ROOT, "voices"))
MODEL = os.path.join(MODEL_DIR, "kokoro-v1.0.onnx")
VOICES = os.path.join(MODEL_DIR, "voices-v1.0.bin")
for p in (MODEL, VOICES):
    if not os.path.exists(p):
        sys.exit(f"Missing {p}. Download it from the 'kokoro-voice' release (see CLAUDE.md).")

EP = sys.argv[1] if len(sys.argv) > 1 else sys.exit("usage: generate_voice.py <episode>")
script = json.load(open(os.path.join(ROOT, "episodes", EP, "script.json")))
v = script["voice"]
kokoro = Kokoro(MODEL, VOICES)
SR = 24000
THR = 0.012


def say(text, speed=None):
    x, sr = kokoro.create(text, voice=v["voice"], speed=speed or v["speed"], lang=v["lang"])
    assert sr == SR
    return np.asarray(x, dtype=np.float32)


def trim(x, pad_a=0.03, tail=0.09):
    idx = np.where(np.abs(x) > THR)[0]
    a = max(0, idx[0] - int(pad_a * SR))
    b = min(len(x), idx[-1] + int(tail * SR))
    y = x[a:b].copy()
    n = int(tail * SR)  # soft tail instead of a hard cut
    y[-n:] *= np.linspace(1, 0, n) ** 2
    y[: int(0.01 * SR)] *= np.linspace(0, 1, int(0.01 * SR))
    return y, (idx[0] - a) / SR, (idx[-1] - a) / SR


def spans(x, min_gap=0.11):
    """(start, end) of each phrase in a chunk, split at internal pauses."""
    win = int(0.01 * SR)
    env = np.array([np.abs(x[i:i + win]).max() for i in range(0, len(x) - win, win)]) > THR
    out, start, quiet = [], None, 0
    for i, loud in enumerate(env):
        if loud:
            if start is None:
                start = i
            elif quiet * 0.01 >= min_gap:
                out.append((start * 0.01, (i - quiet) * 0.01))
                start = i
            quiet = 0
        else:
            quiet += 1
    if start is not None:
        out.append((start * 0.01, (len(env) - quiet) * 0.01))
    return out


def syl(w):
    w = w.lower().strip("'")
    n = len(re.findall(r"[aeiouy]+", w))
    if w.endswith("e") and not w.endswith(("le", "ee")) and n > 1:
        n -= 1
    return max(1, n)


def word_times(text, x, s0, s1):
    """Per-word (word, start, end) in seconds relative to the trimmed chunk."""
    words = re.findall(r"[A-Za-z']+", text)
    phrases = [p for p in re.split(r"(?:\.\.\.|[.,…—;:?!])+", text) if re.search(r"[A-Za-z]", p)]
    def ok(sp):  # same phrase count, and no phrase squeezed into an implausibly short span
        return len(sp) == len(phrases) and all(
            (b - a) >= 0.12 * len(re.findall(r"[A-Za-z']+", ph)) for ph, (a, b) in zip(phrases, sp))
    sp = next((c for c in (spans(x, g) for g in (0.11, 0.16, 0.22, 0.3)) if ok(c)), [])
    if not sp:  # fall back to one phrase over the whole line
        phrases, sp = [" ".join(words)], [(s0, s1)]
    res = []
    for ph, (a, b) in zip(phrases, sp):
        ws = re.findall(r"[A-Za-z']+", ph)
        wt = [syl(w) + 0.35 for w in ws]
        tot, acc = sum(wt), 0.0
        for w, k in zip(ws, wt):
            res.append((w, a + (b - a) * acc / tot, a + (b - a) * (acc + k) / tot))
            acc += k
    return res


out, lines = [], []
t = script["leadIn"]
out.append(np.zeros(int(t * SR), np.float32))
for ln in script["lines"]:
    x, s0, s1 = trim(say(ln["tts"], ln.get("speed")))
    wt = word_times(ln["tts"], x, s0, s1)
    lines.append({
        "id": ln["id"],
        "start": round(t + s0, 3),
        "end": round(t + s1, 3),
        "words": [{"w": w, "t": round(t + a, 3), "e": round(t + b, 3)} for w, a, b in wt],
    })
    out.append(x)
    t += len(x) / SR
    out.append(np.zeros(int(ln["gap"] * SR), np.float32))
    t += ln["gap"]

total = script["total"]
if t > total - 0.6:
    sys.exit(f"Narration too long: {t:.2f}s of {total}s")
audio = np.concatenate(out)
audio = np.concatenate([audio, np.zeros(int(total * SR) - len(audio), np.float32)])
audio = audio / max(1e-6, np.abs(audio).max()) * 0.89
os.makedirs(os.path.join(ROOT, "public", EP), exist_ok=True)
sf.write(os.path.join(ROOT, "public", EP, "voiceover.wav"), audio, SR)

L = {l["id"]: l for l in lines}


def resolve(expr):
    """'l3' line start, 'l3.end' line end, 'l3:word' word onset, then optional +/-offset; or a number."""
    m = re.fullmatch(r"([a-z0-9]+)(\.end|:[A-Za-z']+)?([+-][0-9.]+)?", expr)
    base, sel, off = m.groups()
    off = float(off or 0)
    if base not in L:
        return float(base) + off
    l = L[base]
    if not sel:
        return l["start"] + off
    if sel == ".end":
        return l["end"] + off
    w = sel[1:].lower()
    hit = next((x for x in l["words"] if x["w"].lower() == w), None)
    if hit is None:
        sys.exit(f"word '{w}' not in {base}")
    return hit["t"] + off


shots = [{"id": s["id"], "start": round(resolve(s["at"]), 3)} for s in script["shots"]]
for i, s in enumerate(shots):
    s["end"] = shots[i + 1]["start"] if i + 1 < len(shots) else total
events = {k: round(resolve(e), 3) for k, e in script["events"].items()}
json.dump({"total": total, "lines": lines, "shots": shots, "events": events},
          open(os.path.join(ROOT, "src", "episodes", EP, "timing.json"), "w"), indent=1)
for l in lines:
    print(f"{l['id']:4} {l['start']:6.2f}-{l['end']:6.2f}  " + " ".join(f"{w['w']}@{w['t']:.2f}" for w in l["words"]))
for s in shots:
    print(f"shot {s['id']:9} {s['start']:6.2f}-{s['end']:6.2f} ({s['end'] - s['start']:.2f}s)")
print("narration ends", round(t, 2), "of", total)
