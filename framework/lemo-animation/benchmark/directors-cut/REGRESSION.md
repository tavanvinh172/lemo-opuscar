# Hồi quy · Bói cá · Director’s Cut

- **88/88** unit test qua. Sáu test mới kiểm vận tốc liên tục, heading bất kể vòng yaw, pose lông seek được, hai mốc đặt chân, mốc mỏ–cá và hai lần giao mặt nước.
- **42/42** mốc của cảnh cũ trùng SHA-256 giữa direct, tuần tự và song song. 38 mốc có baseline ảnh cùng SHA. Trong đó Bói preview có 8/8, môi trường A/B có 6/6, Bói 72 giây, Cá cung thủ và Lá – Hai hướng nhìn có 3/3 mỗi phim. Bốn file MP4 gốc vẫn khớp checksum lưu từ trước.
- **21/21** mốc Director’s Cut trùng SHA ở ba chế độ. Mốc 575 từng lệch 5 pixel ở mép chân, tối đa 11/255. Tính lại bounding sphere cho lưới biến dạng trong chế độ bay, rồi render lại toàn bộ mốc với cùng phiên bản browser. Cả 864 khung trong MP4 cuối đều giải mã được. [Frames](../../../../films/boi-ca-directors-cut/out/frames.json) · [Media](../../../../films/boi-ca-directors-cut/out/media.json)
- Máy thử Apple M5, ANGLE Metal, macOS Darwin 25.5.0, Headless Chromium 158.0.8127.36. So checksum trong cùng điều kiện này. [Bảng SHA](regression.json)

Chạy lại unit test bằng `npm --prefix framework/lemo-animation test`. Dùng `tools/regression-render.mjs` cho 19 mốc core và `tools/render-evidence.mjs` cho các composition còn lại. Composition, mốc và SHA trước/sau có trong JSON. Khi kiểm checkpoint đã duyệt, dùng snapshot `67b6ca5` và media gốc với báo cáo duyệt cập nhật. [Hướng dẫn checkpoint](../../../../films/boi-ca-recovery/README.md)
