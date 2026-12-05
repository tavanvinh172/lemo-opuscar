# Thử nghiệm Remotion cho VT Clips

Thử nghiệm một cảnh Kẹp đi vào hang bằng Remotion, Three.js và React Three Fiber. Giai đoạn này gồm bốn góc kiểm tra nhân vật và một khung bể dọc để duyệt chất lượng hình ảnh. Việc dựng chuyển động tiếp tục sau khi duyệt.

## Xem và xuất ảnh tĩnh

Từ thư mục chứa file này, chạy `npm ci`. Dùng `npm run studio` để mở Remotion Studio. Dùng `npm run previews` để xuất năm ảnh PNG vào `out/duyet-hinh/`. Trên máy có Chromium riêng, có thể thêm `-- --browser-executable=/duong/dan/toi/chromium` vào lệnh xuất ảnh.

Các khung nhân vật có kích thước 1600 × 1200. Khung bể có kích thước 1080 × 1920. Tất cả được kết xuất trực tiếp từ cảnh 3D.

## Mã nguồn

| File | Vai trò |
| --- | --- |
| [scorpion-model.jsx](src/scorpion-model.jsx) | Hình khối chitin, mai, càng, chân và đuôi mới cho Kẹp. |
| [scorpion-rig.mjs](src/scorpion-rig.mjs) | Điểm khớp ở tư thế kiểm tra, theo cùng một hệ trục và đơn vị. |
| [materials.jsx](src/materials.jsx) | Thang sáng tối toon, hình khối dùng chung và bóng tiếp xúc. |
| [stage.jsx](src/stage.jsx) | Bể, nội thất, nền và vỏ cây. |
| [camera.mjs](src/camera.mjs) | Bốn góc chuẩn để duyệt nhân vật và góc dọc của bể. |
| [review.jsx](src/review.jsx) | Năm composition ảnh tĩnh. |

Video rắn mẫu được dùng để đối chiếu cách gom mảng sáng tối, độ mảnh của viền, mức độ nhìn xuyên qua bể và cách đặt chủ thể trong góc cận. Khung duyệt ưu tiên kính đọc được qua khung và vệt phản chiếu, nền đất ấm và môi trường bạc hà. Kẹp có mai trước, thân nhiều tấm, đuôi năm đốt, hai càng và tám chân đi. Bản này dùng mô hình làm bằng mã để có thể chỉnh hình và điểm khớp trực tiếp trong dự án.

Sau khi duyệt, module chuyển động sẽ trả về trạng thái của rig từ số khung hình. Bản kiểm tra tiếp theo sẽ đối chiếu Studio với MP4, kiểm tra các điểm đặt chân ở góc thấp và đo riêng thời gian nạp cảnh, render và mã hóa với cấu hình được ghi lại. [Treatment đoạn thử](TREATMENT.md)
