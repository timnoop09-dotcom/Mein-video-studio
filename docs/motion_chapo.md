# Motion Director spec – The Escape of El Chapo

## CONCEPT
- 9:16, 1080×1920, **30 fps**, ≈87.4 s, 24 shots (one per sentence), voice: Kokoro `am_michael` 0.95.
- Mood: night-time prison thriller. Navy and violet night, CCTV teal, sodium-orange lights, police red/blue.
- Cast (2D vector rigs): El Chapo (silhouette + cap portrait), guards and marines (mini rigs), CCTV camera, rail bike, helicopters, jet.

## DESIGN TOKENS (src/looks.ts → CHAPO_LOOK)

| Token | Value | Use |
|---|---|---|
| bg | `#090B18` | background |
| ink | `#EEF0F8` | text, brightest tone |
| accent | `#FFB648` | key word, rim light, impacts |
| mid | `#2D3A72` | tone ramp, which tints all greys navy |
| red | `#F2464F` | REC, alarm |
| cool | `#3ED8C8` | CCTV, screens |
| green | `#7BD389` | — |

- Chapter grades: per chapter (see `Video.tsx`).
- Light layers:
  - Rim light (accent).
  - Drop shadow and rim highlight.
  - Haze, dust, bokeh.
  - Impact flash and shockwave.

## RIG
Same rig set as Escobar:
- Person: multi-part limbs with an idle noise layer.
- Portrait: breathing and head drift.
- MiniPerson: sway and bob.
- Particle emitters: `Impact` sparks, dirt chunks (tunnel), sparks (hammering).

## RULES / AVOID
See `motion_escobar.md`. The same toolkit applies: `windUp`, `arcPath`, `flight`, hit-stop through `useG(from, H)` + `<Stage hits={H}>`, curved camera bows, idle layers.

## BEATS (impact frame = spoken key word)

| # | Shot | Wind-up | Action (arc) | Impact (word) | Follow-through / idle |
|---|---|---|---|---|---|
| 1 | hook | searchlight swings back | sweeps on an arc | **secure**: hit | stars twinkle, light sweeps |
| 2 | shower | figure turns | walks a curved path to the corner | **never**: hit as he vanishes | CCTV noise, REC blink |
| 3 | title | portrait sinks | rises on an arc | **Chapo**: hit | breathes, glow |
| 4 | boss | camera tucks | routes fan out on arcs | **global**: hit | Sinaloa glow pulses |
| 5 | shorty | shadow shrinks first | shadow grows with overshoot | **small**: hit | figure breathes |
| 6 | tunnels | — | dig front advances; parcels hop along on arcs | **tunnels**: hit | parcels loop |
| 7 | laundry | cart pulled back | pushed out with acceleration | **laundry**: hit at the gate | cart rocks |
| 8 | caught | stamp lifts | stamp slams | **caught**: hit | year number settles |
| 9 | watched | monitors dark | monitors pop on with squash | **cameras**: hit | all screens flicker |
| 10 | blind | camera pulls back | whips to the corner | **corner**: hit | hatch pulses |
| 11 | hole | tile shudders | tile flips off on an arc | **hole**: hit | glow from below |
| 12 | tunnel | drill head pulls back | tunnel races on, counter accelerates | **long**: hit | lamp glow |
| 13 | motor | bike rolls back | accelerates past with stretch | **motorcycle**: hit | lights flicker |
| 14 | noise | meter dips | spikes | **hammering**: hit | meters bounce |
| 15 | gone | guards crouch at the door | burst in on arcs | **gone**: hit | beam on the hole |
| 16 | house | whip pan winds up | pans on an arc | **house**: hit | dust from the shaft |
| 17 | manhunt | helicopters dip | swing in on arcs | **manhunt**: hit | searchlights sweep |
| 18 | marines | marines crouch | advance with bob | **stormed**: hit with flash | muzzle flashes |
| 19 | drain | — | crawl cycle; car brakes with squash | **highway**: hit | siren blink |
| 20 | usa | jet taxis back | flies a parabola | **States**: hit | jet bank |
| 21 | life | gavel lifts high | strikes on an arc | **sentenced**: hit, **life**: stamp hit | judge settles |
| 22 | adx | camera tucks | crane arc | **secure**: hit | searchlight |
| 23 | end | dashed tunnel builds | runs on, then stops dead | **no**: hit + X | figure breathes |
| — | endcard | title scales up | title slams in | title: hit | line draws |

## REVIEW
- Contact sheet per shot at 0 / 25 / 50 / 68 / 85 %: `node scripts/render-beats.mjs chapo`.
- Fix stiff motion, overlaps and readability, then render the final MP4.
