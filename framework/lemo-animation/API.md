# API production v1.3

Dùng `runtime/index.jsx` trong Remotion hoặc `lemo-animation-framework` khi package được cài cho dự án. Node có thể dùng `runtime/characters/catalog.mjs`, `runtime/film/profiles.mjs` và `runtime/film/schedule.mjs`. Chạy `node tools/registry.mjs` để thấy tài sản và ID chính xác.

## Nhân vật và mặt tương tác

```jsx
import {Branch, Character, createBranch} from './runtime/index.jsx';

const surface = createBranch({
  points: [[-3,-.7,.3], [0,-.56,0], [3,-.3,-.3]],
  radius: .16,
  up: [0,1,0],
});

function ActorOnBranch({frame}) {
  return <>
    <Branch surface={surface}/>
    <Character id="la" behavior="step-perch" frame={frame} fps={24} duration={120}
      params={{surface, from: 2.4, to: 3, lookAt: [1.2,.4,.6]}}/>
  </>;
}
```

Cùng một `surface` tạo hình cành và cung cấp tâm, bán kính, tiếp tuyến, mặt phẳng trụ cho rig Lá. `from` và `to` tính theo độ dài cung. Đặt đủ khoảng trống quanh actor để cành còn dưới hai cặp chân. Vật thể tương tác dùng tọa độ cảnh khi nhân vật chưa có wrapper transform. Tính target trong tọa độ của wrapper nếu scene bọc actor bằng transform riêng.

`Character` nhận `position`, `rotation`, `scale` cho toàn actor. `sampleCharacter(id, context)` tách pose khỏi render. Dùng `RuntimeCharacter` để vẽ sample, hoặc để QA đọc pose. Mỗi lần tính pose dựa trên tham số và frame.

| Nhân vật | Hành vi và tham số |
| --- | --- |
| Mơ | `crawl`, `inspect`, `shelter`. `path` là đường cong Three.js có `getLength` và `getPointAt`. `from`/`to` là độ dài cung. `speed` tính theo đơn vị cảnh/giây, có easing. Có `heightAt`, `lookYaw` và `intensity`. Giữ tối thiểu 2,82 đơn vị đường phía sau đầu. |
| Cam | `hover`, `swim`, `turn`, `shelter`. `path`, `speed` điều khiển nhịp vây, `turnAngle` tính radian, hoặc `progress` để điều khiển xoay. Dùng `coordination: 'coupled'` cho phiên bản đồng bộ thân, đuôi và vây. |
| Lá | `observe`, `step-perch`, `settle`, `focus`. `surface`, `from`, `to`, `speed`, `targets: [trái, phải]` hoặc `lookAt`, `gazeBlend`, `intensity`, `clock`. Giữ `clock` từ scene để pha mắt và đuôi nối giữa cue. Đưa `to` của đoạn bước vào `from` của cue tiếp. |
| Kẹp | `Idle`, `Explore`, `Inspect`, `Walk`, `Retreat`, `Hide`, `Defensive`, `Feed`. Nhận `distance`, `heading`, `hold` và `detail: 'full'\|'preview'`. Sử dụng vật liệu B đã có. |

`duration` dùng frame. `progress` chuẩn hóa 0–1 và có thể ghi đè cách đặt thời gian mặc định. Dùng `blendIn` trên cue để sampler của cảnh nhận trọng số chuyển tiếp và nội suy tham số phù hợp theo loài. Số frame của cue do phim giữ.

## Cảnh, môi trường và định dạng

- `Environment id` lắp preset. Truyền `options` có `seed`, `anchors`, `floorBounds`, `heightAt`, `background`, `fog`, `plants`, `stones` theo preset. `tropical-perch` nhận thêm `branch` và `canopy`. `reef-shallows` nhận `corals` và `shimmer`. Dùng `configureEnvironment` nếu cần lấy chính metadata mà renderer dùng.
- Những asset rời gồm `Terrain`, `Rock`, `Branch`, `Shelter`, `Plant`, `Coral`, `Anemone`, `WaterShimmer`, `ProjectedShadow` và `environmentLight(id)`. Xem metadata và các điểm tương tác của chúng ở đầu ra registry.
- `FilmComposition` nhận `id` và `production`. Cấu hình có `profile`, `frames`, `fps`, `narration`, `scenes`, `captions`, `titles`, `audio`. Mỗi scene khai báo mốc `start`/`end`, `environment`, `options`, `actors`, `shots` và các callback `interactions`, `Props`, `Graphics` nếu cần. Caption/title dùng mốc frame. `fadeIn`, `fadeOut` tính bằng frame và phủ màu chuyển cảnh. Track có `kind`, `file` hoặc `src`, `start`, `duration` và `volume`. `kind: 'narration'` đọc công tắc của profile.
- Shot có `camera` và `args` để dùng `storyCameras`, hoặc `view(context)` để đặt camera riêng. `horizontalSpan` tính lại khoảng cách theo tỷ lệ và safe area. Căn nội dung bằng `SafeArea`, `FilmTitle`, `Caption` hoặc `ExplanatoryGraphics`.
- `shorts` 1080 × 1920, `standard` 1920 × 1080, `showcase` 1440 × 900. Mặc định 24 fps và no narration. Ba profile có khoảng lề, tỷ lệ chiếm khung và các cỡ chữ riêng.

