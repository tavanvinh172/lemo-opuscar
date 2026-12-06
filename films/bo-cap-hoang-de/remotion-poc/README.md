# Thử nghiệm Remotion cho VT Clips

## Pipeline 3D của VT Clips

Remotion + Three.js + React Three Fiber là pipeline chính cho các phim hoạt hình 3D mới. Bản [Animation Quality & Cinematography](education/README.md) có phim giáo dục 27 giây, Behavior System, Camera Library và ghi nhận kiểm tra kỹ thuật. Các entry point POC và pipeline cũ phục vụ tương thích và đối chiếu.

## Rigging & Animation POC

`out/rigging-poc/kep-vao-hang.mp4` là phim thử 240 frame, 24 fps, 1080 × 1920. Kẹp dùng GLB chi tiết của V3 và vật liệu B. Cảnh mở bằng góc toàn nhìn qua kính, cắt ở frame 91 sang góc thấp để thấy chân bước và càng thăm dò cửa hang. Âm thanh tiếng nền và tiếng chạm đất được tạo từ frame chân tiếp đất. Phim có chữ tiếng Việt và không có lời dẫn.

- `npm run studio:poc` mở phim. `npm run studio:rig` mở clip so sánh khớp và bốn composition Idle, Walk, Claw, Tail.
- `npm run audio:poc` tạo lại âm thanh. `npm run render:poc` và `npm run render:joints` xuất hai MP4.
- `npm run check:poc` kiểm tra 240 frame và 36.757 đỉnh lấy mẫu từ GLB gốc. Phép đo mô phỏng phép skinning và biên trong của hang. Nó không kiểm tra tự giao nhau trên toàn bộ cặp tam giác.
- `tools/export-kep-48k.py` tạo GLB đối chiếu từ GLB nguồn với Decimate 12% trong Blender: `blender -b --factory-startup --python tools/export-kep-48k.py -- "$PWD/../../../framework/lemo-animation/runtime/characters/kep/scorpion-light.glb" "$PWD/../../../framework/lemo-animation/runtime/characters/kep/kep-48k.glb"`.

### Rig và kiểm tra chuyển động

