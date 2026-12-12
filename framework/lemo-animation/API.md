# API production v1.3

## Capabilities kiểm chứng riêng

Các helper xuất qua `runtime/index.jsx`. [Bằng chứng và giới hạn](benchmark/capability-research/BENCHMARK-RESULTS.md).

- `sampleBodyRoute({pointAt,headDistance,length,segments,time,iterations})` trả `points`, `distances`, `edge` và `errorBound` trong đơn vị tham số khoảng đường. Callback thuần `pointAt(distance,index,time)` trả `Vector3`. Mỗi link cần một nghiệm trong khoảng lùi tối đa hai độ dài rest edge, với khoảng cách tới điểm trước tăng về phía đuôi trong khoảng giải. Kiểm bán kính, va chạm và tự giao trên mesh cuối.
- `bakeFrames({frames,fps,substeps,reset,step,snapshot})` lưu frame 0 trước lần step đầu. `sampleBakedFrame(cache,frame)` trả bản sao và kiểm chỉ số frame nguyên. Khóa dependency, seed, bước và thứ tự thêm object khi bake. Lưu cache vào production storage.
- `eventFrame(events,id,{fps,offset})` đổi giây sang số frame nguyên với offset có dấu. `checkEventSync(events,tracks,{fps,required,offsets,tolerance})` đối chiếu mỗi `{event,track,frame}` đã quan sát với mốc đo, báo onset thiếu/trùng/lệch và trả `passed`. Phải lấy onset riêng từ từng track.
- `shotVisibility(view,{width,height,landmarks,occluders,margin})` trả tọa độ pixel, `framed`, `blocked`, `visible` theo ID landmark. Truyền các mesh che khuất thực sự và margin pixel, đo các mốc cùng frame actor. Rà silhouette và vùng chữ trên bản xuất.
- `ActionCue({kind,at,to,label,progress,color})` dựng SVG arrow, label, checkmark, diagram, measurement, temperature, time, rewind hoặc highlight. Đặt trong SVG screen-space, dùng `makeProjection` khi neo vào world. Progress do caller lấy từ frame, tua cảnh vẫn thuộc timeline.

Dependency ứng viên BVH, Rapier và camera-controls chỉ được cài vào lab benchmark, không là dependency bắt buộc của API này.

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

## API v1.5 · Landmark và tương tác

Landmark công khai tách phim khỏi hàm nội bộ của model. `sampleCharacter` trả thêm `landmarks` khi rig khai báo; `getCharacter(id).landmarks` là solver dùng trực tiếp.

```js
import {sampleCharacter, defineInteraction, archerLandmarks} from './runtime/index.jsx';

const {pose,landmarks}=sampleCharacter('archer',{
  behavior:'shoot',frame:620,fps:24,
  params:{position:[-.2,-.3,.06],target:[.93,1.53,-.015],pitch:.93},
});

const strike=defineInteraction({
  beats:{anticipate:20,action:25.15,impact:27.15,recover:32,end:38},
  origin:(time,{mouth})=>mouth,
  target:[.90,1.61,-.012],
  path:(from,to,p)=>{const point=from.map((v,i)=>v+(to[i]-v)*p);point[0]+=.12*Math.sin(Math.PI*p);return point;},
  tolerance:.057,
  events:[{name:'splash',at:'impact'}],
});

const atFrame=strike.at(frame/24,{mouth:landmarks.mouth});
```

- Từ vựng Cung: `mouth`, `eyeLeft`, `eyeRight`, `head`, `body`, `tailBase`, `tailTip`, `pectoralLeft`, `pectoralRight`, `dorsal`, `anal`. Tên khác trả `undefined` nếu rig chưa khai báo; không tự bịa điểm.
- `defineLandmarks(definition,{transform})` nhận object tên→điểm/hàm, hoặc hàm `pose => record`. Toạ độ là local; `toWorld`, `rotatePoint` và `poseTransform` chuyển sang cảnh. Mặc định dùng `position` + `yaw`/`pitch` với thứ tự `YXZ`.
- `defineInteraction` nhận `timing` tính bằng giây và bắt buộc tăng dần `anticipate < action < impact < recover < end`. `origin`/`target` là điểm hoặc hàm `(time, context)`. `path(from,to,actionProgress)` mặc định nội suy tuyến tính. `tolerance` dùng cho `evaluateContact`.
- `at(time, context)` trả `{time, phase, origin, target, tip, contact, fired}`. `phase` có bốn lane `anticipation`, `action`, `reaction`, `recovery`. `tip` bám `origin` sống trước khi phóng; khi `action` đạt 1, tip trùng `target` và tiếp xúc được giữ nếu target không đổi. `fired` bắn tích lũy tên sự kiện khi qua mốc beat.
- `atFrame(frame,{fps=24,context})` là tiện ích `time = frame/fps`. Hàm thuần: cùng input cho cùng output; không giữ state giữa các frame, nên seek/sequential/parallel khớp nhau.
- `twoBoneIK({root,target,upper,lower,pole})` trả `{root,knee,end,reach,clamped,upperAngle,lowerAngle}`. `pole` là hướng, được chiếu vuông góc với trục; target ngoài tầm với bị kẹp và báo `clamped`. `curlChain({root,direction,lengths,curl,axis})` cuộn ngón theo Rodrigues, trả `{points,tip,heading}`. Cả hai thuần hàm, không state, đã có test biên.
- PoC và số đo parity với phim 003: [benchmark/v1.5/poc/01-landmarks](benchmark/v1.5/poc/01-landmarks/PROOF.md); hiệu năng IK: [benchmark/v1.5/poc/02-ik](benchmark/v1.5/poc/02-ik/PROOF.md).

