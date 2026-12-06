# PoC 01 · Landmark công khai + InteractionSequence

Ngày 2026-12-06. Baseline `7eb089654bde99c35829150b1f452f62e312c319` (v1.4 · Production Test 003 · Cá Cung). Trạng thái: **đạt parity số học**, chưa đổi hình ảnh.

## Mục tiêu

Mở hai lớp còn thiếu của v1.4 mà không chạm vào phim đã khóa:

1. **Landmark công khai** — phim và công cụ QA lấy được miệng, mắt, đầu, thân, đuôi, vây của nhân vật bằng tên ổn định, không import hàm nội bộ của model.
2. **InteractionSequence** — một timeline tương tác tái dùng cho strike/projectile/impact/catch, chạy song song với timeline hành vi và trả về cùng dữ liệu ở mọi frame.

PoC này là lớp hạ tầng: đầu ra hình ảnh phải giống hệt phim 003. Nó chứng minh API mới tái tạo đúng phép tính đang dùng, không phải một kỹ thuật làm đẹp hình.

## API

- `runtime/interaction/landmarks.mjs`: `defineLandmarks`, `toWorld`, `rotatePoint`, `poseTransform`.
- `runtime/interaction/sequence.mjs`: `defineInteraction({beats, origin, target, path, tolerance, events})` với `at(time, context)` và `atFrame(frame, {fps, context})`.
- `runtime/characters/archerfish/landmarks.mjs`: bộ landmark của Cung.
- `sampleCharacter(id, …)` trả thêm `landmarks` khi rig khai báo; `getCharacter(id).landmarks` là solver công khai.
- Từ vựng Cung: `mouth`, `eyeLeft`, `eyeRight`, `head`, `body`, `tailBase`, `tailTip`, `pectoralLeft`, `pectoralRight`, `dorsal`, `anal`.

`origin`/`target` nhận điểm cố định hoặc hàm `(time, context)`. Nhờ `context`, một sequence khai báo một lần vẫn đọc được landmark sống của actor ở từng frame mà không cần suy ngược thời gian. `path` mặc định nội suy tuyến tính; phim 003 truyền `jetPoint` để giữ độ cong cũ. Sự kiện (`events`) bắn tích lũy khi qua mốc beat.

## Phương pháp

`poc/01-landmarks/verify.mjs` chạy 1.152 frame của phim 003:

- Dựng lại pose Cung bằng `resolveActors` + timeline phim, lấy `pose.landmarks.mouth`.
- So với `archerMouth` và `q.fishMouth` của timeline gốc.
- Dựng `strike` bằng `defineInteraction` với beats `20 / 25.15 / 27.15 / 32 / 38`, `path = jetPoint`, target là điểm va chạm `[.90,1.61,-.012]`.
- So tip, bốn lane pha, khoảng cách miệng–điểm phóng, tiếp xúc tại impact, sự kiện `splash`, và tính lặp lại.

Cùng máy Apple M5, không render, không đổi dependency. Lệnh:

```sh
cd framework/lemo-animation
node benchmark/v1.5/poc/01-landmarks/verify.mjs
npm test
```

## Kết quả

| Kiểm tra | Số frame | Sai lệch lớn nhất | Ngưỡng | Đạt |
| --- | ---: | ---: | ---: | --- |
| Miệng: landmark vs timeline gốc | 1.152 | 1,11e-16 | 1e-12 | Có |
| Tip tia trong cửa sổ `jetVisible` | 79 | 5,55e-17 | 1e-12 | Có |
| Tip trước khi phóng = miệng sống | 532 | 0 | 1e-12 | Có |
| Tip sau impact vs timeline gốc | 541 | 2,48e-16 | 1e-12 | Có |
| Bốn lane pha anticipation/action/reaction/recovery | 1.152 | 0 | 1e-12 | Có |
| Miệng–điểm phóng trong cửa sổ strike | — | 3,27e-17 | 1e-12 | Có |
| Tiếp xúc tại impact | — | 3,47e-18 (tol .057) | — | Có |
| Sự kiện `splash` tại impact | — | bắn đúng 1 lần | — | Có |
| Gọi lặp cùng input | — | JSON giống hệt | — | Có |

`evidence.json` giữ toàn bộ số đo và commit baseline.

## Diễn giải

- Đường miệng của API mới trùng `archerMouth` tới 1 ulp; đây là cùng phép quay `R_y(yaw)·R_z(pitch)` như `rotation=[0,yaw,pitch,'YXZ']` trong actor.
- Trong cửa sổ tia, tip trùng timeline gốc; tại impact, tip chạm target trong sai số máy.
- **Khác biệt có chủ đích:** trước `releaseAt`, timeline cũ vẫn trả tip tại hằng `launch` dù tia chưa tồn tại; API mới trả tip tại miệng sống của actor. Vì vậy bước so tip được tách thành ba vùng (trước phóng, đang bay, sau impact) thay vì ép API bám một hằng số trang trí. Khi dùng để vẽ, lớp VFX kiểm tra `phase.action > 0` hoặc cửa sổ `jetVisible` như phim cũ.

## Giới hạn

- Hiện chỉ Cung có landmark solver. Các loài khác cần bổ sung từng bước; API trả `undefined` thay vì bịa điểm.
- `eyeLeft/eyeRight`, `pectoralLeft/Right`, `dorsal`, `anal` là điểm neo từ actor hiện tại, chưa được kiểm bằng contact hình học trong PoC này.
- PoC chưa tạo ảnh gizmo. Bằng chứng visual cho landmark sẽ đi cùng clip benchmark C khi có kịch bản tương tác thứ hai (Bói cá) để so hai loài trên cùng API.
- Không sửa `films/ca-cung-thu`, không đổi revision `archer-1.0`, không thêm dependency.

## Kết luận chuyển giao

**Adopt** vào runtime v1.5 dưới dạng API mới. Không thay thế phép tính cũ; `archerMouth` vẫn là nguồn và được đối chiếu. Bước tiếp theo của CP2: PoC 02 — IK hai xương + toe curl cho đậu cành, dùng chính landmark API này làm target.
