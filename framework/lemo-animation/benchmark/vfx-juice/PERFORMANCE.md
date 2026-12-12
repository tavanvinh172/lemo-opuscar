# VFX toolkit performance report

Đo ngày 2026-12-12 trên macOS arm64, Node v26.13.1, cùng working tree đã chạy `npm test`.

## Kết quả đo

| Phép đo | Kết quả | Phạm vi |
| --- | --- | --- |
| Resolve + gate sáu case | 21–23 ms | 6 case, mọi 2 frame, không render; khoảng của các lần chạy lặp |
| Trung bình mỗi case | 1,8–1,9 ms | Resolve recipe + gate theo frame |
| Effect instance B | 33 | Tổng trên 6 case, gồm 2 camera cue |
| Effect instance A | 0 | Chỉ timing |
| Determinism | pass | Chạy lại toàn bộ, hash khớp |
| VFX Gate | pass | Không issue ở frame sampled |
| Portability P01/P02 | 7,5–7,7 ms, pass | corn-snake + panther-chameleon, data layer |
| Full test suite | 127 pass / 0 fail | `npm test` |

## Cách đo

`node benchmark/vfx-juice/run.mjs` chạy:

1. resolve recipe tại mọi 2 frame cho từng case;
2. gọi `checkVfxPlan` với viewport 1080×1920, safe area, caption và kiểm lặp;
3. lặp lại để so hash;
4. ghi thời gian resolve + gate vào `results.json`.

Case tái sử dụng P01/P02 chạy cùng phép đo qua `npm run benchmark:vfx:portability`; kết quả nằm trong `portability.json`.

Đây là phép đo CPU của lớp dữ liệu, không phải thời gian render Chromium/GPU.

## Chi phí render clip thật

Mười hai clip A/B và sáu bản `Silent` đã render thật bằng Remotion/Chromium ở 1080×1920,
24 fps. Ba lần render mỗi bên, cùng `--gl=angle --concurrency=1`, bundle cache ấm; mỗi số là
toàn bộ lời gọi CLI. Nguồn: `films/ca-koi-ra-be/out/vfx-shorts/render-cost.json`.

| Case | Frame | A median | B median | Delta B−A |
| --- | --- | --- | --- | --- |
| B01 · thả ba koi | 78 | 8,39 s | 8,95 s | +0,56 s |
| B02 · lớn lên | 84 | 8,94 s | 9,14 s | +0,20 s |
| B03 · nhảy chạm nước | 60 | 14,51 s | 10,73 s | −3,78 s |
| B04 · đào ao | 78 | 8,68 s | 9,29 s | +0,61 s |
| B05 · lắp lọc | 84 | 8,36 s | 8,87 s | +0,51 s |
| B06 · thả cá payoff | 108 | 9,95 s | 10,65 s | +0,70 s |

Năm trên sáu case có delta dương 0,2–0,7 s, tức lớp SVG không làm chậm đáng kể so với render
3D. B03 âm vì một lần render A bị hệ thống treo 93 s; giá trị vẫn nằm trong danh sách thô để
median còn kiểm được. Không dùng bảng này làm benchmark tất định: thời gian phụ thuộc cache và
máy, chỉ dùng để chứng minh chi phí nằm trong nhiễu.

## Ngân sách mặc định

- `natural`: tối đa 1 event và 3 effect mỗi event.
- `educational`: tối đa 2 event và 4 effect mỗi event.
- `playful-toon` / `comic`: tối đa 2 event và 5 effect mỗi event.
- Gate chặn thêm nếu effect che caption, lệch vị trí, lingering, hoặc cùng frame có motion issue.

Camera cue (`PunchZoom`, `CameraShake`) không tính vào ngân sách effect thị giác; chúng trả về
`camera` delta và được áp vào camera production.

## Giới hạn

- Chưa đo song song nhiều process; test `Promise.all` chỉ chứng minh tính độc lập của sampler, không đo tăng tốc đa nhân.
- Chưa đo bộ nhớ hoặc số draw call; renderer là SVG/DOM, không phải particle GPU.
- Thời gian có thể tăng khi số event hoặc caption tăng; gate là chốt chặn cuối, không phải bộ tối ưu.
- Render cost một môi trường, một lần đo ba lượt; cần đo lại nếu đổi Node, Chromium, GPU hoặc thêm preset 3D.
