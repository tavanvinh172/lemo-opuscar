# 15 · Chuyển nhân vật qua một biên

**Vấn đề** — Một nhân vật rời nguồn, đi qua khoảng trống, chạm đích rồi ổn định. Các cá thể có thể chuyển lệch nhau. Cùng kỹ thuật dùng cho cửa hang, bể và thùng.

**API** — `defineEntityTransition`, `measureContact` và `checkMotionContinuity`. Đặt renderer theo `at(frame)`. Lấy điểm chạm từ đầu, chân hoặc đáy đã đưa sang world. Dùng mặt phẳng hoặc signed distance thật của đích và một footprint hữu hạn. Dùng `waterContactEffects` cho sự kiện nước. [Chữ ký](../API.md#chuyển-môi-trường-thi-công-và-giải-thích)

**Ví dụ** — [Chạy cá, rắn, kiện hàng và thi công](../benchmark/production-capabilities/README.md). Production có [từng mốc qua xô và vào ao](../../../films/ca-koi-ra-be/QA-r04.md).

**Bảo vệ** — [Regression motion](../tests/production-capabilities.test.mjs) kiểm các lỗi chủ động cài vào đường đi. [Hồi quy nước](../benchmark/production-capabilities/water-regression.json) giữ sáu mốc hiện có ở cùng GPU/browser.

**Lỗi thường gặp** — Đổi owner cả đàn theo clock cảnh. Dùng điểm đích thay landmark. Cắt timeline ngay trước settle. Tắt renderer khi bị che thay vì để depth test giữ pose. Nếu có lược thời gian hợp lệ, lưu lý do, hai shot và danh sách entity ở đúng frame.

**Nguồn** — Trạng thái, QA và ví dụ do Lemo viết. Nguồn khảo sát shader và đồ họa được liệt kê trong [audit](../benchmark/production-capabilities/README.md#audit-và-lựa-chọn).
