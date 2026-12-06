# PoC 06 — Dựng hình bằng SDF so với ghép khối (CP3-F · Bói cá)

Ngày: 2026-12-06. Baseline: `7eb0896`. Lab độc lập, không dùng cảnh phim. Ảnh 1080×1920, `--gl=angle`, Microsoft Edge 158.0.4370.61.

## Mục tiêu

Benchmark F yêu cầu so nhiều cách dựng hình cho một loài mới. Câu hỏi cụ thể ở đây: với một khối hữu cơ có nhiều chỗ nối (sọ – mỏ – cổ), **ghép khối tham số** (cách thư viện đang dùng cho Cá Cung/Cam/Lá/Kẹp) có để lộ đường nối không, và **SDF + surface nets** có xóa được đường nối đó với chi phí chấp nhận được không.

Đối tượng: đầu bói cá theo tỉ lệ gốc của VT (hộp sọ lớn, mỏ dao dài xấp xỉ đầu, cổ ngắn và dày). Chưa có nhân vật bói cá trong registry; đây là lab hình học, không phải model sản xuất.

## Đã đưa vào framework

| Thành phần | File | Ghi chú |
|---|---|---|
| `sdSphere`, `sdEllipsoid`, `sdCapsule`, `sdRoundCone` | `runtime/sdf.mjs` | khoảng cách có dấu, kiểm tra đầu vào, ném lỗi mô tả |
| `smin` | `runtime/sdf.mjs` | smooth-min đa thức (bản của I. Quilez), `k` là bán kính hòa trộn |
| `surfaceNets` | `runtime/sdf.mjs` | naive surface nets: lưới kín, mỗi cạnh chia đúng 2 tam giác, hướng tam giác sửa theo gradient |
| `sdfSurface` | `runtime/sdf.mjs` | `surfaceNets` + `indexedSurface` với màu theo đỉnh |
| Export công khai | `runtime/index.jsx` | 7 hàm trên |
| Kiểm thử | `tests/sdf.test.mjs` | 5 test: primitive đúng trên mặt, `smin`, lưới cầu kín + hướng ra ngoài, xác định + validation, `sdfSurface` tô màu; toàn bộ **42/42 pass** |

Lab: `lab/kingfisher/model.mjs` mô tả **cùng một hình** bằng hai cách — `headParts()` (sphere + 2 `closedSweep` + 2 khối cầu chụp đầu) và `headDensity()` (smooth-min của đúng các primitive đó) — và dùng chung một hàm màu `headPigment`. Nhờ vậy khác biệt đo được là do cách dựng, không phải do thiết kế.

## A/B — ba biến thể, hai góc nhìn

Ảnh: [parts side](../../lab/kingfisher/out/HeadPartsSide.png) · [sdf .02 side](../../lab/kingfisher/out/HeadSdfSide.png) · [sdf .008 side](../../lab/kingfisher/out/HeadSdfFineSide.png) · [parts 3/4](../../lab/kingfisher/out/HeadPartsThreeQuarter.png) · [sdf .02 3/4](../../lab/kingfisher/out/HeadSdfThreeQuarter.png) · [sdf .008 3/4](../../lab/kingfisher/out/HeadSdfFineThreeQuarter.png). Mask: [parts](../../lab/kingfisher/out/HeadPartsMask.png) · [sdf .02](../../lab/kingfisher/out/HeadSdfMask.png) · [sdf .008](../../lab/kingfisher/out/HeadSdfFineMask.png). Cấu hình và hash: [render.json](../../lab/kingfisher/render.json). Số đo: [evidence-build.json](evidence-build.json), [evidence-geometry.json](evidence-geometry.json) (`build.mjs`, `analyze.mjs`).

### Chi phí dựng hình (Node, trung vị 5 lần)

| Biến thể | Tam giác | Đỉnh | Thời gian dựng | Hash hình học |
|---|---|---|---|---|
| parts | 5.568 | 3.019 | 0,8 ms | `0c352554cf1da835` |
| sdf, cell 0,02 | 5.168 | 2.586 | 18,5 ms | `3eb92f77e39ff6fd` |
| sdf, cell 0,008 | 31.736 | 15.870 | 175,5 ms | `5b3eb0cfe8685f3d` |

Cả ba đều xác định: hai lần chạy cho cùng hash.

### Silhouette (mask trắng trên đen, cùng camera)

| So sánh | IoU | Lệch mép trên tối đa | Lệch mép dưới tối đa | Lệch trung bình |
|---|---|---|---|---|
| parts ↔ sdf .008 | 0,955 | 29 px | 23 px | 3,39 px |
| sdf .02 ↔ sdf .008 | 0,9862 | 7 px | 4 px | 1,01 px |
| parts ↔ sdf .02 | 0,9467 | 29 px | 23 px | 3,99 px |

Diện tích: parts 113.225 px, sdf .02 116.692 px, sdf .008 118.297 px. Bounding box gần như trùng (205,796 – 785,316 ở parts và sdf .008).

### Nếp gấp bên trong (bỏ qua viền 4 px; `meanLaplace` = trung bình |Laplacian|, `sharpShare` = tỉ lệ pixel vượt ngưỡng 12)