## API v1.5 · Nước và hạt

```jsx
import {WaterJet, DropletField, RippleRings, jetPoints} from './runtime/index.jsx';

<WaterJet from={mouth} to={target} progress={release} opacity={fade}/>
<DropletField origin={impact} age={t-impactAt} count={22} seed={29} lifetime={1.15}/>
<RippleRings origin={landing} age={t-waterAt}/>
```

- `jetPoints(from,to,{segments,lift,arc})` dựng xương sống; `jetWidths(count,{root,head,power})` tạo tiết diện; `tubeMesh(points,widths,{radial})` trả `{positions,indices,rings,indicesPerSegment}` để dựng `BufferGeometry`. Tâm vòng trùng điểm xương, không xuyên.
- `WaterJet` dựng ống nối liền thay vì chuỗi khúc; `progress` cắt bằng `drawRange` và đặt đầu tròn ở tip. `opacity` tắt dần sau impact.
- `dropletState({origin,index,age,seed,...})` là quỹ đạo ballistic thuần hàm, scale giảm theo tuổi; `crownDroplets` gom nhiều hạt quanh một điểm. `DropletField` render bằng instancedMesh, cùng seed cho cùng ảnh.
- `rippleState(age,{delay,duration,speed,startRadius,fade})` trả bán kính/độ mờ; `RippleRings` vẽ ba vòng lệch nhịp bằng `ringGeometry`. Giữ cho cảnh ít va chạm.
- PoC nước, ảnh before/after và thời gian render: [benchmark/v1.5/poc/03-water](benchmark/v1.5/poc/03-water/PROOF.md), [render.json](benchmark/v1.5/lab/water/render.json).

## API v1.5 · Gợn nước theo sự kiện

```jsx
import {WaterRipples, waveEvents, waveIntensity} from './runtime/index.jsx';

<WaterRipples origin={[x,waterY+.004,z]} time={t} size={4.6}
  events={[{x,z,at:33.42,strength:1},{x,z,at:33.74,strength:.72}]}/>
```

- `waveRadius(age,{delay,speed,startRadius})`, `waveAmplitude(age,{delay,decay,lifetime})`, `waveBand(distance,radius,{width})`, `waveIntensity(...)` là hàm thuần; `waveEvents(events,time,{max,lifetime})` lọc sự kiện còn sống và đệm đủ `max` slot để shader luôn nhận mảng cố định.
- `WaterRipples` là một `planeGeometry` + `shaderMaterial` (`renderOrder:12`, `depthWrite:false`, `DoubleSide`, có `#include <colorspace_fragment>`), tối đa 4 sự kiện đồng thời. Mỗi sự kiện vẽ crest, dải tối (trough) bên trong, bọt ở đỉnh và flash ở lúc chạm. `width` phải nhỏ (mặc định `.02`); bề rộng dải lớn sẽ thành quầng mờ. `trough` phải theo màu nước của set.
- Bằng chứng A/B cùng cảnh phim 003: [benchmark/v1.5/poc/05-ripple](benchmark/v1.5/poc/05-ripple/PROOF.md), [render.json](benchmark/v1.5/lab/ripple/render.json).

## API v1.5 · Tiếp xúc, nền sương và bảng màu

```jsx
import {ContactShadow, contactFalloff, contactBlob, tintShadow, BackdropGradient} from './runtime/index.jsx';

<ContactShadow position={[x,0,z]} radius={.7} opacity={.34} color={tintShadow('#173b37','#8b9a72',.1)}
  heightAt={environment.heightAt}/>
<BackdropGradient bottom="#8db39f" horizon="#8db39f" top="#c6d3ac"/>
```

- `contactFalloff(distance,{inner})` trả độ đậm 0–1 theo khoảng cách chuẩn hóa; `contactBlob({height,...})` trả `{radius,opacity}` nới rộng và nhạt dần khi vật cao lên; `tintShadow(base,albedo,mix)` pha màu bóng theo màu bề mặt.
- `ContactShadow` vẽ decal radial, `DoubleSide`, `depthWrite:false`. Truyền `heightAt` để lưới bám địa hình (dùng cho đá/chân rễ); không truyền thì là mặt phẳng xoay theo `rotation`. Đặt cách bề mặt ~4–7 mm; bán kính cần lớn hơn silhouette chủ thể nếu muốn đọc được từ camera thấp.
- `BackdropGradient` là plane phía sau, gradient theo độ cao thế giới. `ShaderMaterial` bắt buộc có `#include <colorspace_fragment>` để tránh dải màu tối sai không gian màu.
- Môi trường production nhận `options.palette` (`terrain`, `canopy`, `kelp`, `nearWood`, `distantWood`, `contactColor`) và `options.contactShadows`. Không truyền thì giữ hằng số và hành vi cũ của set đã khóa.
- PoC, ảnh A/B, ROI và quyết định: [benchmark/v1.5/poc/04-palette](benchmark/v1.5/poc/04-palette/PROOF.md).


