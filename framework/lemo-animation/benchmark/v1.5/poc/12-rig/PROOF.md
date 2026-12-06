# PoC 12 — Rig và animation đo được cho Bói cá (CP3-F)

Ngày: 2026-12-06. Baseline: `7eb0896`. Lab độc lập, không dùng cảnh phim. Ảnh 1080×1920, `--gl=angle`, Microsoft Edge 158.0.4370.61.

## Mục tiêu

Benchmark F và Production Test 004 đều cần một con bói cá hoàn chỉnh. PoC 06 mới chỉ dựng **đầu tĩnh** bằng SDF. PoC này trả lời ba câu hỏi còn lại:

1. Một nhân vật lai (SDF cho khối + tham số cho chi tiết) có đạt tỉ lệ giải phẫu của loài thật không, và tốn bao nhiêu tam giác?
2. Khi đứng trên cành, chân có bám đúng không khi thân nhúc nhích, và khi lao xuống nước thì chân có gọn vào bụng không?
3. Bốn hành vi (perch, bob, dive, hover) có liên tục và xác định không, và ở 230 px chiều cao nhân vật thì còn đọc được những gì?

Đo bằng số, không bằng mắt: [evidence-rig.json](evidence-rig.json) do `analyze.mjs` sinh ra từ model và từ mask đã render.

## Đã đưa vào framework

| Thành phần | File | Ghi chú |
|---|---|---|
| Model | `runtime/characters/kingfisher/model.mjs` | thân quét tiết diện, đầu SDF (cell 0,008), cánh gập/xòe theo `spread`, đuôi, chân IK hai xương + ngón |
| Actor | `runtime/characters/kingfisher/actor.jsx` | `PaintedSurface` + `useSpeciesFinish`; cánh là tấm mỏng hai mặt |
| Hành vi | `runtime/characters/kingfisher/behaviors.mjs` | `perch`, `bob`, `dive`, `hover` |
| Landmarks | `runtime/characters/kingfisher/landmarks.mjs` | 13 điểm; export từ `runtime/index.jsx` |
| Đăng ký | `catalog.mjs`, `registry.jsx`, `revisions.json` | `boi-1.0` · `boi-model-1.0` · `boi-rig-1.0` · `boi-motion-1.0` |
| Kiểm thử | `tests/kingfisher.test.mjs` | 9 test; cả bộ **72/72 pass** |

Lab: `lab/kingfisher-rig/root.jsx` — 12 ảnh tĩnh (perch × 4 góc, dive × 2, hover × 3, mask × 2, bảng tổng) và `RigClip` 120 khung (0–47 perch, 48–71 bob, 72–119 dive). Cấu hình, lệnh và sha256: [render.json](../../lab/kingfisher-rig/render.json).

## Giải phẫu so với số liệu loài

Chuẩn hóa bằng chiều dài mỏ – mút đuôi 16,5 cm, tức **1 đơn vị = 7,6252 cm**.

| Đo | Model | Tham chiếu | Tỉ lệ |
|---|---|---|---|
| Chiều dài mỏ – mút đuôi | 2,1639 đv → 16,50 cm | 16,5 cm | 1,000 |
| Sải cánh (xòe) | 3,1900 đv → 24,32 cm | 25 cm | 0,973 |
| Cánh gập (cổ tay – mút) | 0,9400 đv → 7,17 cm | 7,33 cm | 0,978 |
| Đuôi | 0,4000 đv → 3,05 cm | 3,23 cm | 0,944 |
| Cổ chân (tarsus) | 0,1400 đv → 1,07 cm | 0,99 cm | 1,078 |
| Mỏ (từ viền lông) | 0,5100 đv → 3,89 cm | 4,22 cm | 0,922 |

Cả sáu số đo nằm trong ±8%. Hai chỗ lệch rõ nhất: tarsus dài hơn 7,8% và mỏ ngắn hơn 7,8%. Mỏ là số đo kém chắc chắn nhất vì "viền lông" được giả định tại x ≈ 0,17 trên trục đầu, không phải một mốc giải phẫu đo được.

## Chi phí dựng hình (Node, trung vị 5 lần)

| Phần | Tam giác | Đỉnh | Thời gian dựng | Hash hình học |
|---|---|---|---|---|
| Thân | 5.200 | 2.602 | 1,09 ms | `4774c5d1a6844b64` |
| Đầu (SDF, cell 0,008) | 32.336 | 16.170 | 183,98 ms | `6aa8338aa34caeab` |
| Cánh (một bên) | 396 | 230 | 0,31 ms | `0345b9d6a71d6c1e` |
| Đuôi | 476 | 240 | 0,10 ms | `7e2fbf9b37b2b10c` |
| Chân + ngón (một bên) | 1.004 | 512 | không đo | — |
| **Tổng nhân vật** | **40.812** | | | ngân sách 150.000 |

