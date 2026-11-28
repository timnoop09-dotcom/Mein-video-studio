# Mein Video Studio

Alles im Video ist selbst erzeugt – keine fremden Clips, Bilder oder Musik:

- `src/court.py` – prozedural animierte Basketball-Szenen (Halle, Spieler mit Skelett-Animation, Ball, Korb)
- `src/nba_video.py` – Texte, Grafiken, Timing; rendert per Pillow und kodiert mit FFmpeg
- `src/voice.py` – englisches Voice-over mit Kokoro TTS (Stimme „af_heart“, Modell wird beim ersten Lauf geladen)
- `src/audio.py` – synthetisierte Soundeffekte und Hallen-Atmosphäre (numpy/scipy)

```bash
pip install pillow numpy scipy kokoro-onnx
python3 src/nba_video.py   # -> out/video.mp4 (1080x1920, 30 fps, 29 s)
```
