# QA · Bói cá · Director’s Cut

**Technical Pass** và **Agent Visual Review** cho `boi-ca-directors-cut-1.0`. Người dùng đã duyệt tạo hình B và bày tỏ hài lòng với clip chuyển động v1.5.1. Director’s Cut mới xuất, đang chờ người dùng xem. Bối cảnh B được chọn để tiếp tục sản xuất theo clip. Hồ sơ A/B môi trường riêng còn pending. [Quyết định checkpoint](../boi-ca-recovery/out/art-checkpoint.json) · [Visual QA](out/visual-review.json)

| Phép kiểm | Kết quả |
| --- | --- |
| Bản xuất | H.264 dọc 1080 × 1920, 24 fps, 864 khung, đúng 36 giây. Giải mã đủ và không có đoạn gần đen ≥ 120 ms. AAC stereo −19,3 LUFS, −1,69 dBTP. |
| Tính xác định | 21/21 mốc trùng SHA giữa direct, sequential và parallel trên Apple M5, ANGLE Metal, Headless Chromium 158.0.8127.36. Render hình 17,97 giây ở concurrency 6, ngoài thời gian bundle và kiểm mốc. |
| Chân cành | 1.728 lượt kiểm reach, lớn nhất 0,26394 so với hạn 0,285. Trong 1.262 lượt có chân đã đặt, sai số neo tối đa 2,23 × 10⁻¹⁶ đơn vị và không thấy drift của proxy. |
| Mỏ và mồi | 344 khung nắm mồi, sai số neo ≤ 4,45 × 10⁻¹⁶ đơn vị. Tâm cá đi qua thời điểm bắt liên tục trong sai số mẫu. |
| Mỏ và nước | Hai mốc giao mặt nước 15,7553 s và 17,2971 s. Sai số ≤ 1,67 × 10⁻¹⁰ đơn vị. |
| Lông | 271.872 mặt ở 16 pose mỗi bên, không mặt nào vô hạn hoặc dưới ngưỡng diện tích 10⁻¹⁰. |
| Ngẫu nhiên hóa worker | Vòng đầu tại mốc 575 có 5 pixel RGB lệch, cao nhất 11/255. Cập nhật bounding sphere sau blend pose giải quyết sai khác ở mốc này. |

[Media](out/media.json) · [Khung neo](out/frames.json) · [Hình học](out/geometry-qa.json) · [Hồi quy](../../framework/lemo-animation/benchmark/directors-cut/REGRESSION.md)

## Rà hình

- **0–15 s.** Bói chú ý xuống nước trước khi cắt thấy cá. Ở 14,58–14,75 s thấy thân nhấc lên và lông xòe rời cành. Bảng vai chính/phụ giữ mắt, mỏ, sọc và vây dễ đọc.
- **15–18 s.** Ở 15,8 s bọt đi từ mỏ ra mặt nước. Dưới nước, 16,67–17,1 s cho thấy cá xoay quanh điểm giữ và đuôi chậm dần. Vệt sáng dưới nước ngả xanh và nền lùi sau mỏ.
- **18–25 s.** Chim xoay lưng rồi đưa đầu về cành ở cùng phía camera. Cánh ngoài đọc được trong phần chính của vòng bay. Khung 24,06 s cho thấy cánh hãm, cá theo mỏ và một chân đã nhận tải. Chân thứ hai chốt lúc 24,16 s, sau đó chim khép cánh.
- **25–36 s.** Giữ khoảng nghỉ để cá còn hiện rõ, sau đó ngửa mỏ và hạ đầu trước cảnh toàn cuối. Một số khung gần ở 16,4–16,9 s cắt chót đuôi chim để ưu tiên tiếp xúc mỏ–cá.

Các nhận xét dựa trên bảng pose, mốc cắt và khung liên tiếp lấy từ đoạn sạch 17,5 giây. Phép đo tiếp xúc dùng landmark/proxy, với thị giác kiểm ở các góc trong phim. Caustic và phản sáng là shader cách điệu. Phép đo chưa bao gồm va chạm từng ngón, từng sợi lông, hình học mỏ–cá hoặc GPU khác.

[Bảng cảnh](out/shot-review.jpg) · [Chuỗi sạch](out/motion-review.jpg) · [Clip sạch 1×](out/clean-review.mp4)
