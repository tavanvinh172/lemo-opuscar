# Regression v1.5.1

- `npm test`: 82/82. Kiểm topology gập/xòe ở ba palette, buffer cập nhật theo pose seek và tách instance, bám hai điểm (kể cả trường hợp không thể với), và tách quyết định mỹ thuật khỏi Technical Pass.
- `npm run test:render`: 19 mốc khớp direct/sequential/parallel. Cam – Hải quỳ dựng được trong bản sao runtime không có examples. Sáu mốc Cam và chín mốc pilot Mơ, Cam, Lá trùng dấu vân tay ảnh lịch sử. Kẹp và thử nhiều instance kiểm nhất quán giữa ba chế độ. [Runner JSON](regression.json).
- Bói cá 72 giây, Cá cung thủ và Lá – Hai hướng nhìn: 9/9 mốc trùng ảnh lịch sử. Riêng Bói cá có ảnh lịch sử do Edge render; cùng máy và GPU, cả ba SHA khảo sát cũng trùng trên Chromium. Kiểm SHA ba MP4 gốc so với hồ sơ lưu. [So ảnh và MP4](historical-sha.json).
- Bản preview mới: 8/8 mốc từ chú ý, vào nước, bắt mồi, ra nước tới hãm và nuốt khớp SHA trong ba chế độ. [Lock](../../../../films/boi-ca-recovery/out/production-lock.json) · [PNG hashes](../../../../films/boi-ca-recovery/out/frames.json).
- Máy thử: Apple M5, macOS 26.5.1 (Darwin 25.5.0), ANGLE Metal, Headless Chromium 158.0.8127.36. Chưa chạy Windows hay GPU khác. Giữ checksum tuyệt đối trong điều kiện thử; khi đổi phần cứng, dùng quy trình so visual tolerance của framework. [Quality Assurance](../../QUALITY-ASSURANCE.md).

Kiểm theo mẫu khung; không dựng lại toàn bộ phim 72 giây. Bản khóa và bản xuất cũ được đọc để đối chiếu. Kiểm revision như v1.5; fingerprint của bản mới phản ánh registry chung có thêm tài sản opt-in. Muốn khôi phục fingerprint cũ, dùng mã và tài sản đã khóa ở revision cũ.

Ảnh studio và môi trường khóa cùng fingerprint với preview. Cả 22/22 mốc trùng trong ba chế độ. Trước khi tách mount của từng mẫu studio, mốc chân đối chứng có ba pixel lệch hơn 16/255 khi chuyển từ mẫu C. Sau khi tách mount, SHA trùng tuyệt đối. [Dấu lỗi và bản sửa](studio-state.json) · [Mốc của bảng](../../../../films/boi-ca-recovery/out/board-frames.json).
