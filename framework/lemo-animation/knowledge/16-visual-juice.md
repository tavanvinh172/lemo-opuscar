# Thẻ 16 · Visual juice và event-driven VFX

## Vấn đề

Hiệu ứng dễ trở thành trang trí: xuất hiện không gắn hành động, che caption, che lỗi hình hoặc làm phim không tái lập. Cần một lớp chọn hiệu ứng theo nghĩa, có ngân sách, kiểm được bằng frame và không thay engine nước/3D hiện có.

## API và module

| Nhu cầu | Dùng gì | Ở đâu |
| --- | --- | --- |
| Chọn preset theo nghĩa | `effects`, `getEffect`, `searchEffects`, `effectCatalog` | `runtime/vfx/catalog.mjs`, `runtime/vfx/catalog.json` |
| Lấy mẫu theo frame | `sampleEffect` | `runtime/vfx/presets.mjs` |
| Chọn cường độ | `resolveVisualEnergy`, `visualEnergyProfiles` | `runtime/vfx/energy.mjs` |
| Ghép hiệu ứng theo event | `recipes`, `resolveRecipes` | `runtime/vfx/recipes.mjs` |
| Kiểm trước render | `checkVfxPlan` | `runtime/qa/vfx-gate.mjs` |
| Vẽ lớp 2D | `EffectLayer`, `EffectStage` | `runtime/vfx/effects.jsx` |
| Xem/gallery | `EffectGallery`, `EffectDetail` | `examples/vfx-gallery/root.jsx` |
| A/B capability | B01–B06 | `benchmark/vfx-juice/` |
| Tái sử dụng loài khác | P01/P02 | `benchmark/vfx-juice/portability.mjs` |
| Silent Story A/B | `SilentCompare` | `benchmark/vfx-juice/SILENT-STORY.md` |

Toolkit nhập trực tiếp từ `runtime/vfx/*` và `runtime/qa/vfx-gate.mjs`; không export qua
`runtime/index.jsx` để thêm năng lực mới mà không làm stale production lock của phim cũ.
Chữ ký: [API.md](../API.md#visual-juice-và-event-driven-vfx). Quy trình: [effect-director](../skills/effect-director/SKILL.md).

## Ví dụ chạy được

- Gallery: `node node_modules/@remotion/cli/remotion-cli.js studio examples/vfx-gallery/root.jsx`
- A/B: `npm run benchmark:vfx`
- Tái sử dụng corn-snake/chameleon: `npm run benchmark:vfx:portability`
- Composition A/B và Silent Story: `examples/vfx-juice/root.jsx`
- Effect Plan mẫu và bảng nghĩa → recipe: [SKILL.md](../skills/effect-director/SKILL.md)

## Test bảo vệ

`tests/vfx-toolkit.test.mjs` (12 test):

- catalog đủ 24 ID bắt buộc, 8 category, search và JSON parity;
- mọi preset hữu hạn, tất định, đúng pre/post-life;
- seed/profile/durationScale đổi đúng, energy clamp và giới hạn instance;
- recipe chỉ chạy từ event có kiểu, delay/style/toggle/audio đúng;
- gate bắt event thiếu, sai vị trí, che caption/vùng bảo vệ, safe area, lặp, nhấp nháy,
  lingering, style và mask lỗi motion;
- recipe `growth` không nhân đôi effect với `time-passage`;
- cùng recipe/sampler chạy được trên corn-snake và panther-chameleon;
- SVG không NaN; random access, reversed seek và `Promise.all` khớp; không đọc `Math.random`/`Date.now`.

## Lỗi thường gặp

- **Dùng timestamp làm trigger.** `resolveRecipes` từ chối event thiếu `type`; hãy gắn nghĩa (`land`, `water-entry`, `success`…).
- **Đặt effect ở giữa khung vì đẹp.** Gate báo `wrong-position`; vị trí phải lấy từ contact/landmark hoặc `at` của event.
- **Bật mọi component.** Tắt `CameraShake` hoặc chỉ giữ `WaterRipple` bằng `onlyEffects`; tắt component không được đổi seed của phần còn lại.
- **Dùng `natural` rồi thắc mắc thiếu icon.** Style filter loại `Exclamation`, `QuestionMark`…; đổi profile nếu nghĩa cho phép, đừng tắt `strictStyle` trong production.
- **Che caption bằng trail.** Cho `direction` ngược chiều caption hoặc giảm `MotionTrail`; gate `caption-occlusion` là chặn cuối.
- **Effect lặp hoặc nhấp nháy.** Một event không nên sinh hai instance cùng effect; gate báo `duplicate-effect`/`flicker`.
- **Quên safe area.** Truyền `safeArea` và `protectedRegions` của viewport; effect chạm vùng an toàn hoặc nhãn sẽ bị chặn.
- **Dùng VFX để che hình sai.** Gate `vfx-masks-geometry`/`vfx-teleport` buộc sửa animation gốc, không tắt hiệu ứng.
- **Đọc clock trong sampler.** Mọi thứ phải là hàm của `age`/`frame` và seed; nếu không, seek và render song song sẽ lệch.

## Nguồn và license

Toolkit là mã gốc Lemo. Nghiên cứu three.quarks (MIT), EffekseerForWeb (MIT), motion-canvas (MIT), lottie-web (MIT), sunjiali/motion-primitives (MIT), Pixerate/flair (MIT), opus-motion-library (MIT), oxinosa/juicee (MIT), Game Feel Flow (MIT), ibelick/motion-primitives (MIT, bị loại cho phim), sochen.dev/motion (không công bố license, chỉ học cơ chế), game-juice (MIT), MMFeedbacks (CC BY-NC, bị loại). Không copy mã, không thêm dependency, không thêm asset. Chi tiết: [OPEN-SOURCE-VFX-RESEARCH.md](../benchmark/capability-research/OPEN-SOURCE-VFX-RESEARCH.md) và [license manifest](../benchmark/capability-research/VFX-LICENSE-MANIFEST.json).