Cánh và chân là hai bên đối xứng nên tổng tính hai lần. Bản đo đầu tiên của tổng này cộng thừa một lần đôi chân và chỉ tính một bên cánh (40.416); đã sửa trong `analyze.mjs` và trong test ngân sách trước khi ghi số liệu. Đầu SDF chiếm 79% tam giác — đúng như PoC 06 đã cảnh báo, và đó là lý do thân/cánh/đuôi/chân dùng tham số.

## Tiếp xúc IK

| Trục cành | Khung | Bị kẹp | Sai số bàn chân lớn nhất | Hai chân cách nhau | Dọc trục cành | Chân đứng yên |
|---|---|---|---|---|---|---|
| `[1,0,0]` | 48 | 0 | 6,4e-17 | 0,23 | 1,000000 | có |
| `[0,0,1]` | 48 | 0 | 5,6e-17 | 0,23 | 1,000000 | có |

Trong suốt 48 khung của `bob`, hai bàn chân không đổi vị trí, IK không phải kẹp và bàn chân nằm đúng trên trục cành với cả hai hướng cành. Khi lao xuống (`dive`, khung 10), `grip` = 0, chân thu vào `[-0,05, -0,20, ±0,07]` trong thân và ngón xuôi về phía đuôi (gốc ngón x = −0,05, mút ngón x = −0,1811) nên không lộ ra ngoài bụng.

## Tính liên tục của bốn hành vi

| Hành vi | Bước mỏ lớn nhất (đv/khung) | Tham số đổi lớn nhất |
|---|---|---|
| perch | 0,0087 | `tailPitch` 0,0090 |
| bob | 0,0468 | `tailPitch` 0,1144 |
| hover | 0,0043 | `flap` 0,5369 rad |
| dive | 0,2182 | `spread` 0,1638 · `pitch` 0,1578 · `position` 0,1007 |

Không hành vi nào nhảy. `hover` là chỗ đáng chú ý: bói cá thật đập cánh khoảng 10 lần/giây, tức 2,4 khung một chu kỳ ở 24 fps — không thể hiện được. Bản đầu dùng 8 Hz (3 khung/chu kỳ, bước `flap` 1,0739 rad/khung) gây rung; đã hạ mặc định xuống **4 Hz** (6 khung/chu kỳ, 0,5369 rad/khung) và thêm test giữ chu kỳ ≥ 4 khung. Đây là stylization có chủ ý, không phải số liệu sinh học.

## Silhouette: render ↔ model

Mask trắng trên đen, cùng camera với ảnh màu. Model được chiếu lại bằng đúng chuỗi biến đổi của actor và camera của lab, rồi so với mask bằng IoU trên tam giác đã rasterize.

| Ảnh | Ngưỡng | IoU | Lệch bbox (px) | Mép trên TB / lớn nhất | Mép dưới TB / lớn nhất |
|---|---|---|---|---|---|
| RigMaskSide | 128 | 0,9614 | −7,1 · −0,3 · 0,8 · 1,3 | 3,33 / 18,8 | 4,21 / 150,1 |
| RigMaskSide | 40 | 0,9583 | −5,1 · 0,7 · 0,8 · 0,3 | 3,50 / 18,7 | 3,63 / 40,8 |
| RigMaskThreeQuarter | 128 | 0,9647 | −3,7 · 0 · 0,9 · 1,0 | 3,18 / 16,3 | 4,02 / 151,9 |
| RigMaskThreeQuarter | 40 | 0,9613 | −3,7 · 0 · 0,9 · 1,0 | 3,29 / 15,8 | 3,54 / 99,0 |

IoU 0,96 ở cả hai góc và ở cả hai ngưỡng, tức hình render khớp với hình học model trong vòng 4% diện tích. Lệch mép dưới lớn nhất (150 px ở ngưỡng 128) nằm ở cột 647/645 — móng chân và mút đuôi, là các nét mảnh gần thẳng đứng; khi hạ ngưỡng xuống 40, con số này rớt còn 40,8 và 99,0 px, nên phần lớn là khử răng cưa chứ không phải sai hình. Vì vậy IoU là số đáng tin, còn lệch cột là số chẩn đoán.

## Độ đọc ở 230 px chiều cao nhân vật

Trong ảnh 1080×1920, con bói cá đứng cao 505 px. Ở 230 px (tỉ lệ 0,4554, 1 đv = 191,1 px):

| Đặc trưng | Kích thước |
|---|---|
| Bề ngang thân | 111,6 px |
| Mắt | 17,6 px |
| Mút đuôi | 4,6 px |
| Mút mỏ | 3,8 px |
| Mút ngón chân | 2,1 px |

Mắt và thân đọc rõ. Mút mỏ và mút đuôi còn nhìn ra. Mút ngón chân ở 2,1 px gần như biến mất, nên không dùng móng hay ngón để kể chuyện ở cỡ khung này.

