# Chọn phương pháp dựng hình

| Hướng | Điều kiện phù hợp | Mẫu kiểm tra đầu |
| --- | --- | --- |
| Procedural | Bề mặt biểu diễn được bằng tiết diện, đường cong hoặc quy tắc liên tục. Hình học tùy biến theo giải phẫu có thể trực tiếp điều khiển biến dạng. | Kiểm tiết diện, silhouette, họa tiết và biên khớp ở góc cận. Thử dáng uốn hoặc nén trước khi hoàn thiện vật liệu. |
| GLB Asset | Có nguồn rõ quyền, phù hợp loài và phong cách, topology đáp ứng tư thế mục tiêu. Asset có thể tĩnh nếu cảnh yêu cầu dựng tĩnh hoặc chuyển động nguyên khối. | Mở mesh và rig, kiểm đơn vị, tư thế cực hạn, viền và vật liệu thay thế. |
| Hybrid | Hình khối giải phẫu cần một mesh được dựng riêng, trong khi hoạt động cần sửa rig, thêm chi tiết tùy biến, bám bề mặt hoặc uốn liên tục. | Chốt ranh giới asset với phần điều khiển runtime. Thử mối nối và tình huống tiếp xúc ở góc máy khó nhất. |

Chạy `npm run strategy -- <profile.json hoặc character.json>`. Công cụ dùng cấu trúc của bề mặt, số dạng đặc điểm bất quy tắc, biến dạng, tiếp xúc, điều khiển riêng và trạng thái asset. `verified` đòi hỏi kiểm tra quyền, loài, topology và khả năng tạo dáng. `motionFit: validated` chỉ dùng khi asset đã đạt toàn bộ chuyển động mục tiêu trong thử nghiệm. Ứng viên chưa kiểm tra mang trạng thái `unverified`.

Dùng hồ sơ trong [template](templates/character/character.json). Lưu kết quả máy tại `modeling.recommended` và hướng đã chọn tại `modeling.selected`. Ghi lý do và đường dẫn mẫu hình. Có thể đổi lựa chọn sau lần xem đầu. Validator kiểm tra quyết định được ghi và đề xuất có khớp profile. Điểm chuẩn hình ảnh dùng để quyết định mẫu có đạt yêu cầu của cảnh.

Ví dụ khác loài cùng điều kiện cho cùng đề xuất. Bề mặt tham số kết hợp biến dạng liên tục gợi ý Procedural. Hình khối bất quy tắc với chân phải bám và asset cần thêm rig gợi ý Hybrid. Asset đã được kiểm và có sẵn tất cả chuyển động yêu cầu có thể đi theo GLB Asset.