| Biến thể | Toàn thân | Khớp mỏ `[620,850,90,160]` | Khớp cổ `[380,840,80,260]` |
|---|---|---|---|
| parts | 0,74 · 0,0023 | 0,88 · **0,0067** | 0,84 · **0,0037** |
| sdf .02 | 0,66 · 0,0001 | 0,74 · **0** | 0,62 · **0** |
| sdf .008 | 0,64 · **0** | 0,70 · **0** | 0,60 · **0** |

Đọc kết quả:

- **SDF xóa hết nếp gấp ở chỗ nối.** Ở cả hai ROI khớp, `sharpShare` của parts là 0,0067 và 0,0037, của SDF là 0. Nhìn ảnh 3/4: bản parts lộ rõ đường cắt giữa khối cầu sọ với ống cổ và mỏ; bản SDF liền một khối.
- **Mép ngoài gần như không đổi.** IoU 0,955 giữa parts và SDF mịn, và phần chênh nằm đúng ở chỗ nối — đó là phần fillet mà SDF thêm vào, không phải sai số hình. Lệch trung bình 3,39 px trên khung 1080 px.
- **Cell 0,02 quá thô cho chi tiết mỏng.** Bản .02 cho mỏ răng cưa và màu loang từng mảng; chỉ bản .008 đạt chất lượng nhìn được. Đây là chi phí thật, không phải cảnh báo lý thuyết.
- **Màu theo đỉnh phụ thuộc cell.** Vạch chuyển màu ở sọ/má/họng bị bậc thang ở cell 0,02 và mượt dần ở 0,008. Cả ba biến thể dùng chung `headPigment`, nên vạch màu là do thiết kế lab, còn độ bậc thang là do độ phân giải đỉnh.

## Tính xác định và hồi quy

- `HeadSdfFineSide.png` render thêm hai lần ở hai tiến trình khác nhau: cùng sha256 `9a4d140a…`, trùng với ảnh đã lưu.
- Sau khi export `runtime/sdf.mjs` từ `runtime/index.jsx`, render lại phim `CaCungThuClean` ở frame 828: trùng byte với baseline đã lưu (`f8e65f77…`). Phim 003 không đổi.
- Bộ test: **42/42 pass** (37 cũ + 5 SDF).

## Giới hạn đã biết

- Lab chỉ dựng đầu tĩnh, chưa có rig, mắt, lông, cánh, đuôi hay chân. Chưa đo animation, thời gian sản xuất hay tái dùng cho một nhân vật hoàn chỉnh — các cột đó của Benchmark F vẫn để trống.
- 31.736 tam giác cho một cái đầu là nhiều so với 5.568. Ngân sách nhân vật mới là ≤150k tam giác thân, nên một con bói cá dựng hoàn toàn bằng SDF ở cell 0,008 sẽ ăn gần hết ngân sách trước khi thêm cánh và chân.
- `surfaceNets` là bản naive: không có smoothing bước hai, không có UV, chỉ có màu theo đỉnh. Chi tiết sắc (mắt, viền mỏ, móng) không dựng được bằng SDF ở cell hợp lý.
- SDF cần thêm khối cầu chụp đầu ở bản parts để hai bên mô tả cùng một hình (đầu ống cổ và đầu mỏ tròn). Khi đo lần đầu với capsule dài hơn, IoU chỉ đạt 0,82–0,85 — đó là lỗi thiết kế lab, đã sửa trước khi ghi số liệu.
- Chưa so với GLB hay bản Hybrid đo thật.

## Kết luận chuyển giao

| Kỹ thuật | Kết luận | Điều kiện dùng |
|---|---|---|
| SDF + surface nets cho khối hữu cơ có nhiều chỗ nối | **Adopt** | dùng cho thân/đầu/cổ cần liền khối; cell ≤ 0,01 cho chi tiết mỏng; chấp nhận ~175 ms dựng một lần và màu theo đỉnh |
| Ghép khối tham số cho chi tiết sắc và mỏng | **Giữ** | mắt, mỏ nhọn, móng, lông cánh, vây — nơi SDF quá tốn tam giác hoặc không đủ độ nét |
| Bản Hybrid (SDF cho khối + sweep cho chi tiết) | **Khuyến nghị, chưa đo** | hướng đi cho model bói cá sản xuất; bản thân sự kết hợp này chưa có số đo trong PoC 06 |
| SDF cell 0,02 cho chi tiết mỏng | **Không dùng** | răng cưa và màu loang; chỉ hợp cho khối lớn, mịn |
| GLB / Parametric | **Chưa làm** | chưa có bằng chứng, không tính là đạt |

## Lệnh tái lập

```sh
cd framework/lemo-animation
for id in HeadPartsSide HeadSdfSide HeadSdfFineSide HeadPartsThreeQuarter HeadSdfThreeQuarter HeadSdfFineThreeQuarter HeadPartsMask HeadSdfMask HeadSdfFineMask; do
  npx remotion still ./benchmark/v1.5/lab/kingfisher/root.jsx $id benchmark/v1.5/lab/kingfisher/out/$id.png --frame=0 --gl=angle --browser-executable="<edge>"
done
node benchmark/v1.5/poc/06-sdf/build.mjs
node benchmark/v1.5/poc/06-sdf/analyze.mjs
node --test tests/
```
