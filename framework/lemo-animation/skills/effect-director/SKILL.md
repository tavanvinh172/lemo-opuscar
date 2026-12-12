---
name: effect-director
description: Plan, review, and validate event-driven visual effects for Lemo Animation films. Use during storyboard or animatic to map story meaning to effect recipes, choose a visual-energy profile, declare an Effect Plan, and run the VFX gate before animation or final render.
---

# Effect Director

Hiệu ứng chỉ có giá trị khi khán giả hiểu **vì sao nó xuất hiện**. Skill này buộc lập Effect Plan trước khi animate, chọn preset từ registry thay vì viết particle code, và chỉ cho qua khi event, vị trí, caption và chuyển động khớp nhau.

## Khi nào dùng

- Sau khi đã có treatment/storyboard hoặc animatic, trước khi dựng animation cuối.
- Khi thêm, bớt hoặc sửa một nhịp có va chạm, rơi, nước, hoàn thành, thất bại, bất ngờ, xây dựng hoặc payoff.
- Khi review một cảnh có hiệu ứng nhưng không giải thích được nó gắn với hành động nào.
- Khi model yếu cần chọn hiệu ứng theo nghĩa thay vì tự viết chuyển động/hạt.

Không dùng để thay storytelling. Nếu nhịp không có thông tin mới hoặc không có hành động, sửa kịch bản trước.

## Quy trình

1. **Đọc nhịp.** Lấy từ Story Specification hoặc storyboard: câu hỏi, hành động, tiếp xúc, phản ứng, kết quả. Mỗi hiệu ứng phải trả lời "nó xảy ra vì cái gì?".
2. **Ghi event có nghĩa.** Mỗi event có `id`, `type`, `frame`, `at` (toạ độ màn hình hoặc world theo layer), `source` (beat/scene ID). Không dùng frame đơn lẻ làm trigger. Với va chạm, lấy frame đo từ scene (`measureContact`, `stage.waterEvents`, tool tip) và khai báo `phases`:
   - `approach` ≤ `frame`: trail, chuyển động chuẩn bị;
   - `contact` = `frame`: điểm chạm thật, splash/impact/camera đúng frame này;
   - `settle` ≥ `frame`: ripple, bubble, phản ứng sau chạm.

   Component trong recipe nhận `phase` để chạy đúng pha. Resolver bắt đầu từ `min(frame, phases.approach)` nên trail có trước contact; đặt `phases.contact` lệch `frame` sẽ bị gate trả lỗi.
3. **Chọn năng lượng.** Mặc định `natural` cho phim tả thực/giáo dục nhẹ; `educational` khi cần chỉ rõ cơ chế; `playful-toon` cho phim hoạt hình dọc; `comic` chỉ khi nhịp hài rõ. Một phim có thể đổi profile theo cảnh, nhưng phải ghi lý do. Profile điều khiển bốn dial thật: `icon` (preset đồ hoạ), `motionGraphics` (trail/shockwave), `colorIntensity` (độ bão hoà), `density` và `durationScale`; chọn profile là chọn luôn mức các dial này, không chỉ đổi nhãn.
4. **Chọn recipe/effect theo bảng nghĩa**. Kiểm tra catalog JSON để lấy ID, tag, event, style, space, anchor và use case. Chỉ dùng effect có trong registry.
5. **Viết Effect Plan** theo schema bên dưới, kèm `recipeIds`, `worldUnit` khớp layer render, ngân sách event/effect và quyết định tắt component.
6. **Áp camera cue.** `PunchZoom` và `CameraShake` không vẽ hình; recipe trả `camera` delta (zoom nhân, shake cộng theo nửa chiều cao khung, roll trên up vector). Gọi `applyCameraDelta(view, camera)` cho camera production thay vì bỏ qua instance `visible:false`. Camera cue không tính vào ngân sách effect thị giác.
7. **Chạy gate** tại các frame event, frame kết thúc hiệu ứng và frame có caption. Truyền `worldUnit` giống renderer và `captions`/`protectedRegions` trong cùng hệ toạ độ; nếu không, ripple world-space sẽ lọt qua kiểm che chữ.
8. **Rà bản sạch.** Chạy Silent Story Test trên clip 1× thật (không chữ, không tiếng) của cả bản A và bản B, không dùng một ảnh peak. Nếu bản có VFX che mất hành động hoặc làm hiểu sai contact, bỏ hoặc giảm hiệu ứng.
9. **Ghi bằng chứng.** Lưu plan, frame gate, profile, danh sách effect bị loại và lý do vào QA của revision; kèm clip Silent và chi phí render nếu có. Chỉ sau đó mới chuyển sang animation/render.