Xem [timeline sản xuất của Lá](../../films/la-hai-huong/timeline.mjs) và [composition](../../films/la-hai-huong/root.jsx). Phim cũ vẫn có thể dùng `ShowcaseCanvas`, `Character` và `Environment` trực tiếp.

## Phiên bản và phát hành

- `revisions.json` giữ revision nhân vật, mesh, rig và bộ hành vi. Art Style Kit, camera, Film Runtime và profile có revision riêng. Env Registry giữ revision của preset và asset. Khi đổi hình hoặc chuyển động, cập nhật revision phù hợp, đánh giá lại các shot liên quan và tạo lock mới.
- `node tools/production-lock.mjs production.json out/production-lock.json` ghi root bundle, dependency graph, SHA-256 từng file, npm lock, tài sản và revision. Liệt kê `publicDir` và các file nguồn bổ sung trong `production.json` khi có asset tải qua URL ở runtime.
- `tools/render-evidence.mjs --manifest=production.json` ghi fingerprint cùng Chromium, GPU và hệ điều hành. Geometry QA và media phải ghi cùng fingerprint. `tools/validate-production.mjs` đối chiếu lock với checkout hiện tại và ba bằng chứng với lock.
- Human Art Approval dùng hồ sơ riêng `--approval=review-approval.json --release`. Record cần `status: "approved"`, `revision`, `sourceFingerprint`, `scope: "production-release"`, `reviewer`, `date`, `evidence` (file quyết định thực tế bên trong project), và `evidenceSha256`. Ghi tách rời manifest nguồn để thêm quyết định duyệt mà SHA nguồn render vẫn giữ nguyên.

## API v1.4

- `Environment` thêm `reef-garden`, `canopy-ravine`, `terrarium-studio`, `mangrove-tide` và `indoor-studio`. Options có seed, mật độ, điểm neo, kích thước hoặc hàm nền, fog và màu nền. Rừng nhận branch, ngập mặn nhận waterOpacity.
- Asset rời gồm `ReliefTerrain`, `ErodedRock`, `OrganicWood`, `CanopyLeaf`, `Foliage`, `SoftCoral`, `FlowAnemone`, `TideSurface` và `DriftParticles`. `Foliage shape="strap"` dùng cho cỏ và cây nước, `variant="canopy"` cho tán. `OrganicWood` nhận centerline và tiết diện bán kính. `habitatScatter` tái tạo vị trí theo seed và bounds.
- Dùng `getLightingPreset(id)` với `ShowcaseCanvas` hoặc khai `scene.lighting` trong Film Runtime. Backend toon nhận bộ chất liệu và viền theo loài từ `runtime/art/surface.jsx`.
- Camera bổ sung `wide`, `closeUp`, `extremeCloseUp`, `pointOfView`, `reveal`, `cutaway` và `explanatory`. Shot nhận `compose: {subject: [.33,.55], span: 2.2}` cùng `horizontalSpan`.
- `makeProjection(view,width,height)` đưa landmark 3D sang lớp giải thích. Kết hợp `TargetHighlight`, `GuideLine`, `SectionPlane`, `MeasureMark`, `Magnification`, `VisualTag`, `ComparisonPanels` và `BeatStrip` trong `scene.Graphics`.
- `actionPhase`, `aimPitch`, `pointBetween`, `fallAt`, `evaluateContact` và `avoidPoint` lấy dữ liệu cảnh. `FilmComposition defaultProps={{clean:true}}` tắt chữ, graphics và audio để xem diễn xuất.
- Manifest có thể chỉ `files.visualEvidence` tới `lemo-visual-review/1`. Validator kiểm fingerprint, bảy gate, tệp bằng chứng và lỗi critical mở. Hồ sơ Art Approval dùng quy trình duyệt riêng.

Xem [timeline Cá Cung](../../films/ca-cung-thu/timeline.mjs) và [các showcase](examples/v1.4/).
