"""Writes SCENEPLAN.md from script.json + computed timings (sentence -> timestamp -> 2D visual -> camera)."""
import sys
import importlib
EPN = sys.argv[1] if len(sys.argv) > 1 else ""
EP2 = EPN in ("ep2", "ep3")                      # episode files share the same layout
sys.argv = [sys.argv[0], "noop"]
R = importlib.import_module(EPN if EP2 else "render")
TITLES = {"ep2": "Part 2: The Way", "ep3": "Part 3: Quarantine"}

ANIM_NAMES = {0: "spring pop per word", 1: "drop-in, jolts on impacts", 2: "soft wipe, word by word", 3: "slow fade, key word last",
              4: "lines rise softly", 5: "word lands with each beam hit", 6: "slide in from left", 7: "creeping zoom, key word swells",
              8: "drift in from alternating sides", 9: "damped spring shake", 10: "rise from below, soft tremble",
              11: "sink in from above", 12: "one word at a time, fade-up", 13: "spring open (signal tuning in)",
              14: "each impact knocks in a word", 15: "appear and slowly sink", 16: "whole line pushes in", 17: "wide tracking tightens", 18: "settles from slightly large", 19: "words appear from the centre outwards"}
lines, _ = R.pacing_report()
out = [f"# Scene plan – {TITLES[EPN]}" if EP2 else "# Scene plan – Bunker", "",
       f"1080×1920 · 30 fps · {R.TOTAL:.1f} s · font Inter · colours #0B0F17 / #F8FAFC / #F59E0B" + (" (captions/UI; the 2D imagery is in full colour)" if EPN == "ep3" else ""), "",
       "| # | Time | Sentence (key word) | 2D visual | Camera | Caption animation | Max gap |",
       "|---|------|---------------------|-----------|--------|-------------------|---------|"]
for i, sc in enumerate(R.SCRIPT):
    cam = "; ".join(f"+{k[0]:.1f}s → ({k[1]}, {k[2]}) ×{k[3]}" for k in sc["camera"]) or "slow continuous push / handheld"
    t0 = R.START[i]
    if EP2:
        sc = dict(sc, visual=f"[{sc['set']}] " + sc["visual"])
    out.append(f"| {i + 1} | {t0:05.2f}–{t0 + R.DUR[i]:05.2f} | {sc['text']} (**{sc['key']}** @ {R.KEY_OFF[i]:.1f}s) | "
               f"{sc['visual']} | {cam} | {ANIM_NAMES[R.ANIM[i]]} | {lines[i][3]:.1f}s |")
open(R.ROOT + (f"/{EPN}/SCENEPLAN.md" if EP2 else "/SCENEPLAN.md"), "w").write("\n".join(out) + "\n")
print("SCENEPLAN.md written")
