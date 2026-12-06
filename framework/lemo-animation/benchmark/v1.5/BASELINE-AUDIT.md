# EXT-01 · Baseline Audit v1.4

Ngày audit: 2026-12-06. Phạm vi: toàn bộ mã nguồn Lemo Animation Framework v1.4 trên nhánh `experiment/vt-remotion-three`. Không sửa mã trong bước này.

## 1. Hồ sơ khóa baseline

| Trường | Giá trị |
| --- | --- |
| Repository | `lemo-opuscar` |
| Nhánh | `experiment/vt-remotion-three` |
| Commit SHA | `7eb089654bde99c35829150b1f452f62e312c319` |
| Commit | `Release Lemo Animation Framework v1.4 and production test 003` |
| Trạng thái cây làm việc | Sạch (`git status` rỗng) |
| Framework version | `1.4.0` |
| Pipeline | Remotion `4.0.543`, Three.js `^0.183.0`, R3F `^9.0.0`, React `^19.0.0` |
| Máy đo | Apple M5, 10 lõi (4P + 6E), macOS 26.5.1 (Darwin 25.5.0) |
| Chromium (theo bằng chứng v1.4) | `158.0.8127.36`, ANGLE Metal |
| Baseline phim | Production Test 003 · `films/ca-cung-thu` |
| Test suite | `npm test` → **18/18 pass**, 264 ms |

Đây là mốc so sánh. Mọi thay đổi v1.5 phải giữ được khả năng tái tạo các phim đã khóa (Cam – Hải quỳ, Lá – Hai hướng nhìn, Cá Cung, các pilot Mơ/Cam/Lá/Kẹp) theo quy trình regression hiện có.

## 2. Kiểm kê mã nguồn liên quan

| Khu vực | Tệp chính | Vai trò |
| --- | --- | --- |
| Nhân vật Cá Cung | `runtime/characters/archerfish/{model,behaviors,actor}.mjs/jsx` (85 + 25 + 55 dòng) | Thân quét tiết diện, biến dạng theo sóng dọc, vây riêng, rig miệng, sáu hành vi |
| Nhân vật Ruồi Lá | `runtime/characters/leaf-fly/{model,behaviors,actor}` | Cánh, chân, năm hành vi, rơi có trọng lực |
| Tương tác | `runtime/interaction/acting.mjs` (36 dòng) | `actionPhase`, `fallAt`, `evaluateContact`, `avoidPoint`, `aimPitch` |
| Môi trường production | `runtime/environments/production/{stage.jsx,assets.jsx,surfaces.mjs,layout.mjs}` (176 + 183 + 99 + 56) | Năm set, địa hình, đá, gỗ, lá instanced, san hô, hải quỳ, mặt nước, hạt |
| Art kit | `runtime/art/{materials,outline,surface,lighting,presets,showcase}` | Cel paint 2–4 dải, hull ink, matte fiber có fade theo pixel, 8 preset sáng |
| Film runtime | `runtime/film/{film.jsx,schedule.mjs,profiles,graphics,visual-explanation}` | `FilmComposition`, cue kề nhau, camera theo scene, chữ, lớp giải thích, clean mode |
| Camera | `runtime/cameras.mjs` (76 dòng) | 14 kiểu máy + `composeView` + `frameCamera` theo profile |
| QA | `runtime/qa/{geometry,visual-review,spec,frame-evidence}.mjs` | Đo hình học, taxonomy 13 lỗi, gate bằng chứng |
| Phim 003 | `films/ca-cung-thu/{timeline.mjs,root.jsx,geometry.mjs,production.json}` | Nhịp tám shot, diễn xuất cá–ruồi, VFX nước, QA |
| Render/khóa | `tools/{render-evidence,render-v14,production-lock,validate-production}.mjs` | SHA trực tiếp/tuần tự/song song, production lock, fingerprint |

Tổng mã runtime production (không tính asset GLB) khoảng 1.900 dòng — đủ gọn để nâng cấp có kiểm soát.

