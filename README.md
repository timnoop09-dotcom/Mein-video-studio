# Mein Video Studio

## "The Contract" – 60 s basketball drama (TikTok, 1080×1920, 30 fps, English)

```bash
npm install
pip install piper-tts scipy numpy pillow   # narrator (piper, en-us Ryan) + Audio-Synthese
npm run build                              # audio -> render -> final  =>  out/video.mp4
```

- `audio/build_audio.py` – synthetisierte Filmmusik (Piano → Beat → Streicher → Herzschlag → Bass-Drop bei 0:57),
  SFX (Ball, Regen, Sneaker-Quietschen, Swish, Kugelschreiber-Klick, Handy-Vibration) und englischer Off-Sprecher
  (Piper TTS) mit Ducking. Erzeugt `public/soundtrack.wav` und `src/timing.json`.
- `src/beats.json` – gemeinsame Taktmarken für Bild & Ton (Aufprall, Dribblings, Wurf, Klick, Freeze).
- `src/scenes/S1–S5.tsx` – Szenen; `src/Player.tsx` – Figuren-Rig mit Rim-Light; `src/fx.tsx` – Grain, Regen, Grading, Bokeh.
- `src/Overlay.tsx` – Untertitel im unteren Drittel und das 4-Optionen-Finale.
