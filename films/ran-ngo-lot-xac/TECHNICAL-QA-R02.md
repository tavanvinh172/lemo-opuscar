# Technical QA · Bản hình r02

**Technical Pass** · MP4 H.264 1080 × 1920, 24 fps, 2.256 frame và 94,00 giây. Track AAC stereo cùng thời lượng, −17,9 LUFS tích hợp, true peak −1,5 dBTP. Track gồm Foley và nhạc. FFmpeg giải mã cả hai stream và ghi nhận 0 đoạn đen từ 120 ms.

| Phép kiểm | Bằng chứng |
|---|---|
| Geometry B02 | 451 pose qua 11 cảnh. 1.027.312 tam giác thân đã kiểm ở các pose đại diện. 11.904 tam giác ở hai mắt và hai trạng thái. 260.480 tam giác màng ở 20 pose. Không có tam giác không hữu hạn hoặc dưới ngưỡng diện tích đã khai báo. |
| Chiều dài và tự giao | Độ trôi chiều dài tâm thân tối đa 1,46%, dưới ngưỡng 2,5%. Khe proxy tự giao nhỏ nhất 0,0382, trên ngưỡng 0,015. |
| Tiếp xúc | Lưới B02 nằm trong lăng trụ bể và trên nền cứng theo proxy. Khe nhỏ nhất đo được tới hình trụ cành chính là 0,00514 đơn vị cảnh. Khe tuyệt đối của mốc mõm tới mặt nước nhỏ hơn 0,00072 đơn vị cảnh trong pha uống. |
| Render | 38 mốc bản hình và 8 mốc clip sạch trùng SHA‑256 giữa các chế độ trực tiếp, tuần tự và song song. ANGLE Metal Apple M5, Chromium Headless 153.0.8010.12, macOS arm64. |
| Phụ đề và mix | 43 cue chữ, 41 mốc Foley, 36 góc máy. Các cửa sổ chữ được kiểm theo timeline, chiều đọc nhanh nhất 18,6 ký tự/giây. |
| Hồi quy | 95/95 kiểm thử JavaScript và 10/10 kiểm thử Memory. |

Phạm vi tâm thân là 113 điểm mỗi pose. Phép kiểm cành dùng các đỉnh mẫu của lưới B02 và tâm cành chính chia 220 đoạn. Nền lót có tương tác mềm. Đo 34 mẫu ở gờ còn ôm thân. Trôi dọc so với tiết diện nhỏ hơn 0,000000002 đơn vị cảnh. Kiểm bảy giai đoạn đạo cụ tăng dần từ cảnh hồi tưởng. Hộp trú, đá, nhánh nhỏ và tiếp xúc bề mặt màng xem trong clip và khung khóa. Chưa có sweep va chạm toàn lưới vỏ–thân–đá.

[Số đo](out/r02/geometry-qa.json) · [Hash frame](out/r02/visual-locked/frames.json) · [Media QA](out/r02/media-qa.json) · [Khóa nguồn](production-lock-visual-r02.json).
