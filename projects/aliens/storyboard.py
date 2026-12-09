"""Builds projects/aliens/script.json (storyboard) from text.py + the shot list in shots.py."""
import json, os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from text import CHAPTERS, LINES
try:
    from shots import SHOTS, INTRO, OUTRO
except ImportError:
    SHOTS, INTRO, OUTRO = {}, {"kind": "space", "bh": False}, {"kind": "space", "bh": False, "cards": []}

PLACEHOLDER = {"kind": "space", "bh": False, "cam": {"from": {"r": 5000, "incl": 20, "az": 140, "fov": 60}}}
script = {
    "title": "What If We Discovered Alien Life Tomorrow?",
    "format": {"width": 1920, "height": 1080, "fps": 30},
    "voice": {"engine": "kokoro", "voice": "am_michael", "speed": 0.95, "lang": "en-us", "room": "aliens"},
    "palette": {"bg": "#05060A", "text": "#F3EFE8", "accent": "#FF9B42"},
    "leadIn": 17.0, "tail": 18.0,
    "chapters": [{"id": i, "title": t} for i, t in CHAPTERS],
    "intro": INTRO, "outro": OUTRO,
    "sentences": [{"id": i, "ch": c, "text": t, "key": k, "pause": p, "shot": SHOTS.get(i, PLACEHOLDER)}
                  for i, c, t, k, p in LINES],
}
json.dump(script, open(os.path.join(HERE, "script.json"), "w"), indent=1, ensure_ascii=False)
print("wrote script.json:", len(script["sentences"]), "sentences,", sum(1 for i in SHOTS), "shots defined")
