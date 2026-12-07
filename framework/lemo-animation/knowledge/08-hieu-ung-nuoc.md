# Thẻ 08 · Hiệu ứng nước

## Vấn đề

Tia nước, giọt bắn, gợn sóng, vương miện nước và lưới caustic phải là hàm thuần theo frame: cùng frame cho cùng ảnh, seek và render song song khớp nhau. Hiệu ứng giữ state (mô phỏng sóng, `Math.random`) sẽ làm phim không tái lập được.

## API và module

| Nhu cầu | Dùng gì | Ở đâu |
| --- | --- | --- |
| Tia nước | `WaterJet`, `jetPoints`, `jetWidths`, `tubeMesh` | `runtime/vfx/water.jsx`, `runtime/vfx/water.mjs` |
| Giọt | `DropletField`, `dropletState`, `crownDroplets` | `runtime/vfx/water.jsx`, `runtime/vfx/water.mjs` |
| Gợn đơn | `RippleRings`, `rippleState` | `runtime/vfx/water.jsx`, `runtime/vfx/water.mjs` |
| Gợn theo sự kiện | `WaterRipples`, `waveEvents`, `waveIntensity`, `waveRadius`, `waveAmplitude`, `waveBand` | `runtime/vfx/water.jsx`, `runtime/vfx/ripple.mjs` |
| Vương miện nước | `SplashCrown`, `splashState`, `crownPoint`, `crownSurface` | `runtime/vfx/splash.jsx`, `runtime/vfx/splash.mjs` |
| Caustic và glint | `WaterSurfaceFx`, `surfaceUniforms` | `runtime/vfx/surface.jsx`, `runtime/vfx/surface.mjs` |

Tất cả export từ `runtime/index.jsx`. Chữ ký và tham số: [API.md](../API.md).

## Ví dụ chạy được

- Phim 003: `films/ca-cung-thu/root.jsx` dùng tia nước, giọt và gợn trong cảnh bắn. Phim nằm ngoài repo.
- Lab A/B của từng kỹ thuật: `benchmark/v1.5/lab/{water,ripple,splash,surface}`.

## Test bảo vệ

- `tests/vfx.test.mjs` (4 test) — đường tia và tiết diện liên tục, xác định; ống giữ tâm vòng, kín, hữu hạn; giọt lặp lại theo seed, ballistic, bị chặn bởi lifetime; gợn chỉ mở rộng sau delay
- `tests/ripple.test.mjs` (4 test) — bán kính, biên độ, dải sóng và bộ lọc sự kiện
- `tests/splash.test.mjs` (5 test) — vành dâng, đạt đỉnh khoảng một phần ba thời lượng rồi sập; bán kính chỉ tăng; không có đường nối qua mép; lưới kín, hữu hạn, xác định
- `tests/surface.test.mjs` (2 test) — uniform thuần, theo frame, lặp lại; từ chối giá trị shader không dùng được

## Lỗi thường gặp

- **Dùng `fresnel` mặc định 0,25.** Ở góc camera thấp nó phủ 81–83 % vùng overlay bằng lớp sáng đều không cấu trúc. Dùng `fresnel ≤ 0,1` hoặc 0.
- **Tưởng `WaterSurfaceFx` là mặt nước.** Nó không biết mặt nước của cảnh: không bóng đổ, không phản chiếu, không phản ứng với `WaterRipples` hay `SplashCrown`. Chỉ dùng cho vùng nước cận cảnh.
- **Bật `glint` mà đặt `caustic: 0`.** Glint chỉ phát sinh từ caustic nên `caustic: 0` tắt cả glint.
- **Bề rộng dải gợn quá lớn.** `width` phải nhỏ (mặc định 0,02); dải rộng thành quầng mờ.
- **`trough` lệch màu nước của set.** Dải tối bên trong vòng phải theo màu nước của set.
- **Quá 4 sự kiện gợn cùng lúc.** `WaterRipples` tối đa 4 slot.
- **`SplashCrown` không có gợn và không có bọt ở chân.** Ghép `WaterRipples` ở cùng điểm va chạm.
- **Giọt bắn cao hơn vành vương miện.** Hạ `speed` của `DropletField` hoặc tăng `height` của `SplashCrown`.
- **Đổi seed giữa các frame.** Cùng seed cho cùng ảnh.

## Nguồn và license

| Kỹ thuật | Nguồn | License | Trạng thái |
| --- | --- | --- | --- |
| Mặt nước Voronoi, caustic (V02) | stylized-components, `1cece0a2` | MIT | Adapt; PoC 08 đạt một phần |
| Gợn theo sự kiện uniform (V03) | stylized-components, `1cece0a2` | MIT | Adopt; PoC 05 đạt một phần |
| Fresnel/spec mặt nước (V07) | three.js examples, `ac92652` | MIT | Adapt; PoC 08 đạt một phần |
| Vương miện nước (L01) | Lemo tự viết | — | Adopt; PoC 07 đạt một phần, chưa thử trong cảnh phim |
| Tia nước, giọt, gợn đơn | Lemo tự viết | — | Baseline v1.3/v1.4; PoC 03 |

Bằng chứng: [PoC 03](../benchmark/v1.5/poc/03-water/PROOF.md), [PoC 05](../benchmark/v1.5/poc/05-ripple/PROOF.md), [PoC 07](../benchmark/v1.5/poc/07-splash/PROOF.md), [PoC 08](../benchmark/v1.5/poc/08-surface/PROOF.md).

Kiểm lại 2026-12-07: `runtime/index.jsx` đổi khi đăng ký ếch cây. Kỹ thuật của thẻ không đổi; `npm test` đạt 95/95.


## Đường nước v1.5.1

Dùng `FresnelWaterline` để đổi sắc hai mặt. Lấy giao điểm mỏ hoặc vật chạm nước với y của mặt nước theo timeline, rồi dùng cùng mốc cho `ContactFoam`, gợn và giọt. Dùng `UnderwaterShaft` làm dải sáng cách điệu ở giữa và xa. Các component này chạy theo frame, không đo độ sâu từ GPU nên bọt chỉ có phạm vi gần mốc contact. [API](../API.md) · [Đối chiếu](../benchmark/v1.5.1/AUDIT.md).
## Hiệu ứng bám mốc mỏ cắt nước

Dùng `waterCrossing` tìm thời điểm và tọa độ lần vào/ra nước từ bill landmark trong hai khoảng kẹp. Cho `ContactWater` nhận cùng event với Foley. Vòng gợn tỏa từ điểm chạm, bọt mỏng sát mặt phẳng và giọt bay theo trọng lực. Chọn lực khác cho lúc lao vào và lúc bật lên. So khung trước/sau cut và giảm cường độ để không che mỏ. Hợp đồng này đo giao điểm proxy. Thay đổi hình học bề mặt nước cần cập nhật hàm giao.

[Scene](../../../films/boi-ca-directors-cut/root.jsx) · [Test khoảng kẹp và hai hướng](../tests/directors-cut.test.mjs) · [Phép đo](../../../films/boi-ca-directors-cut/out/geometry-qa.json). Lemo tự viết.