## API v1.5 · Dựng hình bằng SDF

```js
import {sdEllipsoid,sdRoundCone,sdCapsule,smin,sdfSurface} from './runtime/index.jsx';

const density=p=>smin(smin(sdEllipsoid(p,[0,0,0],[.20,.175,.165]),
  sdRoundCone(p,[.10,-.012,0],[.60,-.040,0],.062,.010),.045),
  sdCapsule(p,[-.08,-.02,0],[-.285,-.105,0],.135),.09);
const geometry=sdfSurface(density,{bounds:[[-.62,-.32,-.22],[.68,.24,.22]],
  resolution:[65,28,22],color:([x,y])=>tintFor(x,y)});
```

- Primitive: `sdSphere`, `sdEllipsoid`, `sdCapsule`, `sdRoundCone` (khoảng cách có dấu, kiểm tra đầu vào). `smin(a,b,k)` là smooth-min đa thức; `k` là bán kính hòa trộn — đây là thứ tạo fillet liền khối ở chỗ nối.
- `surfaceNets(density,{bounds,resolution})` trả `{positions,indices}` của lưới kín (mỗi cạnh chia đúng 2 tam giác, hướng tam giác sửa theo gradient). `sdfSurface` bọc `surfaceNets` + `indexedSurface` và tô màu theo đỉnh qua `color(p)`.
- Dựng một lần ở build-time hoặc trong `useMemo`; kết quả là geometry tĩnh, xác định (cùng đầu vào cho cùng hash).
- Cell quyết định chất lượng: ở lab bói cá, cell 0,02 cho mỏ răng cưa và màu loang, cell 0,008 đạt chất lượng nhìn được với 31.736 tam giác và ~175 ms dựng. Màu theo đỉnh cũng bị giới hạn bởi cell.
- Dùng SDF cho khối hữu cơ cần liền mạch (thân, đầu, cổ); giữ `closedSweep` và primitive cho chi tiết sắc và mỏng (mắt, móng, lông, vây). Không có UV.
- Bằng chứng A/B (SDF so với ghép khối, cùng hình, cùng hàm màu): [benchmark/v1.5/poc/06-sdf](benchmark/v1.5/poc/06-sdf/PROOF.md), [render.json](benchmark/v1.5/lab/kingfisher/render.json).

## API v1.5 · Vương miện nước khi vật chạm mặt nước

```jsx
import {SplashCrown, DropletField, WaterRipples, splashState} from './runtime/index.jsx';

<SplashCrown origin={impact} age={t-impactAt} duration={1.1} height={.22} radius={.16} lobes={9} seed={11}/>
<DropletField origin={impact} age={t-impactAt} count={22} seed={29} speed={1.1}/>
<WaterRipples origin={[impact[0],waterY+.004,impact[2]]} events={[{x:impact[0],z:impact[2],at:impactAt,strength:1}]} time={t}/>
```

- `splashState(age,{duration,height,radius,spread,lobes,seed})` trả `rise`, `radius`, `flare`, `lobe`, `curl`, `opacity` hoặc `null` khi quá `duration`. Vành dâng nhanh, đạt đỉnh ở khoảng một phần ba thời lượng rồi sập; gai ở vành lớn dần theo tuổi.
- `crownPoint` và `crownSurface` dựng lưới vòng kín (`segments` × `rows`); jitter theo lobe được hòa trộn qua mép để tấm nước không có đường nối.
- `SplashCrown` vẽ hai mesh dùng chung geometry: mặt sau trước (`BackSide`, `renderOrder:10`), mặt trước sau (`FrontSide`, `renderOrder:11`), `depthWrite:false`. Màu theo đỉnh: màu nước ở chân, bọt trắng ở vành. 1.728 tam giác, dựng 0,062 ms.
- `SplashCrown` không tự tạo gợn và không có bọt ở chân; ghép `WaterRipples` ở cùng điểm va chạm. `DropletField` mặc định bắn giọt cao hơn vành — hạ `speed` hoặc tăng `height` khi ghép.
- Bằng chứng A/B (chỉ giọt so với giọt + vương miện): [benchmark/v1.5/poc/07-splash](benchmark/v1.5/poc/07-splash/PROOF.md), [render.json](benchmark/v1.5/lab/splash/render.json).

## API v1.5 · Caustic và fresnel/glint trên mặt nước

```jsx
import {WaterSurfaceFx} from './runtime/index.jsx';

<WaterSurfaceFx origin={[x,waterY+.02,z]} size={3.2} time={t} caustic={.6} fresnel={0} glint={.5}/>
```

