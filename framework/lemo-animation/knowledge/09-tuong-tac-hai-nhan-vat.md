# Thẻ 09 · Tương tác hai nhân vật

## Vấn đề

Một nhân vật tác động lên nhân vật hoặc vật khác phải đi đủ bốn nhịp: chuẩn bị → hành động → phản ứng → hồi phục. Điểm tiếp xúc phải lấy từ landmark của model, không tự tính lại trong phim, và toàn bộ chuỗi phải là hàm thuần theo frame.

## API và module

| Nhu cầu | Dùng gì | Ở đâu |
| --- | --- | --- |
| Bốn nhịp | `actionPhase(time,{anticipate,action,impact,recover,end})` → `{anticipation,action,reaction,recovery}` | `runtime/interaction/acting.mjs` |
| Tương tác đóng gói | `defineInteraction({origin,target,path,beats,tolerance,events})` → `{beats,events,at,atFrame}` | `runtime/interaction/sequence.mjs` |
| Tiếp xúc | `evaluateContact(origin,target,{tolerance})` → `{separation,touching}` | `runtime/interaction/acting.mjs` |
| Đường đi và rơi | `pointBetween`, `aimPitch`, `fallAt`, `avoidPoint`, `distanceBetween` | `runtime/interaction/acting.mjs` |
| Landmark | `defineLandmarks`, `toWorld`, `rotatePoint`, `poseTransform` | `runtime/interaction/landmarks.mjs` |
| Lịch cue | `activeCue`, `validateSchedule`, `resolveActors` | `runtime/film/schedule.mjs` |

`at(time, context)` trả `{time, phase, origin, target, tip, contact, fired}`. `tip` bám `origin` sống trước khi phóng; khi `action` đạt 1, `tip` trùng `target`. `fired` là danh sách tích lũy các sự kiện đã qua mốc beat.

## Ví dụ chạy được

- Phim 003: `films/ca-cung-thu/timeline.mjs` — `choreography({frame})` tính một lần các điểm chung (`fishPosition`, `fishMouth`, `flyPosition`, `tip`, `beat`) rồi đưa vào cả hai danh sách cue của cá và ruồi, với `blendIn` ở các cue chuyển hành vi. Phim nằm ngoài repo.
- [tests/multiple-actors.jsx](../tests/multiple-actors.jsx) — ba actor trong một cảnh, render qua `tools/regression-render.mjs`.

## Test bảo vệ

`tests/interaction.test.mjs`:

- landmark transform reproduces production mouth math without drift
- archer exposes a stable landmark vocabulary in body space
- catalog samples include landmarks only where the rig exposes them
- interaction resolves anticipation, contact and recovery on one timeline
- interaction follows a moving target only through its declared path

`tests/v1.4.test.mjs`:

- timed anticipation and avoidance retain shared contact anchors
- scene pose survives independent reorder, posed caudal fin, and cuts

## Lỗi thường gặp

- **Beats không tăng dần.** `actionPhase` ném `Unordered acting beat`. Thứ tự bắt buộc: `anticipate < action < impact < recover < end`, tính bằng giây.
- **`origin`/`target` không phải điểm hữu hạn.** Chúng phải là mảng ba số hữu hạn hoặc hàm `(time, context)` trả về ba số hữu hạn; `path` phải là hàm.
- **`tolerance` không dương, hoặc `events[].at` không phải tên beat.** Cả hai bị từ chối khi khai báo.
- **Mong `fired` tự tắt.** Nó là danh sách tích lũy: sự kiện đã qua mốc beat thì luôn có trong danh sách.
- **Hỏi landmark không có.** Tên chưa khai báo trả `undefined`; không tự bịa điểm.
- **Trộn tọa độ.** Landmark là tọa độ local của actor; dùng `toWorld` hoặc `poseTransform` khi cần tọa độ cảnh. Nếu scene bọc actor bằng transform riêng, tính target trong tọa độ của wrapper.
- **Giữ state giữa các frame.** Mọi hàm ở đây là hàm thuần; seek, render tuần tự và render song song phải khớp nhau.
- **`avoidPoint` với radius ≤ 0.** Hàm ném lỗi; nó đẩy điểm ra khỏi cầu cản chứ không dịch chuyển cả cảnh.
- **Trộn hai cách viết trong một cảnh.** Phim 003 dùng `actionPhase` trực tiếp (viết trước khi có `defineInteraction`); parity giữa hai cách đo ở PoC 01.

## Nguồn và license

Toàn bộ nhóm tương tác là **Lemo tự viết**; không có chuyển giao từ repo ngoài. `defineInteraction` là API v1.5 bọc cùng bốn nhịp của `actionPhase`. Bằng chứng: [PoC 01](../benchmark/v1.5/poc/01-landmarks/PROOF.md).

## Cá bị giữ bằng mỏ

Chọn một mốc trên mỏ đã theo đủ đầu và thân, và một mốc trên thân cá. `heldAnchor` trừ offset của điểm trên cá sau quay và scale để giữ điểm ngậm trong lúc đuôi quẫy. Cho đường bơi tự do kết thúc ở đúng tâm cá khi gắn. Dùng `heldReaction` cho một đợt quẫy mạnh giảm dần, nối phase ở mốc bắt và ở cú quẫy lại. Giảm `finEffort` dần để vây không vẫy đều trong cảnh bị giữ. Khi nuốt, trượt neo về gốc mỏ và giảm scale.

Quan sát góc ngang để đọc cá xoay quanh điểm giữ. Kiểm sai số của mốc đã transform trong suốt thời gian giữ và kiểm bước qua thời điểm gắn. Mốc trên thân cá là proxy. [Timeline](../../../films/boi-ca-directors-cut/timeline.mjs) · [Phép kiểm](../tests/directors-cut.test.mjs) · [Hình học 344 frame giữ mồi](../../../films/boi-ca-directors-cut/out/geometry-qa.json). Lemo tự viết.

### Giữ landmark khi đạo cụ có thứ tự Euler riêng

Truyền cùng `order` vào `heldAnchor(anchor, localPoint, {scale, rotation, order})` và phép biến đổi landmark của đạo cụ. Khi thiếu tham số, solver dùng thứ tự mặc định của `toWorld`; lệch thứ tự quay làm offset của điểm nắm sai dù vị trí neo đúng. `scale` trong API là một hệ số đồng nhất. Đo sai số bằng cách biến đổi lại chính landmark local trong cùng hệ tọa độ.

Hai phiên thử độc lập đã tái hiện lỗi, sửa và áp dụng lại trong bài toán thứ hai. Phép hồi quy giữ 180 mẫu qua XYZ, ZYX và YZX dưới ngưỡng sai số 1e-8. [Bằng chứng hai phiên](../benchmark/v1.6/experiment-c.json) · [Test](../tests/memory-learning.test.mjs).
