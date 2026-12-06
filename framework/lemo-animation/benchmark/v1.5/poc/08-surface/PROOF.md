# PoC 08 — Caustic và fresnel/glint trên mặt nước (CP3-D e,f)

Ngày: 2026-12-06. Baseline: `7eb0896`. Lab dùng lại cảnh và camera của phim 003 nhưng thay `Props` bằng lá của lab cộng overlay. Ảnh 1080×1920, `--gl=angle`, Microsoft Edge 158.0.4370.61.

## Mục tiêu

CP3-D còn thiếu (e) caustic và (f) fresnel/glint. Mặt nước của framework (`TideSurface`) là một lớp phủ trong suốt, không có lưới sáng. Câu hỏi: một lớp shader nhẹ có làm mặt nước đọc ra là nước có ánh sáng không, nó có chạm vào đâu ngoài vùng nước không, và phần nào của hiệu ứng đóng góp cái gì.

## Đã đưa vào framework

| Thành phần | File | Ghi chú |
|---|---|---|
| `surfaceUniforms({time,scale,caustic,fresnel,glint,hole,opacity})` | `runtime/vfx/surface.mjs` | hàm thuần, kiểm tra miền giá trị; trả về số thuần |
| `WaterSurfaceFx` | `runtime/vfx/surface.jsx` | một `planeGeometry` duy nhất, `shaderMaterial` trong suốt, `depthWrite:false`, `renderOrder:7`; bán kính hướng tâm tắt dần ở mép, `hole` để khoét vùng giữa |
| Export công khai | `runtime/index.jsx` | `WaterSurfaceFx` + `surfaceUniforms` |
| Kiểm thử | `tests/surface.test.mjs` | 2 test: tính thuần và lặp lại của `surfaceUniforms`, từ chối NaN và mọi giá trị ngoài miền; toàn bộ **49/49 pass** |

Shader: hai lớp Voronoi 3×3 (khoảng cách tới hai ô gần nhất), lệch pha nhau, cộng thêm một dịch chuyển sin để ô không còn thẳng cạnh. Mỗi lớp có một quầng rộng (mang ánh sáng) và một lõi mảnh (chỉ để nét hơn); một điều biến `islands` làm lưới sáng có chỗ có, chỗ không. `sparkle` chỉ phát sinh từ `caustic` và được nhân với `uCaustic`, nên tắt `caustic` là tắt cả glint.

Lab: `lab/surface/root.jsx` — năm composition trên cùng cảnh phim: `Before` (chỉ lá), `After` (thêm `WaterSurfaceFx` mặc định), `CausticOnly` (`fresnel:0`), `FresnelOnly` (`caustic:0`), `Footprint` (đĩa trắng cùng kích thước vẽ đè lên mọi thứ). Overlay đặt tại `origin [1.33, .02, .275]`, `size 3.2`, tức đúng điểm `landing` của phim.

## A/B — cùng camera, cùng thời điểm

Ảnh: [before 780](../../lab/surface/out/before-780.png) · [after 780](../../lab/surface/out/after-780.png) · [before 1000](../../lab/surface/out/before-1000.png) · [after 1000](../../lab/surface/out/after-1000.png) · [caustic 780](../../lab/surface/out/CausticOnly-780.png) · [fresnel 780](../../lab/surface/out/FresnelOnly-780.png). Cấu hình và hash: [render.json](../../lab/surface/render.json). Số đo: [evidence-surface.json](evidence-surface.json) (`analyze.mjs`).

`before` là chính frame của phim 003 (`before-1000.png` trùng hash baseline `0344a15d…`). Lab bỏ `Spray` và `LandingRipple` của phim; ở hai frame đo, `Spray` đã tắt từ 27,79 s và `LandingRipple` chưa bắt đầu (mốc 33,42 s = frame 802), nên hai bản giống nhau ngoài overlay — và cột control dưới đây xác nhận điều đó bằng số đo.

| Frame | Vùng overlay | Thay đổi trong vùng | Phủ vùng | ΔL trung bình | Tỉ lệ sáng rõ (ΔL > 8) | ΔL lớn nhất | Ngoài vùng (control) |
|---:|---:|---:|---:|---:|---:|---:|---|
| 780 | 198.326 px | 170.223 px | 85,8 % | +18,3 | 69,5 % | 162,7 | **0 px đổi, Δ = 0** |
| 1000 | 60.803 px | 51.304 px | 84,4 % | +15,8 | 64,4 % | 152,6 | **0 px đổi, Δ = 0** |

Phân bổ đóng góp (cùng hai frame, cùng vùng overlay):

| Biến thể | Frame 780: phủ · ΔL tb · ΔL max | Frame 1000: phủ · ΔL tb · ΔL max |
|---|---|---|
| Chỉ caustic (`fresnel:0`) | 38,2 % · +9,0 · 157,2 | 32,1 % · +7,3 · 150,4 |
| Chỉ fresnel (`caustic:0`) | 82,9 % · +9,7 · 22,6 | 81,3 % · +8,8 · 19,9 |
| Đầy đủ | 85,8 % · +18,3 · 162,7 | 84,4 % · +15,8 · 152,6 |

Đọc kết quả:

