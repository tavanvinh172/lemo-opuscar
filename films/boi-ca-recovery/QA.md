# Visual QA · Bói cá v1.5.1

**Technical QA.** MP4 H.264, 1080 × 1920, 24 fps, 240 frame, 10 giây. Giải mã đủ, không có audio track hay đoạn đen từ 120 ms. Mọi mốc clip kiểm đều trùng SHA direct, sequential và parallel trên Apple M5. [Video](out/media.json) · [Hash các mốc](out/frames.json).

**Agent Visual Review.** Xem bảng nhân vật, A/B môi trường, crop và các khung của clip sạch theo nhịp gốc. Lớp bao vai nối vào thân khi xòe, hàng sơ cấp tách khỏi thứ cấp. Mẫu B có độ tách giữa mắt, cổ và lưng rõ hơn khi thu nhỏ. Khung hạ xuống ngang mặt nước cho thấy mỏ cắt nước. Góc dưới nước thấy cá ngay trước mỏ. Góc đáp lại cành giữ con mồi cùng cành trong hình. Bọt và gợn nằm tại điểm mỏ cắt nước. Dải sáng và sương xanh tách hai lớp nước rõ hơn trong A/B. [Bảng nhân vật](out/character-sheet.jpg) · [A/B](out/environment-ab.jpg) · [Bảng nhịp](out/motion-board.jpg).

| Mốc | Cần nhìn khi duyệt |
| --- | --- |
| 0,5–2,2 s | Nhìn xuống, dồn trọng tâm và đưa cánh ra sau khi chân rời cành. Mỏ sát mép khung ở góc đầu. |
| 2,3–3,2 s | Gập cánh, mỏ xuyên nước, ngậm cá rồi trồi lên. Góc dưới nước rất ngắn. Điểm mỏ–cá được khóa; hàm cách điệu. |
| 3,3–6,9 s | Ngọn lông, đuôi và thân khác pha. Góc chính diện có frame cắt ngọn cánh để giữ chủ thể lớn. Hãm cánh trước khi bám. |
| 7,0–9,3 s | Cá giữ theo mỏ, sau đó chim ngửa đầu, mở hàm và nuốt. Cá thu nhỏ vào miệng bằng pose và scale, chưa mô phỏng mô mềm. |

**Human Art Approval** đã ghi cho tạo hình B và chuyển động preview. Quyết định duyệt A/B môi trường riêng còn pending. Director’s Cut dùng bối cảnh của clip và có hồ sơ kiểm chứng riêng. Kiểm chạm ở checkpoint dùng proxy. Shader nước thể hiện cách điệu. [QA của Director’s Cut](../boi-ca-directors-cut/QA.md)

[Hồ sơ checkpoint](out/art-checkpoint.json) · [Phân tích hình học và chi phí](../../framework/lemo-animation/benchmark/v1.5.1/PERFORMANCE.md)
