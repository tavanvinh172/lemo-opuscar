# Quality Assurance

| Phép kiểm | Bằng chứng | Giới hạn |
| --- | --- | --- |
| Diện tích tam giác | Số mặt, diện tích hữu hạn, diện tích min/max và số mặt dưới ngưỡng. | Báo pose và topology của phần đo. Duyệt thêm silhouette và khe nối. |
| Giao mặt | Broad phase và giao tam giác theo trục phân cách. Báo ứng viên, số cặp giao và giới hạn đếm. | Phát hiện giao bề mặt. Trường hợp chứa hoàn toàn cần phép đo riêng. |
| Tiếp xúc | Độ xuyên, khe hở, độ trôi trong pha trụ. | Ghi mặt hoặc proxy. Ví dụ cổ chân trên trụ cành có phạm vi khác mesh từng ngón. |
| Biến dạng và tầm với | Độ đổi cạnh giữa pose hoặc tầm với từ khớp đến target. | Ghi loại cạnh, landmark và số mẫu. |
| Render | SHA trực tiếp, tuần tự, song song qua các mốc camera và hành vi. | Ghi Chromium, GPU, backend, OS, kích thước và FPS. |
| Revision | Khớp production lock với mã và asset hiện tại. Kiểm fingerprint của frame, geometry và media. | Hồ sơ v1 giữ kiểm tra cũ, dùng bản ghi hồi cứu khi thiếu lock lúc render. |

`npm test` chạy unit và validator với dữ liệu đúng và sai. `npm run test:render -- /tmp/lemo-regression` chạy integration bằng Chromium, trong đó Cam render từ bản sao chỉ có production runtime. Thêm `--full-cam` để xuất MP4 và `--cam-only` để chạy riêng Cam. [Kết quả v1.3](benchmark/v1.3/regression.json).

## Hai cách so ảnh

- **Cùng môi trường**. Yêu cầu SHA-256 PNG trùng tuyệt đối ở mỗi mốc direct, sequential và parallel. Bất kỳ sai lệch nào được điều tra trước khi xác nhận.
- **Khác GPU, OS hoặc Chromium**. Giữ kiểm SHA bên trong mỗi môi trường rồi so ảnh giữa hai môi trường theo ngưỡng định trước. `python3 tools/compare-visual.py ref.png candidate.png --rmse .015 --fraction .01 --pixel-threshold 16` báo RMSE chuẩn hóa và tỷ lệ pixel lệch hơn 16/255 ở ít nhất một kênh. Cần Pillow. Đây là ngưỡng khởi điểm cho frame bằng kích thước. Xem thêm mép, vùng tiếp xúc và bố cục khó. Kết quả visual tolerance không thay thế SHA trong cùng môi trường.

Technical Pass dựa vào build và bằng chứng đo. Agent Review ghi các mốc đã xem cùng giới hạn. Human Art Approval yêu cầu quyết định của người có thẩm quyền, revision nguồn, phạm vi và bằng chứng. Xem [hợp đồng release](API.md#phiên-bản-và-phát-hành).

## Storytelling Quality Gate

Trước Character Art Approval và production, rà mục tiêu, quan hệ nguyên nhân, hành động và bằng chứng thị giác theo [checklist](storytelling/QUALITY-GATE.md). Lưu kết quả [Silent Story Test](storytelling/SILENT-STORY-TEST.md) trên storyboard hoặc animatic đã ghi revision. Sau bản xuất, Narrative Review so lại các mốc đã rà với frame và cue thực tế. Ghi cổng kịch bản theo hồ sơ sản xuất và trace Memory.

## Art checkpoint độc lập

Với phim có checkpoint trước render đầy đủ, dùng `tools/validate-art-checkpoint.mjs` trên manifest và báo cáo mỹ thuật. Schema `lemo-art-checkpoint/1` ghi nhận 10 tiêu chí, người rà, mã băm của ảnh/clip và fingerprint của revision. Trạng thái `reviewed` là agent đã xem ở phạm vi được ghi. Các mục `needs-changes` phải được xử lý trước bản đầy đủ. Kiểm từ công cụ là tính toàn vẹn hồ sơ.

`--require-approval` chỉ cho qua khi ba scope `character`, `environment` và `motion` có quyết định thực tế của người dùng. Mỗi quyết định gắn với reviewer, ngày, scope, revision, source fingerprint và hash bằng chứng người dùng đã duyệt. Scope `character` thêm mã mẫu. Sau khi đổi hình ảnh hoặc thời điểm giải quyết hành động, cập nhật fingerprint rồi duyệt phần bị ảnh hưởng. Quy trình này độc lập với Technical Pass của validator production.
