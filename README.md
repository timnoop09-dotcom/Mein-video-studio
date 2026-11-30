# Mein Video Studio

Remotion project (1080x1920, 30 fps).

## "CAP FILES" trailer (40 s)
- `src/scenes.tsx` – 7 procedurally drawn neo-noir scenes (SVG)
- `src/Trailer.tsx` – edit, subtitles, HUD, grade, grain, letterbox
- `src/timeline.json` – cut points + voice-over timing (shared by video and audio)
- `src/audio.py` – synthesizes score/SFX and mixes the VO -> `public/soundtrack.wav`
- `assets/vo/l*.wav` – English VO (Kokoro TTS, blend 75% `am_michael` + 25% `am_fenrir`, speed 0.9, slight pitch-down with formant preservation)
  Model files (not committed): github.com/thewh1teagle/kokoro-onnx releases `model-files-v1.0` -> `assets/kokoro/`

```
python3 src/audio.py
npm run render   # -> out/video.mp4
```