- **Hiệu ứng nằm trọn trong vùng của nó.** Sáu phép đo (3 biến thể × 2 frame) đều cho 0 pixel thay đổi ngoài vùng overlay và Δ kênh lớn nhất bằng 0. Không có rò rỉ sang lá, thân cá, rễ cây hay nền.
- **Hai thành phần làm hai việc khác hẳn nhau.** Caustic chỉ chạm 32–38 % vùng nhưng đạt ΔL tới 150–157: nó là lưới sáng sắc. Fresnel chạm 81–83 % vùng nhưng không vượt ΔL 23: nó là một lớp sáng đều, không có cấu trúc. Ở góc camera thấp của phim, fresnel là phần "phủ" chứ không phải phần "đọc".
- **Vì vậy mặc định hiện tại hơi nặng về fresnel.** Trong bản đầy đủ, 2/3 độ sáng trung bình đến từ lớp phủ đều. Ở frame 1000 overlay nằm chồng lên đầu cá và hiện ra như một mảng sáng nhạt trên vật thể chứ không phải trên nước.
- Ở frame 780 (cảnh bám theo, gần mặt nước) lưới sáng đọc được rõ; ở frame 1000 (cảnh dolly xa) cả lưới lẫn lớp phủ đều nhỏ và mờ, đúng như kỳ vọng của một hiệu ứng gắn với mặt nước.

## Chi phí

- Hình học: 1 mặt phẳng, 2 tam giác, không dựng lại theo frame.
- Fragment: hai lớp Voronoi 3×3 (18 lần duyệt ô) cho mỗi pixel trong vùng overlay.
- Thời gian render 24 frame (780–803), cache nóng, hai lượt đảo thứ tự: không overlay 4.499 / 4.420 ms; có overlay 5.957 / 4.773 ms. Chênh 0,35–1,46 s cho 24 frame (khoảng 15–61 ms mỗi frame), nhưng độ lệch giữa hai lượt cùng bậc với chênh lệch, nên đây là bậc độ lớn chứ không phải chi phí mỗi frame đã đo.

## Tính xác định và hồi quy

- `after-780.png` render lại ở tiến trình khác: cùng sha256 `6a20c9fb…`.
- Sau khi export `surface` từ `runtime/index.jsx`, render lại phim `CaCungThuClean` ở frame 828: trùng byte với baseline đã lưu (`f8e65f77…`). Phim 003 không đổi.
- Bộ test: **49/49 pass** (47 cũ + 2 surface).

## Giới hạn đã biết

- **Lớp phủ fresnel thành "miếng dán" ở góc thấp.** Nó sáng đều 81–83 % vùng overlay và không có cấu trúc, nên khi overlay không nằm trọn trên mặt nước thật thì nó trông như một mảng sáng trên vật thể. Dùng `fresnel` ≤ 0,1 hoặc 0 cho tới khi có cách gắn nó vào mặt nước của cảnh.
- **Lõi sáng mảnh và sắc** (ΔL tới 150–160 ở vài pixel), đọc hơi giống nét vẽ. Muốn mềm hơn thì giảm `glint` hoặc tăng bề rộng lõi trong shader.
- **Không tương tác với cảnh.** Overlay không biết mặt nước của phim, không có bóng đổ, không phản chiếu vật thể, không phản ứng với `WaterRipples` hay `SplashCrown`. Nó là một lớp cộng thêm, không phải mặt nước.
- **Vùng cố định.** Mặt phẳng `size 3.2` với mask hướng tâm, không phải mặt nước toàn cảnh; mỗi vùng nước cần một overlay riêng.
- **Tham số chỉnh tay**, chưa đo ở cảnh có sóng lớn, góc nhìn từ trên cao hay mặt nước tối.
- **Chi phí GPU chỉ đo thô**, nhiễu cao như đã nêu.
- **Chưa thử trong phim 003.** Số đo trên là lab đặt chồng lên cảnh phim, không phải một cảnh phim đã dựng lại.

## Kết luận chuyển giao

| Kỹ thuật | Kết luận | Điều kiện dùng |
|---|---|---|
| `WaterSurfaceFx` với `caustic` > 0, `fresnel` ≤ 0,1 cho vùng nước cận cảnh | **Adopt có điều kiện** | đặt overlay trọn trên mặt nước thật; mỗi vùng nước một overlay; ghép `WaterRipples`/`SplashCrown` ở cùng điểm khi cần |
| Lớp phủ fresnel ở mức mặc định 0,25 | **Không dùng mặc định** | chỉ dùng khi overlay nằm trọn trên mặt nước và cảnh cần ánh trời; hạ xuống ≤ 0,1 |
| Dùng cho toàn bộ mặt nước của một cảnh | **Chưa kiểm chứng** | chưa đo chi phí và độ đọc ở kích thước lớn |
| Caustic phản ứng với vật thể, sóng, splash | **Chưa làm** | cần bóng đổ và mặt nước chung, ngoài phạm vi PoC này |

## Lệnh tái lập

```sh
cd framework/lemo-animation
for f in 780 1000; do
  npx remotion still ../../films/ca-cung-thu/root.jsx CaCungThuClean benchmark/v1.5/lab/surface/out/before-$f.png --frame=$f --gl=angle --browser-executable="<edge>"
  for c in After CausticOnly FresnelOnly Footprint; do
    npx remotion still ./benchmark/v1.5/lab/surface/root.jsx CaCungSurface$c benchmark/v1.5/lab/surface/out/$c-$f.png --frame=$f --gl=angle --browser-executable="<edge>"
  done
  mv benchmark/v1.5/lab/surface/out/After-$f.png benchmark/v1.5/lab/surface/out/after-$f.png
  mv benchmark/v1.5/lab/surface/out/Footprint-$f.png benchmark/v1.5/lab/surface/out/footprint-$f.png
done
node benchmark/v1.5/poc/08-surface/analyze.mjs
node --test tests/
```
