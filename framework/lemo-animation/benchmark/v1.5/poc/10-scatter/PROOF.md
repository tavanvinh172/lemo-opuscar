# PoC 10 — Scatter biến thể và vật liệu môi trường (CP3-E)

Ngày: 2026-12-06. Baseline: `7eb0896`. Lab dùng ba set production của framework: `mangrove-tide` (cảnh, camera và nhân vật của phim 003), `reef-garden` và `canopy-ravine` (camera cố định, một nhân vật của framework). Ảnh 1080×1920, `--gl=angle`, Microsoft Edge 158.0.4370.61.

## Mục tiêu

CP3-E còn hai món: môi trường phải **ít lặp lại** hơn, và phải **đo được độ nổi bật của nhân vật** thay vì chỉ nhìn bằng mắt. Trước PoC này, cả ba set rải cây bằng một hàm ngẫu nhiên đều: cùng một dáng lá, cùng một bảng màu, kích thước trải đều, không có cụm. Mắt người xem nhận ra sự lặp lại đó ngay ở cảnh rộng.

Ràng buộc: phim 003 đã khoá. Mọi thứ mới phải **chỉ chạy khi `options.variety` có mặt**, để một phim không khai báo nó vẫn render đúng từng byte.

## Đã đưa vào framework

| Thành phần | File | Ghi chú |
|---|---|---|
| `clump`, `sizeSkew` trong `habitatScatter` | `runtime/environments/production/layout.mjs` | tham số mới, mặc định 0 ⇒ không đổi kết quả cũ |
| `patchField(seed)` | `runtime/environments/production/layout.mjs` | trường ngẫu nhiên mượt trong [0,1] để tỉa ứng viên theo cụm |
| `scatterVariety(placements,…)` | `runtime/environments/production/variety.mjs` | chia bài cân bằng cho shape / palette / density, thêm độ nghiêng |
| `leafTints(count,seed,amount)` | `runtime/environments/production/variety.mjs` | biến thiên giá trị và độ ấm theo từng lá |
| `objectTint(seed,amount)` | `runtime/environments/production/variety.mjs` | hệ số màu hiển thị cho đá, gỗ, san hô |
| `vary` trên `Foliage`, `color` trên `ErodedRock`/`OrganicWood`/`SoftCoral` | `runtime/environments/production/assets.jsx` | `instanceColor` cho lá; `color` đi vào `useMatteSurface` |
| Đọc `options.variety` | `runtime/environments/production/stage.jsx` | `planted()`, `tintOf()`, `leafVary()`; set `Room` (bể, phòng) giữ nguyên |
| Export công khai | `runtime/index.jsx` | `scatterVariety`, `leafTints`, `objectTint`, `habitatScatter`, `patchField` |
| Kiểm thử | `tests/variety.test.mjs` | 9 test; toàn bộ **63/63 pass** |

`scatterVariety` chia bài theo khối: mỗi khối là một hoán vị của các slot, nên trong 15–24 cây, mỗi dáng lá và mỗi bảng màu xuất hiện gần bằng nhau — không có cảnh một dáng lá thống trị.

## Ba tham số, mỗi tham số một lý do

- **`clump`** tỉa ứng viên bằng `patchField`: cây chỉ mọc ở những vùng "đất tốt". Số lượng không đổi (vòng lặp thử lại tới `count·16` lần), chỉ phân bố đổi.
- **`sizeSkew`** giữ nguyên khoảng kích thước nhưng dồn khối lượng về cây nhỏ: `size = .54 + draw^(1+1.4·skew)`. Trung vị giảm, p90 gần như không đổi.
- **`tufts`/`leaves`/`objects`** thêm dáng lá, bảng màu, mật độ, độ nghiêng cho từng bụi; biến thiên giá trị theo từng lá; và một hệ số màu cho đá, gỗ, san hô.

Tham số lab: `benchmark/v1.5/lab/scatter/variety.json` — `clump` 0,55 / 0,5 / 0,5, `sizeSkew` 0,45, `leaves` 0,16, `objects` 0,12.

## A/B — cùng camera, cùng thời điểm

