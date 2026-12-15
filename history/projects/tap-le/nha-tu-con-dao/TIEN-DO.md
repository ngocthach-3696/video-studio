# Tiến độ – Tập lẻ "Nhà tù Côn Đảo"

- [x] Kịch bản 95 câu, duyệt 2026-12-15 ("ok được rồi đó"). Câu chào tạm A. Nhạc tạm mặc định (historical-documentary).
- [x] Giọng: xong 95/95 câu (2026-12-15), 1 lần/câu, tổng ~5:33 lời; đã chép sang audio/. Cần nghe lại: s084 (Whisper nghe "biệt giam" thành "Việt Nam"), đuôi ngắn s041 s095.
- [x] Prompt: characters/make-jobs.mjs (6 nhân vật), build-project.mjs → flow-jobs.json (95 job), project.json.
- [ ] Ảnh Flow: đang chạy từ 2026-12-16 00:10.
  - Flow project (2026-12-16): https://flow.google.com/project/bd7c2f88-d81f-433a-babf-c39390f46ef2 (9:16, x1, Nano Banana 2.1), đã điền vào .playwright-mcp/batch-condao.js.
  - Cổng 8771: `bash lot.sh serve` (nền), `bash lot.sh refs`, `bash lot.sh chars` → nhân vật trước, rồi `bash lot.sh next 12` + `bash nextlot.sh lo-NN`.
  - 2026-12-16 00:21: 6/6 nhân vật xong (sheets/nv-1.jpg) + s001. s002 bị Flow báo "hoạt động bất thường" (cùng ngày đã tạo ~100 ảnh Củ Chi) → DỪNG, không lách. todo.json đang xếp s002–s013. Chạy tiếp: bash lot.sh serve, rồi batch-condao.js.
- [ ] HyperFrames: tập ĐẦU TIÊN áp dụng (người dùng 2026-12-16), 1 bản đồ động + 1–2 cảnh số liệu; cho xem khung thử trước khi render.
  - 2026-12-16 00:26: dựng xong 6 cảnh, bản xem thử videos/hf-xem-thu.mp4 (28,8 s, không tiếng), CHỜ người dùng duyệt. Nguồn: hyperframes/make-scenes.py (đối số: geojson Natural Earth ne_10m_admin_0_countries) → compositions/. Thứ tự và mốc: ban-do s015 0–4; so-do-1 s019 4–8; so-do-2 s020 8–13; phong-1 s058 13–17,2; phong-2 s059 17,2–23,8; hop-dong s080 23,8–28,8.
  - 2026-12-16 người dùng chê cỡ chữ không đều → IN HOA hết, 2 cỡ (80/56), render lại hf-xem-thu.mp4 → người dùng DUYỆT 6 cảnh ("ok ổn rồi, bữa sau làm tiếp").
  - BỮA SAU: (1) lot.sh: đổi SP sang scratchpad của phiên mới, serve, refs, rồi chạy tiếp ảnh từ s002 (bỏ 6 cảnh HyperFrames s015 s019 s020 s058 s059 s080); (2) cắt + gắn 6 cảnh HyperFrames; (3) hỏi lại câu 15 (Vũng Tàu) và usage note HeyGen, người dùng chưa trả lời. Củ Chi còn bìa + caption.
  - Render cần HYPERFRAMES_FFMPEG_PATH + HYPERFRAMES_FFPROBE_PATH trỏ tới tools/ffmpeg/bin. Usage note HeyGen: chưa gửi, chờ người dùng trả lời.
  - Khi duyệt: cắt thành videos/v2/sNNN-hf.mp4, thêm vào CLIP_SRC, bỏ chữ lớn của s019 s058 s080 (đã có trong hình); 6 cảnh này không cần ảnh Flow.
  - s015: "cách đất liền gần 200 cây số" chỉ đúng nếu tính từ Vũng Tàu (~185 km, sources.md); bờ gần nhất (cửa sông Hậu) chừng 90 km theo bản đồ. Chờ người dùng quyết sửa lời hay không.
- 2026-12-16 Dọn: xóa audio-v3/*.mp3 (trùng audio/), sheets/hf-*.jpg. videos/hf-xem-thu.mp4 chỉ có trên máy này (gitignore *.mp4; dựng lại được từ hyperframes/).
- [ ] Chèn chữ vào bảng trống (danh sách cuối build-project.mjs).
- [ ] Clip AI (Omni), nhạc nền, render, soát bản render, bìa, caption.
