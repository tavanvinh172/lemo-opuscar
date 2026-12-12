# VFX juice benchmark · B01–B06

Sáu nhịp production của phim cá koi được dùng lại làm case A/B. Cùng model, cùng vị trí event, cùng camera giả lập; **A** chỉ có timing, **B** thêm recipe từ toolkit VFX. Mục tiêu là đo khả năng tạo khác biệt thị giác có kiểm soát và giữ tất định, không đo sở thích người xem.

## Case

| ID | Nhịp | Năng lượng | Peak | Event |
| --- | --- | --- | --- | --- |
| B01 | Thả ba con cá vào bể | playful-toon | 12 | drop ×3, land ×3 |
| B02 | Lớn lên và chật bể | educational | 14 | growth, success |
| B03 | Nhảy và chạm mặt nước | playful-toon | 22 | land, water-entry |
| B04 | Đào ao, lấy đất | natural | 46 | excavation, material-placement, construction-complete |
| B05 | Lắp máy lọc | educational | 68 | install, complete, success |
| B06 | Thả cá, payoff | playful-toon | 18 | water-entry ×3, success |

Nguồn case: [cases.mjs](cases.mjs). Mỗi event có `id`, `type`, `frame`, `at`; water-entry có `direction:[0,1]` để trail không chạy xuống vùng caption.

## Cách chạy

```sh
cd framework/lemo-animation
node benchmark/vfx-juice/run.mjs
```

Benchmark lấy mẫu mọi 2 frame, resolve recipe và chạy `checkVfxPlan` tại từng frame; sau đó chạy lại toàn bộ để so hash instance. Kết quả ghi vào [results.json](results.json).

Xem trực quan A/B:

```sh
node node_modules/@remotion/cli/remotion-cli.js studio examples/vfx-juice/root.jsx
```

Composition: `JuiceCompare` (1280×900, 240 frame). Ảnh still kiểm tra cục bộ không được commit.

## Kết quả hiện tại

- 6 case, A = 0 effect, B = 33 instance (gồm 2 camera cue trước đây bị bỏ).
- Determinism: pass; mỗi case có hash riêng.
- VFX Gate: pass ở mọi frame sampled; không caption occlusion, không lingering.
- Resolve + gate: **21–23 ms** cho cả 6 case, **1,8–1,9 ms/case** (Node v26.13.1, macOS arm64, các lần chạy lặp), gồm safe area và kiểm lặp.
- B04 dùng `natural` nên chỉ giữ DustPuff + ImpactBurst; đây là hành vi đúng của style filter, không phải thiếu preset.
- Số particle sample B01/B03/B06 lần lượt 216/146/283; B02 không có particle vì là growth/checkmark/sparkle.

## Clip thật A/B · B01–B06

Ngoài fixture dữ liệu ở trên, sáu nhịp được render thành **12 clip thật** (A và B) trong
`films/ca-koi-ra-be/out/vfx-shorts/`, cùng scene, rig, camera và timing; mỗi clip còn một bản
`Silent` không chữ/không tiếng để chạy Silent Story 1×. B03 là case chuẩn của integration path:
event lấy contact đo từ `stage.waterEvents.jumpSplash`, có `phases` approach/contact/settle;
Effect Plan chọn `water-entry` + `surprise` với `playful-toon`. Lớp 2D chỉ thêm trail, camera
punch/shake và bubble; splash/ripple 3D đã có trong set nên không vẽ lại.

```sh
cd films/ca-koi-ra-be
node vfx-shorts/gate.mjs            # gate theo frame với captionRegion + worldUnit của clip
node vfx-shorts/verify-clips.mjs    # resolve xuôi/ngược, camera delta, effect window, seek
```

Bằng chứng (ngoài Git): `gate.json`, `verification.json`, `render-cost.json` và các file
`*.mp4`, `*.media.json` trong cùng thư mục. `render-cost.json` ghi ba lần render mỗi bên:
B01 +0,56 s, B02 +0,20 s, B03 −3,78 s, B04 +0,61 s, B05 +0,51 s, B06 +0,70 s (median, cùng
`--concurrency=1`); chi phí lớp SVG nằm trong nhiễu của render 3D. B03 có một lần A bị hệ thống
treo 93 s, giá trị vẫn được giữ trong danh sách thô.

Render A/B dùng cùng lệnh:

```sh
cd framework/lemo-animation
node node_modules/@remotion/cli/remotion-cli.js render ../../films/ca-koi-ra-be/vfx-shorts/root.jsx B03B \
  ../../films/ca-koi-ra-be/out/vfx-shorts/B03B.mp4 --gl=angle --concurrency=1 \
  --browser-executable=node_modules/.remotion/chrome-headless-shell/mac-arm64/chrome-headless-shell-mac-arm64/chrome-headless-shell
```

## Tái sử dụng ngoài cá koi

Hai case độc lập dùng cùng recipe/sampler nhưng khác loài, vị trí và profile:

| ID | Nhân vật | Nhịp | Năng lượng | Effect B |
| --- | --- | --- | --- | --- |
| P01 | corn-snake | chui khỏi nền và lột xác | natural | DustPuff, ImpactBurst, Shockwave, Sparkle |
| P02 | panther-chameleon | phóng lưỡi và bắt mồi | playful-toon | Checkmark, Exclamation, Shockwave, Sparkle, SquashStretch |

```sh
npm run benchmark:vfx:portability
```

Kết quả ghi vào [portability.json](portability.json): gate pass, hash ổn định, không có effect nào bị loại ngoài ý muốn. Đây là kiểm tra lớp dữ liệu, không render model của hai loài; quyết định mỹ thuật vẫn cần người duyệt.

## Silent Story Test

Xem [SILENT-STORY.md](SILENT-STORY.md): mỗi case được xem trên **clip 1× `Silent`** thật
(không chữ, không tiếng) trong `films/ca-koi-ra-be/out/vfx-shorts/`, không phải một ảnh peak.
Composition `SilentCompare` trong [examples/vfx-juice](../../examples/vfx-juice/root.jsx) vẫn
giữ contact sheet để so nhanh. Kết luận: B03/B04/B06 đọc contact tốt hơn rõ rệt; B02/B05 là
nhịp thông tin, cần xem clip vì phụ thuộc chuyển động.

## Test bảo vệ

`tests/vfx-toolkit.test.mjs` giữ các hợp đồng: catalog/JSON parity, sampler hữu hạn và tất định, energy clamp, recipe trigger/delay/style, toggle component, gate âm, SVG không NaN, random access và reversed seek, không đọc `Math.random`/`Date.now`.

## Giới hạn

- Không có study người xem hoặc so sánh mỹ thuật có người duyệt; A/B chỉ chứng minh capability coverage, tính tất định và gate.
- Một môi trường macOS arm64; chưa đo GPU/Chromium khác.
- 12 clip A/B và bản Silent đã render thật nhưng nằm ngoài Git; repo chỉ giữ composition và lệnh dựng lại.
- Resolve + gate không bao gồm chi phí Remotion/Three. Chi phí render clip thật nằm trong `render-cost.json` của QA production, không phải benchmark tất định.
