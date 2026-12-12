# VFX capability inventory

Rà ngày 2026-12-12 trên working tree sau commit `43228b0`. Phạm vi: runtime VFX, nước, hạt, camera, ActionCue, đồ họa giải thích, event sync, interaction, storytelling profile, memory và quality gate. Mục tiêu là giữ nguyên năng lực đang chạy, chỉ thêm lớp chọn hiệu ứng có kiểm soát; không thay engine particle 3D và không đổi API cũ.

## Năng lực đang có

| Năng lực | Module | Đang làm được | Giới hạn đã biết | Quyết định |
| --- | --- | --- | --- | --- |
| Nước 3D | [water.mjs](../../runtime/vfx/water.mjs), [splash.mjs](../../runtime/vfx/splash.mjs), [ripple.mjs](../../runtime/vfx/ripple.mjs), [surface.mjs](../../runtime/vfx/surface.mjs) | Tia nước, giọt ballistic, gợn theo sự kiện, vương miện, caustic; tất cả là hàm thuần theo tuổi/seed | Không phải solver chất lỏng; caustic là overlay cục bộ, không đọc depth buffer | Giữ làm nguồn nước chính xác cho cảnh 3D |
| Nước gắn tiếp xúc | [contact-effects.mjs](../../runtime/vfx/contact-effects.mjs), [water-contact.mjs](../../runtime/interaction/water-contact.mjs), [contact-water.jsx](../../runtime/vfx/contact-water.jsx) | Splash/ripple/bubble/caustic lấy từ event crossing đo được; camera light hòa theo cao độ | Event phải có `time`, `center`, `strength`; không tự suy ra tiếp xúc từ timestamp | Giữ; VFX toolkit chỉ thêm lớp biểu cảm, không thay contact |
| Hạt và trail 3D | [water.jsx](../../runtime/vfx/water.jsx), [splash.jsx](../../runtime/vfx/splash.jsx) | `DropletField`, `MotionTrail` dạng tube, `RippleRings` | Chưa có particle system tổng quát nhiều emitter | Không thêm dependency; dùng preset 2D cho biểu cảm, 3D cho vật lý nước |
| Camera | [cameras.mjs](../../runtime/cameras.mjs), [profiles.mjs](../../runtime/film/profiles.mjs) | Wide/medium/close, dolly, orbit, safe area | Chưa có gate riêng cho rung máy | Thêm rung vào sample và gate vị trí hiện có |
| Đồ họa giải thích | [visual-explanation.jsx](../../runtime/film/visual-explanation.jsx), [graphics.jsx](../../runtime/film/graphics.jsx) | Dimension, scale, comparison, time passage, flow, oxygen, cross-section | Chưa có preset chuyển động phổ quát cho callout | Dùng `CalloutReveal`, `MeasurePulse`; giữ API cũ |
| Cue và event sync | [action-cues.jsx](../../runtime/film/action-cues.jsx), [frame-cache.mjs](../../runtime/interaction/frame-cache.mjs) | `ActionCue`, `checkEventSync`, bake frame | Cue chữ chưa có kiểm che khuất tự động | Thêm `checkVfxPlan` cho event/effect/caption |
| Interaction | [acting.mjs](../../runtime/interaction/acting.mjs), [contact-event.mjs](../../runtime/interaction/contact-event.mjs), [entity-transition.mjs](../../runtime/interaction/entity-transition.mjs) | Contact có frame lẻ, chuyển owner, motion continuity | Không suy ra được tiếp xúc nếu thiếu hình học thật | VFX chỉ nhận event đã đo; không tự tạo contact |
| Storytelling | [lemo-storytelling](../../skills/lemo-storytelling/SKILL.md), [QUALITY-GATE](../../storytelling/QUALITY-GATE.md) | Câu hỏi, need stack, silent test, payoff | Chưa có bước bắt buộc lập Effect Plan | Thêm [effect-director](../../skills/effect-director/SKILL.md) |
| Memory và gate | [memory](../../memory/README.md), [QUALITY-ASSURANCE](../../QUALITY-ASSURANCE.md) | Trace, evidence hash, Technical/Agent/Human | Chưa có gate VFX | Thêm mục VFX Gate và evidence trong benchmark |

## Chồng lấn cần tránh

- `WaterRipple` (preset SVG) và `WaterRipples`/`ripple.mjs` (3D shader) cùng tên khái niệm. Preset chỉ dùng cho lớp biểu cảm 2D; cảnh có mặt nước thật dùng module 3D và `waterContactEffects`.
- `WaterSplash` (preset SVG) và `SplashCrown`/`splash.mjs` (3D). Không vẽ chồng cả hai ở cùng điểm chạm trong cùng một cảnh.
- `MotionTrail` (preset screen-space) và trail tube 3D trong `water.jsx`. Chọn một theo không gian của cảnh.
- `ActionCue`/`ExplanatoryGraphics` và `EffectLayer` có thể cùng vẽ chữ. Gate caption/occlusion phải chạy trên cả hai lớp.
- Bốn profile năng lượng không thay `ProductionProfile`. Profile phim quyết định camera/ánh sáng; profile VFX chỉ quyết định cường độ hiệu ứng.

## Toolkit mới

