# Workflow và hợp đồng

1. Nhân bản [template](templates/character/) bằng `node tools/scaffold.mjs <slug> <thư-mục-mới>`. Ghi thời điểm bắt đầu trước từng giai đoạn vào log. Đọc standard và style bible trước khi dựng.
2. Viết treatment ngắn, nghiên cứu loài và ghi nguồn vào Character Manifest. Điền profile, chạy `npm run strategy -- <path>/character.json` rồi ghi đề xuất và lựa chọn theo [phiếu phương pháp](MODELING-STRATEGY.md). Lưu mọi lần đổi hướng từ bản xem đầu.
3. Làm một character sheet có các góc nhận diện, pose kiểm tra và bối cảnh hoặc vai phụ khi có. Chấm [rubric visual](benchmark/) cho ảnh đầu và giữ bằng chứng cỡ xuất trước khi chỉnh. Sau đó thiết kế hành vi theo hình thể của loài và thử cảnh không nhãn.
4. Dựng shot bằng thư viện camera. Mỗi shot chọn điều cần lộ và đạo cụ có tác dụng. Xem clip từ đầu tới cuối, tắt layer text và âm nếu có. Ghi lại các lỗi theo mốc và công đoạn đã tìm thấy.
5. Xuất media. Dùng render evidence runner cho các frame neo, cùng props, browser, concurrency và độ phân giải. Đo giải phẫu, nền hoặc va chạm bằng công cụ thích hợp cho loài. Số liệu phải có phạm vi.
6. Điền gate và đường dẫn bằng chứng. Chạy `npm run validate -- <path>/character.json`. Chạy thêm `--release` khi có người duyệt mỹ thuật. Bàn giao MP4, model hoặc bundle runtime, báo cáo và các điểm còn cần duyệt.
7. Chốt log theo thời gian thực tế từng công đoạn, wall clock và thời gian máy nếu có. Phân biệt lần chỉnh sau khi thấy hình với lỗi kỹ thuật trước lần dựng đầu. Ghi cách đếm module tái sử dụng và mẫu đối chứng. Nếu thiếu baseline, giữ giá trị chưa đo.

## Biên module

`runtime/art/` cung cấp camera R3F, đèn, shader, viền. `runtime/cameras.mjs` tạo camera từ mục tiêu và mục đích. `tools/render-evidence.mjs` kiểm chứng renderer với một entry, ID phim và các frame truyền vào. Thư viện chung không biết điểm khớp, màu hay hành vi theo loài.

Mỗi nhân vật sở hữu mesh, tham số rig, cách tính pose theo frame, nguồn hình thái và palette. Cảnh phim sở hữu timeline và vị trí tương tác. Có thể dùng asset tĩnh kèm runtime rig, rig GLB, hoặc solver dựa trên đường cong. Ghi rõ khả năng của từng định dạng khi bàn giao.

## Character Manifest

`character.json` định danh nhân vật, loài, vai, nguồn, asset, bằng chứng theo nhóm, ngân sách và verdict. Đường dẫn bằng chứng tính từ thư mục manifest. `files` định danh các đầu ra cuối. `frameReport` chỉ tới JSON SHA được tạo từ renderer. `checks` nhận báo cáo đo có giá trị số, tên trường `metric`, phép so `lte`, `gte` hoặc `eq` và dung sai `limit`. Các gate có verdict riêng. Bản 1.1 thêm `modeling` và `files.visualReport`. Validator kiểm cấu trúc, băm asset, số đo, đường dẫn nội bộ và điều kiện phát hành. Validator không thay thế người đánh giá nghệ thuật.
