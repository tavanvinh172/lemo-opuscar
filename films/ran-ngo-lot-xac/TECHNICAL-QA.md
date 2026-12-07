# Technical QA · Checkpoint r01

**Technical Pass trong phạm vi phép đo checkpoint.** H.264 dọc 1080 × 1920, 24 fps, 336 frame, 14,00 giây. Clip sạch để duyệt hành động. Toàn bộ frame đã giải mã để kiểm media, 13 mốc WebGL trùng SHA‑256 giữa render trực tiếp, tuần tự và song song.

- [Khóa nguồn](production-lock.json) · [Bằng chứng render](out/r01/frames.json) · [Bằng chứng media](out/r01/media-qa.json) · [Số đo hình học](out/r01/geometry-qa.json).
- macOS arm64, Chromium Headless 153.0.8010.12, ANGLE Metal Apple M5. Remotion 4.0.543, Three.js được ghim bằng package lock.
- Thân liền mạch không có cạnh hở hoặc cạnh phi đa tạp. Tam giác thân và ống da hữu hạn tại mẫu đo. Hai trạng thái mắt dùng cùng silhouette từng phương án.
- Độ thay đổi chiều dài tâm thân lớn nhất **1,68%**, dưới ngưỡng **2,5%** của Mơ. Khe nhỏ nhất giữa các phần thân cách xa nhau theo proxy là **0,0384** đơn vị, cao hơn ngưỡng **0,015**. Khe đáy lưới r01 thấp nhất **0,0106** so với mặt phẳng y=0. Khe biên bể thấp nhất **0,1033**. Phép đo cành chính ở sáu khung có khe tối thiểu **0,00317** đơn vị.
- Phạm vi proxy tự giao là 113 mẫu tâm và tiết diện. Kiểm cành chính dùng mỗi đỉnh thứ ba đủ điều kiện và 240 đoạn tâm cành. Vỏ bần, rễ, gờ da và các đạo cụ khác được rà nhìn tại mốc xuất. Phép đo tiếp xúc hoàn chỉnh sẽ dùng lưới và pose của phim sau duyệt.
- Hồi quy framework **95/95**. Validator checkpoint xác nhận hồ sơ cùng revision, hash bằng chứng và ba phạm vi duyệt. Validator phát hành áp dụng khi có bản phim, mix và dữ liệu phụ đề thực tế.
