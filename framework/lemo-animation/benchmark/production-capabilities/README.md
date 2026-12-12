# Benchmark capability từ review koi r03

Chạy từ gốc repo.

```sh
node framework/lemo-animation/benchmark/production-capabilities/run.mjs
npm --prefix framework/lemo-animation test
node films/ca-koi-ra-be/motion-qa.mjs
```

## Kết quả

- [Số đo fixture](results.json) gồm hai cá chuyển bể lệch 4 frame, đầu rắn qua cửa hang dọc +X và đáy kiện hàng vào thùng. Dùng cùng state machine. QA đo lại từ pose, kiểm 58 mốc, bước lớn nhất 0,134 đơn vị mỗi frame.
- Tám mốc thi công có điểm chạm của dụng cụ. Reveal kế thừa đủ trạng thái. [Ví dụ mặt cắt](../../examples/production-capabilities/construction.jsx) cho thấy đánh dấu, đào, chuyển đất, thêm sỏi, lót, bơm nước, lắp thiết bị, chạy thiết bị và hiện kết quả.
- VFX có splash và ripple sau impact, bọt lên từ dưới mặt nước và caustic suy giảm. [Regression](../../tests/production-capabilities.test.mjs) thử giả lập teleport, khựng vận tốc, mất visibility, trùng ID, quyền sở hữu sai, xuyên vật và event giả.
- [Ví dụ đồ họa](../../examples/production-capabilities/graphics.jsx) và [kiểm render SVG](../../tests/education.test.mjs) bao quát mười component. Tách khỏi phim koi để giữ nhịp kể.
- [Bằng chứng production](../../../../films/ca-koi-ra-be/evidence/motion-r04.json) đo riêng cảnh từ xô vào ao trên pose thật. Fixture không thay thế nghiệm thu mesh hoặc Mỹ thuật của phim.

## Audit và lựa chọn

| Phần | Hệ thống sẵn có và thay đổi |
| --- | --- |
| Dàn chuyển động | Dùng lại `motionCurve` Hermite, mốc `toWorld`, và phép đo event theo timeline. Thêm state riêng, nơi sở hữu và QA cho chuyển môi trường. |
| Dựng thi công | Tách progress khỏi geometry, buộc mốc thay đổi sau đường dụng cụ đo được. Mesh, chất liệu, Foley và hiệu ứng rải hạt giữ trong scene. |
| Giải thích | Giữ `ExplanatoryGraphics`, `makeProjection`, `DirectionMark`, `GuideLine`, `TargetHighlight`, `MeasureMark`, `SectionPlane` và `ComparisonPanels`. Bổ sung các mức đo, thanh dung tích, biểu diễn thời gian, sơ đồ và hiển thị oxy khi có số liệu. |
| Nước | Kiểm `water.mjs/.jsx` (jet, giọt, gợn), `ripple.mjs` (lan sóng), `splash.mjs/.jsx` (vương miện), `surface.mjs/.jsx` (Fresnel và caustic trên mặt), `waterline.jsx` (foam, tia sáng), `contact-water.jsx` (wake và caustic đáy), `interaction/water-contact.mjs` (giao mặt phẳng tĩnh) và asset nước nền. Giữ các entry point cũ, nối event đo được cho cá. Caustic mới là vùng sáng cục bộ theo tuổi sự kiện. |

Motion Canvas dùng đường, arrowhead và time events để dựng sơ đồ. Revideo dùng nền Motion Canvas cho render video bằng code. Hai dự án xác nhận mẫu khai báo điểm neo và cue, còn runtime Lemo giữ React SVG và một clock Remotion. Không thêm package hoặc lấy mã từ hai dự án. [Motion Canvas](https://motioncanvas.io/docs/) · [Time Events](https://motioncanvas.io/docs/time-events/) · [Revideo](https://github.com/midrender/revideo)

WebGL Water của Evan Wallace trình diễn heightfield có phản xạ, khúc xạ và caustic, phù hợp nghiên cứu mặt nước tương tác. Three.js cũng có Water addon. Lemo giữ hiệu ứng analytic theo frame vì cảnh cần phát lại chính xác từ frame bất kỳ; không nhập mã mô phỏng hoặc asset ngoài. [WebGL Water](https://github.com/evanw/webgl-water) · [Three.js Water](https://threejs.org/docs/pages/Water.html) · [Audit cũ](../capability-research/INTEGRATION-DECISIONS.md)

Mở ví dụ trực quan từ thư mục framework bằng `npx remotion studio examples/production-capabilities/root.jsx`. Chọn `TransferDemo`, `ConstructionDemo` hoặc `ExplanationDemo`.

Hồi quy nước của Bói cá đối chiếu sáu mốc cùng browser và GPU, tất cả trùng SHA-256 với baseline. Ví dụ giải thích render trực tiếp, tuần tự và song song cho cùng hash ở hai mốc. [Nước](water-regression.json) · [Đồ họa](graphics-render.json)

Hai ví dụ [chuyển môi trường](transition-render.json) và [thi công](construction-render.json) cũng có hash frame đối chiếu được.
