"""Generate all spoken lines with Kokoro (offline neural TTS).

Natural-sounding choices: no pitch shifting, blended voice styles for a deeper
narrator, slightly slower pacing and real sentence pauses.

Usage: python3 scripts/voice.py <model_dir> <out_dir>
"""
import sys, json, numpy as np, soundfile as sf
from kokoro_onnx import Kokoro

model_dir, out_dir = sys.argv[1], sys.argv[2]
k = Kokoro(f"{model_dir}/kokoro-v1.0.onnx", f"{model_dir}/voices-v1.0.bin")


def blend(*parts):
    return sum(k.get_voice_style(v) * w for v, w in parts).astype(np.float32)


NARR = blend(("am_michael", 0.65), ("am_onyx", 0.35))  # warm + deep
COACH = blend(("am_fenrir", 0.7), ("am_michael", 0.3))
VOICES = {
    "marcus": blend(("am_onyx", 0.8), ("am_michael", 0.2)),  # deep, confident captain
    "jayden": blend(("am_puck", 0.8), ("am_liam", 0.2)),  # young rookie
    "anthony": blend(("am_eric", 0.7), ("am_fenrir", 0.3)),  # calm veteran
    "chris": blend(("am_liam", 0.75), ("am_echo", 0.25)),  # sharp, defensive
    "daniel": blend(("am_echo", 0.8), ("am_puck", 0.2)),  # nervous shooter
}

# id, voice, text, speed
LINES = [
    ("n01", NARR, "Tomorrow night... the biggest game of their lives begins.", 0.9),
    ("n02", NARR, "The N B A Finals.", 0.88),
    ("n03", NARR, "Five players. One dream. One championship.", 0.92),
    ("n04", NARR, "But tonight... something went terribly wrong.", 0.9),
    ("n05", NARR, "Someone leaked the team's secret game plan to their biggest rivals.", 0.98),
    ("n06", NARR, "The coach knows the information could only have come from one of these five players.", 1.0),
    ("n07", NARR, "He looks at them and says:", 0.95),
    ("c01", COACH, "One of you... betrayed this team.", 0.85),
    ("n08", NARR, "One by one... they defend themselves.", 0.92),
    ("p_marcus", VOICES["marcus"], "Me? I'm the captain! Why would I sell out my own team?", 1.0),
    ("p_jayden", VOICES["jayden"], "I was in my hotel room all night. I swear, Coach!", 1.0),
    ("p_anthony", VOICES["anthony"], "Fifteen years in this league. I have never betrayed anyone.", 0.95),
    ("p_chris", VOICES["chris"], "Check my phone. I wasn't even online last night.", 1.0),
    ("p_daniel", VOICES["daniel"], "Why is everybody looking at me? It wasn't me!", 1.05),
    ("n09", NARR, "But one of them... is lying.", 0.88),
    ("n10", NARR, "Who is the traitor?", 0.88),
    ("n11", NARR, "You decide.", 0.82),
]

meta = {}
for name, voice, text, speed in LINES:
    s, sr = k.create(text, voice=voice, speed=speed, lang="en-us", sentence_pause=0.35, clause_pause=0.15)
    s = np.asarray(s, dtype=np.float32)
    idx = np.where(np.abs(s) > 0.01)[0]
    s = s[max(idx[0] - 600, 0): idx[-1] + 3000]
    sf.write(f"{out_dir}/{name}_raw.wav", s, sr)
    meta[name] = round(len(s) / sr, 3)
    print(name, meta[name])
json.dump(meta, open(f"{out_dir}/raw_durations.json", "w"), indent=1)
