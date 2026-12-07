# Thẻ 07 · Môi trường nước

## Vấn đề

Set nước hoặc rừng ngập mặn phải có độ sâu, tách được nhân vật khỏi nền, và có biến thể tự nhiên mà vẫn tái lập từng byte theo seed. Nếu bật biến thể trên một cảnh đã khóa production lock, phim đã xuất sẽ không render lại trùng.

## API và module

| Nhu cầu | Dùng gì | Ở đâu |
| --- | --- | --- |
| Lắp preset | `Environment id` + `options`; `configureEnvironment(id, options)` để lấy metadata renderer dùng | `runtime/environments/` |
| Set v1.4 | `reef-garden`, `canopy-ravine`, `terrarium-studio`, `mangrove-tide`, `indoor-studio` | `runtime/environments/production/` |
| Set cũ | `tropical-perch` (nhận `branch`, `canopy`), `reef-shallows` (nhận `corals`, `shimmer`) | `runtime/environments/registry.jsx` |
| Asset rời | `ReliefTerrain`, `ErodedRock`, `OrganicWood`, `CanopyLeaf`, `Foliage`, `SoftCoral`, `FlowAnemone`, `TideSurface`, `DriftParticles` | `runtime/environments/production/` |
| Ánh sáng | `getLightingPreset(id)` (8 preset), `lightProfile` trên `ShowcaseCanvas`, `scene.lighting` trong Film Runtime | `runtime/art/presets.mjs` |
| Sương theo độ sâu | `options.haze.bands`, `hazeBands`, `hazeAmounts`, `hazeClarity` | `runtime/environments/production/haze.*` |
| Biến thể scatter | `options.variety`, `habitatScatter`, `patchField`, `scatterVariety`, `leafTints`, `objectTint` | `runtime/environments/production/{layout,variety}.mjs` |
| Tiếp xúc và nền | `ContactShadow`, `contactFalloff`, `contactBlob`, `tintShadow`, `BackdropGradient` | `runtime/environments/contact.*` |

## Ví dụ chạy được

- [examples/v1.4/environments.jsx](../examples/v1.4/environments.jsx) — showcase các set v1.4.
- Phim 003: `scene` trong `films/ca-cung-thu/timeline.mjs` (set `mangrove-tide`). Phim nằm ngoài repo.

## Test bảo vệ

- `tests/v1.4.test.mjs` — production environments have versioned sets, finite heights and deep staged placements; habitat scatter respects seed, density, stage coordinates and focal clearance
- `tests/haze.test.mjs` (5 test) — dải sương thuần, có thứ tự, lặp lại được; bắt đầu đúng `start`, không chạm camera; bão hòa đúng `strength`; cường độ tăng đơn điệu theo độ sâu; từ chối đầu vào sai
- `tests/variety.test.mjs` (9 test) — scatter của phim 003 không đổi; `sizeSkew` giữ khoảng kích thước; `clump` giữ số lượng; từ chối giá trị ngoài miền; `patchField` trơn và lặp lại; chia slot cân bằng; `leafTints` và `objectTint` nằm trong biên
- `tests/contact.test.mjs` (3 test) — falloff đậm ở tâm và về 0 ngoài biên; blob rộng và nhạt dần khi vật cao; `tintShadow` nằm giữa hai màu

## Lỗi thường gặp

