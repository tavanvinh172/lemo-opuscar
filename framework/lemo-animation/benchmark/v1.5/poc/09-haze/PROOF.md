# PoC 09 — Lớp sương theo độ sâu cho môi trường (CP3-E)

Ngày: 2026-12-06. Baseline: `7eb0896`. Lab dùng lại cảnh và camera của phim 003, thay `Props` bằng lá của lab (lá này tái tạo đúng lá của phim: `before-1000.png` trùng hash frame 1000 của phim). Ảnh 1080×1920, `--gl=angle`, Microsoft Edge 158.0.4370.61.

## Mục tiêu

CP3-E cần chiều sâu môi trường. Câu hỏi: có thể thêm phối cảnh khí quyển theo độ sâu **mà không làm nhạt nhân vật** không, và đo được điều đó thay vì chỉ nhìn bằng mắt.

Ràng buộc từ đầu: nhân vật của framework dùng `createCelPaint`/`createHullInk`, môi trường dùng `useMatteSurface`. Nếu lớp sương chỉ đi vào họ vật liệu của môi trường thì nhân vật là vùng kiểm soát tự nhiên — nó phải có Δ = 0 ở mọi frame.

## Đã đưa vào framework

| Thành phần | File | Ghi chú |
|---|---|---|
| `hazeBands(bands)`, `hazeAmounts(depth,bands)`, `hazeClarity(depth,bands)` | `runtime/environments/production/haze.mjs` | hàm thuần; một hoặc hai dải; kiểm tra miền giá trị; trả về mảng đã chuẩn hoá |
| `DepthHaze({haze,children})` | `runtime/environments/production/haze.jsx` | provider theo `options.haze`, khoá bằng `JSON.stringify` |
| `DepthHazeContext` + đoạn shader | `runtime/art/surface.jsx` | chèn sau `#include <fog_fragment>`; `customProgramCacheKey` riêng khi có sương |
| Provider quanh địa hình + Set | `runtime/environments/production/stage.jsx` | `<DepthHaze haze={options.haze}>` |
| Export công khai | `runtime/index.jsx` | `DepthHaze`, `hazeBands`, `hazeAmounts`, `hazeClarity` |
| Kiểm thử | `tests/haze.test.mjs` | 5 test: tính thuần, bằng 0 trước điểm bắt đầu, bão hoà và cộng dồn hai dải, đơn điệu theo độ sâu, từ chối giá trị sai; toàn bộ **54/54 pass** |

Công thức trong shader: `amount = strength · smoothstep(start, start + range, vFogDepth)`, trộn lần lượt theo thứ tự dải, **sau** `colorspace_fragment` — cùng không gian với `fog_fragment` của three.js.

Lab: `lab/haze/root.jsx` — bảy composition trên cùng cảnh phim: `Before`, `After` (thêm `options.haze`), `Depth` (chỉ môi trường, mọi mesh đục thay bằng đầu dò độ sâu), `All` (môi trường + nhân vật + props), `Actors` và `Props` (mặt nạ trắng vẽ trên nền môi trường đen để **giữ che khuất**), `Transparent` (mesh trong suốt trắng trên hình học đục đen). Tham số dải nằm ở `lab/haze/bands.json`.

## Chọn tham số từ số đo, không chọn bằng mắt

Đầu dò độ sâu cho thấy môi trường trải 4–25 m, còn nhân vật nằm ở 8,8–13 m (cá 8,84–12,10 m ở frame 300; ruồi 7,11 m ở frame 780). Camera của phim đứng cách chủ thể 9–13 m sau khi `frameCamera` kéo xa theo `horizontalSpan`.

Vì vậy hai dải được đặt **chồng lên độ sâu của nhân vật** (`start` 8,5 m và 13,5 m): sự tách lớp ở đây đến từ họ vật liệu, không phải từ độ sâu. Đây là lựa chọn có chủ đích của phong cách cel — nhân vật luôn đọc rõ hơn nền cùng độ sâu — và nó được đo bằng vùng kiểm soát bên dưới.

## A/B — cùng camera, cùng thời điểm

Ảnh: [before 150](../../lab/haze/out/before-150.png) · [after 150](../../lab/haze/out/after-150.png) · [before 780](../../lab/haze/out/before-780.png) · [after 780](../../lab/haze/out/after-780.png) · [before 1000](../../lab/haze/out/before-1000.png) · [after 1000](../../lab/haze/out/after-1000.png). Cấu hình và hash: [render.json](../../lab/haze/render.json). Số đo: [evidence-haze.json](evidence-haze.json) (`analyze.mjs`).