- Một `planeGeometry` duy nhất + `shaderMaterial` trong suốt (`renderOrder:7`, `depthWrite:false`, `DoubleSide`, có `#include <colorspace_fragment>`). Vùng vẽ là hình tròn nội tiếp mặt phẳng, tắt dần từ 55 % tới mép; `hole` khoét một vùng trống ở giữa (dùng khi vật thể nằm ở tâm).
- Lưới sáng là hai lớp Voronoi 3×3 lệch pha, có dịch chuyển sin để ô không thẳng cạnh và một điều biến `islands` làm lưới có chỗ có chỗ không. Mỗi lớp gồm một quầng rộng mang ánh sáng và một lõi mảnh chỉ để nét hơn.
- `caustic` điều khiển lưới sáng, `fresnel` là lớp sáng đều theo góc nhìn, `glint` là điểm lấp lánh trên đỉnh lưới (chỉ phát sinh từ `caustic`, nên `caustic:0` là tắt cả glint).
- **Đừng dùng `fresnel` mặc định 0,25.** Ở góc camera thấp nó phủ 81–83 % vùng overlay bằng một lớp sáng đều không cấu trúc, nên nếu overlay không nằm trọn trên mặt nước thật thì nó thành mảng sáng trên vật thể. Dùng `fresnel` ≤ 0,1 hoặc 0.
- Overlay không biết mặt nước của cảnh: không bóng đổ, không phản chiếu, không phản ứng với `WaterRipples` hay `SplashCrown`. Nó là lớp cộng thêm cho một vùng nước cận cảnh, không phải mặt nước toàn cảnh.
- `surfaceUniforms({time,scale,caustic,fresnel,glint,hole,opacity})` là hàm thuần có kiểm tra miền giá trị, dùng khi cần đồng bộ uniform với logic ngoài shader.
- Bằng chứng A/B (cùng cảnh phim 003, có vùng kiểm soát): [benchmark/v1.5/poc/08-surface](benchmark/v1.5/poc/08-surface/PROOF.md), [render.json](benchmark/v1.5/lab/surface/render.json).

## API v1.5 · Sương theo độ sâu cho môi trường

```js
import {hazeBands,hazeAmounts,hazeClarity} from './runtime/index.jsx';

// trong scene của phim
options:{seed:37,density:1.08,waterOpacity:.25,fog:.046,background:'#8db39f',
  haze:{bands:[{start:8.5,range:5,strength:.22,color:'#cfe6dc'},
               {start:13.5,range:6,strength:.42,color:'#a9cbbb'}]}}
```

- `options.haze` nhận một hoặc hai dải; mỗi dải là `{start,range,strength,color}` (`start` và `range` tính bằng mét, `strength` trong `[0,1]`, `color` là chuỗi màu). Cường độ tại độ sâu `d` là `strength · smoothstep(start, start + range, d)`, trộn lần lượt theo thứ tự dải.
- Phép trộn diễn ra **sau** `colorspace_fragment`, cùng không gian với `fog_fragment` của three.js; màu dải được đưa vào uniform ở dạng đã mã hoá hiển thị.
- **Sương chỉ vào vật liệu môi trường** (`useMatteSurface`). Nhân vật dùng `createCelPaint`/`createHullInk` nên không bao giờ nhận sương — đây là cách tách nhân vật khỏi nền cùng độ sâu. Mọi vật liệu nhân vật mới phải giữ họ `createCelPaint`/`createHullInk`.
- `Props` của cảnh nằm ngoài provider nên **không** nhận sương; props thuộc môi trường thì đưa vào Set.
- Mặt nước, hạt trôi và hiệu ứng trong suốt (shader/basic material) không nhận sương.
- Đặt `start`/`range` từ ảnh độ sâu của cảnh, không đặt bằng mắt: môi trường và nhân vật có thể nằm ở cùng dải độ sâu.
- `hazeBands` chuẩn hoá và kiểm tra miền giá trị; `hazeAmounts(depth,bands)` trả về cường độ từng dải; `hazeClarity(depth,bands)` trả về phần màu bề mặt còn lại sau mọi dải. Cả ba là hàm thuần, dùng được ngoài shader.
- Bằng chứng A/B (cùng cảnh phim 003, bốn frame, có vùng kiểm soát): [benchmark/v1.5/poc/09-haze](benchmark/v1.5/poc/09-haze/PROOF.md), [render.json](benchmark/v1.5/lab/haze/render.json).

## API v1.5 · Scatter biến thể và vật liệu môi trường

```js
import {habitatScatter,patchField,scatterVariety,leafTints,objectTint} from './runtime/index.jsx';

// trong scene của phim
options:{seed:16,density:1.25,
  variety:{clump:.5,sizeSkew:.45,
    tufts:{shapes:['strap','blade','broad'],palettes:[['#254d38','#8cab62'],['#3d6b4a','#b9c46a']],
           densities:[.7,.9,1.1],lean:.2},
    leaves:.16,objects:.12}}
```

