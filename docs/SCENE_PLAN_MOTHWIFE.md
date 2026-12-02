# Scene Plan — Episode 2: *The Mothwife*

Second episode of the containment-log series. Same wheel of ten monsters (M-01…M-10), this time it locks on **M-03 · THE MOTHWIFE**.

- Format: 1080×1920, 30 fps, 80.7 s (2420 frames)
- Font: Inter only. Headline: white text, key word in blood red `#DC2626`.
- Palette (more colour than ep. 1): background `#090A0F`, text `#F8FAFC`, accent `#DC2626`;
  scenery lights in neon magenta `#EC4899`, cyan `#22D3EE`, violet `#A855F7`, amber `#F5A524`, dawn orange `#FB923C`.
- Voice: Kokoro-82M (local ONNX) blend am_michael 0.6 / am_onyx 0.4, pitched down (deep male), speedScale 1.17.
- Render: `npm run render:mothwife` → `out/mothwife.mp4`. Audio: `.venv/bin/python tts/generate_voice.py mothwife && .venv/bin/python tts/mix_audio.py mothwife`.
- Stills QA: `node scripts/stills.mjs mothwife [filter]` → `out/stills/mothwife/`.

## Story
Your car dies on Route 9. The Starlite Motel's night clerk gives you room 7 and two rules: lights off at midnight, never open the door.
Moths swarm the window, a winged shadow passes, someone knocks with the clerk's voice — you stay still. At dawn you switch on the lamp:
dust falls from the ceiling. She was above you all night. Twist: the woman at the desk was the Mothwife; the real clerk, Margaret,
was the knock you didn't answer.

## Voice performance
Kokoro has no emotion control, so every chunk carries an `emo` tag that `tts/generate_voice.py` renders as performance:
`whisper` (breathy, chest removed, softer), `tremble` (fear vibrato ~5.6 Hz + tremolo), `intense` (pushed, saturated, presence boost),
plus `breath: true` for an audible inhale placed inside the preceding pause. Amounts are `tag:0..1`, combinable with `+`.

