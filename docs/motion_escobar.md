# Motion Director spec – Pablo Escobar

## CONCEPT
- 9:16, 1080×1920, **30 fps**, ≈87.6 s, 23 shots (one per sentence), voice: Kokoro `am_michael` 0.95.
- Mood: Medellín tropical noir. Warm cash gold against jungle teal, sunset skies, red for violence.
- Cast (2D vector rigs): Pablo (suit silhouette + portrait), workers, soldiers/police (mini rigs), rats, hippos, prop plane.

## DESIGN TOKENS (src/looks.ts → ESCOBAR_LOOK)

| Token | Value | Use |
|---|---|---|
| bg | `#07110F` | background |
| ink | `#F5ECDD` | text, brightest tone |
| accent | `#F4B740` | key word, rim light, impacts |
| mid | `#1F5049` | tone ramp, which tints all greys teal |
| red | `#E8523E` | violence, alarms |
| cool | `#4CB8CC` | screens, police |
| green | `#66CC7C` | money |

- Chapter grades: soft-light two-tone overlay per chapter (see `Video.tsx`).
- Light layers:
  - Rim light (accent) on every figure.
  - Drop shadow and rim highlight (`#relief`).
  - Haze, dust, and parallax bokeh.
  - Impact flash and shockwave (`Impact`).

## RIG
- **Person:** torso, head, arms (upper/fore), legs (thigh/shin), coat/hat/bag. Every part is a `f(frame)`.
  - Idle layer: breathing, head sway and arm sway via noise, so a figure is never frozen.
- **Portrait:** bust, head tilt, hair/cap, moustache.
  - Idle layer: breathing scale and head drift.
- **MiniPerson:** body + arms; idle sway and bob.
- **Particle emitters:**
  - `Impact`: sparks with gravity, stretched along velocity.
  - Paper shreds (rats).
  - Bubbles (jacuzzi).
  - Dust, bokeh.

## RULES (dynamics.md) — how they are applied everywhere
- **Anticipation:** `windUp()` pulls back 6–10 frames (−8 … −15 %) before every fast action. Actions accelerate (slow-in, fast-out) into the hit.
- **Arcs:**
  - Every thrown or dropped object follows `arcPath()` (parabola).
  - Camera moves bow along a curve (CameraRig `bow`, motion looks only).
  - The camera whip pan winds up before it fires.
- **Squash & stretch:** `flight()` stretches along the velocity vector in flight, squashes on landing, then springs back.
- **Hit-stop:**
  - Each impact is defined once in the shot's hit list `H` and passed to `useG(from, H)` and `<Stage hits={H}>`.
  - Time holds for 4 frames on the impact frame, then catches up over 6 frames.
  - Effects on the hit: sharp white/accent flash, radial shockwave, spark burst, decaying screen shake.
- **Idle life:** breathing figures, flickering lamps and candles, drifting dust, camera drift.

## AVOID
- No straight-line object or camera paths.
- No `interpolate` without easing.
- No frozen characters.
- No soft fade on an impact: flash and impact frames instead.

## BEATS (impact frame = spoken key word)

Shared beat template, with % of shot length:

| Phase | Range | What happens |
|---|---|---|
| Establish / idle | 0–20 % | ambient particles, breathing, camera drift |
| Anticipation | 20–45 % | wind-up or pull back |
| Action | 45–65 % | along a curved arc, with stretch |
| Impact | 65–72 % | 4-frame hit-stop, flash, shockwave |
| Follow-through | 72–100 % | settle and reaction |

The exact frames come from the voiceover (`Wd(line, word)`).

| # | Shot | Wind-up | Action (arc) | Impact (word) | Follow-through / idle |
|---|---|---|---|---|---|
| 1 | hook | bundles lift before falling | bundles drop on parabolic arcs onto the table, stretch → squash | **rubber**: bands snap, hit-stop, ring | bundles pulse, Pablo breathes, lamp flickers |
| 2 | cash | camera tucks in | pull-back on a curved crane path | — | pallets glint, figure breathes |
| 3 | title | portrait sinks lower | portrait rises on an arc | **Escobar**: flash + shockwave | portrait breathes, glow pulses |
| 4 | start | plane backs up and dips before take-off | parabolic legs Medellín → Bahamas → Miami | **United**: Miami pin hit | plane bobs, route dashes crawl |
| 5 | cartel | belts rise slightly before dropping | belts slam in from above with squash | **industry**: hit-stop | parcels roll, workers reach |
| 6 | peak | donut shrinks | donut springs in, fill accelerates | **percent** (80 %): hit | number pulse |
| 7 | hide | bundles hang | bundles rain on arcs with stretch/squash | **hidden**: hit | man leans back, pile wobbles |
| 8 | buried | shovel pulls back | shovel strikes; barrels drop with squash; whip pan winds up | **buried**: hit, **stuffed**: hit | dig loop, bundles settle |
| 9 | rats | big rat crouches | leaps on an arc onto the pile | **rats**: hit | shreds fly on arcs |
| 10 | richest | magazine pulls right | whips in on a curved path with rotation | **richest**: hit | magazine settles, ring |
| 11 | zoo | plane hangs high and rises | drops on an arc onto the gate, squash | **planes**: hit | hippos waddle with squash bob |
| 12 | poor | houses squash down | houses spring up with overshoot; ball bounces on parabolas with squash | **houses**: hit | kids cheer |
| 13 | choice | cards shrink | cards flip in on arcs | **silver**, **lead**: hits | cards breathe |
| 14 | bribe | envelope pulls back | slides in on an arc | **bullet**: drops and hits | lamp flickers, man flinches |
| 15 | killed | lights brighten | — | **killed**: hit, lights cut, candles light | candles flicker |
| 16 | deal | bars lift before the slam | bars slam down | **American**: hit; **deal**: stamp hit | the prison builds up with overshoot |
| 17 | jacuzzi | — | camera glides on an arc | — | bubbles, city lights flicker |
| 18 | walked | figure crouches before the first step | walks out on a bobbing arc | **walked**: hit | soldiers march with bob |
| 19 | hunt | counter squashes | count accelerates | **months**: hit | searchlights sweep on arcs |
| 20 | call | — | triangulation lines curve in | **call** lock: hit | waves pulse, van lights blink |
| 21 | rooftop | figure tenses | — | **died**: flash + hit-stop, figure falls away | police stand, calendar settles |
| 22 | end | bars rise first | bars slam down | **But**: hit | cash glow dies |
| — | endcard | title scales up | title slams in | title: hit | line draws |

## REVIEW
- Contact sheet per shot at 0 / 25 / 50 / 68 / 85 %: `node scripts/render-beats.mjs escobar`.
- Check arcs, impact frames, readability and expressions; refine at least once before the final MP4.
