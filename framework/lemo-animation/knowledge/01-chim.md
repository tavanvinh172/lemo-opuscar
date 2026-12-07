# Thẻ 01 · Dựng một loài chim mới

## Vấn đề

Chim cần đầu – mỏ – cổ liền một khối, cánh gập xòe, và hai chân bám cành không trượt khi thân nhấp nhô. Nếu dựng bằng cách ghép khối, khớp mỏ và khớp cổ để lại nếp gấp; nếu viết hình học thủ công cho từng loài thì loài thứ hai phải viết lại từ đầu.

## API và module

| Nhu cầu | Dùng gì | Ở đâu |
| --- | --- | --- |
| Dựng hình | `model.mjs` (sọ – mỏ – cổ bằng SDF, thân/cánh/đuôi/chân tham số) | `runtime/characters/kingfisher/model.mjs` |
| Vẽ | `actor.jsx` (`PaintedSurface` + `useSpeciesFinish`) | `runtime/characters/kingfisher/actor.jsx` |
| Chuyển động | `behaviors.mjs` (`perch`, `bob`, `hover`, `dive`, `fly`, `beat`, `swallow`) | `runtime/characters/kingfisher/behaviors.mjs` |
| Điểm neo | `landmarks.mjs` (13 landmark) | `runtime/characters/kingfisher/landmarks.mjs` |
| Dùng từ phim | `Character`, `RuntimeCharacter`, `sampleCharacter('boi', …)`, `getCharacter('boi').landmarks`, `kingfisherLandmarks` | `runtime/index.jsx` |
| Khai báo revision | `boi-1.2` (`boi-model-1.0`, `boi-rig-1.0`, `boi-motion-1.2`, baseline `boi-1.1`), có `aliases` | `runtime/characters/revisions.json` |

Tham số hành vi và tên landmark: [API.md § Bói cá](../API.md). `sampleCharacter` trả `pose` và `landmarks`; `pose.spread` (0–1) gập/xòe cánh, `pose.flap` là góc xoay quanh vai.

## Ví dụ chạy được

- [examples/v1.5/kingfisher.jsx](../examples/v1.5/kingfisher.jsx) — Remotion 1080×1920, 24 fps, 192 frame: `perch` → `bob` → `hover` → `dive`, camera bám landmark `body`. Ảnh bằng chứng ở `examples/v1.5/out/`.
- [examples/v1.5/kingfisher-landmarks.mjs](../examples/v1.5/kingfisher-landmarks.mjs) — chạy bằng Node, đo chiều dài thân, mỏ và khoảng cách hai chân từ landmark công khai.
- `fly`, `beat`, `swallow` và tính liền mạch ở ranh giới hành vi chưa có ví dụ chạy được hay ảnh nào; bằng chứng hiện là test.

## Test bảo vệ

`tests/kingfisher.test.mjs` (14 test):

- Bói is registered with its own model, rig and behavior revisions
- Bói builds the same bird twice inside the triangle budget
- Bói stands along the perch axis and keeps its feet planted while the body moves
- Bói samples deterministically and moves continuously inside each mode
- Bói flaps at a rate a 24 fps film can show
- Bói wings open and fold as a pure function of spread
- Bói tucks its feet in the air instead of gripping
- the kingfisher example measures the bird through public landmarks
- the registry tool finds Bói by its Vietnamese common name
- Bói leaves the perch and regrips it without a jump between cues
- Bói keeps the air poses it had before the perch continuity was added
- Bói beats the fish against the perch and swallows it head first
- the new Bói modes move continuously inside one cue
- Bói aims its bill with gaze and keeps the aim across the cue boundaries

## Lỗi thường gặp

- **Dò registry bằng tên tiếng Việt trả rỗng.** Công cụ dò id, tên, tên khoa học và `aliases`. Tên "Bói" không khớp "bói cá", nên phải khai báo `aliases` trong `revisions.json`. Hiện chỉ `boi` có aliases.
- **Cành render gần như đen.** Màu mặc định `#977052` của `Branch` nhân với vệt vỏ 0,55 dưới cel shading thành thanh tối. Truyền màu sáng hơn, ví dụ `#b88c62`.
- **Vỗ cánh theo nhịp thật (~10 Hz) không hiện được ở 24 fps.** Dùng 4 Hz (6 frame mỗi chu kỳ) và giữ tối thiểu 4 frame mỗi chu kỳ; test chặn điều này.
- **Đổi `material.side` mà không đặt lại `needsUpdate`.** Cánh là tấm hai mặt (`DoubleSide`).
- **Đếm tam giác thiếu.** Tổng 40.812 tam giác gồm cả hai cánh và hai chân; phần đối xứng phải tính hai lần.
- **Dựng lại đầu mỗi frame.** Đầu SDF dựng ~184 ms, phải dựng một lần khi mount.
- **Kỳ vọng viền mực ở cánh và đuôi.** Hai phần này chỉ có sơn.
- **Cánh ở góc ngang khi hover trông như dải chuyển màu mềm teal → cam.** Đây là giới hạn đã ghi, không phải lỗi mới.
- **Cắt giữa `perch` và `dive` làm chân nhảy khỏi cành.** Truyền `perch` và `perchAxis` cho `dive` (và cho `fly` khi đáp) cùng `params.clock` là đồng hồ cảnh; khi đó pose ở đầu `dive` và cuối `fly` trùng đúng pose `perch`. Test chặn điều này.
- **Truyền `perch` cho `dive` mong pose cũ.** Không truyền `perch` thì `dive` và `hover` cho pose y hệt `boi-motion-1.0`; có `perch` thì chân rời cành dần trong `release`.
- **Nghiêng thân quá tay làm bàn chân rời cành.** Chân chỉ với được 0,29 đơn vị và pose mặc định đã dùng gần hết tầm đó. `lean` trên ~0,25 kéo hông ra xa; `settle` dời thân về phía bàn chân nên bàn chân không trượt, nhưng thân sẽ hạ xuống. Đo bằng `legSolution(...).clamped` khi dựng cảnh.
- **Truyền `gaze` cho `perch` mà quên `dive` và `fly`.** Khi cắt `perch` → `dive` → `fly` → `perch`, `gaze` phải đi cùng `perch`, `perchAxis` và `clock`; nếu không, đầu chim nhả góc ở đúng frame cắt. `gaze` mặc định 0 nên bỏ qua nó vẫn cho pose `boi-motion-1.1`.
- **Mong `target` của `beat` đưa mỏ tới đúng điểm.** `target` chỉ giải độ cao của mỏ; vị trí ngang do `lean` quyết định (mỏ luôn cách thân ~1,06 đơn vị về phía trước), nên cành phải chạy dọc trục ngắm của chim thì mỏ mới ở trên cành.