## 3. Vì sao Cá Cung có animation tốt hơn các phim trước

1. **Một nguồn thời gian duy nhất.** `choreography()` trong `films/ca-cung-thu/timeline.mjs:23` tính vị trí cá, ruồi, lá, tia, gợn, nhịp hành vi, yaw và cả camera từ cùng `time`. Không có state tích lũy giữa các frame, nên seek và render song song cho kết quả giống nhau.
2. **Landmark dùng chung thay vì toạ độ rời.** `mouthLandmark` (`model.mjs:15`) → `archerMouth()` (`behaviors.mjs:6`) → điểm phát tia, điểm đón mồi và lớp đồ họa. QA ghi sai khác gốc tia với miệng dưới `10⁻¹²` đơn vị.
3. **Chuỗi diễn xuất có pha rõ ràng.** `actionPhase()` (`acting.mjs:18`) tách anticipation / action / reaction / recovery; timeline đặt mốc `releaseAt=25.15`, `impactAt=27.15`, `waterAt=33.42`, `catchAt=35.58` và dùng cùng các mốc cho cá, ruồi, lá, tia, gợn nước và phụ đề.
4. **Biến dạng liên tục khóa theo hành vi.** `archerDeform()` (`model.mjs:47`) phồng thân và uốn đuôi bằng sóng `sin(phase + 0.86x)`; `phase = t*9.4`, biên độ theo `effort`, nhịp thở theo `breath`. Đuôi, vây lưng, vây hậu môn và vây ngực lệch pha có chủ đích — đây là secondary motion, không phải dao động ngẫu nhiên.
5. **Chuyển hành vi bằng nội suy tham số.** Sáu cue của cá (`timeline.mjs:70`) có `blendIn` 18–20 frame; `resolveActors()` (`schedule.mjs`) nội suy `transition` và truyền vào pose, nên đổi hành vi không giật.
6. **Ngôn ngữ tạo hình riêng theo loài.** Cel paint 2–4 dải + hull ink + matte fiber (`surface.jsx`), bảng màu Cá Cung (bụng sáng, lưng xanh bạc, dải tối, vây hổ phách) tách khỏi Cam/Mơ/Lá/Kẹp.
7. **Môi trường phân lớp có neo.** Set `mangrove-tide` dùng `heightAt`, `anchors.water`, rễ, tán, gỗ, đá, `TideSurface`, `DriftParticles` với seed; đường nhìn và vùng hành động được chốt bằng anchor.
8. **Camera có mục đích.** Tám shot (`timeline.mjs:83`) đều ghi `purpose`; `resolveCamera()` tính `horizontalSpan`, `composeView` giữ chủ thể trong safe area Shorts. Cắt lớp ở 24 s làm lộ đúng đường tia.
9. **Giải thích bằng hình gắn landmark.** `makeProjection` chiếu miệng cá và ruồi lên lớp 2D; `GuideLine`, `SectionPlane`, `TargetHighlight`, `BeatStrip` bám đúng điểm 3D.
10. **Clean mode và QA độc lập.** `Film` tắt chữ/đồ họa/âm thanh khi `clean` (`film.jsx:42–48`), cho phép xem diễn xuất thuần. QA đo hình học, tiếp xúc, SHA 12/12 mốc giữa direct/sequential/parallel và khóa nguồn.

**Vì sao nhìn “mượt” dù 24 fps:** chuyển động là hàm giải tích C¹ (`smooth`, sin pha khóa), easing theo tiến trình cue, secondary motion lệch pha; đoạn mở đầu còn được làm chậm có chủ đích (`t = time<3 ? 26.94+time*1.35 : time`). Không có physics step hay jitter frame-to-frame. Độ mượt đến từ thiết kế nhịp và pha, không từ FPS hay tốc độ render.

## 4. Yếu tố người dùng thích, quy về mã