## Scenes
| Start | Dur | Sentence | Key word | Visual | Voice emotion | Plan |
|---|---|---|---|---|---|---|
|  0.00s | 2.97s | The wheel turns again tonight. | **again** | `wheel` | intense:0.4 / whisper:0.7 | Colourful wheel of the same 10 monsters fades up; spin kicks in. |
|  2.97s | 3.27s | Ten monsters… one empty cage. | **empty** | `wheel` | neutral / whisper:0.6 | Wheel blurs, pointer rattles, vignette tightens. |
|  6.23s | 3.50s | This time… it's the Mothwife. | **Mothwife** | `wheel` | tremble:0.5 +breath / intense:0.8 | Wheel crawls to M-03, segment floods red, the Mothwife rises behind the wheel, wings opening. |
|  9.73s | 2.40s | You are fried. | **fried** | `wheel` | intense:0.5 / intense:1.0 | Verdict line right after the lock: red flash, camera punch-in on the Mothwife, rising embers; crackle sizzle + boom on 'fried'. |
| 12.13s | 3.67s | Your car dies on Route Nine, just before midnight. | **midnight** | `mw_road` | tremble:0.3 / whisper:0.4 | Forest highway at night; sedan coasts to a stop, amber hazards blink, steam from the hood, you step out. 23:52 · ROUTE 9. |
| 15.80s | 3.73s | The only light for miles is the Starlite Motel. | **Starlite** | `mw_motel` | neutral / neutral | Wide: magenta/cyan neon sign STARLITE MOTEL, row of doors, VACANCY in red. You walk toward it. Map pin. |
| 19.53s | 3.53s | The night clerk slides you a key… and a rule. | **rule** | `mw_clerk` | neutral / whisper:0.6 | Office: old woman clerk in cardigan and glasses behind the counter, key with tag 7 slides across; moths circle the ceiling lamp. Push in. |
| 23.07s | 3.27s | At midnight, turn off every light in your room. | **every** | `mw_rule1` | intense:0.4 / intense:0.3 | RULE 01: lamp, ceiling light and TV icons in a row, each switching off with a click. |
| 26.33s | 3.80s | And never open the door, no matter who knocks. | **never** | `mw_rule2` | intense:0.7 / whisper:0.8 | RULE 02: door of room 7, chain lock, peephole glinting; knuckle silhouette. |
| 30.13s | 3.90s | At twelve, you flip the switch. Darkness. | **Darkness** | `mw_dark` | neutral / whisper:0.9 +breath | Room in amber light; clock hits 00:00; click — black, only magenta/cyan neon stripes through the curtain. |
| 34.03s | 3.47s | Outside, the neon sign begins to flicker. | **flicker** | `mw_neon` | whisper:0.4 / tremble:0.4 | Close on the sign: letters stutter, a cloud of moths spirals around the tubes. |
| 37.50s | 3.10s | Hundreds of moths cover your window. | **Hundreds** | `mw_moths` | tremble:0.6 / tremble:0.6 | Inside looking at the window: moths land one after another until the glass is covered. Counter MOTHS ON GLASS. |
| 40.60s | 3.83s | Then something soft brushes the glass. | **soft** | `mw_brush` | whisper:0.9 +breath / whisper:0.9+tremble:0.5 | Close on your face lit by neon; a huge pale furred wing edge sweeps across the window behind you. |
| 44.43s | 3.57s | A shadow with wings as wide as the door. | **wings** | `mw_wings` | tremble:0.7 / tremble:0.8 | Curtain backlit by neon: the Mothwife's silhouette spreads its wings, eye-spots glow through the fabric. WINGSPAN callout. |
| 48.00s | 2.97s | Then… a knock. | **knock** | `mw_knock` | whisper:0.9 +breath / intense:1.0 | Door from inside; each knock shakes it, dust jumps, red impact rings; chain rattles. |
| 50.97s | 3.03s | It's the clerk's voice, begging you to open up. | **begging** | `mw_voice` | tremble:0.6 / intense:0.6+tremble:0.7 | Door + voice waveform labelled CLERK; you back away toward the bed. |
| 54.00s | 4.13s | You remember the rule. You stay perfectly still. | **still** | `mw_still` | whisper:0.6 / whisper:1.0+tremble:0.6 +breath | You sit on the bed hugging your knees in the dark; RULE 02 · KEPT; heartbeat pulse. |
| 58.13s | 4.30s | The knocking stops. At dawn, the sign goes dark. | **dawn** | `mw_dawn` | whisper:0.5 / neutral +breath | Exterior: sky shifts from violet to orange dawn, the neon dies letter by letter. 05:48. |
| 62.43s | 2.20s | You finally switch on the lamp. | **lamp** | `mw_lamp` | neutral | Your hand on the lamp; click — warm amber floods the room. |
| 64.63s | 3.63s | Dust is drifting down… from the ceiling. | **ceiling** | `mw_dust` | tremble:0.5 / whisper:0.8+tremble:0.5 | Glittering gold/violet scale-dust falls through the lamp light; you slowly look up; camera tilts. |
| 68.27s | 3.87s | She has been above you all night. | **above** | `mw_above` | whisper:0.8+tremble:0.7 +breath / intense:1.0 | Reveal: the Mothwife spread flat across the ceiling, wings full of eye-spots, face turning down toward you. |
| 72.13s | 3.73s | The woman at the desk was never the clerk. | **never** | `mw_twist` | tremble:0.4 / intense:0.8 | Flashback to check-in: the clerk's shadow behind the counter has wings and antennae; moth dust on her cardigan. |
| 75.87s | 4.80s | The real one was the knock you didn't answer. | **real** | `mw_real` | whisper:0.6 / whisper:0.7+tremble:0.6 | Outside room 7 at dawn: a dropped flashlight still on, a name tag MARGARET · NIGHT CLERK, a trail of moth dust. Title THE MOTHWIFE. |
