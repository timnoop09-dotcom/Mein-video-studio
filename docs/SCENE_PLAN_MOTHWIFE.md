# Scene Plan — Episode 2: *The Mothwife*

Second episode of the containment-log series. Same wheel of ten monsters (M-01…M-10), this time it locks on **M-03 · THE MOTHWIFE**.

- Format: 1080×1920, 30 fps, 79.6 s (2388 frames)
- Font: Inter only. Headline: white text, key word in blood red `#DC2626`.
- Palette (more colour than ep. 1): background `#090A0F`, text `#F8FAFC`, accent `#DC2626`;
  scenery lights in neon magenta `#EC4899`, cyan `#22D3EE`, violet `#A855F7`, amber `#F5A524`, dawn orange `#FB923C`.
- Voice: Kokoro-82M (local ONNX) blend am_michael 0.6 / am_onyx 0.4, pitched down (deep male), speedScale 1.12.
- Render: `npm run render:mothwife` → `out/mothwife.mp4`. Audio: `.venv/bin/python tts/generate_voice.py mothwife && .venv/bin/python tts/mix_audio.py mothwife`.
- Stills QA: `node scripts/stills.mjs mothwife [filter]` → `out/stills/mothwife/`.

## Story
Your car dies on Route 9. The Starlite Motel's night clerk gives you room 7 and two rules: lights off at midnight, never open the door.
Moths swarm the window, a winged shadow passes, someone knocks with the clerk's voice — you stay still. At dawn you switch on the lamp:
dust falls from the ceiling. She was above you all night. Twist: the woman at the desk was the Mothwife; the real clerk, Margaret,
was the knock you didn't answer.

## Scenes
| Start | Dur | Sentence | Key word | Visual | Plan |
|---|---|---|---|---|---|
|  0.00s | 2.97s | The wheel turns again tonight. | **again** | `wheel` | Colourful wheel of the same 10 monsters fades up; spin kicks in. |
|  2.97s | 3.57s | Ten monsters… one empty cage. | **empty** | `wheel` | Wheel blurs, pointer rattles, vignette tightens. |
|  6.53s | 3.80s | This time… it's the Mothwife. | **Mothwife** | `wheel` | Wheel crawls to M-03, segment floods red, the Mothwife rises behind the wheel, wings opening. |
| 10.33s | 3.83s | Your car dies on Route Nine, just before midnight. | **midnight** | `mw_road` | Forest highway at night; sedan coasts to a stop, amber hazards blink, steam from the hood, you step out. 23:52 · ROUTE 9. |
| 14.17s | 3.90s | The only light for miles is the Starlite Motel. | **Starlite** | `mw_motel` | Wide: magenta/cyan neon sign STARLITE MOTEL, row of doors, VACANCY in red. You walk toward it. Map pin. |
| 18.07s | 3.60s | The night clerk slides you a key… and a rule. | **rule** | `mw_clerk` | Office: old woman clerk in cardigan and glasses behind the counter, key with tag 7 slides across; moths circle the ceiling lamp. Push in. |
| 21.67s | 3.63s | At midnight, turn off every light in your room. | **every** | `mw_rule1` | RULE 01: lamp, ceiling light and TV icons in a row, each switching off with a click. |
| 25.30s | 3.93s | And never open the door, no matter who knocks. | **never** | `mw_rule2` | RULE 02: door of room 7, chain lock, peephole glinting; knuckle silhouette. |
| 29.23s | 3.60s | At twelve, you flip the switch. Darkness. | **Darkness** | `mw_dark` | Room in amber light; clock hits 00:00; click — black, only magenta/cyan neon stripes through the curtain. |
| 32.83s | 3.63s | Outside, the neon sign begins to flicker. | **flicker** | `mw_neon` | Close on the sign: letters stutter, a cloud of moths spirals around the tubes. |
| 36.47s | 3.20s | Hundreds of moths cover your window. | **Hundreds** | `mw_moths` | Inside looking at the window: moths land one after another until the glass is covered. Counter MOTHS ON GLASS. |
| 39.67s | 3.57s | Then something soft brushes the glass. | **soft** | `mw_brush` | Close on your face lit by neon; a huge pale furred wing edge sweeps across the window behind you. |
| 43.23s | 3.77s | A shadow with wings as wide as the door. | **wings** | `mw_wings` | Curtain backlit by neon: the Mothwife's silhouette spreads its wings, eye-spots glow through the fabric. WINGSPAN callout. |
| 47.00s | 2.77s | Then… a knock. | **knock** | `mw_knock` | Door from inside; each knock shakes it, dust jumps, red impact rings; chain rattles. |
| 49.77s | 3.33s | It's the clerk's voice, begging you to open up. | **begging** | `mw_voice` | Door + voice waveform labelled CLERK; you back away toward the bed. |
| 53.10s | 3.77s | You remember the rule. You stay perfectly still. | **still** | `mw_still` | You sit on the bed hugging your knees in the dark; RULE 02 · KEPT; heartbeat pulse. |
| 56.87s | 4.00s | The knocking stops. At dawn, the sign goes dark. | **dawn** | `mw_dawn` | Exterior: sky shifts from violet to orange dawn, the neon dies letter by letter. 05:48. |
| 60.87s | 2.30s | You finally switch on the lamp. | **lamp** | `mw_lamp` | Your hand on the lamp; click — warm amber floods the room. |
| 63.17s | 3.73s | Dust is drifting down… from the ceiling. | **ceiling** | `mw_dust` | Glittering gold/violet scale-dust falls through the lamp light; you slowly look up; camera tilts. |
| 66.90s | 3.60s | She has been above you all night. | **above** | `mw_above` | Reveal: the Mothwife spread flat across the ceiling, wings full of eye-spots, face turning down toward you. |
| 70.50s | 3.93s | The woman at the desk was never the clerk. | **never** | `mw_twist` | Flashback to check-in: the clerk's shadow behind the counter has wings and antennae; moth dust on her cardigan. |
| 74.43s | 5.17s | The real one was the knock you didn't answer. | **real** | `mw_real` | Outside room 7 at dawn: a dropped flashlight still on, a name tag MARGARET · NIGHT CLERK, a trail of moth dust. Title THE MOTHWIFE. |