- **Bật `variety` trên cảnh đã khóa.** Mọi thứ ở đây là opt-in; không có `options.variety` thì `habitatScatter` chạy đúng như v1.4.
- **Mong sương phủ nhân vật.** Sương chỉ vào vật liệu môi trường (`useMatteSurface`). Nhân vật dùng `createCelPaint`/`createHullInk` nên không bao giờ nhận sương — đây là cách tách nhân vật khỏi nền. Vật liệu nhân vật mới phải giữ họ này.
- **Props ngoài provider không nhận sương.** Props thuộc môi trường thì đưa vào Set.
- **Mặt nước, hạt trôi và hiệu ứng trong suốt không nhận sương.**
- **Đặt `start`/`range` bằng mắt.** Đặt từ ảnh độ sâu của cảnh; môi trường và nhân vật có thể nằm cùng dải độ sâu.
- **`clump` quá cao.** Giữ `clump ≤ 0,6`; số lượng cây không đổi, chỉ phân bố đổi.
- **`sizeSkew` trên 0,4 mà không tăng `density`.** Trung vị giảm 6–13 % ở 0,45 nên độ phủ giảm.
- **`leaves` quá cao.** Dùng 0,10–0,20; trên 0,3 lá bắt đầu lốm đốm. `objects` chỉ làm bớt đồng loạt, không tạo dáng mới.
- **Mong set `Room` nhận `variety`.** Ba set tự nhiên đọc `variety`; set trong nhà cố tình không nhận.
- **Shader thiếu `#include <colorspace_fragment>`.** Gây dải màu tối sai không gian màu.
- **`ContactShadow` không bám địa hình.** Truyền `heightAt`; đặt cách bề mặt ~4–7 mm; bán kính phải lớn hơn silhouette chủ thể nếu muốn đọc được từ camera thấp.

## Nguồn và license

| Kỹ thuật | Nguồn | License | Trạng thái |
| --- | --- | --- | --- |
| Band/fog theo độ sâu (E04) | folio-2025, `70764a94` | MIT | Reimplement; PoC 09 đạt một phần (bounce và shadow màu chưa đo) |
| Scatter phân tầng + hoán vị (E06) | ez-tree, `dcf309bd` | MIT | Adopt; PoC 10 đạt một phần |
| Contact shadow blob (E07) | threejs-skills, `0e181866` | MIT | Adopt; PoC 04 đạt |
| Biến thiên màu theo từng lá và hệ số màu vật thể (L02) | Lemo tự viết | — | Adopt; PoC 10 đạt một phần |

Các mục E02, E03, E05, E08, E09 trong TRANSFER-MATRIX còn ở cột "Chưa" nên chưa viết vào thẻ này. Bằng chứng: [PoC 04](../benchmark/v1.5/poc/04-palette/PROOF.md), [PoC 09](../benchmark/v1.5/poc/09-haze/PROOF.md), [PoC 10](../benchmark/v1.5/poc/10-scatter/PROOF.md).


## Rừng ngập mặn v1.5.1

Cụm tán có seed, normal cong, màu và kích thước giảm theo chiều sâu. Giữ góc máy và pose khi đổi set. Đặt mảng sáng ở vị trí tách mỏ và cánh, tránh đặt thân rễ ngay qua con mồi. Có mặc định `mangrove-dappled` và tùy chọn `waterView:'below'` cho các shot dưới nước. [So sánh A/B và nguồn kỹ thuật](../benchmark/v1.5.1/REFERENCES.md).
## Chuyển máy qua mặt nước

Giữ một seed bố cục và điểm cành. Khi máy xuống thấp, `waterCameraLight` hòa key sang màu lạnh trong dải cao độ quanh mặt nước. Dùng nền xanh, tăng fog bên dưới và đặt `WaterCaustics` thấp hơn đường mỏ để giữ khoảng thoáng quanh hai chủ thể. `cinematicWater` tăng tương phản vệt phản sáng và giữ mặt dưới xanh lạnh. Dựng phối cảnh bằng perspective, chừa lớp rễ giữa và tán xa còn đọc ở điện thoại. Caustic dùng mảng shader đặt dưới đường diễn, phù hợp preset đã kiểm.

[Scene dùng lại](../../../films/boi-ca-directors-cut/root.jsx) · [Bảng môi trường](../../../films/boi-ca-directors-cut/out/environment-review.jpg) · [Hồi quy preset v1.5.1](../benchmark/directors-cut/REGRESSION.md). Lemo tự viết.
