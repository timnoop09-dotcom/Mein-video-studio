# Scene Plan — Episode 3: *The Drowned Usher*

Third episode of the containment-log series. The wheel locks on **M-08 · THE DROWNED USHER**, then the verdict: *"You are fried."*

- Format: 1080×1920, 30 fps, 80.0 s (2399 frames)
- Font: Inter only. Headline: white text, key word in blood red `#DC2626`.
- Palette: background `#090A0F`, text `#F8FAFC`, accent `#DC2626`; cinema lights: velvet red, marquee gold `#F5A524`,
  neon magenta `#EC4899`, projector cyan `#22D3EE`, flood teal `#14B8A6` (new), sepia/dawn `#FB923C` for the 1952 photo.
- Voice: Kokoro-82M (local ONNX) blend am_michael 0.6 / am_onyx 0.4, pitched down, speedScale 1.2, per-chunk emotion tags.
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
|  0.00s | 3.23s | The wheel turns for the third time. | **third** | `wheel` | intense:0.4 / whisper:0.5 | Colourful containment wheel fades in from fog and starts to spin. |
|  3.23s | 3.37s | Ten monsters… and one cage is dripping wet. | **dripping** | `wheel` | neutral / tremble:0.4 | Wheel blur, heartbeat; a drip sound on 'dripping'. |
|  6.60s | 3.30s | Tonight… it's the Drowned Usher. | **Usher** | `wheel` | tremble:0.5 +breath / intense:0.8 | Wheel crawls and locks on M-08; segment turns red; the usher rises behind the wheel. |
|  9.90s | 2.33s | You are fried. | **fried** | `wheel` | intense:0.5 / intense:1.0 | Verdict: wheel dims, the usher steps out in front, red flash, embers. |
| 12.23s | 3.83s | The old Bijou Cinema reopens for one night only. | **night** | `uh_marquee` | neutral / whisper:0.4 | Rainy street, art-deco marquee: bulbs chase in gold, BIJOU in magenta neon, 'ONE NIGHT ONLY'; protagonist walks in under umbrella. TimelineHeader 23:40 / Map pin. |
| 16.07s | 3.23s | Your ticket says Row M, Seat thirteen. | **thirteen** | `uh_ticket` | neutral / tremble:0.3 | Close-up ticket stub in a gloved hand; ROW M / SEAT 13 punched in red on the key word; counter. |
| 19.30s | 3.67s | A pale usher with a dripping flashlight shows you in. | **flashlight** | `uh_usher` | tremble:0.4 / neutral | Lobby doorway: the usher (pillbox hat, gold buttons, soaked uniform) lifts a cyan flashlight beam into the dark auditorium; drips fall. |
| 22.97s | 3.67s | Rule one: never leave your seat while the film is running. | **never** | `uh_rule1` | intense:0.4 / intense:0.3 | RuleChip 01; seat M13 lit by a spotlight, glowing outline, chain of red X's on the aisle. |
| 26.63s | 4.10s | Rule two: if your feet get wet, don't look down. | **down** | `uh_rule2` | intense:0.4 / whisper:0.5 / whisper:0.8 | RuleChip 02; shoes on the carpet, a water line creeping in; arrow DOWN crossed out. |
| 30.73s | 2.93s | The lights go out, and the film begins. | **film** | `uh_film` | neutral / whisper:0.4 | Auditorium from behind the protagonist: house lights die, curtains open, projector beam cuts the dark with dust. |
| 33.67s | 3.77s | On screen… it's this cinema, flooded to the ceiling. | **flooded** | `uh_screen` | tremble:0.4 / tremble:0.6 | The screen shows the same auditorium under water: teal light, floating seats, film grain flicker. |
| 37.43s | 3.33s | Somewhere in the dark, water starts to drip. | **drip** | `uh_drip` | whisper:0.7 / whisper:0.6 | Dark close-up of the ceiling and armrest; drops fall through the projector beam, ripples on the floor. |
| 40.77s | 3.67s | Something cold soaks through your shoes. | **cold** | `uh_feet` | tremble:0.6 +breath / tremble:0.6 | Low shot at the shoes: teal water rises around them; AnimatedCounter WATER LEVEL cm. |
| 44.43s | 3.37s | One by one, the empty seats around you creak. | **creak** | `uh_rows` | whisper:0.6 / tremble:0.5 | Rows from behind: seats fold down one by one, wet silhouettes appear, dripping. |
| 47.80s | 3.47s | A wet hand rests on your shoulder. | **hand** | `uh_hand` | whisper:0.8+tremble:0.6 +breath / whisper:0.8 | Close-up: protagonist face lit by the screen; a pale pruned hand with water weed lands on the shoulder. |
| 51.27s | 3.60s | A voice whispers: let me show you to a better seat. | **better** | `uh_voice` | tremble:0.4 / whisper:1.0 | Flashlight beam swings beside the face; voice waveform panel 'USHER?'. |
| 54.87s | 3.33s | You stare at the screen and don't look down. | **don't** | `uh_still` | whisper:0.5 / whisper:1.0+tremble:0.6 | Protagonist from behind, frozen; water at ankle height glows teal; RuleChip 02 KEPT. |
| 58.20s | 2.80s | The credits roll, and the lights come up. | **lights** | `uh_lights` | whisper:0.4 / neutral | Credits scroll on screen; warm house lights fade up; relief. |
| 61.00s | 3.33s | Every other seat is empty… and bone dry. | **empty** | `uh_empty` | tremble:0.3 / whisper:0.5 | Lit auditorium wide shot: dry red carpet, all seats up and empty — only M13 is occupied. |
| 64.33s | 4.00s | In the lobby hangs a staff photo from 1952. | **photo** | `uh_lobby` | neutral / tremble:0.3 | Lobby wall: framed sepia photo, TimelineHeader '1952 · BIJOU FLOOD'; camera pushes in. |
| 68.33s | 3.10s | The usher is in it… soaking wet. | **wet** | `uh_photo` | tremble:0.5 / intense:0.7 | Inside the photo: the usher, drops running down the glass; callout 'USHER · DROWNED 1952'. |
| 71.43s | 4.33s | And standing beside him, in Row M… is you. | **you** | `uh_you` | whisper:0.7+tremble:0.6 +breath / intense:1.0 | Pan along the photo to a figure beside the usher — the protagonist's silhouette; red circle on the key word. |
| 75.77s | 4.20s | You never left your seat. | **seat** | `uh_end` | whisper:0.6 / whisper:0.8+tremble:0.5 | Back in the empty auditorium: M13 is wet, a ticket stub on it; projector flickers; end title THE DROWNED USHER / M-08 · STILL LOOSE; fade. |
