#!/usr/bin/env python3
"""Giọng tiếng Anh miễn phí cho video US/UK (Kokoro-82M qua kokoro-onnx, Apache-2.0, chạy CPU).

Cài:  python3 -m venv kk_venv && kk_venv/bin/pip install kokoro-onnx soundfile
Model (tải một lần, ~350 MB) từ github.com/thewh1teagle/kokoro-onnx/releases/tag/model-files-v1.0:
      kokoro-v1.0.onnx, voices-v1.0.bin
Dùng: kk_venv/bin/python kokoro_tts.py "text" out.wav [voice] [--models DIR]

Giọng đã chọn: nam = am_michael, am_adam (Mỹ); nữ = af_heart (Mỹ) hoặc bf_emma (Anh), chọn theo chủ đề.
"""
import sys, os, soundfile as sf
VOICES = {"male": ["am_michael", "am_adam"], "female": ["af_heart", "bf_emma"]}

def say(text, out, voice="am_michael", models=".", speed=1.0):
    from kokoro_onnx import Kokoro
    k = Kokoro(os.path.join(models, "kokoro-v1.0.onnx"), os.path.join(models, "voices-v1.0.bin"))
    a, sr = k.create(text, voice=voice, speed=speed, lang="en-gb" if voice.startswith("b") else "en-us")
    sf.write(out, a, sr); return len(a) / sr

if __name__ == "__main__":
    a = [x for x in sys.argv[1:] if not x.startswith("--")]
    models = sys.argv[sys.argv.index("--models") + 1] if "--models" in sys.argv else "."
    if "--models" in sys.argv: a.remove(models)
    print(round(say(a[0], a[1], a[2] if len(a) > 2 else "am_michael", models), 2), "s")
