# Pilot Mơ · kiểm tra từ đầu đến cuối

Các mục phía dưới ghi kết quả v1.0. Xem [đối chiếu và phép đo v1.1](../../GENERALIZATION.md) và [phiếu hình hiện hành](visual.json) cho đầu ra mới trong out/.

## Kết quả

- Mô hình GLB tĩnh 75.360 tam giác mở lại được bằng GLTFLoader. Bề mặt thân khép kín gồm 71.840 tam giác. Model chuyển động bằng rig theo đường cong trong mã nguồn.
- Bảng mẫu có góc lưng, chân dung và bụng. Kiểm nội bộ xác nhận đầu thuôn, mắt bên có đồng tử tròn, đốm lưng đỏ viền sẫm, bụng dẹt với ô màu xen kẽ, thân và đuôi thuôn dần.
- MP4 dọc 9 giây gồm 216 frame, H.264, 1080 × 1920, 24 fps. Bản thử chủ ý không chữ, không tiếng. Decode đủ 216 frame và không thấy đoạn đen từ 0,08 giây.
- Khi đọc bản không nhãn, 0–3 giây thấy đầu dẫn theo đường cong và kéo thân đi. Khoảng 4 giây đầu ngẩng, đứng yên, lưỡi đưa ra trước cửa trú. Cuối phim đầu khuất dưới mái và thân còn tiếp tục tiến. Bằng chứng đến từ ảnh trích MP4 và chuyển động theo frame. Đây là đánh giá nội bộ, chưa có đánh giá mù từ người xem độc lập.
- Nền vẫn giản lược và bài thử chỉ có một nhân vật. Chưa chứng minh sự đồng nhất giữa vai chính và vai phụ trong một cảnh sản xuất.

## Kỹ thuật

`out/geometry.json` kiểm toàn bộ vertex của thân qua 216 pose với nền phẳng. Không có cạnh biên hoặc cạnh phi đa tạp theo chỉ số mesh. Khoảng hở nền nhỏ nhất là 0,013 đơn vị cảnh. Độ đổi chiều dài tâm dọc lớn nhất là 0,75%, dưới ngưỡng 2,5%. So vỏ bao quanh 113 mẫu tâm, bỏ 11 mẫu liền kề mỗi phía, cho khoảng hở nhỏ nhất 0,123 đơn vị. Phép đo khoảng hở không thay cho kiểm giao nhau chính xác ở mọi cặp tam giác. Mắt, lưỡi và tiếp xúc với mái được kiểm trực quan.

Ba frame 0, 94 và 215 cho PNG cùng SHA-256 khi render trực tiếp, tuần tự một luồng và song song ba luồng, cùng Chromium ANGLE. Biên bản `out/frames.json`. Lần xuất cuối MP4 mất 8,11 giây có cache và 3 luồng. Lần xuất lại sheet mất 17,16 giây, gồm khởi động và bundle. Lượt kiểm hash cuối mất 4,38 giây, gồm bundle.

## Vòng sửa và lỗi

Hai lần sửa có xem hình. Một lượt sửa tạo hình làm dịu mũi, thêm đường hàm và chừa lề đầu ở bảng mẫu. Một lượt sửa camera kéo cửa trú vào cùng khung với nhịp lưỡi. Cả hai lượt giữ cấu trúc mesh và rig đã chọn. Lỗi công cụ gồm scaffold cố chép vào thư mục vừa tạo, Python hệ thống thiếu PyYAML khi kiểm skill, auto-review chạy Chromium hết thời gian chờ lần đầu và sandbox macOS chặn Mach port. Sửa scaffold, dùng Python có PyYAML và chạy lại Chromium sau khi được cấp quyền. Mốc bắt đầu, kết thúc và thời gian theo giờ tường ở `PRODUCTION_LOG.csv`.

## Tái sử dụng

Pilot chạy 5 module framework trên tổng 7 module runtime trực tiếp của cảnh. Bốn module giữ nguyên nội dung từ Kẹp gồm camera R3F, viền, đèn và thư viện cỡ cảnh. Module vật liệu bổ sung tùy chọn vertex color chung để giữ đốm theo bề mặt. Hai module runtime theo loài là mesh/rig và bố cục phim. Trình chạy hash được chuyển thành công cụ chung nhận entry point và frame neo, nằm ngoài phép đếm runtime. Không dùng mesh, pose hay sơ đồ xương Kẹp.

So với hai lần chuyển hướng lớn V1→V2→V3 của Kẹp, pilot không đổi kiến trúc hình học sau bản xem đầu. Chưa đo số lượt sửa nội bộ và thời gian mỗi công đoạn tương đương cho Kẹp. Do đó, một pilot rắn mới chỉ xác nhận khả năng chạy quy trình và tái sử dụng các module, chưa đủ để định lượng mức giảm vòng sửa.

**Kỹ thuật** đạt trong phạm vi đo. **Mỹ thuật** đã tự rà, chờ người dùng duyệt revision.
