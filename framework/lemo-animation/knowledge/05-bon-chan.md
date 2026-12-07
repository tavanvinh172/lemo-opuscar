# Thẻ 05 · Động vật bốn chân bám cành

## Vấn đề

Động vật bốn chân phải đứng trên một cành nghiêng, bước dọc theo cành, giữ bàn chân không trượt, và nối liền mắt – đuôi giữa các cue. Nếu mỗi cue tự đặt lại vị trí và pha, nhân vật sẽ giật ở ranh giới cue.

## API và module

| Nhu cầu | Dùng gì | Ở đâu |
| --- | --- | --- |
| Hành vi | `la`: `observe`, `step-perch`, `settle`, `focus` | `runtime/characters/panther-chameleon/behaviors.mjs` |
| Tham số | `surface`, `from`, `to`, `speed`, `targets: [trái, phải]` hoặc `lookAt`, `gazeBlend`, `intensity`, `clock` | như trên |
| Nối cue | `blendIn` trên cue, `duration` tính bằng frame, `progress` 0–1 | `runtime/film/schedule.mjs` |
| Mặt tương tác | `createBranch` (xem [Thẻ 06](06-canh.md)) | `runtime/environments/branch.mjs` |
| Hình | `model.mjs` + `la-body.glb` | `runtime/characters/panther-chameleon/` |

Cùng một `surface` tạo hình cành và cung cấp tâm, bán kính, tiếp tuyến, mặt phẳng trụ cho rig.

## Ví dụ chạy được

- `films/la-hai-huong/timeline.mjs` và `films/la-hai-huong/root.jsx` — timeline sản xuất tham chiếu trong [API.md](../API.md). Phim nằm ngoài repo.
- [tests/multiple-actors.jsx](../tests/multiple-actors.jsx) — hai actor Lá trên cùng một cành nghiêng (`observe` và `step-perch`) cạnh Kẹp; render qua `tools/regression-render.mjs`.

## Test bảo vệ

`tests/behavior.test.mjs`:

- Lá reconnects at cue boundaries and can change order and duration
- Lá plants feet on a scene-defined tilted branch with bounded reach

`tests/v1.4.test.mjs`:

- scene pose survives independent reorder, posed caudal fin, and cuts

## Lỗi thường gặp

- **Truyền `from`/`to` như tham số 0–1 của đường cong.** Hai giá trị này tính theo **độ dài cung**.
- **Cue sau bắt đầu ở vị trí khác cue trước.** Đưa `to` của đoạn bước vào `from` của cue tiếp.
- **Pha mắt và đuôi nhảy ở ranh giới cue.** Giữ `clock` từ scene thay vì để mỗi cue tự tính.
- **Cành không còn dưới cả hai cặp chân.** Đặt đủ khoảng trống quanh actor.
- **Target lệch khi scene bọc actor bằng transform riêng.** Khi chưa có wrapper, target dùng tọa độ cảnh; khi có wrapper, tính target trong tọa độ của wrapper.
- **Nhiều actor cùng loài bị dùng chung state.** Đặt `key` riêng cho từng actor, như `tests/multiple-actors.jsx`.
- **Dùng `surface` cho Kẹp.** Kẹp (bò cạp, tám chân) có bộ hành vi riêng với `distance`, `heading`, `hold`, `detail: 'full' | 'preview'`.
- **Đặt rắn Mơ quá sát đầu đường.** Giữ tối thiểu 2,82 đơn vị đường phía sau đầu.

## Nguồn và license

Hành vi, rig và bộ giải chân của Lá là **Lemo tự viết**; `la-body.glb` là tài sản nội bộ của framework. Không có chuyển giao từ repo ngoài cho nhóm bốn chân. Kỹ thuật IK dùng chung và nguồn của nó nằm ở [Thẻ 02](02-chan-khop-ik.md).

Kiểm lại 2026-12-07: `tests/behavior.test.mjs` đổi khi đăng ký ếch cây (thêm `treeFrog` vào danh sách catalog). Kỹ thuật của thẻ không đổi; `npm test` đạt 95/95.
