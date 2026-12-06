# Quy trình sản xuất 3D

1. Chốt đề bài, style, thời lượng, định dạng và narration. Chạy `node tools/registry.mjs <tên-loài>` để thấy nhân vật, hành vi, môi trường, điểm tương tác, camera và profile. Tra bằng tên Việt, tên khoa học hoặc ID.
2. Dùng lại tài sản đã đăng ký. Khi chưa đáp ứng, xác thực đặc trưng loài, ghi nguồn và quyền sử dụng, chạy `npm run strategy -- <character.json>` và chọn Procedural, GLB hoặc Hybrid. Dùng `node tools/scaffold.mjs <slug> <thư-mục>` cho hồ sơ nhân vật mới.
3. Viết treatment và ba cách tổ chức. Lưu khung nhìn đầu, đánh giá silhouette, chất liệu và các pose giới hạn. Dùng môi trường có cung đường và mặt bám đã định nghĩa. Với vai phụ, xem chung khung ở cỡ xuất.
4. Dùng `FilmComposition` và `storyCameras` để dựng shot. Timeline, vị trí đạo cụ, nội dung phụ đề và minh họa ở phim. Thêm React tùy chỉnh cho tương tác hoặc cảnh đặc biệt. Xem hành vi với chữ và âm được tắt khi đánh giá độ rõ.
5. Khai báo `production.json` và tạo production lock trước khi xuất. Đo hình học và chạy so khung direct, sequential, parallel. Rà khung ở đầu, điểm chuyển hành vi/camera và cuối. Decode MP4, kiểm thông số và âm thanh khi có. Ghi thời gian máy, thời gian sản xuất và số vòng sửa.
6. Chạy validator Character Manifest hoặc Production Manifest phù hợp. Chốt Technical Pass, Agent Review và Human Art Approval riêng. Một quyết định mỹ thuật có reviewer, ngày, revision, fingerprint nguồn, phạm vi và checksum của bằng chứng đã duyệt.
7. Đưa cải tiến có thể dùng lại vào framework, tăng revision của phần thay đổi và chạy lại các phim/cảnh bị ảnh hưởng. Bàn giao media, nguồn, lock, kết quả, giới hạn và lệnh tạo lại.

## Quyền sở hữu dữ liệu

| Phần | Trách nhiệm |
| --- | --- |
| `runtime/characters` | Model, rig, vật liệu, tài sản nhúng và solver theo loài. |
| `runtime/environments` | Asset, bố cục preset, ánh sáng và mặt tương tác. |
| `runtime/film` và `runtime/cameras.mjs` | Cơ chế lập lịch, đặt hình, dựng đồ họa và composition. |
| `films` | Kịch bản, cue, target, âm thanh, dữ liệu và thành phẩm của phim. |
| `examples` | Showcase, timeline pilot và các phép kiểm mẫu. |
| `tools` | Đo và xác thực bằng chứng. |

Không lưu đường dẫn đến demo hoặc phim ở các module production. Thay đổi mỹ thuật hoặc biến dạng tạo revision mới. Hồ sơ v1.0/v1.1 vẫn được kiểm ở đường chạy cũ. Dùng [hợp đồng v1.3](API.md) cho phim mới.
