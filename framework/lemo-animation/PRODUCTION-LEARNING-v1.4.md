# Post-production Review · Test 003

## Hiệu quả trong sản xuất

Cùng rig miệng cấp điểm phát tia và điểm đón mồi. Cùng mặt lá khóa vị trí ruồi lúc đậu, cùng cao độ nước đặt điểm hạ và gợn. Đo lại được quan hệ này trong Node. Cắt lớp, cùng trục x và một shot bám theo ruồi nối giữa bắn và đón. Clip không chữ và tiếng được kiểm ở mốc chuẩn bị, chạm và hồi phục.

Bản đầu lộ các lỗi khi bắt đầu xem ở cỡ xuất. Tia chìm vào phản quang nước, cỡ rộng thiếu chỗ cho đuôi, cá lùi mà vẫn nhìn về hướng cũ và hook kết thúc quá sớm để hiểu phản ứng. Bản sửa dãn khung, giảm glint và cho cá đổi hướng trước lúc rời đi. Các test về dấu hướng, pose đảo thứ tự và tầm chạm đã được bổ sung. Xem [QA phim](../../films/ca-cung-thu/QA.md).

## Chuyển bài học vào đúng chỗ

| Loại | Giá trị mới | Vị trí |
| --- | --- | --- |
| Film-specific | Vị trí lá, nhịp kéo chậm, khung 9:16, cách viết phụ đề tiếng Việt, các cue âm nước và thứ tự tám shot. | [Phim Cá Cung](../../films/ca-cung-thu/) |
| Reusable | Model Cung, model Ruồi Lá, cành/vân/lá, đá mòn, hải quỳ mềm, bể, mặt nước và seed. | Character Registry, Environment Asset Library |
| Framework-level | Preset ánh sáng, shader matte có giới hạn theo pixel, shot library, đồ họa gắn landmark, clean mode, taxonomy và source-bound review. | Art Style Kit, camera, runtime/film, runtime/qa |
| Kiểm thử cần giữ | Alpha/geometry trong môi trường render song song, đồng bộ key pose và biến thể seed, stale visual QA, so bytes Cam và Lá với bản khóa. | Tests và benchmark v1.4 |

Sau mỗi phim, lưu cả mẫu hỏng và mẫu sửa, ghi nguyên nhân và test bảo vệ. Tài sản có thể tái dùng được cấp revision và ghi nguồn. Điều chỉnh chung về cạnh nước, vòng đời động tác và cách rà texture dùng lại qua framework. Khung hình của phim vẫn thuộc timeline phim.
