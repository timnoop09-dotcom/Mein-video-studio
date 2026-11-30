# Mein Video Studio

## THE NBA BETRAYAL – EPISODE 1

A 40-second vertical (1080×1920, 30 fps) animated mystery short, rendered entirely in code:
the 3D scenes use Remotion, react-three-fiber and Three.js, and the soundtrack is synthesised in Python.

Final output: `out/video.mp4`

### Pipeline

1. **Voice-over** (offline neural TTS, Kokoro):
   ```bash
   pip install kokoro-onnx soundfile scipy
   # model files from github.com/thewh1teagle/kokoro-onnx releases (model-files-v1.0)
   python3 scripts/voice.py <dir-with-kokoro-v1.0.onnx-and-voices-v1.0.bin> build/vo
   ```
2. **Score, sound design and mix** → `public/audio/mix.wav` and `public/audio/coach_env.json` (the coach's lip-sync envelope):
   ```bash
   python3 scripts/audio.py
   ```
3. **Render**:
   ```bash
   npm install
   npx remotion render NbaBetrayal out/video.mp4 --crf=18
   ```
   Preview with `npm run studio`.

### Structure

| Path | Purpose |
| --- | --- |
| `src/timeline.ts` | Master shot list and voice-over timings (keep in sync with `scripts/audio.py`) |
| `src/three/cast.ts` | The fixed look of all five players and the coach |
| `src/three/Character.tsx` | Procedural 3D character rig: eyes, lids, brows, mouth, sweat, pose |
| `src/three/Arena.tsx`, `LockerRoom.tsx` | Environments |
| `src/scenes/Shots3D.tsx` | Camera moves and acting for every shot |
| `src/scenes/Overlays.tsx`, `VoteScreen.tsx` | Title, captions, laptop leak close-up, name tags, voting screen |

WebGL runs on SwiftShader (`swangle`) in headless Chromium, so no GPU is needed. See `remotion.config.ts`.
