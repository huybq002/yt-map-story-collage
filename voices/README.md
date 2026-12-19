# Giọng đọc miễn phí cho kênh

Mô hình: **VieNeu-TTS v3 Turbo** (Phạm Nguyễn Ngọc Bảo), giấy phép **Apache-2.0** (dùng thương mại được), huấn luyện từ đầu trên ~10.000 giờ tiếng Việt–Anh, 48 kHz, 23 giọng có sẵn (Bắc/Trung/Nam), chạy được trên CPU (khoảng 1× thời gian thực), có clone giọng từ mẫu ngắn.

Loại khác đã xem và **không dùng**: F5-TTS Vietnamese (CC-BY-NC-SA), MMS-TTS (CC-BY-NC), viXTTS (CPML, phi thương mại) vì không cho phép thương mại.

`samples/` có cùng một đoạn đọc bằng 12 giọng để chọn giọng chính. `vieneu_tts.py` là hàm dùng chung cho các skill.
Lưu ý: giấy phép Apache-2.0 áp cho mô hình; kiểm tra thêm điều khoản của dữ liệu/giọng nếu cần dùng cho mục đích thương mại lớn.

## Giọng clone từ video demo
`ref_demo_namminh.mp3` (8 s, cắt từ giọng đọc của `demos/hieuai-lore-life.mp4`, tức giọng edge-tts NamMinh) làm mẫu; dùng `voice="clone"` trong `vieneu_tts.py`. Nghe thử: `samples/clone_demo_namminh.mp3`. Người dùng tự chịu trách nhiệm về bản quyền/điều khoản giọng gốc.

## Giọng tiếng Anh (video thị trường US/UK)
`kokoro_tts.py` — Kokoro-82M (Apache-2.0, CPU). Đã chọn: nam `am_michael`, `am_adam`; nữ `af_heart` (Mỹ) và `bf_emma` (Anh), chọn theo chủ đề. Giọng Việt (VieNeu) vẫn dùng cho bản tiếng Việt.
