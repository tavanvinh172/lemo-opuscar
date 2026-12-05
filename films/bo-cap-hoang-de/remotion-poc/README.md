# Thử nghiệm Remotion cho VT Clips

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
