# Technical Knowledge Library · Lemo Animation Framework

Ngày: 2026-12-12. Phiên bản: v1.6. Baseline đo: `7eb0896`; thẻ 12 đo trên revision `ech-phong-luoi-r5`.

Thư viện này tra cứu theo **bài toán**, không theo file. Mỗi thẻ trả lời sáu câu theo cùng một thứ tự:

1. **Vấn đề** — bài toán kỹ thuật và khi nào gặp.
2. **API và module** — dùng hàm nào, ở file nào.
3. **Ví dụ chạy được** — file có thể chạy hoặc render ngay.
4. **Test bảo vệ** — test nào giữ hành vi đó không lùi.
5. **Lỗi thường gặp** — cách hỏng đã gặp thật và cách tránh.
6. **Nguồn và license** — kỹ thuật học từ đâu, license gì, đã chuyển giao hay tự viết.

## Cách dùng

1. Chạy `node tools/registry.mjs <tên-loài>` ở gốc framework để biết tài sản, hành vi, camera và profile đang có. Công cụ dò theo id, tên, tên khoa học và `aliases`.
2. Đọc thẻ theo bài toán trong bảng dưới. Nếu thư viện đã đáp ứng, dùng lại qua public API.
3. Đọc [API.md](../API.md) để lấy chữ ký và tham số chính xác. Chỉ scaffold tài sản mới khi không thẻ nào đáp ứng.

## Danh mục thẻ

| # | Bài toán | Thẻ | Bằng chứng |
| --- | --- | --- | --- |
| 01 | Dựng một loài chim mới (đầu, mỏ, cánh, chân bám cành) | [01-chim.md](01-chim.md) | PoC 12, [Phục hồi cánh v1.5.1](../benchmark/v1.5.1/AUDIT.md) |
| 02 | Chân chạm đúng điểm và không trượt, ngón cuộn quanh vật | [02-chan-khop-ik.md](02-chan-khop-ik.md) | PoC 02, PoC 12 |
| 03 | Khối hữu cơ liền mạch, không nếp gấp ở khớp | [03-dung-hinh-sdf.md](03-dung-hinh-sdf.md) | PoC 06, PoC 12 |
| 04 | Cá bơi, ngắm mục tiêu, phun nước | [04-tao-ca.md](04-tao-ca.md) | Baseline v1.3/v1.4, PoC 01 |
| 05 | Động vật bốn chân bám cành, bước theo độ dài cung | [05-bon-chan.md](05-bon-chan.md) | Baseline v1.3/v1.4 |
| 06 | Cành vừa là hình vừa là mặt tương tác | [06-canh.md](06-canh.md) | Baseline v1.3, PoC 02, PoC 12 |
| 07 | Môi trường nước có độ sâu, tách nhân vật khỏi nền, biến thể tự nhiên | [07-moi-truong-nuoc.md](07-moi-truong-nuoc.md) | PoC 04, PoC 09, PoC 10 |
| 08 | Tia nước, giọt, gợn theo sự kiện, vương miện nước, caustic | [08-hieu-ung-nuoc.md](08-hieu-ung-nuoc.md) | PoC 03, PoC 05, PoC 07, PoC 08 |
| 09 | Một nhân vật tác động lên nhân vật khác theo bốn nhịp | [09-tuong-tac-hai-nhan-vat.md](09-tuong-tac-hai-nhan-vat.md) | PoC 01, phim 003 |
| 10 | Chọn máy theo mục đích kể chuyện và đo được chủ thể | [10-camera-dien-anh.md](10-camera-dien-anh.md) | PoC 11 |
| 11 | Đưa landmark 3D lên lớp giải thích 2D, tắt được khi xem diễn xuất | [11-do-hoa-giai-thich.md](11-do-hoa-giai-thich.md) | Baseline v1.4, PoC 11 |
| 12 | Động vật lưỡng cư phóng lưỡi, giữ mồi và bám cành | [12-luong-cu.md](12-luong-cu.md) | Production Test 005 |
| 13 | Rắn ngô bám cành, mắt đục và lộn da | [13-ran-ngo.md](13-ran-ngo.md) | Production 006 r02 |
| 14 | Kể bằng hình, thử lại quan sát được và căn nhịp lời với hình | [14-ke-chuyen-truc-quan.md](14-ke-chuyen-truc-quan.md) | [Storytelling Benchmark](../storytelling/benchmark/STORYBOARD-EXAMPLE.md) |
| 15 | Chuyển nhân vật qua biên, QA tiếp xúc và quyền sở hữu | [15-chuyen-moi-truong.md](15-chuyen-moi-truong.md) | [Koi r04](../../../films/ca-koi-ra-be/QA-r04.md) |
| 16 | Chọn hiệu ứng theo event, giữ tất định và qua VFX Gate | [16-visual-juice.md](16-visual-juice.md) | [VFX A/B](../benchmark/vfx-juice/README.md) |

Bằng chứng nằm ở [benchmark/v1.5](../benchmark/v1.5/README.md); quyết định chuyển giao và license nằm ở [TRANSFER-MATRIX.md](../benchmark/v1.5/TRANSFER-MATRIX.md).

Các thẻ 01, 07, 08, 09 và 10 có phần kiểm chứng trong [Bói cá · Director’s Cut](../../../films/boi-ca-directors-cut/README.md). Đối chiếu cùng [hai mẫu mỹ thuật](../benchmark/directors-cut/README.md).

## Quy tắc thêm hoặc sửa thẻ

- Một thẻ chỉ mô tả kỹ thuật **đã đo hoặc đã chạy trong repo**. Kỹ thuật mới ở cột "Chưa" của TRANSFER-MATRIX chưa được viết thẻ.
- Mỗi thẻ phải dẫn tới ít nhất một ví dụ chạy được và một test bảo vệ. Nếu chưa có test, ghi rõ là chưa có.
- Ghi nguồn theo ID của TRANSFER-MATRIX kèm repo, commit và license. Kỹ thuật tự viết ghi "Lemo tự viết" và không gán license ngoài.
- Khi số đo thay đổi, sửa cả thẻ và PROOF của PoC tương ứng trong cùng một lần.

## Ranh giới

- Thẻ không thay thế [API.md](../API.md) (chữ ký), [STANDARD.md](../STANDARD.md) (quy trình), [ART-STYLE-BIBLE.md](../ART-STYLE-BIBLE.md) (mỹ thuật) hay [QUALITY-ASSURANCE.md](../QUALITY-ASSURANCE.md) (cổng nghiệm thu).
- Thẻ không phải nguồn duyệt mỹ thuật. Human Art Approval vẫn là hồ sơ riêng theo revision và scope.
- Mã trong `framework/lemo-animation/` thuộc repo Lemo-Opuscar; license theo `LICENSE` và `REUSE.toml` ở gốc repo.