| Người dùng thích | Cơ chế chịu trách nhiệm |
| --- | --- |
| Tạo hình tốt | Silhouette quét tiết diện + 4 dải màu + hull ink + mắt 4 lớp |
| Animation đẹp, mượt | Sóng thân–đuôi liên tục, vây lệch pha, chuyển hành vi có blend |
| Chuyển động thân và vây tự nhiên | `tailFlex` + vây xoay theo `pose.phase` với hệ số riêng |
| Tương tác cá–ruồi–lá–nước | Một `choreography` lái tất cả, landmark chung, `actionPhase` dùng chung |

Đây là **feedback mỹ thuật tích cực cho revision `ca-cung-thu-1.0`**, không phải Human Art Approval cho framework hoặc các revision khác.

## 5. Giới hạn hiện tại của mã nguồn

### P0 — chặn mục tiêu v1.5

1. **VFX nước là primitive, không tái dùng.** Tia = 9 đoạn trụ rời (`root.jsx:11–20`, `Spray` tại `:22`), đầu tia là cầu, giọt va chạm là 9 cầu, gợn là 3 `ringGeometry` (`:46`). Không có đường cong liên tục, không tách giọt dọc quỹ đạo, không splash sheet, không caustic/khúc xạ. Toàn bộ nằm trong phim, không có module `runtime/vfx`.
2. **Không có landmark API công khai.** `archerMouth` nằm trong module riêng của Cá Cung; phim import trực tiếp (`timeline.mjs:3`). Nhân vật khác không cung cấp mouth/eye/head/foot/claw/tail/attachment theo hợp đồng chung. QA tiếp xúc phải biết trước proxy của từng loài.
3. **Không có IK hay foot placement tổng quát.** Lá tự giải chân trên cành trong behavior của nó; không có API chung cho bám địa hình, gait, contact. Benchmark B (động vật bốn chân) hiện không thể làm sạch.
4. **Không có hệ tương tác tái sử dụng.** Chuỗi aim → projectile → impact → fall → catch nằm trong `timeline.mjs` của phim. `acting.mjs` chỉ có hàm vô hướng; thiếu actor–actor, actor–prop, attachment, avoid theo hình học.
5. **Blending hành vi chỉ là cross-fade tham số.** Không có clip blending, duration warping hay layer trên/dưới (ví dụ thân bơi + đầu ngắm + miệng bắn độc lập).

### P1 — giới hạn chất lượng

6. **Biến dạng thân một chiều.** Chỉ uốn dọc và phồng; không có uốn ngang khi chuyển hướng, không có xoắn thân, không mô hình hóa mô mềm.
7. **Đuôi–vây–thân chưa có mô hình phối hợp.** Biên độ là hằng số nhân `effort`; chưa có quán tính, follow-through theo gia tốc, hay pha phụ thuộc tốc độ bơi.
8. **Môi trường thiếu chiều sâu quang học.** Không có AO/contact shadow ngoài `ProjectedShadow`, không có caustic dưới nước, không postprocessing (bloom/DOF/grade), không LOD; cây/cỏ đã instanced nhưng không có biến thể theo khoảng cách.
9. **Không có ngân sách hiệu năng trong repo.** Chỉ có thời gian render thực tế trong QA phim; chưa có budget tam giác/draw call/bundle cho từng benchmark.
10. **Đo lường “mượt” chưa có test cơ học.** Có test hình học và tiếp xúc, nhưng chưa có test liên tục vị trí/vận tốc qua chuyển hành vi (C0/C1) hay kiểm tra pha bộ phận.

## 6. Phần viết riêng trong phim, cần tổng quát hóa

| Mã trong phim | Ứng viên framework | Ghi chú |
| --- | --- | --- |
| `Spray`, `StreamSegment` (`root.jsx:11–44`) | `WaterJet` + `ImpactBurst` + `RippleSet` | API tham số: start, end, curve, width, life, seed; deterministic theo `time` |
| `LandingRipple` (`root.jsx:46`) | `SurfaceRipple` shader/geometry dùng chung | Gắn anchor mặt nước |
| `HabitatAction` lá + tia + gợn (`root.jsx:60`) | Props theo set hoặc module `films` | Giữ vị trí lá thuộc phim |
| `ScienceLayer` (`root.jsx:70`) | Đã dùng `makeProjection`; chỉ cần mẫu hoá | Không đưa nội dung phim vào runtime |
| `jetPoint` (`timeline.mjs:17`) | `curvedPath`/`ballisticPath` helpers | Có sway, có thể thêm gravity |
| `choreography` + `fishCues`/`flyCues` | `InteractionSequence` (landmark-driven) | Tách khỏi timeline phim |
| `archerMouth` | `landmarks(id)` public API | Mỗi loài khai báo tập landmark |