| Frame | Môi trường | Đổi | Tỉ lệ | ΔL tb | Nhân vật (kiểm soát) | Props (kiểm soát) | Trời (kiểm soát) |
|---:|---:|---:|---:|---:|---|---|---|
| 150 | 1.557.143 px | 1.388.038 px | 89,1 % | +18,3 | 57.855 px, **0 đổi** | 3.002 px, **0 đổi** | 451.699 px, **0 đổi** |
| 300 | 1.613.455 px | 905.902 px | 56,1 % | +8,3 | 123.423 px, **0 đổi** | 185 px, **0 đổi** | 332.706 px, **0 đổi** |
| 780 | 1.743.108 px | 1.051.636 px | 60,3 % | +8,2 | 8.569 px, **0 đổi** | 10.441 px, **0 đổi** | 308.203 px, **0 đổi** |
| 1000 | 1.633.728 px | 1.326.570 px | 81,2 % | +15,0 | 36.523 px, **0 đổi** | 3.867 px, **0 đổi** | 397.022 px, **0 đổi** |

Tổng: 4.672.146 pixel môi trường đổi; **0** pixel nhân vật, **0** pixel props, **0** pixel trời, và **0** trong 929.646 pixel tiền cảnh gần hơn 8,5 m (trước điểm bắt đầu của dải đầu).

Biên nhân vật (vành 2 px quanh mặt nạ) được tách riêng, không tính vào kiểm soát: 10.208 px biên nhân vật, 1.109 px đổi (10,9 %). Đó là pixel pha trộn khử răng cưa giữa nhân vật và nền đã có sương — nếu tính chúng vào vùng kiểm soát thì phép đo sẽ tự mâu thuẫn.

## Kiểm chứng công thức

`analyze.mjs` dựng lại màu sau khi trộn từ màu trước và độ sâu của từng pixel, đúng thứ tự dải và đúng không gian hiển thị, rồi so với ảnh `after`. Chỉ tính trên pixel môi trường **không** bị lớp trong suốt phủ (mặt nước, hạt trôi), vì các lớp đó không nhận sương.

| Frame | Pixel | Sai số tb | p99 | > 8 mức | Lớn nhất | Tương quan ΔL dự đoán ↔ đo |
|---:|---:|---:|---:|---:|---:|---:|
| 150 | 694.500 | 0,56 | 1,09 | 4.203 (0,6 %) | 49,4 | 0,988 |
| 300 | 1.388.900 | 0,38 | 1,09 | 3.419 (0,2 %) | 43,8 | 0,992 |
| 780 | 675.462 | 0,60 | 1,18 | 3.110 (0,5 %) | 57,7 | 0,995 |
| 1000 | 545.820 | 0,69 | 1,70 | 4.747 (0,9 %) | 58,4 | 0,991 |

p99 ở mức 1–2 mức 8 bit, tức là sai số làm tròn. Phần vượt 8 mức tập trung ở mép của lớp trong suốt và ở biên độ sâu, nơi khử răng cưa của ảnh đầu dò khác ảnh phim.

Theo từng lớp độ sâu 1 m (frame 300): 4–8 m ΔL 0,0 (dự đoán 0,0) · 9–10 m +2,3 (2,3) · 11–12 m +16,0 (16,2) · 13–14 m +20,2 (22,3) · 16–17 m +21,4 (25,3) · 18–19 m +25,5 (32,0). Đo thấp hơn dự đoán ở các lớp xa vì địa hình xa nằm dưới mặt nước trong suốt, làm giảm thay đổi một lượng đúng bằng độ đục của nó.

## Sai sót đã tìm và sửa trong quá trình đo

Ba lỗi này nằm ở công cụ đo, không phải ở framework, nhưng chúng quyết định độ tin cậy của số liệu nên được ghi lại:

- **Đầu dò độ sâu bỏ sót lưới lá.** Shader đầu dò không dùng `instanceMatrix`, nên mọi `InstancedMesh` (tán lá) dồn về gốc toạ độ. Các pixel đó bị xếp nhầm vào "trời" và báo khoảng 198.700 px trời đổi màu ở frame 150. Sau khi thêm `#ifdef USE_INSTANCING`, trời còn **0** px đổi.
- **Mặt nạ thổi phồng silhouette.** Ghi đè bằng vật liệu trắng `DoubleSide` làm hiện cả mặt sau của cánh ruồi vốn bị cắt trong phim. Ghi đè giữ nguyên `side` của vật liệu gốc, và vẽ nhân vật trên nền môi trường đen để giữ che khuất (ở frame 150 một phần nhân vật bị hình học môi trường che).
- **Màu dải sương sai không gian.** `new Color('#hex')` lưu giá trị tuyến tính, trong khi phép trộn diễn ra sau `colorspace_fragment`. Màu đích tối hơn ý định. Đã sửa bằng `convertLinearToSRGB()` trước khi đưa vào uniform.

