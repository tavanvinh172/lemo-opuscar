# PoC 04 — Contact shadow + bảng màu ngập mặn

Ngày: 2026-12-06. Baseline: `7eb0896`. Phim đối chứng: `films/ca-cung-thu` (đọc, không sửa). Ảnh 1080×1920, `--gl=angle`, Microsoft Edge 158.0.4370.61.

## Mục tiêu

1. Thêm bóng tiếp xúc (contact/AO decal) tái dùng được cho môi trường, có chế độ bám bề mặt theo `heightAt`.
2. Cho phép một production ghi đè bảng màu môi trường (terrain, tán, rong, gỗ, màu contact) mà không đổi mặc định của các set đã khóa.
3. Chứng minh bằng ảnh trước/sau cùng camera, cùng khung, cùng độ phân giải; đo ROI định lượng.

## Đã đưa vào framework

| Thành phần | File | Ghi chú |
|---|---|---|
| `contactFalloff`, `contactBlob`, `tintShadow` | `runtime/environments/contact.mjs` | hàm thuần, có kiểm tra đầu vào |
| `ContactShadow` | `runtime/environments/contact.jsx` | decal radial, `DoubleSide`, `depthWrite:false`, `renderOrder:2`; chế độ `heightAt` dựng lưới theo địa hình |
| `BackdropGradient` | `runtime/art/backdrop.jsx` | nền sương; bắt buộc `#include <colorspace_fragment>` khi dùng `ShaderMaterial` |
| Palette override + contact cho set ngập mặn | `runtime/environments/production/stage.jsx` | chỉ bật khi `options.contactShadows`; mặc định không truyền options thì giữ nguyên hành vi cũ |
| Export công khai | `runtime/index.jsx` | `ContactShadow`, `contactFalloff`, `contactBlob`, `tintShadow`, `BackdropGradient` |
| Kiểm thử | `tests/contact.test.mjs` | 3 test: falloff, blob, tint; toàn bộ 33/33 pass |

Palette được luồn qua `options.palette`; `contactColor` mặc định `#173b37` và được tô theo albedo bằng `tintShadow`.

## A/B contact — studio kiểm soát

Ảnh: [before](../../lab/contact/out/studio-before.png) · [after](../../lab/contact/out/studio-after.png). Lab: `lab/contact/root.jsx`, frame 0, camera `macro {target:[0,-.05,-.4], offset:[.9,.75,2.4], fov:34}`. Vật thể: cầu bán kính .34 đặt trên bệ; `castShadow` tắt để cô lập decal. After thêm `ContactShadow {radius:.78, opacity:.42, inner:.1}`. Cấu hình và hash: [render.json](../../lab/contact/render.json). Hồi quy phim: [300](../../lab/contact/out/film-regress-300.png) · [1000](../../lab/contact/out/film-regress-1000.png).

Đo sRGB 0–255 (`poc/04-palette/contact.mjs` → `evidence-contact.json`):

| ROI | Before | After | Δ luminance |
|---|---|---|---|
| Quầng trái `[220,1360,180,90]` | 115.33 | 83.95 | −31.38 |
| Quầng phải `[700,1380,180,90]` | 115.33 | 87.14 | −28.19 |
| Quầng trước `[430,1400,220,70]` | 115.33 | 83.70 | −31.63 |
| Mặt cầu `[430,640,220,180]` | 169.05 | 169.05 | 0 |
| Trời `[500,80,200,120]` | 162.95 | 162.95 | 0 |

Kết luận: decal chỉ tác động vùng nền quanh vật, không đổi vật thể hay nền trời. Falloff mềm, không viền cứng; tâm đậm nhất nằm dưới vật nên phần nhìn thấy là quầng tiếp xúc — đúng hành vi AO.

## A/B palette — hai khung phim Cá Cung

Ảnh: [300 before](../../lab/palette/out/before-300.png) · [300 after](../../lab/palette/out/after-300.png) · [1000 before](../../lab/palette/out/before-1000.png) · [1000 after](../../lab/palette/out/after-1000.png). Palette mới: terrain `['#284a43','#737a52','#828d5d']`, canopy `['#11372c','#86a54e']`, kelp `['#163f39','#93b477']`, nearWood `['#2c2724','#a27952']`, distantWood `['#456257','#98a884']`; nền trời `#8db39f → #c6d3ac`.