Đặt pivot theo điểm khớp đo trên GLB V3. Các phần vỏ có một xương chi phối. Chỉ các dải hẹp quanh khớp dùng tối đa hai xương để nối liền phần vỏ. Cách này tách quyền điều khiển từng đốt trên mesh liền và tránh tạo mép hở do cắt mesh. Kẹp dùng một đệm xoay ở gốc mỗi chân, IK hai đoạn với điểm gập theo tư thế nghỉ và một đốt bàn chân để giữ đầu chân trên nền. Pha chống chân giữ mục tiêu cố định trong tọa độ bể. Pha vung đưa chân đi theo cung thấp. Nhịp bốn cặp chân được bố trí lệch pha, với bước chân sau gần máy ngắn hơn vì giới hạn tầm với. Càng, đuôi và chân dùng giới hạn góc trong solver. [Blender Manual về quan hệ xương](https://docs.blender.org/manual/en/3.0/animation/armatures/bones/properties/relations.html) · [Tổng quan vận động của động vật hình nhện](https://www.sciencedirect.com/science/article/pii/S0022191012000200)

Clip `doi-chieu-khop.mp4` chạy chân trước, ngón càng cùng bên và một khớp đuôi trên lưới 400.000 và 48.000 tam giác. Bản 48.000 giữ hình dáng lớn trong clip thử. Mảng sáng trên đuôi và các chỗ lồi ở càng thô hơn khi xoay. Phim dùng lưới gốc và giảm nhẹ biến thiên pháp tuyến ở lòng càng để giữ hình dáng mà bớt tương phản ở hạt nhỏ.

Trong phép đo cuối, sai lệch mục tiêu chân chống chỉ ở mức sai số số học của solver. Đỉnh lấy mẫu thấp nhất vẫn nằm trên nền và bán kính chuẩn hóa lớn nhất bên trong hang là khoảng 0,905 với 1,0 là mái trong. Càng dừng trước vách sau. Kiểm tra hình ở lúc gập chân, mở càng, qua cửa hang và khi đuôi khuất cho thấy các mảng vỏ vẫn liền ở kích thước phát hành. Dải nối mềm và nguồn GLB liền vẫn giới hạn biên độ sử dụng của rig này. Các tư thế mạnh hơn cần được kiểm tra riêng.

Các thông số khớp, phân vùng và lưới nằm trong `src/rig/`. Bộ Art Style Kit chỉ nhận tham số vật liệu và ánh sáng chung. Phần bể dùng cấu hình hang dài hơn và lớp mùn riêng cho POC. Ảnh duyệt V3 vẫn dùng cấu hình bể ban đầu.

Bản MP4 cuối đã được giải mã đủ 240 frame. Remotion Studio phát qua điểm cắt mà không báo lỗi JavaScript hoặc shader. FFmpeg không phát hiện đoạn đen từ 0,08 giây trở lên. Âm thanh AAC đạt đỉnh −12,1 dBFS. Lần kết xuất cuối mất 17,45 giây theo đồng hồ, có cache bundle, dùng Chromium ANGLE, 3 luồng và CRF 17. Đây là số đo của cấu hình POC tại máy hiện tại.

## Visual Quality V3

Kẹp V3 dùng `../../../framework/lemo-animation/runtime/characters/kep/scorpion-light.glb` của Grab3D. Bộ ảnh dùng phương án **B · Chàm ba tông** để đọc rõ khớp, càng và đốt đuôi. A dùng hai tông tương phản. C dùng ba tông lam xám và giữ một phần độ sáng của texture gốc. Ba bản dùng cùng model, góc 3/4, viền và ánh sáng. Shader dùng góc giữa pháp tuyến và đèn chính để chọn mảng màu mờ.

### Xuất lại ảnh

- `npm run studio:v3` mở các composition tĩnh của V3.
- `npm run previews:v3` render bốn góc Kẹp (1600 × 1200), ba khung bể (1080 × 1920) và ba ảnh vật liệu (1200 × 900) vào `out/duyet-hinh-v3/`. Có thể truyền ID composition và `--browser-executable=…` sau `--`.
- `python3 tools/paint-board-v3.py` ghép `so-sanh-vat-lieu.png` từ ba ảnh vật liệu. Script dùng Pillow và Arial trên macOS.

`src/art-style-kit/` gom bảng màu toon trong `materials.jsx`, viền theo mặt ngoài và nét gờ trong `outline.jsx`, hướng đèn cùng đèn cảnh trong `lighting.jsx` và camera phối cảnh/trực giao trong `camera.jsx`. V3 đặt cấu hình màu, GLB và góc quay trong `src/v3/`. Shader nhận màu, ngưỡng sáng, mức giữ texture và hướng đèn qua tham số chung.

### Đối chiếu video rắn

| Mốc mẫu | Kiểm tra trên V3 |
| --- | --- |
| 00:39 | Dải phản chiếu xiên và viền bể tạo cảm giác kính trong. Bát nước đọc được qua màu gốm và mặt nước. |
| 00:51 | Góc toàn nhìn xéo qua bể, thấy Kẹp, cửa hang, cửa sổ và gỗ ấm. Góc cao từ đầu bể cho thấy đường từ hai càng tới cửa hang. |
| 01:28 | Góc thấp sát đất dành phần lớn khung cho càng và mặt của Kẹp. Bóng in trên nền cho thấy điểm tiếp xúc. |

So trực quan với mẫu, V3 dùng mảng màu phẳng và viền mực, với độ sáng bể gần mẫu hơn. Hạt ở càng và mép các đốt đuôi vẫn dày ở cận cảnh vì nằm trong hình học gốc. Đây là một chi tiết có thể tiết chế khi dựng lại lưới. Bốn góc nhân vật và ba bố cục là ảnh tĩnh để duyệt Art Direction.

### Kiểm tra GLB và khả năng rig

Grab3D ghi asset dùng **CC0 1.0**. Trang giấy phép nêu mesh và texture được tạo với Meshy, sau đó chỉnh trong Blender. Đây là asset bọ cạp cách điệu, chưa có xác nhận là bản scan của loài *Pandinus imperator*. Mã SHA-256 của tệp đã kiểm tra là `3b9f8d7df1a52d0fec6ca91d5804abbd24c82211db4eb1366ae43d97d43d2dac`. [Trang asset](https://grab3d.com/models/animals/scorpion/) · [Giấy phép và nguồn gốc](https://grab3d.com/dl/scorpion/LICENSE.txt)

Blender 4.5.14 LTS nhập được một mesh gồm **400.000 tam giác**, **257.297 đỉnh**, một UV set và một material có hai texture JPEG nhúng. GLB chưa có skin, skeleton, weight hoặc clip. Sau khi gộp các đỉnh trong phạm vi 1 µm, còn **212.432 đỉnh**, **một khối liên thông**, **43.363 cạnh biên** và một cạnh thuộc hơn hai mặt. Thử Decimate ở 12% xuống **48.000 tam giác** giữ kích thước bao 124,685 × 150,211 × 53,559 mm theo trục Blender. Số đo đó chỉ xác nhận kích thước bao. Chất lượng biến dạng và silhouette của lưới đã giảm chưa được kiểm chứng.

**Rig trực tiếp trên GLB nguồn không phù hợp để tái sử dụng qua nhiều tập.** Một khối liên thông đồng nghĩa chưa thể xoay từng chân, đốt đuôi hoặc ngón càng bằng cách đặt pivot vào các phần sẵn có. Hướng khả thi là dùng GLB làm mẫu gốc, dựng lưới mới cho thân và các phần cứng theo silhouette, tách các khớp và thêm đoạn nối cần biến dạng. Thử trước một chân và một càng ở các tư thế tĩnh với biên độ gập khác nhau để đánh giá đường viền và khe khớp. Nếu bước thử không giữ được chất lượng hình, hướng thay thế là dựng GLB riêng có topology và rig theo thiết kế V3.

```sh
/Applications/Blender.app/Contents/MacOS/Blender -b --factory-startup \
  --python tools/audit-kep.py -- "$PWD/../../../framework/lemo-animation/runtime/characters/kep/scorpion-light.glb"
```

## Visual Quality V2

Nhánh thử nghiệm Remotion + Three.js + React Three Fiber. V2 hiện là vòng look-development tĩnh, chưa chạy animation. Bộ hình gồm bốn góc Kẹp tự dựng, ba khung bể và hai GLB để so sánh chất lượng hình học/khả năng rig.

## Preview

Ảnh ở `out/duyet-hinh-v2/`:

- `kep-truoc.png`, `kep-ben.png`, `kep-tren.png`, `kep-3-4.png`: Kẹp tự dựng, 1600 × 1200.
- `be-toan-canh.png`, `be-trung-canh.png`, `be-can-canh.png`: bể dọc, 1080 × 1920.
- `kep-glb-static.png`: model chi tiết cao, 400k tam giác, CC0, không rig.
- `kep-glb-rigged.png`: model 10k tam giác, có rig và clip Idle / Walk / Strike, CC BY 4.0.
- `character-contact-v2.jpg`, `terrarium-contact-v2.jpg`: bảng tổng hợp để duyệt nhanh.

Chạy `npm ci`, `npm run studio` để mở Remotion Studio. Chạy `npm run previews` để xuất lại chín ảnh tĩnh. Có thể thêm `-- --browser-executable=/đường/dẫn/chromium` nếu cần chỉ định Chromium.

## Phán định look-dev V2

Video rắn mẫu được xem ở 00:06, 00:39, 00:51, 01:08 và 01:28. Bản tự dựng nay có cấu trúc gần *Pandinus imperator*, càng lớn, vỏ đen ánh xanh, toon-band shader, rim light, silhouette stroke, shadow map, contact shadows và GTAO. Bể gom lại quanh nền đất, kính và vỏ cây; máy có góc rộng, trung và cận riêng.

So trực tiếp, Kẹp tự dựng vẫn bóng kiểu vật liệu 3D hơn các mảng toon phẳng trong video mẫu; các khớp chân và tấm đuôi còn hơi cơ khí. Khung bể có chiều sâu và ánh kính nhưng nền hậu cảnh còn trống. Model GLB tĩnh có chi tiết sinh học/càng tốt nhất nhưng không rig nên chưa thể dùng cho cảnh đi bộ. Model GLB có rig tiện cho chuyển động xác định theo frame hơn, nhưng bản xem hiện tại có silhouette thô và tối hơn hướng mẫu. V2 vì vậy là bộ so sánh để duyệt art direction, chưa phải dấu xác nhận chuyển sang animation.

## Module

| File | Vai trò |
| --- | --- |
| [scorpion-model.jsx](src/scorpion-model.jsx) | Model custom mesh của Kẹp. |
| [scorpion-rig.mjs](src/scorpion-rig.mjs) | Tư thế nghỉ và điểm khớp theo hệ trục chung. |
| [scorpion-glb.jsx](src/scorpion-glb.jsx) | Ranh giới loader tái sử dụng cho model GLB tĩnh hoặc có rig. |
| [materials.jsx](src/materials.jsx) | Toon bands, specular shell, outline, bóng tiếp xúc và màu dùng chung. |
| [lighting.jsx](src/lighting.jsx) | Key, rim, fill, hemisphere light và shadow-map settings. |
| [postfx.jsx](src/postfx.jsx) | GTAO → OutputPass trong EffectComposer cho khung bể. |
| [stage.jsx](src/stage.jsx) | Kính, bể, nền đất, rác nền và vỏ cây custom mesh. |
| [camera.mjs](src/camera.mjs) | Bốn góc duyệt Kẹp và ba góc bối cảnh. |
| [review.jsx](src/review.jsx) | Remotion compositions ảnh tĩnh tách biệt. |
| [VISUAL-QUALITY-V2.md](VISUAL-QUALITY-V2.md) | Đối chiếu art direction, nguồn hình thái và quyết định renderer. |

GLB đối chiếu được giữ riêng trong `public/` và ghi license trong `CREDITS`. Chỉ model rigged mới có skeleton/animation; model chi tiết cao là một mesh tĩnh lớn. Lựa chọn model dùng cho phim cần cân bằng chất lượng silhouette và chuyển động tự nhiên trước khi dựng shot animation.