- **Mọi thứ ở đây là opt-in.** Không có `options.variety` thì `habitatScatter` chạy đúng như v1.4 và một phim đã khoá render lại trùng từng byte. Đừng bật variety trên một cảnh đã khóa production lock.
- `clump` (0–1) tỉa ứng viên bằng `patchField(seed)`: cây chỉ mọc ở vùng "đất tốt". Số lượng cây **không đổi**, chỉ phân bố đổi. Giữ `clump ≤ 0,6`.
- `sizeSkew` (0–1) giữ nguyên khoảng kích thước nhưng dồn khối lượng về cây nhỏ (`size = .54 + draw^(1+1.4·sizeSkew)`). Trung vị giảm 6–13 % ở 0,45, nên **tăng `density`** khi dùng trên 0,4 để giữ độ phủ.
- `tufts` chia bài cân bằng cho từng bụi: `shapes` (dáng lá), `palettes` (mỗi bảng ≥ 2 màu), `densities` (0–4), `lean` (0–0,6, độ nghiêng ngẫu nhiên quanh trục đứng). `scatterVariety` chia theo khối hoán vị nên không có dáng lá nào thống trị cảnh.
- `leaves` (0–0,5) bật `instanceColor` cho `Foliage`: mỗi lá có giá trị và độ ấm lệch nhau. Dùng 0,10–0,20; trên 0,3 lá bắt đầu lốm đốm.
- `objects` (0–0,5) là hệ số màu hiển thị cho đá, gỗ và san hô (`ErodedRock`, `OrganicWood`, `SoftCoral`, `Tree`). Nó chỉ làm bớt đồng loạt, không tạo biến thể dáng mới.
- Ba set tự nhiên (`mangrove-tide`, `reef-garden`, `canopy-ravine`) đọc `variety`; set `Room` (bể nuôi, phòng trong nhà) cố tình không nhận.
- `habitatScatter`, `patchField`, `scatterVariety`, `leafTints`, `objectTint` là hàm thuần, kiểm tra miền giá trị và ném lỗi khi sai; dùng được ngoài React để dựng cảnh hoặc kiểm thử.
- Bằng chứng A/B (ba set, có vùng kiểm soát là lõi nhân vật): [benchmark/v1.5/poc/10-scatter](benchmark/v1.5/poc/10-scatter/PROOF.md), [render.json](benchmark/v1.5/lab/scatter/render.json).

## API v1.5 · Bói cá (nhân vật chim)

`boi` là nhân vật chim đầu tiên của thư viện: `Alcedo atthis`, revision `boi-1.2` (`boi-model-1.0`, `boi-rig-1.0`, `boi-motion-1.2`, baseline `boi-1.1`). Dùng như mọi nhân vật khác qua `Character`, `RuntimeCharacter` hoặc `sampleCharacter`.

```jsx
import {Branch,RuntimeCharacter,ShowcaseCanvas,createBranch,sampleCharacter} from './runtime/index.jsx';

const perchAxis=[1,0,0];
const bird=sampleCharacter('boi',{behavior:'bob',frame,fps:24,params:{position:[0,0,0],perchAxis}});
const view={target:bird.landmarks.body,position:[0,0,8],fov:30};
```

| Hành vi | Tham số | Ghi chú |
| --- | --- | --- |
| `perch` | `position`, `yaw`, `pitch` (mặc định 0,32), `perchAxis` (mặc định `[0,0,1]`), `perch`, `amplitude`, `gaze` (0) | Không truyền `perch` thì cành nằm ngay dưới hông; hai bàn chân đứng dọc `perchAxis`, ngón vắt ngang cành. `gaze` cộng vào góc đầu: âm thì mỏ chúc xuống (tư thế săn mồi), dương thì mỏ ngẩng lên. |
| `bob` | như `perch`, thêm `rate` (mặc định 1,6), `depth` | Nhấp nhô theo chu kỳ, bàn chân đứng yên. |
| `hover` | `position`, `yaw`, `pitch` (0,5), `flapRate` (4), `amplitude` | Chân thu vào bụng. `flapRate` mặc định 4 Hz vì 24 fps không hiện được nhịp thật (~10 Hz). |
| `dive` | `from`, `to`, `yaw`, `startPitch` (0,32), `endPitch` (−1,2), `transition`, `progress`, thêm `perch`, `perchAxis`, `release` (0,16), `gaze` | Cánh xòe rồi gập hẳn trước khi lao; `progress` 0–1 điều khiển quỹ đạo. Truyền `perch` thì chân rời cành dần trong `release` đầu `progress` và pose ở `progress` 0 trùng đúng pose `perch` cùng tham số. Không truyền `perch` thì pose y hệt bản `boi-motion-1.0`. `gaze` giữ hướng ngắm ở lúc rời cành và nhả dần khi chim đã ở trên không. |
| `fly` | `from`, `to`, `yaw`, `pitch` (0,5), `startPitch`, `endPitch` (0,32 khi có `perch`), `flapRate` (4), `amplitude`, `lift`, `perch`, `perchAxis`, `land` (0,2), `gaze`, `progress` | Bay từ `from` tới `to`; `lift` là độ vồng của đường bay. Truyền `perch` thì cánh gập, ngón bám lại cành trong `land` cuối `progress` và pose ở `progress` 1 trùng đúng pose `perch` cùng tham số. `gaze` là hướng ngắm chim trở lại khi đáp. |
| `beat` | như `perch`, thêm `rate` (3 lần/giây), `depth`, `lean` (0,2), `nod` (0,5), `target` | Đập mồi vào cành: đầu giật xuống rồi về nhanh hơn, bàn chân đứng yên. Truyền `target` (một điểm trên cành) thì góc đầu được giải để mỏ chạm đúng độ cao của điểm đó ở đáy nhịp; không truyền thì dùng `nod`. |
| `swallow` | như `perch`, thêm `amount` (1), `progress` | Ngửa đầu, mỏ hướng lên, một nhịp nuốt; bàn chân đứng yên. |

