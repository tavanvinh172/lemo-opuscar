# Thẻ 03 · Dựng hình bằng SDF

## Vấn đề

Khối hữu cơ cần liền mạch: sọ nối mỏ, cổ nối thân, không để lại nếp gấp hay đường nối ở khớp. Ghép các khối primitive tạo ra mép gãy ở chỗ nối, còn quét tiết diện không mô tả được hình không đối xứng.

## API và module

| Nhu cầu | Dùng gì | Ở đâu |
| --- | --- | --- |
| Khoảng cách có dấu | `sdSphere`, `sdEllipsoid`, `sdCapsule`, `sdRoundCone` | `runtime/sdf.mjs` |
| Hòa trộn mềm | `smin(a,b,k)` (smooth-min đa thức, `k` là bán kính hòa trộn) | `runtime/sdf.mjs` |
| Dựng lưới kín | `surfaceNets(density,{bounds,resolution})` → `{positions,indices}` | `runtime/sdf.mjs` |
| Dựng lưới và tô màu | `sdfSurface(density,{bounds,resolution,color})` | `runtime/sdf.mjs` |

`k` của `smin` là thứ tạo fillet liền khối ở chỗ nối. Kết quả là geometry tĩnh, xác định: cùng đầu vào cho cùng hash.

## Ví dụ chạy được

- `runtime/characters/kingfisher/model.mjs` — đầu bói cá dựng bằng SDF ở cell 0,008, chạy qua [examples/v1.5/kingfisher.jsx](../examples/v1.5/kingfisher.jsx).
- Lab so sánh SDF với ghép khối trên cùng hình và cùng hàm màu: `benchmark/v1.5/lab/kingfisher/`.

## Test bảo vệ

`tests/sdf.test.mjs` (5 test):

- signed distance primitives are zero on their surface and negative inside
- smooth minimum never exceeds the hard minimum and only blends inside k
- surface nets closes a sphere with outward triangles
- surface nets is deterministic and validates its input
- sdfSurface paints one colour per vertex

## Lỗi thường gặp

- **Chọn cell quá thô.** Cell 0,02 cho mỏ răng cưa và màu loang; cell 0,008 đạt chất lượng nhìn được. Màu theo đỉnh cũng bị giới hạn bởi cell.
- **Dựng lại mỗi frame.** Ở cell 0,008, đầu bói cá dựng ~184 ms. Dựng một lần ở build-time hoặc trong `useMemo`.
- **Mong có UV hoặc texture.** Lưới SDF không có UV; màu chỉ theo đỉnh.
- **Dùng SDF cho chi tiết mỏng.** Mắt, móng, lông, vây nên giữ bằng primitive hoặc `closedSweep`.
- **Bounds không bao kín khối.** Lưới sẽ hở ở mép bounds.

## Nguồn và license

| Kỹ thuật | Nguồn | License | Trạng thái |
| --- | --- | --- | --- |
| SDF sculpt + Surface Nets (A02) | threejs-procedural-animals, `c95ae493`, `src/core/sdf/{sdf,mesher}.js` | MIT | Reimplement trong `runtime/sdf.mjs` |

Số đo: PoC 06 — tỉ lệ nếp gấp ở khớp mỏ 0,0067 → 0 và ở khớp cổ 0,0037 → 0, IoU 0,955 so với ghép khối, 31.736 tam giác và ~175 ms ở cell 0,008. PoC 12 — đầu SDF cell 0,008 đã vào model sản xuất (32.336 tam giác, 184 ms, IoU render ↔ model 0,96). Bằng chứng: [PoC 06](../benchmark/v1.5/poc/06-sdf/PROOF.md), [PoC 12](../benchmark/v1.5/poc/12-rig/PROOF.md).