| Frame | ROI | Before | After | Δ |
|---|---|---|---|---|
| 300 | fish / surround | 155.55 / 130.47 | 155.55 / 124.95 | salience **25.08 → 30.60 (+5.52)** |
| 300 | canopy chroma | 39.73 | 42.60 | +2.87 |
| 1000 | fish / surround | 152.95 / 135.12 | 151.45 / 130.34 | salience **17.83 → 21.11 (+3.28)** |
| 1000 | canopy chroma | 35.42 | 43.18 | +7.76 |
| 1000 | sky | 169.48 | 205.42 | +35.94 (sương sáng có chủ đích) |

Kết luận: làm tối và ngả lục vùng nền làm cá nổi hơn ở cả hai khung, trong khi độ sáng cá gần như giữ nguyên. Mức tăng salience nhỏ nhưng cùng dấu ở hai bố cục khác nhau.

## Visual QA và giới hạn

- **Ruồi đậu lá:** contact đặt đúng bề mặt lá nhưng từ camera phim bị chính thân ruồi che; khi đổi camera thấy decal render đúng (thử màu đỏ), song lá cảnh phía trước cắt ngang vùng tiếp xúc. Không dùng contact cho ruồi trong phim.
- **Đá nền:** contact dưới đá có trong set nhưng ở frame 300/620 đá ngoài khung; ở frame 1000 đá bị khung cắt nên bằng chứng yếu. Vì vậy ảnh A/B contact dùng studio kiểm soát; tích hợp production được xác nhận bằng test và việc mặc định không đổi.
- **BackdropGradient:** bản đầu ghi màu tuyến tính không qua chuyển đổi không gian màu, tạo dải teal tối ở chân trời; đã sửa bằng `#include <colorspace_fragment>`.
- **Mặc định an toàn:** khi `options.palette` và `options.contactShadows` không được truyền, `Mangrove` và terrain dùng đúng hằng số cũ; không có thay đổi nào ở phim 003. Hồi quy: still frame 300 và 1000 của `CaCungThuClean` trùng byte với ảnh baseline đã lưu (`343f0a49…` và `0344a15d…`).

## Kết luận chuyển giao

| Kỹ thuật | Kết luận | Điều kiện dùng |
|---|---|---|
| Contact decal radial + `heightAt` | **Adopt** | chỉ đặt ở bề mặt lộ; kiểm tra che khuất của chủ thể và cảnh trước; bán kính lớn hơn silhouette vật nếu muốn đọc được |
| `tintShadow` theo albedo | **Adopt** | mặc định mix thấp (.1) để không lệch màu set |
| Palette override production | **Adopt** | giữ anchor/seed; chỉ đổi màu; mặc định không đổi |
| BackdropGradient | **Adopt** | bắt buộc include colorspace |
| Contact cho ruồi đậu lá trong phim 003 | **Reject** | góc nhìn và lá chồng làm mất tín hiệu |

## Lệnh tái lập

```sh
# studio A/B
npx remotion still benchmark/v1.5/lab/contact/root.jsx CaCungContactBefore benchmark/v1.5/lab/contact/out/studio-before.png --frame=0 --gl=angle --browser-executable="<edge>"
npx remotion still benchmark/v1.5/lab/contact/root.jsx CaCungContactAfter  benchmark/v1.5/lab/contact/out/studio-after.png  --frame=0 --gl=angle --browser-executable="<edge>"
# palette A/B (lab dùng scene film, options.palette)
npx remotion still benchmark/v1.5/lab/palette/root.jsx CaCungPaletteReview benchmark/v1.5/lab/palette/out/after-300.png  --frame=300  --gl=angle --browser-executable="<edge>"
npx remotion still benchmark/v1.5/lab/palette/root.jsx CaCungPaletteReview benchmark/v1.5/lab/palette/out/after-1000.png --frame=1000 --gl=angle --browser-executable="<edge>"
# đo
node benchmark/v1.5/poc/04-palette/analyze.mjs
node benchmark/v1.5/poc/04-palette/contact.mjs
# test
node --test framework/lemo-animation/tests
```

`CaCungPaletteReview` (không clean) và `CaCungPaletteAfter` (clean) dùng cùng production; ảnh before lấy từ `CaCungThuClean` của phim gốc.