Ảnh: [before Mangrove 300](../../lab/scatter/out/before-Mangrove-300-beauty.png) · [after Mangrove 300](../../lab/scatter/out/after-Mangrove-300-beauty.png) · [before Reef 300](../../lab/scatter/out/before-Reef-300-beauty.png) · [after Reef 300](../../lab/scatter/out/after-Reef-300-beauty.png) · [before Forest 300](../../lab/scatter/out/before-Forest-300-beauty.png) · [after Forest 300](../../lab/scatter/out/after-Forest-300-beauty.png). Cấu hình và hash: [render.json](../../lab/scatter/render.json). Số đo: [evidence-scatter.json](evidence-scatter.json) (`analyze.mjs`).

### Cấu trúc của tán cây (đo trên hàm thuần, không qua ảnh)

| Set | Số cây | Trung vị kích thước | p10 → p90 | Khoảng cách tới cây gần nhất (trung vị) | Ô 1 m có cây | Dáng lá | Bảng màu | Nghiêng tối đa |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| Mangrove trước | 15 | 0,825 | 0,686 → 1,199 | 0,654 m | 11 | 1 | 1 | 0 |
| Mangrove sau | 15 | 0,782 | 0,620 → 1,389 | **0,423 m** | 10 | 2 | 3 | 0,174 rad |
| Reef trước | 21 | 0,965 | 0,658 → 1,276 | 1,185 m | 21 | 1 | 1 | 0 |
| Reef sau | 21 | 0,897 | 0,606 → 1,291 | **0,764 m** | 19 | 2 | 3 | 0,198 rad |
| Forest trước | 24 | 1,028 | 0,658 → 1,276 | 1,101 m | 22 | 2 | 2 | 0 |
| Forest sau | 24 | 0,897 | 0,577 → 1,291 | **0,887 m** | 20 | 3 | 3 | 0,198 rad |

Các cây tụ lại thành cụm (khoảng cách trung vị giảm 19–35 %), dáng lá và bảng màu tăng gấp ba, và không cây nào còn đứng thẳng tuyệt đối.

### Độ phong phú nhìn trên ảnh

| Frame | Pixel môi trường | Đổi | Tỉ lệ | σ độ sáng | Tương phản cục bộ | Số màu (lượng tử 5 bit) |
|---:|---:|---:|---:|---:|---:|---:|
| Mangrove 300 | 1.918.198 | 585.648 | 30,5 % | 22,95 → 22,69 | 0,658 → 0,634 | 403 → 391 |
| Mangrove 1000 | 2.026.298 | 675.465 | 33,3 % | 20,75 → 20,59 | 0,663 → 0,654 | 357 → 357 |
| Reef 300 | 1.776.145 | 234.039 | 13,2 % | 14,74 → 14,74 | 0,498 → 0,492 | 372 → 351 |
| Forest 300 | 1.835.474 | 300.806 | 16,4 % | 25,79 → 25,41 | 0,498 → 0,500 | 355 → 365 |

Đây là kết quả **trung thực và không đẹp**: 13–33 % pixel môi trường đổi, nhưng các chỉ số tông màu toàn khung gần như đứng yên, và số màu lượng tử **giảm** ở hai trong bốn phép đo. Lý do: ở bốn frame này tiền cảnh do props cố định chi phối (đá, rễ, cành, tán gần), còn các bụi cây rải nằm ở trung cảnh và hậu cảnh; và việc tụ cụm làm nhiều cây dùng chung bảng màu hơn. Những gì PoC này chứng minh là **thay đổi cấu trúc** (cụm, dáng, bảng màu, độ nghiêng) chứ không phải một bức ảnh "giàu" hơn theo nghĩa thống kê tông màu.

### Độ nổi bật của nhân vật và vùng kiểm soát

Độ nổi bật = lõi nhân vật trừ vành 4–16 px quanh nó (độ sáng và độ bão hoà trung bình, thang 0–255). Lõi là mặt nạ nhân vật đã **ăn mòn 3 px**.

| Frame | Lõi nhân vật | Đổi trong lõi | ΔL nhân vật − vành | Δ độ bão hoà |
|---:|---:|---:|---:|---:|
| Mangrove 300 | 121.598 px | **0** | +14,81 → +12,79 | −1,84 → −3,55 |
| Mangrove 1000 | 36.405 px | **0** | +27,71 → +29,75 | +1,94 → +3,59 |
| Reef 300 | 249.923 px | **0** | −4,99 → −3,25 | +61,92 → +62,47 |
| Forest 300 | 169.497 px | **0** | +58,52 → +57,82 | +26,58 → +26,07 |

