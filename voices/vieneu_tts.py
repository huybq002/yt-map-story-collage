#!/usr/bin/env python3
"""Giọng đọc tiếng Việt miễn phí cho các skill video (VieNeu-TTS v3 Turbo, Apache-2.0, chạy CPU, 48 kHz).

Cài một lần:   python3 -m venv venv && venv/bin/pip install vieneu soundfile "tokenizers==0.22.1"
Dùng:          venv/bin/python vieneu_tts.py "lời đọc" out.wav [Tên giọng]
Nhiều dòng:    venv/bin/python vieneu_tts.py --lines lines.txt outdir [Tên giọng]   (mỗi dòng "MÃ|lời" → outdir/MÃ.wav)
Clone giọng:   Vieneu().infer(text, ref_audio="mau_giong.wav")  — chỉ dùng mẫu giọng của chính bạn hoặc có giấy phép.
Giọng mặc định: xem DEFAULT_VOICE. Danh sách giọng: tts.list_preset_voices().
Mạng bị proxy: đặt REQUESTS_CA_BUNDLE / SSL_CERT_FILE tới CA bundle trước khi chạy (lần đầu tải mô hình từ huggingface.co).
"""
import os, sys

DEFAULT_VOICE = "Thiện Minh"          # Nam · Bắc · kể chuyện (chọn lại sau khi nghe voices/samples/)

def make():
    from vieneu import Vieneu
    return Vieneu()

REF_DEMO = os.path.join(os.path.dirname(os.path.abspath(__file__)), "ref_demo_namminh.mp3")
REF_TEXT = "Nếu bạn được sinh ra là Orin Vale bạn sẽ đóng được cánh cổng cuối cùng của thế giới Rồi đứng canh nó một mình Suốt hai mươi năm"

def say(tts, text, out, voice=DEFAULT_VOICE):
    """voice="clone" → giọng clone từ mẫu demo (REF_DEMO, 8 s đầu được dùng)."""
    a = tts.infer(text, ref_audio=REF_DEMO, ref_text=REF_TEXT) if voice == "clone" else tts.infer(text, voice=voice); tts.save(a, out); return len(a) / tts.sample_rate

if __name__ == "__main__":
    args = sys.argv[1:]
    tts = make()
    if args and args[0] == "--lines":
        os.makedirs(args[2], exist_ok=True); voice = args[3] if len(args) > 3 else DEFAULT_VOICE
        for ln in open(args[1], encoding="utf-8"):
            if "|" in ln and not ln.startswith("#"):
                i, t = ln.rstrip("\n").split("|", 1); print(i, round(say(tts, t, f"{args[2]}/{i}.wav", voice), 2), "s")
    else:
        print(round(say(tts, args[0], args[1], args[2] if len(args) > 2 else DEFAULT_VOICE), 2), "s")