- Mọi hành vi nhận thêm `params.clock` (giây) để thay đồng hồ của cue bằng đồng hồ cảnh: khi cắt giữa `perch` → `dive` → `fly` → `perch`, truyền cùng `clock` thì idle của thân, đầu và đuôi đi liền qua ranh giới. `clock` không phải số hữu hạn thì ném `Invalid clock`.
- `gaze` (mặc định 0) là góc cộng thêm của đầu, dùng cho tư thế săn mồi và cho việc ngắm mồi. `bob`, `beat` và `swallow` kế thừa từ `perch`; `dive` và `fly` nhận cùng `gaze` thì pose ở hai đầu cue vẫn trùng `perch`. Không truyền `gaze` thì mọi pose trùng đúng `boi-motion-1.1`.
- Chân rất ngắn: pose nào kéo hông xa bàn chân hơn tầm với của chân thì thân được dời về phía bàn chân (`settle`) thay vì để bàn chân rời cành. Vì vậy `lean` lớn hơn ~0,25 vẫn không làm bàn chân trượt.
- Landmark: `beakTip`, `beakBase`, `eyeLeft`, `eyeRight`, `head`, `neck`, `body`, `shoulderLeft`, `shoulderRight`, `tailBase`, `tailTip`, `footLeft`, `footRight`. `sampleCharacter('boi', …)` trả `landmarks`; `getCharacter('boi').landmarks(pose)` là solver. `kingfisherLandmarks` export từ `runtime/index.jsx`.
- Model dựng bằng bản lai: sọ – mỏ – cổ bằng SDF (`runtime/sdf.mjs`, cell 0,008), thân/cánh/đuôi/chân bằng tham số. Tổng 40.812 tam giác, dựng một lần khi mount (~184 ms cho đầu). Cánh và đuôi chỉ có sơn, không có viền mực.
- Cánh là tấm hai mặt (`DoubleSide`); `pose.spread` 0–1 gập/xòe, `pose.flap` là góc xoay quanh vai. Đổi `material.side` phải đặt lại `needsUpdate`.
- Bàn chân bám theo `perchAxis` với khoảng cách 0,23 đơn vị; IK hai xương không kẹp trong 48 khung của `bob` trên cả hai trục cành, cũng không kẹp trong `dive`, `fly`, `beat` và `swallow` khi có `perch`.
- Ví dụ chạy được: [examples/v1.5/kingfisher.jsx](examples/v1.5/kingfisher.jsx) (perch → bob → hover → dive, camera bám landmark `body`) và [examples/v1.5/kingfisher-landmarks.mjs](examples/v1.5/kingfisher-landmarks.mjs) (đo từ landmark, chạy bằng Node).
- Bằng chứng: [benchmark/v1.5/poc/12-rig](benchmark/v1.5/poc/12-rig/PROOF.md), [render.json](benchmark/v1.5/lab/kingfisher-rig/render.json) cho `boi-1.0`; `fly`, `beat`, `swallow`, tính liền mạch ở ranh giới hành vi và `gaze` có bằng chứng là 5 test trong `tests/kingfisher.test.mjs` (bộ 77/77 pass). Render lại `RigPerchSide`, `RigDiveSide`, `RigHoverSide` bằng `boi-1.2` khớp sha256 của `boi-1.0` byte-for-byte. Chưa có ảnh hay phim nào dùng các hành vi mới.

## Hình Bói cá và rừng ngập mặn v1.5.1

`boi-art` (`boi-art-0.1`) là ứng viên mỹ thuật. Mẫu `'A'`, `'B'`, hoặc `'C'` được chọn bằng `params.art`. `kingfisherLooks` công bố palette và tên ba mẫu. Giữ các tham số công khai của Bói như `perch`, `perchAxis`, `gaze`, `clock` và các landmark như `beakTip`, `footLeft`. Pose của revision mới dùng `spread` 0–1, `flap` theo radian, `follow` −1…1 để trễ pha ngọn lông và `gape` theo radian cho phần hàm dưới. Timeline tùy chỉnh có thể tính bốn kênh này theo frame. Giữ ID `boi` cho bản khóa 72 giây.

```jsx
const sample = sampleCharacter('boi-art', {behavior:'perch', frame, fps,
  params:{art:'B', perch, perchAxis, gaze:-0.22}});
<RuntimeCharacter sample={sample}/>;
<Environment id="mangrove-dappled" frame={frame} fps={fps}
  options={{waterView:'below', hideDefaultPerch:true}}/>;
<ContactFoam origin={contactPoint} age={frame/fps-contactTime} radius={0.26}/>;
```

- `constrainTwoContacts(position, [leftCenter,rightCenter], reach)` trả điểm gần nhất tới `position` thỏa tầm với hai chân bám. Center là vị trí chân trừ offset hông đã xoay. Hai center xa hơn hai lần tầm với phát sinh lỗi. Có thể dùng cho pose hai chân trụ của loài khác.
- `mangrove-dappled` có preset `environmentLight(id)`; `waterView:'below'` đổi phông, palette bãi bồi và cường độ dải sáng. Kết hợp palette/fog theo shot. `hideDefaultPerch` dùng khi cảnh có cành riêng với collider/landmark.
- `CanopyCluster` dùng `position, scale, seed, count, palette, spread, time, shade`. Tán chuyển nhẹ theo `time`; vị trí lá lặp chính xác theo seed. `FresnelWaterline` dùng `origin, size, time, opacity, shallow, lower, glint` (kích thước theo đơn vị cảnh).
- `ContactFoam` dùng `origin, age, radius, color`; age theo giây. `UnderwaterShaft` dùng `position, angle, width, length, opacity`. Bọt và vệt sáng được đặt theo cảnh, chưa đọc depth buffer.
- Lệnh `node tools/validate-art-checkpoint.mjs checkpoint.json out/art-checkpoint.json --require-approval` kiểm bản duyệt trước khi tiếp tục. Tài liệu tái tạo: [Bói cá v1.5.1](../../films/boi-ca-recovery/README.md).