## Tính xác định và hồi quy

- Pose digest `ebe7f7f88e89946c` lặp lại trùng nhau; hình học dựng hai lần cho cùng hash (test).
- 12 ảnh tĩnh có sha256 trong [render.json](../../lab/kingfisher-rig/render.json); `RigClip` 120 khung có digest `cc0ecf8a…`.
- Sau toàn bộ thay đổi của CP3-F, frame 828 của `CaCungThuClean` render lại khớp baseline byte-for-byte (`f8e65f77…`). Phim 003 không đổi.
- Bộ test: **72/72 pass** (63 cũ + 9 bói cá).

## Giới hạn đã biết

- Chưa có hành vi tương tác (bắt cá, chạm cành), chưa có môi trường, chưa dùng trong phim nào. Test 004 vẫn cần cả ba.
- Benchmark F hỏi năm cách dựng hình (Procedural / SDF / Parametric / GLB / Hybrid); ở đây mới đo bản Hybrid. GLB và Parametric chưa có số đo.
- Cánh và đuôi chỉ dùng sơn, không có viền mực như thân/đầu/chân.
- Mặt dưới cánh rơi vào dải tối nhất khi nhìn từ dưới lên: đúng về ánh sáng nhưng nặng hình.
- Nhịp vỗ 4 Hz là stylization; tarsus dài hơn 8% và mỏ ngắn hơn 8% so với tham chiếu.
- `RigClip` là chuỗi ảnh JPEG ở nửa độ phân giải để soát chuyển động; chưa có MP4 phát lại.

## Kết luận chuyển giao

| Kỹ thuật | Kết luận | Điều kiện dùng |
|---|---|---|
| Hybrid: SDF cho sọ – mỏ – cổ, tham số cho thân/cánh/đuôi/chân | **Adopt** | 40.812 tam giác (27% ngân sách), dựng đầu ~184 ms một lần |
| IK hai xương + ngón cuộn quanh cành, bàn chân cố định dọc trục cành | **Adopt** | không kẹp, sai số tiếp xúc ~1e-16, chân đứng yên khi thân nhúc nhích |
| Vỗ cánh 4 Hz ở 24 fps | **Adopt có điều kiện** | không vượt 6 Hz; giữ test chu kỳ ≥ 4 khung |
| Đo render ↔ model bằng IoU trên mask + chiếu lại chuỗi biến đổi | **Adopt** | dùng cho mọi nhân vật mới; báo cáo cả hai ngưỡng |
| GLB, Parametric, Procedural cho cùng loài | **Chưa làm** | chưa có bằng chứng, không tính là đạt |
| Hành vi tương tác và môi trường | **Chưa làm** | CP4/CP5 |

## Nguồn

- [Wikipedia — Common kingfisher](https://en.wikipedia.org/wiki/Common_kingfisher): dài 16 cm, sải cánh 25 cm, 34–46 g.
- [Birds of the World — Alcedo atthis](https://birdsoftheworld.org/bow/species/comkin1/cur/introduction): 16–18 cm; 23–35 g và 29–45 g.
- [birds-encyclopedia — Common Kingfisher](https://birds-encyclopedia.vercel.app/birds/common-kingfisher): cánh 73,3 mm, đuôi 32,3 mm, tarsus 9,9 mm, mỏ 42,2 mm.
- [oiseaux-birds.com](https://www.oiseaux-birds.com/card-common-kingfisher.html): 16 cm, 23–25 g — số khác, ghi lại vì các nguồn không trùng nhau.

Chiều dài 16,5 cm là điểm giữa của khoảng công bố và là chuẩn để đổi đơn vị. Khối lượng không dùng trong phép đo nào; khoảng 30–46 g trong `reference` chỉ để tham khảo.

## Lệnh tái lập

```sh
cd framework/lemo-animation
for id in RigPerchSide RigPerchThreeQuarter RigPerchFront RigPerchTop RigMaskSide RigMaskThreeQuarter \
  RigDiveSide RigDiveThreeQuarter RigHoverSide RigHoverThreeQuarter RigHoverTop RigSheet; do
  npx remotion still ./benchmark/v1.5/lab/kingfisher-rig/root.jsx $id benchmark/v1.5/lab/kingfisher-rig/out/$id.png --frame=0 --gl=angle --browser-executable="<edge>"
done
npx remotion render ./benchmark/v1.5/lab/kingfisher-rig/root.jsx RigClip benchmark/v1.5/lab/kingfisher-rig/out/clip --sequence --image-format=jpeg --jpeg-quality=90 --scale=0.5 --muted --gl=angle --browser-executable="<edge>"
node benchmark/v1.5/poc/12-rig/analyze.mjs
node --test tests/
```
