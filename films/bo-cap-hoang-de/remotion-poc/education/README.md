# VT Clips · Animation Quality & Cinematography

VT Clips chọn **Remotion + Three.js + React Three Fiber** làm pipeline chính cho dự án hoạt hình 3D mới. Pipeline cũ phục vụ tương thích và đối chiếu. Phim mới dùng model Kẹp V3, vật liệu B và bộ rig POC làm tài sản nhân vật.

## Phim thử

`out/education/dung-cho-bo-cap-an-luc-nay.mp4` là phim 27 giây, dọc 1080 × 1920, 24 fps, H.264 và AAC. Tình huống trích từ kịch bản nuôi bọ cạp hoàng đế. Góc macro mở bằng dế tới gần, góc thấp theo Kẹp lùi vào hang, góc cao nhìn xuyên mái để giải thích dấu hiệu trước lột xác. Góc cận cho thấy kẹp dài chạm riêng con dế. Góc máy lùi khép lại với Kẹp còn ở chỗ trú và dế đã được lấy ra.

[Lời dẫn](lines.json) được tạo bằng VieNeu. Âm thanh sự kiện được tổng hợp từ các mốc chân chạm nền, tiếng dế và kẹp. Mức âm tích hợp là −20,9 LUFS, đỉnh thực −4,7 dBTP. Kiểm tra STT bằng Whisper bị auto-review chặn theo cấu hình STT của repo. Phim đã được giải mã toàn bộ, track âm thanh có mặt và không có đoạn đen từ 0,08 giây trở lên. Tham chiếu nội dung [Tree of Life Exotic Pet Medical Center](https://treeoflifeexotics.vet/education-resource-center/for-clients/invertebrates/emperor-scorpion-care) và [Petco Scorpion Care Sheet](https://s7d1.scene7.com/is/content/PETCO/public/finallib/ecom-team/petco/Caresheets/invertebrates/scorpion-2015-HR-PDF.pdf). Tham chiếu phân cảnh và video rắn mẫu trong [treatment](TREATMENT.md).

## Cách dùng lại

- [Behavior System](../src/rig/behaviors.mjs) nhận cue gồm chế độ, frame đầu/cuối, hướng và khoảng dịch chuyển. Giá trị trả về chứa pose và trạng thái chân theo frame. Idle giữ chân rồi dịch trọng tâm. Explore và Walk luân phiên chân, đổi nhịp quét càng và đuôi. Inspect đặt lại chân trước và nghiêng càng thăm dò. Retreat dùng bước ngược, thu đuôi theo hành trình. Hide hạ thân và thu càng. Defensive nhấc càng, nâng thân và đổi thế đuôi. Feed đổi thế chân trụ, nhịp kẹp và hạ thân.
- [Camera Library](../src/cinematography/cameras.mjs) nhận điểm chú ý trong tọa độ cảnh. Có establishing để xác lập vị trí, medium để đọc cả thân, macro cho tiếp xúc nhỏ, tracking giữ hướng hành động, top-down cho quan hệ không gian, dolly để dẫn mắt và orbit để lộ phần bị che.
- [Art Style Kit](../src/art-style-kit/) cung cấp vật liệu, viền, đèn và camera chung. [Set của phim](../src/education/set.jsx) sở hữu đất có mảng cao thấp, mùn gỗ theo cụm, mái vỏ cây gồ ghề, dế và kẹp dài. [Timeline](../src/education/timeline.mjs) giữ bố cục và hành động nhất quán giữa các góc máy.

`npm run studio:education` mở phim và các composition BehaviorLibrary, KepGroundCheck, CameraLibrary, BenchmarkStage. `npm run audio:education` tái tạo tiếng động. `npm run render:education` xuất lại MP4. Có thể chỉ định Chromium bằng `-- --browser-executable=…`.

## Kiểm tra rig và frame

- Kiểm tra góc sát nền bằng `out/education/kiem-tra-8-hanh-vi.mp4`. Phép đo trên 648 frame và 28.589 đỉnh lấy mẫu từ lưới gốc cho thấy sai số điểm IK chân chống ở mức sai số số học và đỉnh lấy mẫu vẫn trên cao độ nền. Bán kính chuẩn hóa lớn nhất bên trong hang là 0,942, với 1 là mặt trong. Càng và đuôi dừng trước vách cuối trong phép đo lấy mẫu.
- Kiểm tra BVH trên lưới 48.000 tam giác ở 39 tư thế và 615 cặp vùng vỏ. Phép thử phát hiện chân trước cấn càng ở các bản đầu. Sau khi điều chỉnh thế trụ và góc càng, phép thử không thấy cặp giao nhau mới so với tư thế nghỉ. Phạm vi là các vùng vỏ có trọng số chi phối từ 96%, bỏ khớp kề nhau và dải nối mềm. Kết quả không xác nhận toàn bộ mọi cặp tam giác hay mọi frame.
- PNG ở frame 0, 91, 267, 459 và 605 có cùng SHA-256 khi render trực tiếp, tuần tự một luồng và song song ba luồng. Studio phát tới và tua lại frame 460 cho ảnh chụp giống từng pixel. So với MP4 giải mã và thu về kích thước Studio, sai lệch RGB tuyệt đối trung bình là 1,47/255 tại frame này.

## Benchmark

Mỗi lượt lấy cùng một cửa sổ 24 frame, 1080 × 1920, Chromium ANGLE, ba luồng, xuất PNG. Đo thời gian render sau lượt làm nóng, gồm thiết lập các tab cho lượt đo và chụp PNG. Chênh lệch nhỏ giữa hai cảnh bể nằm trong biến thiên của lần đo. Phim đầy đủ mất 34,14 giây cho lần xuất MP4 đã đo. [Log benchmark và hash frame](benchmark.json)

| Cảnh | Giây / 24 frame | Frame/giây |
| --- | ---: | ---: |
| Kẹp | 1,217 | 19,72 |
| Kẹp và bể | 1,386 | 17,32 |
| Kẹp, bể chi tiết và hai đạo cụ | 1,382 | 17,37 |

Chạy lại `node tools/measure-education.mjs --browser-executable=…` cho benchmark. `node tools/check-education-poses.mjs /tmp/kep-poses.json` tạo dữ liệu cho `blender -b --python tools/check-education-intersections.py -- /tmp/kep-poses.json`. Với Studio đang mở, `node tools/inspect-education-studio.mjs http://127.0.0.1:3196/DungChoBoCapAnLucNay /duong/dan/chromium` lưu ảnh kiểm tra vào thư mục verification.