## Chuyển động điện ảnh và tiếp xúc · Bói Director’s Cut

Các entry point dưới đây nhận thời gian tính bằng giây và trả kết quả theo từng khung. Timeline và cue ở project phim.

| Entry point | Hợp đồng |
| --- | --- |
| `runtime/interaction/motion-curve.mjs` · `motionCurve(keys)` | Mỗi key là `[time, ...channels]`. Trả sampler `time => {value, velocity}`. Hermite đơn điệu theo trục, vận tốc liên tục tại key, dừng ở hai đầu. |
| `runtime/characters/kingfisher/flight.mjs` · `flightHeading(path,time,guide)`, `flightWings(time,cue)` | `guide` là yaw tích lũy. Trả yaw và bank có giới hạn. `cue` gồm phase radian, frequency Hz, power, fold, brake, bank, kick và wet. Trả cue trái/phải theo thứ tự rig. |
| Cùng module · `flightStance(pose,{time,planted,axis,release,land})` | Hai target trên cành và hai cặp khoảng release/land, theo thứ tự trái/phải. Trả root trong tầm với, target và độ cuộn từng chân. `flightFrame(pose)` dùng thứ tự YZX cho bank quanh trục thân, `kingfisherBillGrip(pose,travel)` chiếu mốc trên mỏ theo cùng phép quay. |
| `runtime/interaction/held-anchor.mjs` · `heldAnchor(anchor,localPoint,{scale,rotation,order})`, `heldReaction(age,options)` | Tính gốc vật sao cho mốc local trùng với neo thế giới. Cue quẫy cung cấp envelope, phase, swing và twist. Cá Cung có `pose.finEffort` tùy chọn để giảm vẫy vây. |
| `runtime/interaction/water-contact.mjs` · `waterCrossing(samplePoint,start,end,{height,direction})` | Khoảng thời gian phải kẹp một lần cắt qua cao độ chỉ định. Trả `{time,center,direction}` cho cùng cue hình và Foley. |
| `runtime/vfx/contact-water.jsx` · `ContactWater`, `WaterCaustics`, `waterCameraLight` | `ContactWater` nhận events từ crossing có thêm `strength` và `time` hiện tại. `WaterCaustics` nhận position và time. `waterCameraLight(profile,elevation,height)` trả ánh sáng hòa theo cao độ máy. Bật `cinematicWater:true` trong options của rừng ngập mặn vệt nắng để thêm phản sáng trên bề mặt. |

Rig `boi-art` nhận `pose.wings`, `bank`, `toeGrip` và `gripAxes` trong biến thể chuyển động `boi-director-flight-1.0`. `pose.wings` là hai hàng `{spread,flap,follow,feather}`; `feather` gồm `primary`, `secondary`, `ripple`. Mảng lông, sắc độ và model `boi-feather-0.1` của mẫu B được giữ qua các phép biến dạng. [Ví dụ phim](../../films/boi-ca-directors-cut/README.md) · [Test](tests/directors-cut.test.mjs).

## Chuyển môi trường, thi công và giải thích