| Thành phần | File | Hợp đồng |
| --- | --- | --- |
| Effect Registry | [catalog.mjs](../../runtime/vfx/catalog.mjs) | 26 preset, 24 ID bắt buộc, 8 category; metadata tag/event/duration/intensity/seed/style/space/anchor/resource/license/example |
| Semantic catalog | [catalog.json](../../runtime/vfx/catalog.json), [build-vfx-catalog.mjs](../../tools/build-vfx-catalog.mjs) | JSON tìm được theo từ khóa/category/event/style; test parity với runtime |
| Preset sampler | [presets.mjs](../../runtime/vfx/presets.mjs) | `sampleEffect` thuần theo `age`/`frame`, seed, profile, intensity, durationScale; không đọc clock |
| Visual Energy | [energy.mjs](../../runtime/vfx/energy.mjs) | `natural`, `educational`, `playful-toon`, `comic`; clamp và giới hạn số event/effect |
| Event recipes | [recipes.mjs](../../runtime/vfx/recipes.mjs) | 12 recipe; trigger theo nghĩa; delay; style filter; tắt từng component; audio tùy chọn |
| VFX Gate | [vfx-gate.mjs](../../runtime/qa/vfx-gate.mjs) | Event khớp, đúng vị trí, không che caption/vùng bảo vệ, safe area, không lặp/nhấp nháy, không lingering, không mask lỗi hình/teleport |
| SVG renderer | [effects.jsx](../../runtime/vfx/effects.jsx) | `EffectLayer`, `EffectStage`; không đọc clock; seek/random access ổn định |
| Gallery | [examples/vfx-gallery/root.jsx](../../examples/vfx-gallery/root.jsx) | 26 tile live preview; detail có mô tả, use case, profile, seed/duration/intensity/color, recipe và code |
| A/B juice | [examples/vfx-juice/root.jsx](../../examples/vfx-juice/root.jsx) | Sáu hàng B01–B06, A chỉ timing, B cùng event + recipe |
| Benchmark | [benchmark/vfx-juice](../vfx-juice/README.md) | A/B tự động, frame hash, gate, performance; kết quả trong `results.json` |
| Portability | [portability.mjs](../vfx-juice/portability.mjs) | Cùng recipe/sampler trên corn-snake và panther-chameleon; gate + hash trong `portability.json` |
| Silent Story | [SILENT-STORY.md](../vfx-juice/SILENT-STORY.md) | Contact sheet A/B không chữ/tiếng tại frame cao điểm; kết luận đọc hình từng case |

## Biên giới kỹ thuật

- Preset 2D không thay thế hình học 3D. Nếu hình hoặc contact sai, VFX không được che; gate trả `vfx-masks-geometry` khi có motion issue tại cùng frame.
- Không có `Math.random`, `Date.now` hay `requestAnimationFrame` trong sampling. `sampleEffect` chỉ nhận tuổi/frame/seed.
- Không copy mã upstream và không thêm dependency. Registry, sampler, recipe và gate là mã gốc của Lemo.
- Không commit video preview. Gallery dùng Remotion Studio; ảnh kiểm tra cục bộ nằm ngoài repo.
- Audio chỉ trả cue (`audioCues`), không tự phát. Có thể tắt toàn bộ hoặc theo event bằng `audio:false`.

## Khoảng trống còn lại

- Chưa có CLI riêng cho Effect Plan; hiện gọi `checkVfxPlan` trong test/benchmark.
- Chưa đo chi phí GPU của cả 26 preset; chi phí render clip thật B01–B06 đã có nhưng là wall time CLI, không tách SVG/Three.
- Chưa có study người xem cho gu thẩm mỹ; A/B chứng minh khả năng và tính tất định, không chứng minh "hay hơn".
- Chưa có preset 3D particle tổng quát; nếu cần lửa/khói khối lớn phải đánh giá ba.quarks hoặc tự viết module 3D riêng.
- Chưa có kiểm âm thanh tự động cho cue; Foley vẫn theo quy trình production hiện hành.

## Bằng chứng

- `npm test`: 127 pass, gồm bộ VFX toolkit (catalog, parity, sampler, energy, recipe toggle, phases, camera delta, gate mở rộng, SVG, random access, no-clock, portability).
- `npm run benchmark:vfx`: 6 case, 33 effect B (gồm 2 camera cue), determinism pass, gate pass, 21–23 ms resolve + gate.
- `npm run benchmark:vfx:portability`: P01 corn-snake và P02 panther-chameleon, gate pass, hash ổn định, 7,5–7,7 ms.
- Clip thật B01–B06: 12 clip A/B cùng 6 bản `Silent` tại 1080×1920/24 fps trong `films/ca-koi-ra-be/out/vfx-shorts/`; gate, seek, camera delta và chi phí render có trong `gate.json`, `verification.json`, `render-cost.json` (ngoài Git).
- [Silent Story Test](../vfx-juice/SILENT-STORY.md): xem clip `Silent` 1×, không chữ/tiếng; B03/B04/B06 đọc contact tốt hơn, B02/B05 cần xem clip.
- Gallery, A/B và contact sheet đã render still bằng Remotion/Chromium tại chỗ; không lưu ảnh/video trong Git.