Biến thể đổi độ nổi bật tối đa 2,0 mức độ sáng trên 255 ở cả bốn phép đo, và độ bão hoà không đổi quá 1,7 mức. Ở Reef, nhân vật vốn tối hơn nền (ΔL âm) và sự tách lớp đến từ độ bão hoà (+61,9): biến thể không làm mất điều đó. Không có phép đo nào cho thấy nhân vật bị chìm.

Vùng kiểm soát: 0 pixel đổi trong lõi nhân vật ở cả bốn phép đo, và bốn mặt nạ nhân vật **trùng sha256** giữa Before và After (`07e56f1c…`, `6378732c…`, `4a21db66…`, `1e880b43…`).

## Sai sót đã tìm và sửa trong quá trình đo

- **Lỗi nối dây trong lab.** Lab trải thẳng nội dung JSON vào `options`, nên `options.variety` là `undefined` trong khi `options.clump/tufts/leaves/objects` lại có mặt: ảnh After trùng byte với Before. Đã sửa thành `{...entry.options, ...(variant==='After'?{variety:variety[set]}:{})}`. Bốn ảnh Before được render lại sau khi sửa vẫn trùng hash với ảnh chụp trước khi thay đổi runtime.
- **Ngưỡng cụm bị ngược.** `patch < 1 - clump` khiến `clump = 1` không tỉa gì và `clump = 0,8` lại giống `clump = 0`. Đã sửa thành `patch(x,z) < clump·0,9`; kiểm tra đơn điệu trên mẫu lớn: khoảng cách trung vị 0,497 → 0,372 → 0,172 m, số ô có cây 142 → 126 → 76.
- **Trường cụm quá mượt.** Bước sóng 4–11 m trên vùng 11 × 4,4 m nên gần như cả vùng cùng một giá trị. Đã nâng tần số lên 1,6–2,8 và 2,6–4,0 rad/đơn vị.
- **Hướng của `sizeSkew` sai hai lần.** `u + s(.5−u)4u(1−u)` dồn về giữa; `u + 1.6s·u(1−u)(u−.5)` chỉ kéo dài hai đuôi. Bản cuối dùng hàm mũ `draw^(1+1.4·sizeSkew)`: trung bình 1,031 → 0,928 (0,4) → 0,891 (0,6) → 0,836 (1); trung vị 1,021 → 0,868 → 0,811 → 0,725; khoảng kích thước giữ nguyên.
- **Số đo khoảng cách trung bình bị nhiễu.** Trung bình bị vài cây quá gần chi phối; đã đổi sang trung vị.
- **Ăn mòn mặt nạ là phép toán rỗng.** Hàm `morph` của công cụ đo kiểm tra "hàng xóm có phải 1 không" cho cả hai chiều, nên ăn mòn không làm mất pixel nào. Hệ quả: "lõi nhân vật" thực chất là toàn bộ silhouette, và báo 35–148 px đổi — đúng là **viền khử răng cưa** của nhân vật, nơi nó pha trộn với lá cây đứng sau (đã soi ảnh phóng 6×: một chiếc lá đổi sắc nằm ngay sau mép nhân vật). Sau khi sửa `morph` và ăn mòn 3 px, lõi còn **0 px đổi** ở cả bốn phép đo. Đây là lý do vùng kiểm soát phải tách riêng viền, giống như ở PoC 09.

## Chi phí

- Hình học: không thêm mesh nào; số lượng cây không đổi.
- Shader: không thêm chương trình mới. `instanceColor` chỉ xuất hiện khi `vary > 0`, và khi đó three.js biên dịch lại vật liệu lá một lần cho mỗi biến thể.
- Thời gian render 24 frame (300–323) của set Forest: Before 18,71 / 6,63 s; After 14,34 / 5,90 s (lượt đầu gồm bundling và khởi động trình duyệt). Ở lượt ấm, hai biến thể cách nhau 0,7 s và After nhanh hơn, tức chi phí nằm dưới ngưỡng nhiễu của phép đo này.

## Tính xác định và hồi quy

- `after-Forest-300-beauty.png` render lại ở tiến trình khác: cùng sha256 `e9fdc882…`.
- Bốn ảnh Before render lại **sau** khi thay đổi runtime trùng byte với ảnh chụp trước đó (`b7fbae8b…`, `51405378…`, `da4f61f7…`, `6d021242…`): một phim không khai báo `options.variety` render y như cũ.
- Render lại phim `CaCungThuClean` ở frame 828 sau khi export variety: trùng byte với baseline đã lưu (`f8e65f77…`). Phim 003 không đổi.
- Kiểm thử có thêm một test đóng băng scatter của phim 003: tổng kiểm `placement` bằng `-9.799908` với 15 cây, và `clump:0, sizeSkew:0` cho kết quả y hệt. Bộ test: **63/63 pass**.

