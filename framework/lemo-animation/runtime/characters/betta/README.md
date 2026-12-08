# Cá betta vây ngắn · `betta-1.0`

Tài sản Lemo nguyên gốc, *Betta splendens* vây ngắn. Trục đầu +X, lưng +Y, hông ±Z. Ba dấu hiệu hình thể dùng trong clip là đuôi dạng quạt, vây bụng nhọn cùng vây hậu môn chạy dọc nửa sau thân.

- `model.mjs` dựng thân đặc từ các tiết diện và vây có độ dày, màu đan theo tia và vảy. `actor.jsx` dựng mắt, nắp mang, miệng và vật liệu theo pose.
- `behaviors.mjs` dùng frame và fps qua `sampleCharacter('betta', {behavior, frame, fps, params})`. `behavior` là `hover` hoặc `swim`. `params.effort` điều khiển biên độ, `params.speed` điều khiển pha, `params.gaze` dịch nhẹ điểm nhìn. Quỹ đạo thế giới thuộc timeline phim.
- [Hồ sơ 007](../../../benchmark/v1.6/PRODUCTION-007.md) ghi bằng chứng trên cảnh bể ngọt. [RSPCA · Betta](https://kb.rspca.org.au/categories/companion-animals/fish/how-should-i-care-for-my-siamese-fighting-fish).