## 7. Ứng viên tổng quát hóa, xếp theo tác động

1. **Landmark & Attachment API** — mở khoá Benchmark C và mọi tương tác actor–actor/prop.
2. **VFX nước có tham số** — nâng trực tiếp baseline người dùng thích, chi phí render thấp.
3. **Interaction Sequence** — chuẩn hóa anticipation → action → impact → recovery, projectile, catch.
4. **Locomotion solver** — IK chân, contact, gait cho động vật bốn chân/chim.
5. **Body deformation nâng cao** — uốn ngang, xoắn, follow-through theo vận tốc.
6. **Environment depth kit** — contact shadow, caustic, fog/grade, biến thể instancing.
7. **Benchmark harness** — trước/sau, cùng camera/ánh sáng/thời lượng, budget hiệu năng.

## 8. Kỹ thuật cần học từ bên ngoài (ánh xạ vào hạn chế)

| Hạn chế | Nguồn ưu tiên trong đề bài | Kỹ thuật cần đọc mã |
| --- | --- | --- |
| #2, #3 | `jsantell/THREE.IK`, `sketchpunklabs/ossos` | IK solver, bone chain, skinning, landmark |
| #5, #6 | `majidmanzarpour/threejs-procedural-animals`, `threejs-procedural-spider` | anatomy tham số, mesh blend, gait, locomotion |
| #1, #7 | `cortiz2894/stylized-components`, three.js examples | toon/outline, water shader, ripple, caustic, particles |
| #8 | `brunosimon/folio-2025`, `dgreenheck/ez-tree`, `THREE.Terrain` | art direction, lớp nền, scattered vegetation, terrain |
| Định tuyến thời gian | `remotion-dev/remotion`, `theatre-js/theatre`, `3b1b/manim` | frame-based evaluation, easing, sequencing |

Mỗi mục phải kèm commit, license, đường dẫn file và trạng thái kiểm chứng (đã đọc / đã chạy / đã PoC / chưa kiểm chứng) ở EXT-03–04 trước khi tích hợp.

## 9. Ràng buộc khi nâng cấp

- Không đổi hình/màu/chuyển động của Cá Cung, Cam, Mơ, Lá, Kẹp nếu không tạo revision mới.
- Giữ tính xác định: không `requestAnimationFrame`, `deltaTime`, state tích lũy, physics step hay GPU buffer phụ thuộc thời gian thực.
- Giữ 24 fps, profile Shorts/Standard/Showcase và API cũ.
- Không thêm dependency lớn (WebGPU, physics engine) nếu PoC không chứng minh lợi ích trong budget.
- Mọi tài sản ngoài phải qua kiểm tra license riêng và ghi attribution.

## 10. Kết luận

v1.4 có nền tảng đúng: một timeline giải tích, landmark nội bộ theo loài, hành vi có pha, môi trường seed và QA khóa nguồn. Khoảng cách lớn nhất để lên v1.5 không nằm ở renderer mà ở **ba lớp còn thiếu**: landmark/tương tác công khai, locomotion/IK tổng quát, và VFX nước có tham số. Ba lớp này là điều kiện để Benchmark A–G và Production Test 004 có ý nghĩa.

Checkpoint kế tiếp: EXT-02/03/04 — hồ sơ nghiên cứu nguồn ngoài có commit/license/đường dẫn, kèm ma trận chuyển giao và PoC đầu tiên (ưu tiên landmark + water jet theo thứ tự tác động).
