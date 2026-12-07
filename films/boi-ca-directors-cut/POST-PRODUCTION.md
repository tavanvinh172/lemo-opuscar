# Tổng kết sau sản xuất

| Phạm vi | Kết quả và vị trí lưu |
| --- | --- |
| Riêng phim | Chọn trình tự theo ánh mắt, đoạn giữ mồi trên cành, Foley và các cut ở gần mốc qua nước. Các cue và cỡ máy thuộc `timeline.mjs`, `camera.mjs` và `score.py`. |
| Tái sử dụng | Rig Bói nhận pose bank và lông theo từng bên từ `boi-director-flight-1.0`. Cá Cung nhận cường độ vây tùy chọn. Rừng ngập mặn dùng biến thể phản sáng, chuyển key/fill theo máy và caustic giới hạn theo vùng. |
| Cấp framework | Curve trả cả vận tốc, neo gắn mồi theo scale/quay, chạy hai contact chân theo thời gian, giải điểm mỏ cắt nước và đồng bộ Foley. Cập nhật bounding sphere sau deform giữ thứ tự vẽ ổn định giữa worker. Phép kiểm bảo vệ ở `tests/directors-cut.test.mjs`. |
| Tiêu chuẩn mỹ thuật | Bói v1.5.1 là mẫu dáng, lớp lông và khoảng thoáng cho mỏ. Cá cung thủ v1.4 là mẫu dồn thân trước khi tạo lực và dựng liên tục từ hành động đến hệ quả. |

Các kỹ thuật đã chạy có API, ví dụ và phạm vi đo. Hồ sơ phân biệt tạo hình đã duyệt ở checkpoint và review Director’s Cut. [API](../../framework/lemo-animation/API.md#chuyển-động-điện-ảnh-và-tiếp-xúc--bói-directors-cut) · [Technical Knowledge Library](../../framework/lemo-animation/knowledge/README.md) · [Skills](../../framework/lemo-animation/skills/) · [Visual Reference Library](../../framework/lemo-animation/benchmark/directors-cut/README.md)
