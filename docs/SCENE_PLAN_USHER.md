# Scene Plan — Episode 3: *The Drowned Usher*

Third episode of the containment-log series. The wheel locks on **M-08 · THE DROWNED USHER**, then the verdict: *"You are fried."*

- Format: 1080×1920, 30 fps, 98.2 s (2945 frames)
- Font: Inter only. Headline: white text, key word in blood red `#DC2626`.
- Palette: background `#090A0F`, text `#F8FAFC`, accent `#DC2626`; cinema lights: velvet red, marquee gold `#F5A524`,
  neon magenta `#EC4899`, projector cyan `#22D3EE`, flood teal `#14B8A6` (new), sepia/dawn `#FB923C` for the 1952 photo.
- Voice: Kokoro-82M (local ONNX) blend am_onyx 0.55 / am_michael 0.45, pitch 0.90 (deeper), speedScale 1.15 with slow per-chunk speeds (0.70–0.90).
  Direction: deep, eerie, mysterious narrator; slow and controlled; whispers at the tensest moments; sudden surges (`intense`);
  long pauses (0.8–2.0 s) before twists; key words in their own slower chunks for cinematic stress.
- Mix: quiet background (rumble bed −6 dB, noisy SFX halved, SFX bus −6 dB + lowpass), cleaner whispers (less breath noise),
  linear two-pass loudnorm to −15 LUFS so pauses stay quiet instead of being pumped up.
- Render: `npm run render:usher` → `out/usher.mp4`. Audio: `.venv/bin/python tts/generate_voice.py usher && .venv/bin/python tts/mix_audio.py usher`.
- Stills QA: `node scripts/stills.mjs usher [filter]` → `out/stills/usher/`.

## Story
The old Bijou Cinema reopens for one night. Your ticket: Row M, Seat 13. A pale, dripping usher shows you in. Two rules on the back:
never leave your seat while the film runs; if your feet get wet, don't look down. The film shows this very cinema, flooded.
Water drips, rises to your shoes, wet strangers fill the empty seats, a wet hand rests on your shoulder and whispers of a better seat.
You keep your eyes on the screen. Lights up: every seat empty, bone dry. In the lobby, a staff photo from the 1952 flood —
the usher, soaking wet, and standing beside him, in Row M… you. You never left your seat.

## Escalation beats (something new every 2–3 s)
rain + chasing marquee bulbs → ticket punch + drop of water → flashlight clicks on → spotlight on M13 + red X's → water creeps
toward the shoes → lights die + film countdown → screen floods → drops through the projector beam → water level counter →
silhouettes appear seat by seat → hand lands → shadow usher whispers → heartbeat stillness → credits/lights up → empty hall →
photo push-in → water runs down the glass → red ring around *you* → wet seat with the ticket stub, end title.

