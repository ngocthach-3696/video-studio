# Tiến độ – Tập lẻ "Tết Mậu Thân 1968"

- [x] Kịch bản: chốt 2026-12-24, câu chào A.
- [x] Giọng: 92/92 câu, 1 lần/câu, tổng 347,6 s lời, ở audio/ (điểm Whisper: audio-v3/log.txt; đã nghe máy lại các câu thấp, đều do giọng Bắc/tên riêng). s012 đuôi hơi ngắn.
- [x] Nhân vật: 10 (sheets/nhan-vat.jpg).
- [x] Ảnh Flow: XONG 99/99 (2026-12-25, 13 ảnh cuối sheets/lo-10.jpg, không bị chặn). Dự án https://flow.google.com/project/54a06e94-8453-4934-aa2b-49cd32b55894. Ảnh bị loại: images/_thua/.
- [x] Chữ trên biển: s001 s005 s010 s017 s032 s036 s065 s066 s069 s084 s090 s092b. s074 biển có họa tiết sẵn: để nguyên.
- [x] HyperFrames: s030 khe-sanh, s039 hai-tet, s046 do-thi (hyperframes/render.sh). Dấu sao trên bản đồ: 38 đô thị thật + phần còn lại rải minh họa cho đủ hơn 100.
- [x] Clip Omni 1.2 Flash (2026-12-25, 10 × 12 = 120 tín dụng, 4 giây 720p): s001 s002 s003 s004 s005 s007 s008 s009 / s053 / s092. Đã soát (sheets/kt-s001.jpg, clips-1..3.jpg): đúng cảnh. Flow mặc định 10 giây = 30 tín dụng, phải kéo thanh độ dài về 4 giây.
- [x] images/s030 s039 s046.jpg = khung cuối clip HyperFrames (engine cần có ảnh).
- [x] bgm: build-bgm.sh 374,5 (video 365,47 + 9).
- [x] Render (2026-12-25 18:57): final.mp4 365,5 s, 146,7 MB, 92 cảnh (10 clip Omni, 3 HyperFrames). Lần 1 chữ lớn s017 "MAI HỒNG QUẾ" đè lên biển cùng tên → bỏ chữ lớn, render lại. Đã soát (soat.sh): hình 365,50 / tiếng 365,44, 0 chỗ hở tiếng, -16,1 LUFS, nhạc còn tới câu chào rồi tắt dần, logo đủ (sheets/logo-toan.jpg), chữ lớn sheets/kt-title.jpg, Whisper 4 đoạn (1, 120, 230, 345 s) nghe rõ.
- [x] Bìa: thumbnail/BIA-CHON.jpg = nền s072, "TẾT MẬU THÂN / QUÁN PHỞ GIẤU QUÂN", phụ đề "Một bộ quần áo ướt / đã cứu nhiều mạng người." (Claude tự chọn; người dùng 2026-12-25: chỉ duyệt kịch bản). caption.txt = phụ đề + 3 hashtag.
- [x] 2026-12-25 Dọn + commit + push main. Xóa: clips/, video.mp4, wav tạm, sheets/, images/_thua, audio-v3/*.mp3 (trùng audio/), nền bìa không chọn. CẢNH BÁO: đừng chạy tts-v3.sh nữa (sẽ đọc lại cả 92 câu).
- [x] Drive: "1968 - Tết Mậu Thân - Quán phở giấu quân.mp4" (2026-12-25, người dùng đã kéo lên, đã đối chiếu dung lượng).
