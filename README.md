# Mein Video Studio

Remotion project for narrative 2D motion-graphics shorts (1080×1920, 30 fps).

## Current video: "THE KING IS BACK" (42 s)

### Scene plan (sentence → time → 2D scene → camera)

| Time | Voiceover | Scene | Camera |
|---|---|---|---|
| 0.0–3.0 | "In this town," | Wide rainy neon street, the lone outcast on the sidewalk, passers-by with umbrellas. Location tag + title IN THIS TOWN... | Slow push-in |
| 3.0–6.3 | "they judge you by the clothes on your back." | Medium shot, rain on his shoulders; callout OUTFIT VALUE $0 on "clothes" | Cut in, slow drift |
| 6.3–8.0 | – | Face close-up, eyes down, glances at a cold white glow approaching | Cut to close-up, roll |
| 8.0–12.0 | "They laugh when you're at the bottom." | Three hooded rich avatars walk in laughing (HA HA), shoulder bump at 9.7 s, he stumbles, fists clench, counter $1,250,000 | Low angle, punch-in + shake on the bump |
| 12.0–13.4 | "They forget…" | Extreme close-up: blocky fist clenches and trembles, red rim light creeps in | Slow push + roll |
| 13.4–16.0 | "…who built these streets." | Blueprint city draws itself, turns red; title THEY FORGOT WHO BUILT IT.; darkens into the vacuum | Pull back |
| 16.0–21.0 | "You wanted a monster?" | DROP: crimson lightning, flash, smoke, embers, 360° turnaround while the outfit burns into the King. THE KING IS BACK. | Shake, orbit, decelerating |
| 21.0–26.0 | "You just woke him up." | Slow-mo low-angle reveal: trench coat, winged helm; eyes ignite on "woke"; shockwave at 24.6 s | Push to the helm, snap back |
| 26.0–28.6 | "Now." | Over-the-shoulder walk down the wet street toward the three | Walking bob, push-in |
| 28.6–31.4 | "Every shadow…" | Two black SUVs slide in, headlights throw his shadow forward. NO MERCY. | Wide side shot, slow pan |
| 31.4–35.0 | "…belongs to me." | The three freeze, back away, their glow dies; counter STREETS CONTROLLED 100% | Reverse angle, push-in |
| 35.0–38.85 | "Everybody in this town is sleeping… except me." | Extreme close-up of the helm; the city windows behind him switch off one by one; smirk, eyes flare on "except". ...EXCEPT ME. | Slow zoom out |
| 38.85–42.0 | "I'm training hard." | Rooftop in the rain above the sleeping city: the King pounds a heavy bag on the beat, big final punch, cut to black. TRAINING HARD. | Push-in, punch shakes |

### Structure

- `src/data/script.json` – script, voice settings, titles, event times (single source of truth)
- `src/data/voice-timing.json` – measured voice/phrase timings (generated)
- `src/data/scenes.ts` – storyboard/timing only
- `src/components/` – `CameraRig` (+ parallax `Layer`), `BlockyAvatar`, `City`, `Effects` (rain, embers, lightning, smoke, atmosphere), `SUV`, `Text` (`Headline`, `PunchTitle`, `CalloutLabel`, `AnimatedCounter`, `TimelineHeader`)
- `src/scenes/` – one component per scene

### Workflow

```bash
npm install
pip install kokoro-onnx soundfile scipy
python3 scripts/voice.py        # Kokoro TTS voiceover -> public/audio/vo + voice-timing.json
python3 scripts/soundtrack.py   # synth score + SFX + ducked voice -> public/audio/soundtrack.wav
scripts/stills.sh review 2 9.7 16.1 22.9 37.9   # contact sheet of review stills
npm run render                  # -> out/video.mp4
```