## Chi phí

- Hình học: không thêm mesh nào.
- Shader: hai `smoothstep` và hai `mix` trên mỗi fragment của vật liệu môi trường, chỉ khi `options.haze` có mặt; `customProgramCacheKey` tách chương trình có sương và không sương.
- Thời gian render 24 frame (150–173), bốn lượt đảo thứ tự: không sương 13,89 / 8,42 / 5,83 / 4,74 s; có sương 12,51 / 6,25 / 4,72 / 4,95 s. Hai biến thể không phân biệt được: độ lệch giữa các lượt lớn hơn chênh lệch giữa hai biến thể, nên chi phí nằm dưới ngưỡng nhiễu của phép đo này.

## Tính xác định và hồi quy

- `after-780.png` render lại ở tiến trình khác: cùng sha256 `413d0856…`.
- Render lại phim `CaCungThuClean` ở frame 828 sau khi export haze: trùng byte với baseline đã lưu (`f8e65f77…`). Phim 003 không đổi.
- `before-1000.png` của lab trùng frame 1000 của phim (`0344a15d…`); `before-780.png` trùng `before-780.png` của lab surface (`6f9c4b25…`), tức cả hai lab dùng đúng cảnh phim.
- Bộ test: **54/54 pass** (49 cũ + 5 haze).

## Giới hạn đã biết

- **Props không nhận sương.** `Props` của cảnh nằm ngoài provider. Ở phim 003, lá của lab giữ nguyên độ bão hoà trong khi cành cây đỡ nó bị phủ sương. Đây là hệ quả của thiết kế "sương thuộc môi trường"; nếu muốn props thuộc môi trường cũng nhận sương thì phải đưa chúng vào Set.
- **Dải sương không biết nhân vật ở đâu.** Nó chỉ phân biệt theo họ vật liệu. Một props dùng `useMatteSurface` bên trong môi trường sẽ nhận sương theo độ sâu của nó.
- **Mặt nước và hạt trôi không nhận sương** (chúng là shader/basic material). Trong cảnh có mặt nước trải tới chân trời, đường chân trời sẽ có độ tương phản khác địa hình phía sau.
- **Tham số đặt tay cho từng cảnh.** Hai dải ở đây hợp với cảnh 4–25 m của phim 003; cảnh có dải độ sâu hẹp hơn cần đặt lại `start`/`range` từ ảnh độ sâu.
- **Chưa đo tác động lên độ nổi bật của nhân vật** (tỉ lệ tương phản nhân vật/nền trước–sau). PoC này chỉ chứng minh lớp sương đi đúng chỗ và không chạm vào nhân vật; phép đo độ nổi bật thuộc phần còn lại của CP3-E.
- **Chưa thử trong phim 003.** Lab đặt sương lên cảnh phim, không phải một cảnh đã dựng lại.

## Kết luận chuyển giao

| Kỹ thuật | Kết luận | Điều kiện dùng |
|---|---|---|
| `options.haze` với một hoặc hai dải cho môi trường | **Adopt** | đặt `start`/`range` từ ảnh độ sâu của cảnh; giữ props ngoài môi trường nếu không muốn chúng nhận sương |
| Dùng sương để tách nhân vật khỏi nền cùng độ sâu | **Adopt** | chỉ đúng khi nhân vật dùng `createCelPaint`/`createHullInk`; mọi vật liệu mới của nhân vật phải giữ họ này |
| Dải sương theo độ sâu cho mặt nước, hạt trôi và hiệu ứng trong suốt | **Chưa làm** | cần đưa sương vào shader của chúng, ngoài phạm vi PoC này |
| Sương theo vị trí nhân vật (tự động né chủ thể) | **Không cần** | phân tách theo vật liệu đã cho Δ = 0 và rẻ hơn |

## Lệnh tái lập

```sh
cd framework/lemo-animation
E="/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge"
for f in 150 300 780 1000; do
  npx remotion still ./benchmark/v1.5/lab/haze/root.jsx CaCungHazeBefore benchmark/v1.5/lab/haze/out/before-$f.png --frame=$f --gl=angle --browser-executable="$E"
  npx remotion still ./benchmark/v1.5/lab/haze/root.jsx CaCungHazeAfter benchmark/v1.5/lab/haze/out/after-$f.png --frame=$f --gl=angle --browser-executable="$E"
  for c in Depth Actors Props Transparent; do
    npx remotion still ./benchmark/v1.5/lab/haze/root.jsx CaCungHaze$c benchmark/v1.5/lab/haze/out/$(echo $c | tr 'A-Z' 'a-z')-$f.png --frame=$f --gl=angle --browser-executable="$E"
  done
done
node benchmark/v1.5/poc/09-haze/analyze.mjs
node --test tests/
```