## Bảng nghĩa → recipe

| Nhịp | Event type | Recipe | Ghi chú |
| --- | --- | --- | --- |
| Vật rơi và chạm | `drop`, `land` | `drop-and-land` | Giữ contact ở frame đo được |
| Chạm mặt nước | `water-entry` | `water-entry` | Splash/ripple/bubble; 3D dùng `waterContactEffects` |
| Lắp/hoàn tất | `install`, `complete` | `object-installation` | Checkmark chỉ ở `complete` |
| Bất ngờ | `surprise` | `surprise` | Không dùng ở `natural` nếu thư viện lọc icon |
| Bối rối | `confusion` | `confusion` | Chỉ khi nhân vật thật sự bối rối |
| Thất bại | `failure` | `failure` | Không dùng cho hài nhẹ nếu sai nghĩa |
| Thành công | `success` | `success` | Chừa một nhịp thở sau khi hoàn tất |
| Lớn lên | `growth` | `growth` | Time passage phải khớp thay đổi hình |
| Biến hình | `transformation` | `transformation` | Không dùng nếu chỉ đổi camera |
| Thi công | `excavation`, `material-placement`, `construction-complete` | `construction` | Dust/impact gắn tool contact |
| Giải thích | `explain`, `reveal` | `knowledge-reveal` | Callout/measure phải có mốc thị giác |
| Thời gian trôi | `time-passage`, `recap` | `time-passage` | Không lặp quá một lần mỗi cảnh |

## Effect Plan tối thiểu

```json
{
  "schema": "lemo-effect-plan/1",
  "film": "ca-koi-ra-be-r05",
  "scene": "S04",
  "energy": "playful-toon",
  "recipeIds": ["water-entry", "surprise"],
  "worldUnit": 240,
  "events": [
    {
      "id": "S04-entry-1",
      "type": "water-entry",
      "frame": 48,
      "at": [540, 1180],
      "direction": [0, 1],
      "source": "S04/beat-2",
      "phases": {"approach": 45, "contact": 48, "settle": 52},
      "onlyEffects": ["MotionTrail", "BubbleBurst", "CameraShake"],
      "disabledEffects": [],
      "audio": true
    }
  ],
  "budget": {"maxEvents": 2, "maxEffectsPerEvent": 5},
  "checks": ["checkVfxPlan", "Silent Story Test 1×", "caption safe area"],
  "notes": "Contact đo từ stage.waterEvents.jumpSplash; splash 3D có sẵn nên lớp 2D chỉ thêm trail/bubble/camera."
}
```

`at` theo pixel màn hình hoặc world theo layer; phải khớp hệ toạ độ của `EffectLayer`. `worldUnit`
phải bằng giá trị renderer dùng cho layer đó (mặc định 240) để gate và hình nhìn cùng một tỉ lệ.
`direction` là hướng chuyển động của vật, không phải hướng bay của hạt. `phases.contact` phải bằng
`frame`.

## Chọn và tắt component

- Recipe mặc định bật mọi component. Tắt toàn bộ một effect bằng `disabledEffects: ['CameraShake']` ở options hoặc từng event.
- Chỉ giữ một nhóm bằng `onlyEffects` trên event, ví dụ `['WaterRipple']`.
- Tắt âm bằng `audio:false` ở options hoặc event; `audioCues` vẫn có thể dùng cho Foley nếu bật.
- Tắt một component không được đổi seed của component còn lại. Nếu đổi, kiểm lại hình.
- Không tự thêm effect ngoài registry. Nếu thiếu nghĩa, đề xuất preset mới và test trước.

## Camera cue

`PunchZoom` và `CameraShake` là cue camera, không có instance hình (`visible:false`). Resolver vẫn
giữ chúng khi delta khác rỗng và gộp thành một `camera`:

```js
const {instances, camera} = resolveRecipes(events, {frame, fps, energy});
const shotView = applyCameraDelta(view, camera);
```

- `camera.zoom` là hệ số nhân; `camera.shake` là pixel cộng thêm và đã nhân theo nửa chiều cao
  khung; `camera.rotation` áp lên up vector.
- Không bỏ instance `visible:false`: mất camera cue là mất contact punch/shake.
- Camera cue không tính vào ngân sách `maxEffectsPerEvent`; chúng không che hình nên được miễn
  kiểm occlusion nhưng vẫn phải nằm đúng frame contact.
- Trong clip A/B, áp camera vào view của cả scene trước khi render, không chỉ lớp hiệu ứng 2D.

## Gate bắt buộc

Gọi `checkVfxPlan({events, instances, frame, fps, energy, viewport, worldUnit, captions, protectedRegions, safeArea, motionIssues, previousInstances})` tại:

- frame bắt đầu và frame kết thúc của từng effect;
- frame có caption hoặc chữ giải thích;
- frame có contact, teleport hoặc đổi visibility.

`worldUnit` phải trùng giá trị `EffectLayer`/renderer dùng; `captions` và `protectedRegions` phải
ở cùng hệ toạ độ pixel với viewport. Gate mô phỏng đúng projection/scale của renderer, nên effect
world-space (WaterRipple, Splash) được kiểm che chữ thay vì lọt qua.

Không cho qua nếu có:

- `missing-event`, `untyped-event`, `untimed-event`;
- `premature-effect` (instance chạy trước phase/`frame` tương ứng);
- `wrong-position`, `effect-lifetime`, `lingering-effect`;
- `duplicate-effect` (cùng effect lặp trên một event), `flicker`;
- `caption-occlusion`, `content-occlusion`, `safe-area`, `clipping`;
- `vfx-masks-geometry` hoặc `vfx-teleport`;
- `style-incompatible` với profile đã chọn.

`safeArea` và `protectedRegions` là toạ độ pixel của viewport. Đưa vùng chữ, nhãn, sơ đồ và
hành động chính vào `protectedRegions`; effect chỉ được phép đè khi có `allowContentOverlap`.

`effect-flood` và `density-budget` là tín hiệu giảm số effect, không phải lỗi để tắt gate.

## Quy tắc cho model yếu

- Chỉ được chọn ID từ catalog và recipe từ registry; không viết công thức hạt, shader hay đường cong mới.
- Không đặt hiệu ứng ở frame không có event.
- Không dùng hiệu ứng để che hình sai, thiếu contact hoặc teleport.
- Không thêm quá ngân sách; ưu tiên một hiệu ứng đúng nghĩa hơn ba hiệu ứng trang trí.
- Nếu không chắc nghĩa, chọn `natural` và effect nhẹ nhất; ghi lý do.

## Đầu ra

- Effect Plan JSON trong project folder của phim, có `recipeIds`, `worldUnit`, `phases` cho event va chạm.
- Báo cáo gate theo frame, kèm danh sách `skipped` và lý do.
- Ghi chú Silent Story Test trên clip 1× cho bản A (không VFX) và B (có VFX); nêu rõ contact nào đọc được khi tắt chữ/tiếng.
- Effect window theo frame và camera delta cực đại nếu có punch/shake.
- Danh sách effect dùng lại, effect bị loại và preset mới (nếu có) để cập nhật benchmark/regression.

## Bằng chứng và giới hạn

- Registry: `runtime/vfx/catalog.mjs`; catalog JSON: `runtime/vfx/catalog.json`.
- Sampler/recipe/gate: `runtime/vfx/presets.mjs`, `recipes.mjs`, `runtime/qa/vfx-gate.mjs`.
- Gallery: `examples/vfx-gallery/root.jsx`; A/B dữ liệu: `benchmark/vfx-juice/`; A/B clip thật và Silent: `films/ca-koi-ra-be/out/vfx-shorts/` (ngoài Git) với `gate.json`, `verification.json`, `render-cost.json`.
- Gate không thay Human Art Approval. Nó chỉ chứng minh event/position/budget nhất quán; gu thẩm mỹ vẫn do người duyệt.