## Scenes
| Start | Dur | Sentence | Key word | Visual | Voice emotion | Plan |
|---|---|---|---|---|---|---|
|  0.00s | 3.37s | The wheel turns for the third time. | **third** | `wheel` | intense:0.3 / whisper:0.6 | Colourful containment wheel fades in from fog and starts to spin. |
|  3.37s | 4.63s | Ten monsters… and one cage is dripping wet. | **dripping** | `wheel` | neutral / whisper:0.5 / tremble:0.5+whisper:0.4 | Wheel blur, heartbeat; a drip sound on 'dripping'. |
|  8.00s | 4.13s | Tonight… it's the Drowned Usher. | **Usher** | `wheel` | whisper:0.6 +breath / intense:0.9 | Wheel crawls and locks on M-08; segment turns red; the usher rises behind the wheel. |
| 12.13s | 2.90s | You are fried. | **fried** | `wheel` | whisper:0.5 / intense:1.0 | Verdict: wheel dims, the usher steps out in front, red flash, embers. |
| 15.03s | 4.13s | The old Bijou Cinema reopens for one night only. | **night** | `uh_marquee` | neutral / whisper:0.5 | Rainy street, art-deco marquee: bulbs chase in gold, BIJOU in magenta neon, 'ONE NIGHT ONLY'; protagonist walks in under umbrella. TimelineHeader 23:40 / Map pin. |
| 19.17s | 4.30s | Your ticket says Row M, Seat thirteen. | **thirteen** | `uh_ticket` | neutral / neutral / intense:0.5 | Close-up ticket stub in a gloved hand; ROW M / SEAT 13 punched in red on the key word; counter. |
| 23.47s | 4.57s | A pale usher with a dripping flashlight shows you in. | **flashlight** | `uh_usher` | tremble:0.4 / whisper:0.4 / neutral | Lobby doorway: the usher (pillbox hat, gold buttons, soaked uniform) lifts a cyan flashlight beam into the dark auditorium; drips fall. |
| 28.03s | 4.63s | Rule one: never leave your seat while the film is running. | **never** | `uh_rule1` | intense:0.4 / intense:0.7 / whisper:0.4 | RuleChip 01; seat M13 lit by a spotlight, glowing outline, chain of red X's on the aisle. |
| 32.67s | 4.90s | Rule two: if your feet get wet, don't look down. | **down** | `uh_rule2` | intense:0.4 / whisper:0.6 / whisper:1.0 | RuleChip 02; shoes on the carpet, a water line creeping in; arrow DOWN crossed out. |
| 37.57s | 3.43s | The lights go out, and the film begins. | **film** | `uh_film` | whisper:0.4 / whisper:0.6 | Auditorium from behind the protagonist: house lights die, curtains open, projector beam cuts the dark with dust. |
| 41.00s | 4.90s | On screen… it's this cinema, flooded to the ceiling. | **flooded** | `uh_screen` | tremble:0.4 / tremble:0.5 / intense:0.6+tremble:0.5 | The screen shows the same auditorium under water: teal light, floating seats, film grain flicker. |
| 45.90s | 3.80s | Somewhere in the dark, water starts to drip. | **drip** | `uh_drip` | whisper:0.9 / whisper:0.9 | Dark close-up of the ceiling and armrest; drops fall through the projector beam, ripples on the floor. |
| 49.70s | 4.03s | Something cold soaks through your shoes. | **cold** | `uh_feet` | whisper:0.7+tremble:0.6 +breath / tremble:0.6 | Low shot at the shoes: teal water rises around them; AnimatedCounter WATER LEVEL cm. |
| 53.73s | 4.33s | One by one, the empty seats around you creak. | **creak** | `uh_rows` | whisper:0.7 / tremble:0.4 / intense:0.6 | Rows from behind: seats fold down one by one, wet silhouettes appear, dripping. |
| 58.07s | 3.83s | A wet hand rests on your shoulder. | **hand** | `uh_hand` | whisper:1.0+tremble:0.6 +breath / whisper:0.9 | Close-up: protagonist face lit by the screen; a pale pruned hand with water weed lands on the shoulder. |
| 61.90s | 4.03s | A voice whispers: let me show you to a better seat. | **better** | `uh_voice` | tremble:0.4 / whisper:1.0 | Flashlight beam swings beside the face; voice waveform panel 'USHER?'. |
| 65.93s | 4.27s | You stare at the screen and don't look down. | **don't** | `uh_still` | whisper:0.6 / whisper:1.0+tremble:0.6 +breath | Protagonist from behind, frozen; water at ankle height glows teal; RuleChip 02 KEPT. |
| 70.20s | 3.23s | The credits roll, and the lights come up. | **lights** | `uh_lights` | whisper:0.4 / neutral | Credits scroll on screen; warm house lights fade up; relief. |
| 73.43s | 4.03s | Every other seat is empty… and bone dry. | **empty** | `uh_empty` | tremble:0.3 / whisper:0.6 | Lit auditorium wide shot: dry red carpet, all seats up and empty — only M13 is occupied. |
| 77.47s | 5.17s | In the lobby hangs a staff photo from 1952. | **photo** | `uh_lobby` | neutral / tremble:0.3 / whisper:0.5 | Lobby wall: framed sepia photo, TimelineHeader '1952 · BIJOU FLOOD'; camera pushes in. |
| 82.63s | 3.80s | The usher is in it… soaking wet. | **wet** | `uh_photo` | tremble:0.5 / intense:0.8 | Inside the photo: the usher, drops running down the glass; callout 'USHER · DROWNED 1952'. |
| 86.43s | 6.50s | And standing beside him, in Row M… is you. | **you** | `uh_you` | whisper:0.8 +breath / whisper:0.9+tremble:0.6 / intense:1.0 | Pan along the photo to a figure beside the usher — the protagonist's silhouette; red circle on the key word. |
| 92.93s | 5.23s | You never left your seat. | **seat** | `uh_end` | whisper:0.6 / whisper:0.9+tremble:0.5 | Back in the empty auditorium: M13 is wet, a ticket stub on it; projector flickers; end title THE DROWNED USHER / M-08 · STILL LOOSE; fade. |