- [Ví dụ chạy được và số đo](benchmark/production-capabilities/README.md)
- [Hợp đồng chuyển cảnh và phép kiểm](QUALITY-ASSURANCE.md#motion-continuity)

`defineEntityTransition({id,source,destination,fps,phases,keys,held,active,enteringContact,visibility})`
nhận năm mốc frame tăng dần trong `phases` gồm `exit`, `transit`, `enter`, `settle`, `active`.
Mỗi key là `[frame,x,y,z,yaw?,pitch?]` trong tọa độ world. `held(frame)` và
`active(frame)` trả `{position,yaw?,pitch?}`. Hàm `at(frame)` trả một pose, độ thấy,
hướng (+X của rig), vận tốc theo giây, điểm tiếp xúc đã xảy ra và owner. Nguồn sở hữu
CONTAINED, EXITING. Owner bằng `null` trong IN_TRANSIT. Đích sở hữu từ ENTERING.
Nối C1 từ nguồn đang di chuyển vào route và từ route vào đường active bằng cửa sổ riêng.
Dùng một renderer cho mỗi id. Khi vật bị che thật, giữ nó trong scene để depth test xử lý.

`measureContact({id,entity,samplePoint,signedDistance,contains,from,to,step})` đo với landmark
đã đưa sang world và hình học thực tế. Signed distance đi từ dương đến 0/âm, `contains`
kiểm vùng hữu hạn. Frame trả về có phần lẻ. Sau khi xác định enter, đo lại từ pose render
để QA sự kiện. `waterContactEffects(events,frame,{fps,surfaceAt,contains})` trả splash,
ripple, bubble và cường độ caustic theo tuổi của sự kiện. Đặt `direction:'up'` cho gợn khi ngoi mặt.
Tên và kiểu event của các VFX cũ vẫn dùng được.

`defineConstruction(steps)` nhận các bước có `id`, `kind`, `start`, `end`, `requires?`,
và `tool:{id,keys,signedDistance,contains?}`. Mỗi key của tool là `[frame,x,y,z]`
tại đầu dụng cụ. `sequence.at(frame)[id]` trả `progress`, trạng thái, dụng cụ và contact.
Dùng `tool.tip` để vẽ điểm công tác và `progress` cho biến đổi tương ứng. Reveal có thể
không có tool. Xem [mặt cắt bể](examples/production-capabilities/construction.jsx).

Các component giải thích dùng XY màn hình trong `ExplanatoryGraphics`. Dùng `makeProjection`
để chiếu mốc world. `DimensionLine`, `ObjectHighlight` và `BeforeAfter` là tên dễ tìm
của `MeasureMark`, `TargetHighlight` và `ComparisonPanels` với props cũ. `MeasurementScale`
nhận `from,to,min,max,ticks,format`. `CapacityComparison` nhận `at,items:[{label,value}],unit`.
`TimePassage` nhận `from,to,progress,label`. `FlowArrow` nhận `from,to,progress`.
`OxygenIndicator` nhận `at,value?,unit?`. `CrossSection` nhận props của `SectionPlane`
và nội dung mặt cắt đã dựng. `MechanismDiagram` nhận `nodes:[{id,at,label}],links:[{from,to}],progress`.
`BeforeAfter` nằm trong lớp layout HTML như `ComparisonPanels`.

## Visual Juice và event-driven VFX

- [Audit năng lực](benchmark/capability-research/VFX-CAPABILITY-INVENTORY.md), [nghiên cứu license](benchmark/capability-research/OPEN-SOURCE-VFX-RESEARCH.md)
- [Effect Plan skill](skills/effect-director/SKILL.md), [gallery](examples/vfx-gallery/root.jsx), [A/B B01–B06](benchmark/vfx-juice/README.md)

Toolkit VFX nhập trực tiếp để phim cũ không đổi production lock khi framework thêm năng lực mới.

```jsx
import {effects, getEffect, searchEffects} from './runtime/vfx/catalog.mjs';
import {sampleEffect} from './runtime/vfx/presets.mjs';
import {resolveVisualEnergy} from './runtime/vfx/energy.mjs';
import {recipes, resolveRecipes} from './runtime/vfx/recipes.mjs';
import {checkVfxPlan} from './runtime/qa/vfx-gate.mjs';
import {EffectLayer, EffectStage} from './runtime/vfx/effects.jsx';
```

Registry có 26 preset, gồm 24 ID bắt buộc, chia 8 category. Mỗi entry khai báo category,
tag, event, duration, intensity, seed mặc định, space, anchor, style, resource, license và
usage example. `getEffect(id)` trả metadata đông lạnh;
`searchEffects({query,category,event,style,limit})` trả danh sách đã lọc.
`effectCatalog()` và file `runtime/vfx/catalog.json` dùng cùng schema `lemo-vfx-catalog/1`;
`node tools/build-vfx-catalog.mjs` ghi lại JSON.

`sampleEffect(id,{age|frame,startFrame,fps,seed,energy,intensity,durationScale,direction,params})`
là hàm thuần, không đọc clock. Kết quả gồm `visible`, `done`, `opacity`, `offset`, `scale`,
`rotation`, `strokes`, `particles`, `icons`, `camera:{zoom,shake,rotation}` và `time`.
`resolveVisualEnergy(name, controls)` nhận `natural`, `educational`, `playful-toon`, `comic`;
control gồm `exaggeration`, `particleIntensity`, `shake`, `icon`, `motionGraphics`, `density`,
`colorIntensity`, `durationScale`, `maxEvents`, `maxEffectsPerEvent` và bị clamp.

`resolveRecipes(events,{frame,fps,energy,recipeIds,disabledEffects,audio,strictStyle})`
chỉ nhận event có `id`, `type`, `frame`; `at` hoặc `screenAt` là vị trí. Recipe có 12 nhóm:
`drop-and-land`, `water-entry`, `object-installation`, `surprise`, `confusion`, `failure`,
`success`, `growth`, `transformation`, `construction`, `knowledge-reveal`, `time-passage`.
Tắt component bằng `disabledEffects`; giữ riêng nhóm bằng `onlyEffects` trên event; tắt âm
bằng `audio:false`. `audioCues` trả cue để Foley dùng, không tự phát. Kết quả gồm
`{instances,skipped,audioCues,energy}`; `skipped` ghi effect không hợp style.

`checkVfxPlan({events,instances,frame,fps,energy,viewport,captions,protectedRegions,safeArea,motionIssues,previousInstances,positionTolerance})`
trả `{passed,issues,...}`. Gate bắt lỗi event thiếu/không kiểu/không frame, effect sai vị trí,
sai thời lượng, lingering, lặp cùng effect trên một event, opacity nhấp nháy, che caption,
che vùng hành động/nhãn được bảo vệ, ra ngoài safe area, clip, style không hợp, vượt ngân sách,
hoặc che lỗi motion như teleport. `safeArea` và `protectedRegions` là toạ độ pixel của viewport;
truyền chúng ở production QA. Gọi tại frame bắt đầu/kết thúc effect và frame có contact.

`EffectLayer({instances,width,height,color,worldUnit})` vẽ instance đã resolve vào `<g>`;
`EffectStage` bọc `<svg>`. Layer không đọc clock nên still, seek và render song song cho cùng
kết quả. `width/height` quyết định đơn vị screen-space; `worldUnit` dùng cho effect world.
