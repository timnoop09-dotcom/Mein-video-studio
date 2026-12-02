# Mein Video Studio

Remotion project for narrative 2D motion-graphics shorts (1080×1920, 30 fps).

## Current video: "THE KING IS BACK" (44.4 s = 6.4 s hook + 38 s story)

The video opens with a cold-open **hook** (the King today), then flashes back to the **story**. Each part has its own local clock (`script.json` → `hook` / `events`); global time = local time + part offset.

### Scene plan (sentence → time → 2D scene → camera)

| Global time | Voiceover | Scene | Camera |
|---|---|---|---|
| 0.0–3.0 | "Everybody in this town is sleeping…" | HOOK: the King on a rooftop looks over the city while its windows switch off one by one | Slow push-in |
| 3.0–4.1 | "…except me." | Helm close-up, eyes flare, smirk. ...EXCEPT ME. | Snap cut + shake |
| 4.1–6.4 | "I'm training hard." | Heavy bag in the rain, punches on the beat, big final punch. TRAINING HARD. | Push-in, punch shakes, cut to black |
| 6.4–14.4 | "In this town, they judge you by the clothes on your back." | Flashback (tag 1 YEAR EARLIER): wide rainy neon street, lone outcast → medium shot with OUTFIT VALUE $0 → face close-up. IN THIS TOWN... | Push-ins, cuts |
| 14.4–18.4 | "They laugh when you're at the bottom." | Three hooded rich avatars laugh, shoulder bump, stumble, fists clench, counter $1,250,000 | Low angle, punch-in + shake |
| 18.4–19.8 | "They forget…" | Fist clenches and trembles, red rim light | Slow push + roll |
| 19.8–22.4 | "…who built these streets." | Blueprint city draws itself, turns red. THEY FORGOT WHO BUILT IT. | Pull back |
| 22.4–27.4 | "You wanted a monster?" | DROP: crimson lightning, smoke, embers, 360° turnaround, outfit burns into the King. THE KING IS BACK. | Shake, orbit |
| 27.4–32.4 | "You just woke him up." | Slow-mo reveal, eyes ignite on "woke", shockwave | Push to the helm, snap back |
| 32.4–35.0 | "Now." | Over-the-shoulder walk toward the three | Walking bob |
| 35.0–37.8 | "Every shadow…" | Two black SUVs slide in, headlights throw his shadow forward. NO MERCY. | Wide side shot |
| 37.8–41.4 | "…belongs to me." | The three back away, their glow dies; STREETS CONTROLLED 100% | Reverse angle |
| 41.4–44.4 | – | Back to the present: helm close-up, the city goes to sleep, eyes flare, final hit, black | Slow zoom out |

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
