# Mein Video Studio

Alles im Video ist selbst erzeugt – keine fremden Clips, Bilder oder Musik:

- `src/court.py` – prozedural animierte Basketball-Szenen (Halle, Spieler mit Skelett-Animation, Ball, Korb)
- `src/nba_video.py` – Texte, Grafiken, Timing; rendert per Pillow und kodiert mit FFmpeg
- `src/voice.py` – deutsches Voice-over mit Piper TTS (Stimme „Thorsten“, wird beim ersten Lauf geladen)
- `src/audio.py` – synthetisierte Soundeffekte und Hallen-Atmosphäre (numpy/scipy)

```bash
pip install pillow numpy scipy piper-tts
python3 src/nba_video.py   # -> out/video.mp4 (1080x1920, 30 fps, 29 s)
```
