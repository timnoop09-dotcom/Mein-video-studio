# Mein Video Studio

Remotion + React Three Fiber project. The scene is real 3D (three.js), rendered headlessly with SwiftShader.

## Current video: "Step-Back" (1080×1920, 30 fps, 30 s)
Stylized 3D short: the Chicago #10 player fakes a drive, plants his foot, steps back behind the arc and hits a three over the defender.

| Shot | Frames | Content |
|---|---|---|
| 1 | 0–150 | Medium-wide, low dribble, fake drive, glowing momentum arrows |
| 2 | 150–390 | Slow-mo sneaker close-up: plant, sparks, weight shift, step back |
| 3 | 390–600 | High side angle, glowing distance marker, jump shot |
| 4 | 600–780 | Ball flies over the outstretched hand, swish |
| 5 | 780–900 | Jogging back with a grin, crowd cheers |

## Commands
```bash
npm install
npm run studio                 # live preview
npm run render                 # -> out/video.mp4
node scripts/stills.mjs 60 300 # preview stills -> out/s<frame>.png
```

## Structure
- `src/scene/choreo.ts` – keyframed choreography (action time in seconds) for the players and the ball
- `src/scene/timeline.ts` – shots, slow-motion mapping (frame → action time), cameras
- `src/scene/Character.tsx` – procedural character rig with two-bone IK
- `src/scene/Arena.tsx` – court, crowd, lights, hoop/net
- `src/scene/Effects.tsx` – arrows, sparks, distance marker, ball trail
- `src/StepBack.tsx` – composition plus text overlays

## English voice-over
- `scripts/voiceover.py` – voice-over lines with timestamps (Kokoro TTS, voice `am_michael`)
- `audio/soundtrack.wav` – final mix: voice-over + arena noise (cheer after the swish) + sneaker squeak
- Muxed afterwards: `ffmpeg -i out/video_silent.mp4 -i audio/soundtrack.wav -c:v copy -c:a aac -shortest out/video.mp4`
