# Quality Assurance

| Phép kiểm | Bằng chứng | Giới hạn |
| --- | --- | --- |
| `triangleArea` | Số mặt, diện tích hữu hạn, số mặt dưới ngưỡng và min/max. | Khai báo pose, topology và đơn vị bình phương. Khe nối, vật liệu và silhouette cần xem hình. |
| `collision` | Box broad phase, cây hộp và kiểm giao tam giác theo trục phân cách. Ghi số cặp ứng viên và số cặp giao. | Đo giao bề mặt tại các pose công bố. Vật nằm hoàn toàn trong một khối kín cần phép đo chứa riêng. Giới hạn đếm làm mất khả năng kết luận ngưỡng trên. |
| `contact` | Khoảng xuyên, độ hở và trôi trong pha đứng. | Khai báo surface hoặc proxy, vị trí đo và số frame. Với Lá, phép đo cổ chân trên trụ cành chưa đo trực tiếp mesh từng ngón. |
| `deformation` | Độ đổi tương đối lớn nhất theo cạnh hoặc landmark giữa rest và pose. | Khai báo cạnh nào được đo. Độ giãn của đường tâm khác độ giãn của một đoạn lưới. |

`runtime/qa/geometry.mjs` cung cấp phép đo và `runtime/qa/spec.mjs` xác thực chứng cứ. Một báo cáo có schema `lemo-geometry-qa/1` và danh sách `checks` với ID, loại, phạm vi và số liệu. Hồ sơ nhân vật có thể thêm `geometryQA: {report, assertions}`. Một assertion gồm `id`, `metric`, `op` và `limit`. Manifest cũ vẫn dùng được. Phim dùng `tools/validate-production.mjs` để kiểm registry, timeline, hash frame, số đo hình học, hash và thông số MP4.

Các hạn chế được lưu cùng mẫu. Với môi trường rạn, chạm xúc tu là phần diễn xuất, nên ghi riêng khỏi va chạm với đá. Với pose ngồi, đứng hoặc bám, kiểm thêm bằng camera ở gần mặt tiếp xúc. Khi chạy đủ pose mất thời gian, ghi số pose đã đo và tình huống cực hạn đại diện. Nhật ký lưu lỗi, bản đầu có hình và bản đã sửa.

**Technical Pass** xác nhận kết quả đo và build. **Agent Reviewed** xác nhận người dựng đã xem revision và ghi nhận lỗi. **Human Art Approval** lưu người duyệt, revision và phạm vi. Phê duyệt baseline nhân vật không cấp quyền phát hành mỹ thuật cho các phim dùng nhân vật đó.
