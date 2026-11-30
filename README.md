# Mein Video Studio

Remotion project (1080x1920, 30 fps).

## "CAP FILES" trailer (40 s)
- `src/scenes.tsx` – 7 procedurally drawn neo-noir scenes (SVG)
- `src/Trailer.tsx` – edit, subtitles, HUD, grade, grain, letterbox
- `src/timeline.json` – cut points + voice-over timing (shared by video and audio)
- `src/audio.py` – synthesizes score/SFX and mixes the VO -> `public/soundtrack.wav`
- `assets/vo/l*.wav` – English VO (Piper TTS, voice `en-us-ryan-high`, pitched down)

```
python3 src/audio.py
npm run render   # -> out/video.mp4
```
