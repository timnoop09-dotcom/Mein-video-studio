"""Generate the voiceover with kokoro-onnx (am_michael, speed 0.95, en-us).

Reads script.json, renders each sentence separately, trims silence, inserts the
scripted pauses, writes public/voiceover.wav and src/timing.json (scene start /
end and the onset of each scene's key word, all in seconds).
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

script = json.load(open(os.path.join(ROOT, "script.json")))
v = script["voice"]
kokoro = Kokoro(MODEL, VOICES)


def say(text):
    samples, sr = kokoro.create(text, voice=v["voice"], speed=v["speed"], lang=v["lang"])
    return np.asarray(samples, dtype=np.float32), sr


def trim(x, sr, thr=0.012, pad=0.04):
    idx = np.where(np.abs(x) > thr)[0]
    if len(idx) == 0:
        return x
    a = max(0, idx[0] - int(pad * sr))
    b = min(len(x), idx[-1] + int(pad * sr))
    return x[a:b]


def phrase_onsets(x, sr, thr=0.012, min_gap=0.12):
    """Times (s) where speech resumes after a pause inside one chunk."""
    win = int(0.01 * sr)
    env = np.array([np.abs(x[i:i + win]).max() for i in range(0, len(x) - win, win)])
    loud = env > thr
    res, quiet = [], 0
    for i, l in enumerate(loud):
        if l:
            if quiet * 0.01 >= min_gap:
                res.append(i * 0.01)
            quiet = 0
        else:
            quiet += 1
    return res


def phrase_spans(x, sr, thr=0.012, min_gap=0.12):
    """(start, end) of each spoken phrase in a chunk, split at pauses."""
    win = int(0.01 * sr)
    env = np.array([np.abs(x[i:i + win]).max() for i in range(0, len(x) - win, win)]) > thr
    spans, start, quiet = [], None, 0
    for i, l in enumerate(env):
        if l:
            if start is None:
                start = i
            elif quiet * 0.01 >= min_gap:
                spans.append((start * 0.01, (i - quiet) * 0.01)); start = i
            quiet = 0
        else:
            quiet += 1
    if start is not None:
        spans.append((start * 0.01, (len(env) - quiet) * 0.01))
    return spans


def speech_len(text, sr_hint=None):
    x, sr = say(text)
    return len(trim(x, sr)) / sr


out, timing, sr = [], [], 24000
t = script["leadIn"]
out.append(np.zeros(int(t * sr), np.float32))
for sc in script["scenes"]:
    x, sr = say(sc["tts"])
    x = trim(x, sr)
    dur = len(x) / sr
    spans = phrase_spans(x, sr)
    phrases = [ph for ph in re.split(r"(?:\.\.\.|[.,…—;:?!])+", sc["tts"])]
    offs, pos = [], 0
    for ph in phrases:  # character offset of each text phrase
        i = sc["tts"].find(ph, pos); offs.append(i); pos = i + len(ph)
    pairs = [(o, ph) for o, ph in zip(offs, phrases) if ph.strip()]

    def word_onset(word):
        """Onset of a word: its phrase's audio span (found via pauses), then letter-proportional inside it."""
        m = re.search(re.escape(word), sc["tts"], re.IGNORECASE)
        if not m:
            return 0.0
        if len(pairs) == len(spans):
            for (o, ph), (a, b) in zip(pairs, spans):
                if o <= m.start() < o + len(ph):
                    letters = lambda t: len(re.sub(r"[^A-Za-z]", "", t))
                    before = letters(sc["tts"][o:m.start()])
                    frac = before / max(1, letters(ph))
                    return a + frac * (b - a)
        # fallback: duration of the spoken text before the word, snapped to a pause it follows
        raw = sc["tts"][: m.start()].rstrip()
        prefix = raw.strip(" .,…-—")
        if not prefix:
            return 0.0
        onset = min(dur * 0.9, speech_len(prefix) - 0.02)
        if raw.endswith((".", ",", "…", "—")):
            near = [a for a, _ in spans if abs(a - onset) < 0.4]
            if near:
                onset = min(near, key=lambda o: abs(o - onset))
        print(f"  [{sc['id']}] '{word}': fallback timing ({len(pairs)} phrases / {len(spans)} pauses)")
        return max(0.0, onset)

    entry = {"id": sc["id"], "start": round(t, 3), "speechEnd": round(t + dur, 3),
             "keyAt": round(t + word_onset(sc["key"]), 3)}
    if sc.get("marks"):
        entry["marks"] = {k: round(t + word_onset(w), 3) for k, w in sc["marks"].items()}
    timing.append(entry)
    out.append(x)
    t += dur
    gap = sc["pauseAfter"]
    out.append(np.zeros(int(gap * sr), np.float32))
    t += gap
out.append(np.zeros(int(script["tail"] * sr), np.float32))
t += script["tail"]

audio = np.concatenate(out)
audio = audio / max(1e-6, np.abs(audio).max()) * 0.89
sf.write(os.path.join(ROOT, "public", "voiceover.wav"), audio, sr)
# each scene ends where the next starts
for i, s in enumerate(timing):
    s["end"] = timing[i + 1]["start"] if i + 1 < len(timing) else round(t, 3)
json.dump({"total": round(t, 3), "scenes": timing}, open(os.path.join(ROOT, "src", "timing.json"), "w"), indent=2)
print(json.dumps(timing, indent=1), "\nTOTAL", round(t, 2))