## Mẫu lông v1.5.1

Ưu tiên thử ba hình ở cùng camera và ánh sáng. Đăng ký `boi-art` qua API, source `art-model.mjs` cho SDF đầu, `feathers.mjs` cho hàng lông, `recovery-pose.mjs` và `art-feet.mjs` cho chân. Cạnh trong của lông phủ vai phải đi vào thân trong các tư thế; gốc và ngọn vane giữ bề rộng hữu hạn. Dùng `follow` tính cùng frame để trễ đầu lông ở phần ngoài. Khi bám, chiếu gốc thân vào giao hai vùng với của hông và kiểm cả hai chân. Dùng lại buffer nếu topology giữa hai frame giữ nguyên.

Đừng dùng số mặt để kết luận silhouette. Chạy `tests/art-recovery.test.mjs` rồi xem mẫu xòe và clip sạch. [Audit kỹ thuật A04](../benchmark/v1.5.1/AUDIT.md) · [Ví dụ render](../../../films/boi-ca-recovery/README.md).

## Nguồn và license

| Kỹ thuật | Nguồn | License | Trạng thái |
| --- | --- | --- | --- |
| Khai báo bộ xương chim theo spec (A01) | threejs-procedural-animals, `c95ae493` | MIT | Adapt; đạt một phần ở PoC 12 |
| SDF sculpt + Surface Nets (A02) | threejs-procedural-animals, `c95ae493` | MIT | Reimplement trong `runtime/sdf.mjs` |
| Wing FK, cánh gập/xòe (A04) | threejs-procedural-animals, `c95ae493` | MIT | Reimplement trong `kingfisher/model.mjs` |
| Leg IK + toe curl (A05) | threejs-procedural-animals, `c95ae493` | MIT | Reimplement trong `interaction/ik.mjs` |

Bói là tài sản gốc của framework, không sao chép thiết kế nhân vật của repo nào. Hành vi tương tác (`fly`, `beat`, `swallow`, `gaze`) mới có bằng chứng là test; chưa dùng trong phim nào và chưa có Human Art Approval. Bằng chứng cho `boi-1.0`: [PoC 12](../benchmark/v1.5/poc/12-rig/PROOF.md), [render.json](../benchmark/v1.5/lab/kingfisher-rig/render.json); bằng chứng cho `boi-1.1` và `boi-1.2` là 5 test nêu trên.

Kiểm lại 2026-12-07: `runtime/index.jsx` và `runtime/characters/revisions.json` đổi khi đăng ký ếch cây. Kỹ thuật của thẻ không đổi; `npm test` đạt 95/95.

## Cú vòng và đáp cành của Bói

Dùng `motionCurve` cho quỹ đạo có đạo hàm. Dùng vận tốc ngang và heading guide liên tục để điều khiển yaw. `flightHeading` giảm quyền điều khiển của vận tốc khi gần đứng yên và đo độ đổi hướng hai phía để tạo bank. `flightStance` tách thời điểm đặt trái/phải, giữ target tại cành khi tải đã chuyển xuống chân và cuộn ngón sau khi đặt.

`flightWings` lấy chênh lệch giữa phase tại vai và phase trễ ở thân lông. Lông thứ cấp trễ 22 ms, sơ cấp 65 ms. Flex tăng theo bình phương khoảng cách từ chân lông và tắt ở dáng gập. Dùng trạng thái tuyệt đối theo thời gian để seek hoặc render song song. Tính lại bounding sphere sau biến dạng khi chọn chế độ Director’s Cut. Three dùng tâm đó để sắp thứ tự mesh opaque, kể cả khi đã tắt frustum culling. Lỗi ở frame 575 xuất hiện tại mép chân khi một render worker đi đến pose từ frame trước.

[Treatment và timeline](../../../films/boi-ca-directors-cut/TREATMENT.md) · [Kiểm reach, pose và bounding sphere](../tests/directors-cut.test.mjs) · [Hình học](../../../films/boi-ca-directors-cut/out/geometry-qa.json). Lemo tự viết.
