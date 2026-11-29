# Mein Video Studio

Remotion + three.js Projekt. Aktuelles Video: **„The Free Throw“** – stilisierter 3D-Kurzfilm (1080×1920, 30 fps, 30 s).

## Struktur
- `src/timeline.json` – alle Zeitmarken (Bild **und** Ton lesen daraus)
- `src/scene/` – Arena, Spieler (prozedurales Rig mit IK), Korb/Netz, Publikum, Kamera
- `src/FreeThrow.tsx` – Ebenen (unscharfes Publikum / scharfer Vordergrund), Untertitel, Overlays
- `tools/narration.py` – Erzählerstimme mit Kokoro-TTS (offline)
- `tools/build_audio.py` – synthetisiert alle Foley-Sounds (keine Musik) und mischt `public/audio/mix.wav`

## Rendern
```bash
npm install
python3 tools/build_audio.py      # optional, mix.wav liegt bereits bei
npm run render                    # -> out/video.mp4
```
