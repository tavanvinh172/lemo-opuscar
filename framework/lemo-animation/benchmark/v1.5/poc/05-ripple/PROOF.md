# PoC 05 — Gợn nước shader theo sự kiện (CP3-D)

Ngày: 2026-12-06. Baseline: `7eb0896`. Phim đối chứng: `films/ca-cung-thu` (đọc, không sửa). Ảnh 1080×1920, `--gl=angle`, Microsoft Edge 158.0.4370.61.

## Mục tiêu

Thay ba `ringGeometry` mesh của `RippleRings` bằng một mặt phẳng shader duy nhất, điều khiển bằng **sự kiện** (vị trí, thời điểm, cường độ), có bọt/flash ở lúc chạm và cặp crest–trough để đọc như mặt nước. So trực tiếp với cùng cảnh, cùng camera, cùng khung của phim 003.

## Đã đưa vào framework

| Thành phần | File | Ghi chú |
|---|---|---|
| `waveRadius`, `waveAmplitude`, `waveBand`, `waveIntensity`, `waveEvents` | `runtime/vfx/ripple.mjs` | hàm thuần, kiểm tra đầu vào, lọc sự kiện còn sống và đệm đủ 4 slot |
| `WaterRipples` | `runtime/vfx/water.jsx` | một `planeGeometry` + `shaderMaterial`; 4 sự kiện uniform; crest, trough, foam, flash; `renderOrder:12`, `depthWrite:false`, `DoubleSide`, có `#include <colorspace_fragment>` |
| Export công khai | `runtime/index.jsx` | `WaterRipples` cùng 5 hàm `wave*` |
| Kiểm thử | `tests/ripple.test.mjs` | 4 test: bán kính, biên độ, dải vòng, lọc sự kiện; toàn bộ **37/37 pass** |

Lab: `lab/ripple/root.jsx` dùng nguyên `scene` của phim và chỉ thay `Props` (lá + `WaterRipples`), nên mọi thứ khác — nhân vật, môi trường, ánh sáng, camera — là của phim. Ba sự kiện đặt đúng ba nhịp của phim: 33,42 s / 33,74 s / 34,06 s.

## A/B — cùng cảnh, cùng camera

Ảnh: [812 before](../../lab/ripple/out/before-812.png) · [812 after](../../lab/ripple/out/after-812.png) · [828 before](../../lab/ripple/out/before-828.png) · [828 after](../../lab/ripple/out/after-828.png) · [838 before](../../lab/ripple/out/before-838.png) · [838 after](../../lab/ripple/out/after-838.png). Clip 49 frame (795–843): [before](../../lab/ripple/out/before-clip.mp4) · [after](../../lab/ripple/out/after-clip.mp4). Cấu hình và hash: [render.json](../../lab/ripple/render.json). Số đo: [evidence-ripple.json](evidence-ripple.json) (`analyze.mjs`).

| Frame | ROI | Mean trước → sau | Δ | Crest px | Ghi chú |
|---|---|---|---|---|---|
| 812 | impact `[490,925,180,45]` | 113,32 → 140,08 | **+26,76** | 503 → 2605 | flash + bọt lúc chạm |
| 812 | ringLeft `[375,920,110,70]` | 124,40 → 128,35 | +3,95 | 0 → 330 | vòng đầu tiên |
| 828 | ringLeft | 137,66 → 140,36 | +2,70 | 2235 → 2671 | |
| 828 | ringRight `[700,925,95,60]` | 117,96 → 121,37 | +3,41 | 125 → 277 | ROI có thân gỗ đi qua |
| 838 | ringLeft | 143,07 → 144,54 | +1,47 | 2512 → 2431 | |
| 838 | ringRight | 120,44 → 123,44 | +3,00 | 298 → 520 | |
| 812/828/838 | control `[40,1180,320,110]` | 114,76 / 136,30 / 140,36 | **0** | không đổi | nước ngoài vùng gợn |

Đọc kết quả:

- **ROI kiểm soát Δ = 0 ở cả ba khung** (kể cả std, max, số pixel crest/trough): khác biệt duy nhất giữa hai ảnh là gợn nước.
- **Lúc chạm là thắng rõ:** vùng impact sáng hơn 26,76 mức, số pixel vượt ngưỡng crest tăng 5,2 lần. Phim 003 chỉ có một vòng mảnh ở thời điểm này.
- **Thân vòng khi lan ra chỉ tương đương:** +1,5 đến +4 mức sáng. Bản shader mềm hơn và có dải tối (trough) bên trong crest nên đọc giống sóng nước hơn, nhưng ở cỡ khung này mắt thường khó phân biệt với ba vòng mảnh của phim. Đây là cải thiện nhỏ, không phải bước nhảy.
- ROI `ringRight` bị thân gỗ cắt qua nên std của nó không sạch; bằng chứng chính là `impact` và `ringLeft`.

## Tính xác định và hồi quy

- Render `after-828.png` hai lần ở hai tiến trình khác nhau: cùng sha256 `5e5d42e3…`.
- Sau khi thêm `WaterRipples`, render lại phim `CaCungThuClean` ở frame 300, 828, 1000: trùng byte với baseline đã lưu (`343f0a49…`, `f8e65f77…`, `0344a15d…`). Phim 003 không đổi.

## Giới hạn đã biết

- Tối đa 4 sự kiện đồng thời; sự kiện quá `lifetime` bị loại. Cảnh nhiều hơn 4 va chạm cùng lúc phải tăng `slots` trong shader.
- Bề rộng dải vòng lớn dần theo bán kính (`uWidth + radius*0.02`). Bản đầu dùng `0.06` nên thành quầng mờ rộng và **kém hơn** phim; đã hạ về `0.02`. Nếu đổi lại giá trị lớn, gợn sẽ xấu đi.
- Màu trough mặc định `#1d4a43` giả định mặt nước ngả lục; đặt sai màu sẽ thành vòng tối trên nước sáng.
- Chưa làm trong CP3-D: splash sheet/impact burst hình học, caustic dưới nước, fresnel/glint quanh tia. `WaterRipples` chỉ thay phần gợn.

## Kết luận chuyển giao

| Kỹ thuật | Kết luận | Điều kiện dùng |
|---|---|---|
| Gợn shader theo sự kiện + flash lúc chạm | **Adopt** | dùng khi cần nhiều va chạm hoặc cần phản ứng ở khoảnh khắc chạm; giữ `width` nhỏ, đặt `trough` theo màu nước của set |
| Thân vòng shader so với `RippleRings` | **Tương đương** | không kỳ vọng thắng về độ nét; `RippleRings` vẫn hợp lệ cho cảnh ít va chạm |
| Caustic / fresnel / splash sheet | **Chưa làm** | để nguyên trạng thái CP3-D, không tính là đạt |

## Lệnh tái lập

```sh
cd framework/lemo-animation
npx remotion still ../../films/ca-cung-thu/root.jsx CaCungThuClean benchmark/v1.5/lab/ripple/out/before-828.png --frame=828 --gl=angle --browser-executable="<edge>"
npx remotion still ./benchmark/v1.5/lab/ripple/root.jsx CaCungRippleAfter benchmark/v1.5/lab/ripple/out/after-828.png --frame=828 --gl=angle --browser-executable="<edge>"
npx remotion render ./benchmark/v1.5/lab/ripple/root.jsx CaCungRippleAfter benchmark/v1.5/lab/ripple/out/after-clip.mp4 --frames=795-843 --gl=angle --browser-executable="<edge>"
node benchmark/v1.5/poc/05-ripple/analyze.mjs
node --test tests/
```
