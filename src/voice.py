"""Deutsches Voice-over mit Piper TTS (Stimme „Thorsten“, Open Source).

Die Stimme wird beim ersten Lauf von den Piper-GitHub-Releases nach assets/voices/ geladen.
synth_lines(lines) -> Liste (startzeit, float32-Audio @ 44,1 kHz)
"""
import os
import tarfile
import urllib.request

import numpy as np
from scipy.signal import resample_poly

SR = 44100
VOICE = "de-thorsten-low"
VOICE_URL = "https://github.com/rhasspy/piper/releases/download/v0.0.2/voice-de-thorsten-low.tar.gz"
VOICE_DIR = os.path.join(os.path.dirname(__file__), "..", "assets", "voices")


def ensure_voice():
    model = os.path.join(VOICE_DIR, f"{VOICE}.onnx")
    if not os.path.exists(model):
        os.makedirs(VOICE_DIR, exist_ok=True)
        tgz = os.path.join(VOICE_DIR, "voice.tar.gz")
        print("Lade Stimme ...", flush=True)
        urllib.request.urlretrieve(VOICE_URL, tgz)
        with tarfile.open(tgz) as t:
            t.extractall(VOICE_DIR, filter="data")
        os.remove(tgz)
    return model


def _fix_phonemes(voice):
    """Neuere espeak-Versionen zerlegen „ç“ (Ich-Laut) in „c“ + Cedille, die alte Stimme kennt
    aber nur das zusammengesetzte Zeichen -> wieder zusammenfügen (sonst „nikt“ statt „nicht“)."""
    import unicodedata
    orig = voice.phonemize

    def fixed(text):
        out = []
        for sent in orig(text):
            merged = []
            for ph in sent:
                if merged and unicodedata.combining(ph):
                    comp = unicodedata.normalize("NFC", merged[-1] + ph)
                    if len(comp) == 1:
                        merged[-1] = comp
                        continue
                merged.append(ph)
            out.append(merged)
        return out

    voice.phonemize = fixed


def synth_lines(lines):
    """lines: [(start_s, max_dauer_s, text)]. Zu lange Sätze werden etwas schneller gesprochen."""
    from piper import PiperVoice, SynthesisConfig

    voice = PiperVoice.load(ensure_voice())
    _fix_phonemes(voice)
    src_sr = voice.config.sample_rate
    out = []
    for start, max_dur, text in lines:
        scale = 1.0
        for _ in range(4):
            cfg = SynthesisConfig(length_scale=scale, noise_scale=0.6, noise_w_scale=0.7)
            pcm = np.concatenate([c.audio_int16_array for c in voice.synthesize(text, cfg)])
            dur = len(pcm) / src_sr
            if dur <= max_dur or scale <= 0.8:
                break
            scale = max(0.8, scale * max_dur / dur)
        audio = pcm.astype(np.float32) / 32768
        audio = resample_poly(audio, SR, src_sr).astype(np.float32)
        # Stille am Anfang/Ende abschneiden
        idx = np.where(np.abs(audio) > 0.02)[0]
        if len(idx):
            audio = audio[max(0, idx[0] - 400): idx[-1] + 2000]
        print(f"  VO {start:5.2f}s  {len(audio) / SR:4.2f}s (max {max_dur:.1f}, Tempo {1 / scale:.2f}x)"
              f"  {text}", flush=True)
        out.append((start, audio))
    return out
