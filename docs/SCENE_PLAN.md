# The Echowick — Scene Plan

Audio-first: every sentence is synthesized first (`tts/generate_voice.py`), scene lengths come from the voice, and highlights land on the spoken key word.

**Voice:** Kokoro-82M (local ONNX), deep male blend 60% `am_michael` + 40% `am_onyx`, pitched down ~1.5 semitones (median F0 ≈ 98 Hz), per-chunk speed + hand-placed pauses for tension. **Palette:** `#090A0F` background · `#F8FAFC` text · `#DC2626` accent (key word, monster, highlights). Added on request for more colour: `#F5A524` warm amber (lanterns, fire, cabin light) and `#8FB3E0` cold moonlight (sky, fog, sea, moon). Text stays white + red only. **Font:** Inter.

## Opening wheel — 10 original monsters

| Code | Name | Silhouette |
|---|---|---|
| M-01 | SALT CHOIR | three hooded heads, mouths open in song |
| M-02 | TALLOW MAN | candle-headed man, dripping wax |
| M-03 | MOTHWIFE | veiled woman with moth wings |
| M-04 | KNOCK-BACK | door with a long hand reaching round it |
| M-05 | PALE TENANT | pale face pressed to a window |
| M-06 | GULLET TREE | tree with a gaping mouth |
| M-07 | ECHOWICK **← WINNER** | impossibly tall figure, hooked wick head, red ember |
| M-08 | DROWNED USHER | drowned usher: top hat, lantern, dripping coat |
| M-09 | STILL CHILD | still child with huge empty eyes |
| M-10 | RAIN DEACON | faceless figure under a black umbrella |

## Scenes

| # | Time | Sentence (key word) | 2D scene & camera |
|---|---|---|---|
| 00 | 00.00–03.43s | Ten things crawled out of the fog tonight. (**Ten**) | Wheel of 10 monsters fades up out of fog, camera pushes in from wide, wheel kicks into a fast spin. |
| 01 | 03.43–06.77s | Only one of them… is hunting you. (**hunting**) | Wheel blurs at full speed, pointer rattles, camera drifts closer; ticks slow down, vignette tightens. |
| 02 | 06.77–10.80s | Its name… is the Echowick. (**Echowick**) | Last three ticks crawl, wheel stops on M-07, segment floods Blood Red, camera punches into the icon, ESCAPED TONIGHT callout. |
| 03 | 10.80–13.73s | You missed the last ferry off Harrow Point. (**ferry**) | Wide dock at night, wanderer silhouette at pier end, ferry light shrinking into fog. Timestamp 23:47 + map pin HARROW POINT. Slow pan right. |
| 04 | 13.73–16.63s | So you take the old lighthouse path home. (**lighthouse**) | Cliff headland, dark lighthouse, lantern-lined path snaking up. Wanderer walks in. Callout 3.2 KM. Camera pulls back to reveal, then drifts up. |
| 05 | 16.63–21.13s | Earlier, the old ferryman leaned close and gave you a rule. (**rule**) | Flashback frame (EARLIER · 21:10). Old ferryman with cap, beard and pipe leans toward the wanderer, raises a finger. Push in on his face. |
| 06 | 21.13–23.80s | Never blow out a lantern on the path. (**lantern**) | RULE 1 card. Close-up lantern on stone cairn, flame flickers, ferryman's warning finger in foreground. Slow push + tilt. |
| 07 | 23.80–27.60s | And never answer a voice that sounds like yours. (**yours**) | RULE 2 card. Two mirrored profiles (wanderer vs dark double) with identical waveforms between them; the double's wave turns red on 'yours'. |
| 08 | 27.60–30.70s | Now the fog rolls in, thick off the water. (**fog**) | Side view: wanderer walks the cliff path, sea below. Fog banks roll in layer by layer until the far lanterns are halos. Pan with walker. |
| 09 | 30.70–34.60s | One by one… the lanterns ahead go dark. (**dark**) | Perspective row of lanterns receding; from the far end each one snuffs with a smoke curl. Counter LANTERNS LIT 7 → 2. Camera dollies forward. |
| 10 | 34.60–37.13s | Behind you, something chimes. (**chimes**) | Wanderer freezes, head snaps over shoulder (3/4 close). Red ripple rings bloom in fog behind. Quick zoom on face. |
| 11 | 37.13–41.00s | Then footsteps… matching yours exactly. (**exactly**) | Top-down on the gravel: your boot prints appear, then long narrow prints land in sync behind them, highlighted red. Camera tracks forward. |
| 12 | 41.00–45.70s | Between the rocks, something impossibly tall is keeping pace. (**tall**) | Wide: standing stones in fog, wanderer small in foreground; the Echowick's elongated silhouette glides between stones, wick-tip ember glowing. HEIGHT: UNKNOWN callout. |
| 13 | 45.70–49.50s | It calls your name… in your own voice. (**voice**) | Extreme close on wanderer's eyes (wide, sweat); from the fog a waveform drifts in and morphs into a perfect copy of yours, flashing red. |
| 14 | 49.50–53.00s | You bite your tongue. You do not answer. (**not**) | Wanderer presses hand over mouth, eyes shut; heartbeat pulses the vignette; fog fingers creep in from both sides. |
| 15 | 53.00–55.73s | Up ahead, a cabin window is glowing. (**cabin**) | Fog parts: lone cabin on the cliff edge, window glowing, one lantern lit by the door. Camera pushes toward the window. |
| 16 | 55.73–58.27s | You run inside and slam the door. (**slam**) | Wanderer sprints toward the door (running pose), cut on 'slam' to interior: door slams, camera shake, dust. |
| 17 | 58.27–62.67s | The ferryman is waiting by the fire… smiling. (**ferryman**) | Cabin interior: fireplace, the ferryman in a chair turns his head and smiles. But he left on the ferry. Slow push in. |
| 18 | 62.67–67.23s | “You made it,” he whispers… in your voice. (**your**) | Close on the ferryman's smiling mouth; quote callout; his waveform matches the wanderer's and turns Blood Red. |
| 19 | 67.23–71.63s | And his shadow on the wall wears a long, hooked wick. (**wick**) | Camera tilts up from the ferryman to the firelit wall: his shadow stretches, the head bends into the Echowick's hooked wick with a red ember. |
| 20 | 71.63–74.87s | The rule was never meant to save you. (**never**) | Top-down map: every lit lantern on the trail forms a red funnel leading only to the cabin. Rule cards crack. |
| 21 | 74.87–79.23s | It was meant to bring you home. (**home**) | Exterior cabin; window light dies, last lantern snuffs, smoke curls into a hook. Title THE ECHOWICK. Cut to black. |

## Pipeline

```bash
.venv/bin/python tts/generate_voice.py   # voice.wav + src/data/timing.json
.venv/bin/python tts/mix_audio.py        # procedural SFX + ducked mix.wav
node scripts/stills.mjs [sceneFilter]     # QA stills → out/stills/
npm run render                           # → out/video.mp4
```
