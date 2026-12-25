---
name: only-script-approval
description: User only approves the script; Claude decides and finishes everything else (voice, images, clips, render, cover, caption) without asking
metadata:
  type: feedback
---

2026-12-25 (tập Tết Mậu Thân 1968) người dùng: "từ nay bạn hãy làm hết cho tôi lun nhé, tôi chỉ việc duyệt kịch bản thôi".

**Why:** người dùng không muốn phải chọn bìa, tiêu đề, phụ đề, caption, clip… ở từng bước.
**How to apply:** chỉ dừng chờ duyệt ở KỊCH BẢN (câu chào, câu kết nằm trong kịch bản). Sau khi chốt kịch bản thì tự làm một mạch: giọng (1 lần/câu), nhân vật, ảnh Flow, chữ trên biển, HyperFrames, 10 clip Omni 4 giây (8 đầu + 1 giữa + 1 cuối, 120 tín dụng), nhạc, render, soát toàn file và sửa lỗi, bìa, caption; tự chọn phương án mình đề xuất rồi báo kết quả. Quy tắc này thay cho các quy tắc cũ bảo phải hỏi về bìa/caption, hỏi trước từng clip AI. Vẫn hỏi khi vượt mức quen thuộc (hơn 10 clip Omni, đọc lại giọng, dịch vụ trả phí mới). Commit/push và đưa lên Drive vẫn làm khi người dùng bảo. Flow chặn thì dừng và báo. Xem [[history-video-style-prefs]], [[text-options-before-render]], [[confirm-script-before-images]], [[final-to-drive]].
