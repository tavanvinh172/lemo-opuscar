# Changelog

## 1.6.0 · 2026-12-07

- Thêm Lemo Memory cục bộ, chỉ mục SQLite/FTS5, truy xuất song ngữ, CLI và MCP.
- Lưu trace theo revision, lỗi, kỹ thuật đã áp dụng và bằng chứng QA. Giữ hồ sơ phản hồi riêng.
- Thêm benchmark retrieval, kịch bản thử giữa phiên tách biệt và quy trình backup/restore.
- Đăng ký ếch cây `tree-frog-1.0` trong Character Registry, tách `model.mjs`, `art-model.mjs`, `rig.mjs`, `behaviors.mjs` và `actor.jsx`; thêm thẻ 12 về phóng lưỡi, giữ mồi và bám cành.
- Hoàn tất bộ nhớ: alias, quan hệ kỹ thuật, tương thích con mồi và danh mục lỗi nằm trong `taxonomy.json`; evidence lịch sử ghim theo revision Git hoặc content hash; dữ liệu riêng tư, DB, backup và trace vận hành ở ngoài repo public.
- Sửa ba lỗi truy xuất: classification của thẻ được nạp lại khi taxonomy đổi, `prepare` nối `uses_technique` từ tài sản đã chọn, và con mồi chỉ nhận tài sản mà đề bài nêu tên.
- Thẻ kiến thức không còn bị lọc cứng theo loài vì mô tả kỹ thuật chuyển được giữa các loài; tài sản vẫn lọc cứng. Đo lại benchmark A và thêm benchmark cold-start D.

## Director’s Cut · 2026-12-07

- Giữ tạo hình Bói B Lam sông đã duyệt và thêm biến thể chuyển động `boi-director-flight-1.0` với bank, lông trễ theo lớp và hai mốc đặt chân.
- Thêm curve có đạo hàm, neo giữ mồi theo transform và giao điểm bill landmark với mặt nước. Chuyển đèn theo cao độ camera, thêm phản sáng mặt nước và caustic trong vùng hành động.
- Tạo hồ sơ tái sử dụng và kiểm hồi quy, cập nhật Technical Knowledge Library và Agent Skills. Ghi nhận Bói v1.5.1 và Cá cung thủ v1.4 làm hai mẫu mỹ thuật.

## 1.5.1 · 2026-12-07

- Thêm ứng viên `boi-art` với ba mẫu studio, cánh phủ nhiều hàng lông, đầu/cổ SDF và chân cập nhật buffer.
- Đóng BOI-06/07 trên revision thử trong ngưỡng v1.5.
- Thêm `mangrove-dappled`, các cụm tán normal cong và lớp nước, bọt, dải sáng theo frame.
- Thêm checkpoint độc lập có phạm vi duyệt và bằng chứng khóa nguồn. Cập nhật thư viện tham chiếu và Agent Skills.
- Xuất bảng chim, A/B môi trường và motion preview 10 giây. Director’s Cut đang chờ duyệt mỹ thuật.

## 1.4.0 · 2026-12-06

- Thêm các set rạn, rừng, bể, phòng và rừng ngập mặn với asset hữu cơ có seed, điểm tương tác và tám preset sáng.
- Thêm Cá Cung và Ruồi Lá, rig khóa điểm miệng và phân nhịp chuẩn bị, tác động, hồi phục.
- Mở rộng shot library, cách đặt điểm nhìn theo profile và lớp đồ họa giải thích. Thêm chế độ xem tắt chữ/âm.
- Thêm Visual QA 13 nhóm lỗi, Visual Reference Library, review trước/sau và Production Test 003.
- Kiểm lại bản xuất v1.3 từ khi nâng cấp. Giữ các set và tài sản baseline cũ.

## 1.3.0 · 2026-12-06

- Chuyển model, rig và GLB production của Mơ, Cam, Lá và Kẹp vào runtime. Di chuyển timeline pilot ra examples. Kẹp dùng lại GLB, rig, vật liệu B và tám hành vi.
- Thêm Behavior API cho spline Mơ, cành theo cung và hướng mắt Lá, chế độ phối hợp thân–đuôi–vây Cam. Chế độ Cam lịch sử tiếp tục dùng cho Baseline 001.
- Tách thư viện môi trường, điểm tương tác, ánh sáng và bố cục có seed. Thêm asset san hô, hiệu ứng nước, cành có vân và profile đèn.
- Thêm Film Runtime, lập lịch actor/camera, lớp chữ và đồ họa, track âm thanh, fade và profile Shorts/Standard/Showcase.
- Thêm registry CLI, hướng dẫn agent tìm trước khi dựng, khóa SHA-256 và revision production, hồ sơ baseline hồi cứu và validator có kiểm nguồn.
- Kiểm runtime độc lập, pose/behavior, nhiều instance, hình học cực hạn, stale QA, approval sai phạm vi, SHA từng chế độ render và visual tolerance. Xuất Production Test 002.
