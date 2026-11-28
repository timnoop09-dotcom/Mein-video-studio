# Mein Video Studio

Videos werden mit Python (Pillow) gerendert und per Pipe an FFmpeg übergeben.
Musik und Soundeffekte werden in `src/audio.py` synthetisch erzeugt (numpy/scipy, keine fremden Samples).

```bash
pip install pillow numpy scipy
python3 src/nba_video.py   # -> out/video.mp4 (1080x1920, 30 fps, 29 s, AAC-Stereo)
```
