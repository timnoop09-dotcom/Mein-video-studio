# Mein Video Studio

Videos made with [Remotion](https://www.remotion.dev/) + Three.js.

## FlowState (`src/FlowState.tsx`)

A 30-second vertical short (1080×1920, 30 fps): a free throw in the final second of a tied
championship game, told as the player's brain drops into the flow state.

- **3D scene** (`@remotion/three`): stylized character built from primitives (`src/Character.tsx`,
  IK arms/legs), arena with blurred crowd, court, hoop and net (`src/Arena.tsx`), golden
  "neural energy" from the temples (`src/Neural.tsx`).
- **Timeline** (`src/timeline.ts`): camera shots, ball path, body pose, lighting states.
- **Overlays** (`src/Overlay.tsx`): scoreboard, word-by-word captions, title, vignette, light flash.
- **Audio** (`audio/`): no music. All foley (crowd, muffled silence, heartbeat, breathing,
  leather creak, slow-motion whoosh, net swish, crowd explosion, sneaker squeaks) is synthesized
  by `audio/mix.py`; the narrator is Kokoro TTS (blend of `am_michael` + `am_fenrir`, phrased with natural pauses, `audio/gen_vo.py`).
  The finished mix lives in `public/mix.wav`.

### Commands

```bash
npm install
python3 audio/mix.py              # rebuild public/mix.wav (numpy, scipy, soundfile)
npm run studio                    # preview
npm run render                    # -> out/video.mp4
```

In a headless container without Remotion's own browser, point it at a local Chrome headless
shell: `REMOTION_BROWSER=/path/to/chrome-headless-shell npm run render`
(WebGL runs via SwiftShader, `swangle`, configured in `remotion.config.ts`).
`node scripts/stills.mjs <dir> <frame...>` renders quick preview stills.