## Giới hạn đã biết

- **`sizeSkew` làm cây nhỏ đi mà không bù lại.** Trung vị kích thước giảm 6–13 %, và lab không tăng `density` để bù, nên độ phủ của tán giảm nhẹ. Đây là hành vi có chủ đích (hàm giữ khoảng kích thước, dồn khối lượng về cây nhỏ); khi dùng cho phim, cần tăng `density` tương ứng.
- **Lợi ích nhìn bằng mắt khiêm tốn ở bốn frame đo.** Thay đổi cấu trúc là thật và đo được, nhưng ở các frame có tiền cảnh dày đặc, mắt khó thấy khác biệt. Cần đánh giá ở cảnh rộng (toàn cảnh rừng, rạn) trước khi coi là đã giải quyết xong vấn đề lặp lại.
- **Chỉ số tông màu toàn khung không phản ánh biến thể.** Nếu muốn đo "đỡ lặp" bằng ảnh thì phải đo ở vùng trung cảnh/hậu cảnh, hoặc đo bằng phân bố không gian (ví dụ phổ tần số của ảnh), không dùng σ và số màu toàn khung.
- **`objects` là hệ số màu hiển thị, không phải bảng màu mới.** Đá, gỗ và san hô chỉ đổi sáng/ấm trong một khoảng hẹp (`objectTint` giới hạn `amount ≤ 0,5`); chúng không có "biến thể dáng".
- **Set `Room` (bể nuôi, phòng trong nhà) không nhận variety.** Nó cố tình đứng ngoài vì là set dàn dựng, không phải cảnh tự nhiên.
- **Chưa thử trong phim 003.** Lab đặt variety lên cảnh phim và hai set của framework, không phải một cảnh đã dựng lại.

## Kết luận chuyển giao

| Kỹ thuật | Kết luận | Điều kiện dùng |
|---|---|---|
| `options.variety.clump` cho scatter | **Adopt** | giữ `clump ≤ 0,6`; số lượng cây không đổi nên mật độ hình ảnh không bị mất |
| `options.variety.sizeSkew` | **Adopt** | tăng `density` để bù khi dùng trên 0,4 |
| `options.variety.tufts` (shape / palette / density / lean) | **Adopt** | 2–4 slot mỗi loại; `lean ≤ 0,3` để không làm gãy bố cục |
| `options.variety.leaves` (biến thiên từng lá) | **Adopt** | 0,10–0,20; trên 0,3 lá bắt đầu lốm đốm |
| `options.variety.objects` (hệ số màu cho đá/gỗ/san hô) | **Adopt** | 0,08–0,15; không dùng để tạo "biến thể" mới, chỉ để bớt đồng loạt |
| Dùng σ độ sáng / số màu toàn khung làm thước đo "đỡ lặp" | **Không dùng** | hai chỉ số này không phản ánh thay đổi cấu trúc; đo bằng thống kê scatter hoặc ảnh vùng trung cảnh |
| Tự động bật variety cho mọi cảnh | **Không cần** | opt-in giữ cho phim đã khoá render đúng từng byte |

## Lệnh tái lập

```sh
cd framework/lemo-animation
E="/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge"
for s in Mangrove Reef Forest; do
  for f in 300 1000; do
    [ "$s" != "Mangrove" ] && [ "$f" = "1000" ] && continue
    for v in Before After; do
      p=$(echo $v | tr 'A-Z' 'a-z')
      npx remotion still ./benchmark/v1.5/lab/scatter/root.jsx Scatter$s$v benchmark/v1.5/lab/scatter/out/$p-$s-$f-beauty.png --frame=$f --gl=angle --browser-executable="$E"
      npx remotion still ./benchmark/v1.5/lab/scatter/root.jsx Scatter$s${v}Actors benchmark/v1.5/lab/scatter/out/$p-$s-$f-actors.png --frame=$f --gl=angle --browser-executable="$E"
    done
  done
done
node benchmark/v1.5/poc/10-scatter/analyze.mjs
node --test tests/
```
