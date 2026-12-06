# Danh mục lỗi Visual QA

Mỗi lỗi có ID, nhóm, severity, mốc hoặc ảnh, quan sát, cách sửa và điều kiện nghiệm thu. Critical thường làm mất hành động chính hoặc sai sinh học. Major ảnh hưởng trực tiếp nhận diện, vị trí hoặc diễn xuất. Moderate thấy rõ ở góc đang dùng. Minor là tinh chỉnh. Sau khi sửa lưu khung mới cùng trạng thái fixed. Định nghĩa dùng cho công cụ nằm ở [visual-review.mjs](../../runtime/qa/visual-review.mjs).

| Nhóm | Mô tả và cách phát hiện | Khắc phục và nghiệm thu | Mẫu bằng chứng |
| --- | --- | --- | --- |
| Anatomy | Sai vị trí hoặc cấu trúc. So hông và 3/4 với nguồn loài. | Sửa tỷ lệ và cấu trúc để đọc hai dấu hiệu nhận diện. | Bảng Cá Cung |
| Silhouette | Viền chìm hoặc dính chi. Thu nhỏ về 230 px. | Sửa tương phản, nét hoặc tách chi. Khung hành động còn đọc đường bao. | Khung 23–27 s |
| Geometry | Gãy, thủng hoặc giao mặt. Xoay quanh pose và crop 100%. | Sửa topology, normals hoặc giới hạn pose. Bề mặt ổn định ở mốc đo. | Xúc tu bản đầu |
| Material | Bóng hoặc lệch chất liệu giữa vai. So dưới hai góc sáng. | Chỉnh cel bands và phản quang. Mỗi loài vẫn có sắc độ riêng. | Kẹp V2, V3 B |
| Texture | Rung, moiré. So frame liền kề. | Giảm tần số và tăng fade theo pixel. Vân ổn định ở đoạn xem. | Vân vây và lá |
| Lighting | Mất bóng hoặc chủ thể chìm. So wide với macro. | Chỉnh fill, key và nền. Đọc được điểm tỳ và khối. | So rạn v1.3/v1.4 |
| Composition | Trống hoặc bị chặn. So điểm ưu tiên và lớp. | Di chuyển lớp tiền cảnh hoặc đổi crop. Động tác đọc được trước. | Bảng lỗi nhân vật |
| Animation | Chuẩn bị và hành động có cùng tư thế. Xem đoạn tắt chữ. | Thêm easing và secondary action. Thấy được chuẩn bị lẫn phản ứng. | Đoạn Cá Cung |
| Contact | Xuyên, trượt hoặc hụt. So proxy và crop. | Dùng anchor chung và đo đúng ngưỡng. Rà trực quan ở mốc chạm. | Tia/ruồi, mồi/nước |
| Camera | Mất trục hoặc che thông tin. So hai phía mốc cắt. | Giữ hướng hoặc thêm góc cầu. Chủ thể và đích còn đọc được. | Cutaway 24 s |
| Environment | Thiếu lớp, mặt nền sai hoặc layout thay. So bốn cỡ. | Chốt anchor, seed và biến thể. Bố cục nhất quán khi đổi máy. | Ba showcase |
| Supporting character | Vai nhỏ lệch style hoặc khó đọc. Xem cả hai vai cùng cảnh. | Làm cấu trúc và chất liệu riêng. Vai nhỏ nhận ra ở mốc tương tác. | Bảng Ruồi Lá |
| Storytelling | Nguyên nhân hoặc hệ quả phụ thuộc chữ. Xem clip sạch. | Cho thấy kết quả và đổi trạng thái bằng hình. | Bắn, rơi, đón mồi |
