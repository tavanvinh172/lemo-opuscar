# QA · Production Test 003

**Technical Pass** và **Agent Visual Review** cho revision `ca-cung-thu-1.0`. **Human Art Approval** đang chờ. [Source lock](out/production-lock.json) · [Visual review](out/visual-review.json) · [Khung MP4](out/shot-review.jpg)

| Phép kiểm | Kết quả |
| --- | --- |
| MP4 | H.264, 1080 × 1920, 24 fps, 1.152 frame, 48 giây. Decode đủ. Không có đoạn gần đen ≥ 120 ms theo ngưỡng proxy 64 × 64. |
| Âm thanh | AAC stereo 48 giây, −42,28 LUFS, −20,28 dBTP. Ambience và hiệu ứng điểm chạm. No narration. |
| Tính xác định | 12/12 mốc giống SHA-256 giữa direct, sequential và parallel. Apple M5, ANGLE Metal, Chromium 158.0.8127.36. |
| Hình học | 83.936 mặt của cá tại mười pose và bốn mẫu vây, 3.756 mặt thân/cánh ruồi. Không có mặt không hữu hạn hay dưới ngưỡng 10⁻¹⁰. |
| Tiếp xúc | Gốc tia và miệng sai khác dưới 10⁻¹² đơn vị. Mũi tia tới proxy ngực ruồi lệch 0,0373 trong dung sai 0,057. Mốc xuống nước và miệng đón mồi trùng target trong độ chính xác số. |
| Cổ chân và nền | 580 pose neo chân ruồi lên gân lá. Độ xuyên proxy cực đại 0,00042. 1.152 pose proxy tâm cá và một vùng cản đá, độ xuyên bằng 0. |

[Geometry QA](out/geometry-qa.json) · [Frame SHA](out/frames.json) · [Media](out/media.json).

## Rà hình trước và sau bản xuất

- **0–3 s.** Thấy cánh bật và ruồi rời mép lá. Đã sửa để ruồi lệch khỏi mép trước khi chuyển xuống.
- **3–24 s.** Toàn cảnh cho biết cá ở dưới và ruồi ở trên. Góc bám chuyển từ động lực đuôi sang nhịp định hướng mắt và ngẩng đầu.
- **24–35 s.** Tia, điểm chạm và quỹ đạo rơi đọc được ở chuỗi tắt chữ và tiếng. Bản có chú thích ghi rõ thời gian kéo chậm.
- **35–48 s.** Cá tiến vào điểm rơi, mục tiêu biến mất lúc miệng chạm và cá xoay thân trước khi bơi đi. Gợn nước giảm dần.

[Khung tương tác](out/interaction-review.jpg) · [Clip tương tác](out/interaction/interaction-showcase.mp4) · [Cá Cung và Ruồi Lá](out/character-board.jpg) · [Cặp môi trường](out/reference-comparison.jpg).

## Đo lường sản xuất

Từ treatment 14:14 đến rà bản xuất 14:53, tổng khoảng 39 phút theo giờ địa phương. Một số công đoạn framework và dựng phim chạy song song. Có bốn vòng chỉnh mỹ thuật và chín lỗi thị giác do agent ghi nhận. Sửa thêm một lỗi kỹ thuật khi R3F nhận tọa độ từ instance Three.js khác. Không có lỗi phải nhờ người dùng sửa.

Process render MP4 cuối mất 25,325 giây ở concurrency 6. Các lần đo dùng 12 frame neo trước bản xuất và thêm render đoạn tương tác 521 frame. Phim dùng registry, scheduler, lighting, water/forest assets, profile, camera, layer giải thích, QA và tool render đã có. Hai asset mới đăng ký là Cá Cung và Ruồi Lá. Nhóm nâng cấp chung gồm art, environment, interaction, camera, film và visual QA.

## Phạm vi

Đánh giá dựa trên frame mục tiêu, chuỗi khung lấy từ MP4 và một đoạn render tắt chữ/tiếng. QA tiếp xúc xét mốc rig và mặt lá proxy, chưa đo giao từng phần chân hoặc full body. Tia và mặt nước là minh họa khái niệm. Clip được xem ở tỷ lệ Shorts và bản thu nhỏ. Chưa có người xem độc lập, thử nghiệm trên thiết bị thứ hai hoặc phê duyệt mỹ thuật của người dùng.

[Nhật ký công đoạn](PRODUCTION_LOG.csv) · [Production Learning Loop](../../framework/lemo-animation/PRODUCTION-LEARNING-v1.4.md).
