# EXT-04 · Technology Transfer Matrix

Ngày: 2026-12-06. Baseline `7eb0896`. Nguồn chi tiết: [RESEARCH.md](RESEARCH.md). Trạng thái PoC: cột **PoC** của Bảng 2 ghi kết quả thật cho mục đã đo (PoC 01–12); các mục ghi **Chưa** vẫn là quyết định sơ bộ dựa trên đọc mã, chưa chứng minh tương thích. Từ viết tắt: `A` Adopt, `Ad` Adapt, `R` Reimplement, `Ref` Reference, `X` Reject.

## Bảng 1 · Bằng chứng nguồn

| ID | Kỹ thuật | Repo | Sao | Commit | License | Source path | Hàm/component |
| --- | --- | ---: | ---: | --- | --- | --- | --- |
| A01 | Khai báo bộ xương chim | threejs-procedural-animals | 78 | `c95ae493` | MIT | `src/core/rig/bird.js` | `birdBones`, `birdLimbs`, `neckChain` |
| A02 | SDF sculpt + Surface Nets | threejs-procedural-animals | 78 | `c95ae493` | MIT | `src/core/sdf/{sdf,mesher}.js` | `SDFModel`, `meshSDF`, `sminf` |
| A03 | Skin weight + DQS | threejs-procedural-animals | 78 | `c95ae493` | MIT | `src/core/build/weights.js`, `src/core/render/dqs.js` | `computeWeights`, `chainWeights` |
| A04 | Wing FK + feather cards | threejs-procedural-animals | 78 | `c95ae493` | MIT | `src/core/rig/bird.js`, `src/core/build/featherCards.js` | `wingFK`, `featherFrame`, `resolveFeathers` |
| A05 | Leg IK + toe curl | threejs-procedural-animals | 78 | `c95ae493` | MIT | `src/core/motion/bird.js` | `solveLeg`, `twoBone`, `poseToes` |
| A06 | Two-bone IK phân rã | threejs-procedural-spider | 94 | `763f814a` | MIT | `src/core/dynamics.js` | `twoBoneKnee`, `twoBoneKneeDecomposed` |
| A07 | Gait theo bảng pha | threejs-procedural-animals | 78 | `c95ae493` | MIT | `src/core/motion/bird.js` | `stepGround`, `stepLegs` |
| A08 | Spring secondary | threejs-procedural-animals | 78 | `c95ae493` | MIT | `src/core/motion/common.js` | `Spring`, breathing/flare |
| A09 | FABRIK chuỗi cổ | ossos | 511 | `d1325d87` | MIT | `src/ikrig/solvers/FabrikSolver.ts` | `FabrikSolver` |
| V01 | Toon shadow backface patch | stylized-components | 449 | `1cece0a2` | MIT | `godRaysScene/ClassroomRoom.tsx` | ramp + shadow chunk patch |
| V02 | Mặt nước Voronoi | stylized-components | 449 | `1cece0a2` | MIT | `components/waterFloor/shaders/fragment.ts` | `F1-SmoothF1`, `smin` |
| V03 | Gợn theo sự kiện uniform | stylized-components | 449 | `1cece0a2` | MIT | `components/waterFloor/shaders/fragment.ts` | vòng ripple 8×4 |
| V04 | Waterline/foam vật chạm nước | stylized-components | 449 | `1cece0a2` | MIT | `components/waterFloor/components/WaterDepthIntersection/shaders/fragment.ts` | `linearDepth`, foam mix |
| V05 | Vật thể chạm nước (Fresnel/foam) | stylized-components | 449 | `1cece0a2` | MIT | `models/DragonBalls/index.tsx` | `GLASS_FRAG` |
| V06 | Light shaft mask + march | stylized-components | 449 | `1cece0a2` | MIT | `volumetricLight/glsl/volumetricLight.ts` | 40-tap march |
| V07 | Fresnel/spec mặt nước | three.js examples | — | `ac92652` | MIT | `examples/jsm/objects/Water.js` | `Water.js` |
| V08 | Composer pass (bloom/grade) | pmndrs/postprocessing | 3038 | `a1f10355` | Zlib | `src/core/EffectComposer.js`, `src/effects/*` | `EffectComposer`, `BloomEffect` |
| E01 | Tách skeleton/meshing + seed | ez-tree | 1813 | `dcf309bd` | MIT | `src/lib/tree.js`, `src/lib/rng.js` | `#generateSkeleton`, `#meshSkeleton` |
| E02 | Normal card tròn | ez-tree | 1813 | `dcf309bd` | MIT | `src/lib/tree.js` | `#meshLeaf` |
| E03 | Cụm tán card cầu + hướng cố định | folio-2025 | 2101 | `70764a94` | MIT | `sources/Game/World/Foliage.js` | `Foliage.setGeometry` |
| E04 | Lambert art-directed | folio-2025 | 2101 | `70764a94` | MIT | `sources/Game/Materials/MeshDefaultMaterial.js` | bounce/band/tinted shadow |
| E05 | Terrain data map nướng | folio-2025 | 2101 | `70764a94` | MIT | `sources/Game/Terrain.js`, `World/Floor.js` | `terrainNode`, `shadowNode` |
| E06 | Scatter phân tầng + hoán vị | ez-tree | 1813 | `dcf309bd` | MIT | `src/lib/tree.js` | `generateChildBranches`, `shuffledIndices` |
| E07 | Contact shadow blob | threejs-skills | 4887 | `0e181866` | MIT | `skills/threejs-lighting/SKILL.md` | canvas radial gradient |
| E08 | LOD stride/leafScale/hysteresis | ez-tree | 1813 | `dcf309bd` | MIT | `src/lib/tree.js` | `defaultLODLevels` |
| E09 | Gió multi-octave theo `uv.y` | ez-tree | 1813 | `dcf309bd` | MIT | `src/lib/tree.js` | `onBeforeCompile` wind |
| S01 | Common Mistakes + version header | threejs-skills | 4887 | `0e181866` | MIT | `skills/*/SKILL.md` | cấu trúc skill |

## Bảng 2 · Đánh giá chuyển giao

| ID | Phương pháp upstream | Lemo hiện tại | Hạn chế Lemo | Lợi ích kỳ vọng | Rủi ro | Dependency | Tương thích Remotion | Module Lemo | PoC | Kết luận |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| A01 | Xương khai báo theo joint + limb map, mở rộng L/R | Rig thủ công trong actor; không có xương | Thêm loài phải viết lại hình học/chuyển động | Thêm chim/bốn chân bằng spec | Over-engineering nếu chỉ dùng một loài | Không | Thuần dữ liệu, eval mỗi frame | `kingfisher/model.mjs` + `kingfisher/behaviors.mjs` (chưa tách `runtime/rig/bird.mjs`) | Đạt một phần (PoC 12): bói cá hoàn chỉnh dựng từ spec (`headSpec`, `legSpec`, `neckPivot`, `shoulder`, `tailBase`, `wingPoint`) với bốn hành vi và 40.812 tam giác; chưa tách thành rig chim dùng chung cho loài thứ hai | **Ad** |
| A02 | SDF primitive gắn xương, mesh một lần | Quét tiết diện, không SDF | Khối phức tạp (đầu/mỏ/cánh) khó ghép | Silhouette chim/mỏ sắc, bake xác định | Surface Nets đắt lúc build; topology khó kiểm | Không (build-time) | Bake → geometry tĩnh | `runtime/sdf.mjs` | Đạt một phần (PoC 06): xóa hết nếp gấp ở khớp mỏ và khớp cổ (sharpShare 0,0067→0 và 0,0037→0), IoU 0,955 so với ghép khối; 31.736 tam giác và ~175 ms dựng ở cell 0,008, cell 0,02 quá thô cho mỏ. PoC 12: đầu SDF cell 0,008 đã vào model sản xuất (32.336 tam giác, 184 ms dựng, IoU render ↔ model 0,96) | **R** |
| A03 | Chain + harmonic weight, DQS | Không skin; deform bằng hàm | Không thể gập cánh/cổ chân thật | Biến dạng mượt quanh khớp | DQS phức tạp; lỗi weight khó debug | Three có `SkinnedMesh` | Ổn nếu weight bake | `runtime/rig/weights.mjs` | Chưa | **R** (DQS: **Ref**) |
| A04 | FK cánh + feather card gập/xòe | Không có | Cánh chim cần gập mở | Secondary motion đẹp, thuyết phục | Card sorting/alpha | Không | Hàm thuần theo pose | `kingfisher/model.mjs` (`wingGeometry`, `wingDeform`), `kingfisher/actor.jsx` | Đạt một phần (PoC 12): cánh là tấm tham số gập/xòe theo `spread` (gập→xòe→gập trùng hash), xoay FK quanh vai theo `flap`, vỗ 4 Hz đọc được ở 24 fps (bước `flap` 0,5369 rad/khung, chu kỳ 6 khung); chưa có feather card riêng hay sắp xếp lông | **R** |
| A05 | Femur + two-bone + toe curl | Lá tự giải chân riêng | Không IK chung, không bám cành | Đậu cành, chạm đất, không trượt | Sai pole gây gãy gối | Không | Hàm thuần, target theo frame | `interaction/ik.mjs`, `kingfisher/model.mjs` (`legSolution`, `legMeshes`) | Đạt (PoC 02: 2.880 lời giải, sai số 1,78e-16; PoC 12: bói cá bám cành trên hai trục, 0 lời giải bị kẹp, sai số bàn chân ~6e-17, chân đứng yên 48 khung, ngón thu vào bụng khi lao) | **R** |
| A06 | Phân rã chuỗi + xoay gốc | Không | Dáng gập kém tự nhiên | Gập gối đẹp hơn, ít vặn | Cần test biên | Không | Thuần | `interaction/ik.mjs` | Chưa | **Ad** |
| A07 | Bảng pha theo tốc độ | Sóng sin `phase=t*9.4` | Không gait/transition | Đi/chạy/hop rõ pha | Bảng pha khó map sang script | Không | Viết dạng đóng theo `time` | `kingfisher/gait.mjs` | Chưa | **Ad** |
| A08 | Spring implicit Euler | Sin + hệ số effort | Secondary chưa có quán tính | Follow-through, lắc đầu/đuôi | State → cần precompute | Không | Precompute fixed-step, lưu mảng | `interaction/secondary.mjs` | Chưa | **Ad** |
| A09 | FABRIK 15 vòng | Không | Cổ chim cần cong mềm | Cổ dài uyển chuyển | Vòng lặp tốn CPU | Không | Deterministic nếu cố định vòng | `interaction/ik.mjs` | Chưa | **Ref** |
| V01 | Bỏ shadow khi N·L≤0 | Chưa vá | Acne trên mỏ/cánh mỏng | Sạch bóng, ít lỗi | Có thể mất bóng hợp lệ | Không | Shader thuần | `art/materials.jsx` | Chưa | **A** |
| V02 | Voronoi F1-SmoothF1, ramp 3 màu | `TideSurface` sin đơn giản | Mặt nước phẳng, thiếu mạng caustic | Mặt nước có cấu trúc stylized | Chi phí 2×9 vòng fragment | Không | Uniform `t` | `vfx/surface.jsx` | Đạt một phần (PoC 08): lưới caustic chạm 32–38 % vùng overlay với ΔL tới 157, 0 pixel đổi ngoài vùng; chưa tương tác với mặt nước phim | **Ad** |
| V03 | 8 sự kiện × 4 vòng uniform | 3 `ringGeometry` mesh | Gợn rời, không theo sự kiện | Gợn liền mạch, rẻ | Cần API sự kiện | Không | Thuần uniform | `vfx/ripple.mjs`, `vfx/water.jsx` | Đạt một phần (PoC 05): 4 slot sự kiện, flash lúc chạm +26,76 mức sáng; thân vòng tương đương phim | **A** |
| V04 | `|sceneD-waterD|` foam | Không | Vật chạm nước không có foam | Cá/bói cá chạm nước thuyết phục | Cần depth texture | Render target depth | 1 extra pass/frame | `vfx/waterline.js` | Chưa | **Ad** |
| V05 | Wave + sub + exp foam + Fresnel | Không | Không có đường nước quanh vật | Thân chim cắt mặt nước đẹp | Cần waterY chính xác | Không | Uniform `t`, `uWaterY` | `vfx/waterline.js` | Chưa | **Ad** |
| V06 | Mask half-res + 40 tap | Không | Thiếu tia sáng dưới nước | Chiều sâu rừng ngập mặn | Fill-rate, cần depth | RT phụ | Stateless theo `t` | `vfx/lightShafts.js` | Chưa | **Ad** (tùy chọn) |
| V07 | Fresnel + spec `pow(dir,100)` | `TideSurface` không spec | Glint nước yếu | Lấp lánh có kiểm soát | Chói mắt nếu lạm dụng | Không | Thuần | `vfx/surface.jsx` | Đạt một phần (PoC 08): fresnel phủ 81–83 % vùng overlay nhưng không quá ΔL 23, nên ở góc camera thấp nó là lớp sáng đều chứ không phải glint; không dùng mức mặc định 0,25 | **Ad** |
| V08 | Composer bloom/grade | Không postprocessing | Thiếu bloom cho glint/nắng | Nâng không khí điện ảnh | Đổi pipeline, chi phí | `postprocessing` | Composer render/frame được | `runtime/art/post.jsx` | Chưa | **Ref** (hoãn) |
| E01 | Skeleton RNG, mesh không RNG | Seed trong từng helper | Sửa chi tiết có thể đổi seed | LOD/re-mesh an toàn, tái lập | Refactor rộng | Không | Build-time | `environments/production/*` | Chưa | **R** |
| E02 | Normal = face + (v-origin) | Card normal mặc định | Lá phẳng, tối đều | Card trông có khối | Có thể lệch style | Không | Geometry attribute | `CanopyLeaf`, `Foliage` | Chưa | **A** |
| E03 | 80 card cầu, lookAt cố định | Foliage rosette | Tán thưa, lộ hình học | Tán dày, silhouette mềm | Pop nếu đổi hướng | Không | Tĩnh theo shot | `CanopyCluster` | Chưa | **Ad** |
| E04 | Bounce + band + shadow màu + fog | Toon 2–4 dải + 8 preset | Bóng đen, nền phẳng | Set sâu hơn ở cùng poly | Shader phức tạp | Không | Thuần GLSL | `art/surface.jsx` + `environments/production/haze.*` | Đạt một phần (PoC 09): phần band/fog theo độ sâu đã đo — 4.672.146 px môi trường đổi, 0 px nhân vật/props/trời đổi, sai số công thức p99 1,1–1,7 mức; bounce và shadow màu chưa đo | **R** |
| E05 | Data map 128² nướng | `heightAt` hàm | Không có mask cỏ/bóng/nước | Địa hình có lớp, rẻ | Sinh map cần tool | Không | Texture tĩnh | `ReliefTerrain`, `RiverBank` | Chưa | **Ad** |
| E06 | Slot phân tầng + hoán vị | Golden angle | Vòng xoắn nhìn thấy | Scatter tự nhiên | Cần đổi seed baseline | Không | Thuần | `environments/production/layout.mjs` | Đạt một phần (PoC 10): thêm `clump`/`sizeSkew` vào `habitatScatter` và slot cân bằng cho shape/palette/density + lean trong `variety.mjs`; khoảng cách trung vị giữa các cây giảm 19–35 %, 0 px đổi trong lõi nhân vật, opt-in nên phim 003 không đổi; chỉ số tông màu toàn khung không phản ánh thay đổi và chưa thử ở cảnh rộng | **A** |
| E07 | Blob gradient dưới chân | `ProjectedShadow` ellipse | Vật có thể “nổi” | Bám nền rõ | Sai vị trí nếu heightAt lệch | Không | Texture 2D | `environments/contact.jsx` | Đạt (PoC 04): studio A/B −28…−32 mức sáng, vật/trời Δ=0 | **A** |
| E08 | LOD stride/hysteresis | Không LOD | Cảnh xa tốn poly | Giảm chi phí cảnh rộng | LOD popping | Không | Tham số theo shot | `environments/production/*` | Chưa | **Ad** |
| E09 | Gió 3 octave × `uv.y` | `windAt` sin | Gió đơn điệu | Cây/cỏ sống động | Tốn vertex | Không | Uniform `time` | `Foliage`/`CanopyCluster` | Chưa | **A** |
| S01 | Common Mistakes + version | Skill ngắn, trỏ tài liệu | Agent lặp lỗi cũ | Giảm lỗi API | Trùng lặp tài liệu | Không | Không áp dụng | `skills/vt-*` | — | **Ad** |
| S02 | Skill sổ tay API | 2 skill quy trình | Thiếu tri thức môi trường | Agent tra trước khi code | Phình skill | Không | Không áp dụng | `skills/vt-environment-production` | — | **Ad** |
| X01 | GPGPU wave sim, sparkle respawn, reactive gait, mirror water, WebGPU/TSL, rapier | — | — | — | State/chi phí/photoreal | — | Không tương thích frame-based hoặc quá đắt | — | — | **X** |

## Bảng 3 · Kỹ thuật do Lemo tự viết (không chuyển giao từ nguồn ngoài)

| ID | Kỹ thuật | Nguồn | Module Lemo | PoC | Kết luận |
| --- | --- | --- | --- | --- | --- |
| L01 | Vương miện nước: tấm nước dựng theo hàm tuổi, vành tách gai, mặt sau vẽ trước mặt trước | Không có nguồn ngoài; viết mới trong v1.5 | `runtime/vfx/splash.mjs`, `runtime/vfx/splash.jsx` | Đạt một phần (PoC 07): mảng liền lớn nhất 8.159 → 121.056 px; chưa thử trong cảnh phim | **A** (tự viết) |
| L02 | Biến thiên giá trị và độ ấm theo từng lá bằng `instanceColor`, và hệ số màu hiển thị cho đá/gỗ/san hô | Không có nguồn ngoài; viết mới trong v1.5 | `runtime/environments/production/variety.mjs`, `assets.jsx` | Đạt một phần (PoC 10): `leaves` 0,16 và `objects` 0,12 trên ba set, đo cùng lúc với scatter; lá đổi sắc nhìn thấy được ở tán gần, 0 px đổi trong lõi nhân vật | **A** (tự viết) |
| L03 | Đo render ↔ model: chiếu lại chuỗi biến đổi của actor và camera, rasterize tam giác, so với mask bằng IoU ở hai ngưỡng | Không có nguồn ngoài; viết mới trong v1.5 | `benchmark/v1.5/poc/12-rig/analyze.mjs` (chưa tách thành công cụ dùng chung) | Đạt (PoC 12): IoU 0,9614/0,9647 ở ngưỡng 128 và 0,9583/0,9613 ở ngưỡng 40; lệch bbox ≤ 7,1 px; lệch mép dưới lớn nhất 150 px ở ngưỡng 128 rớt còn 40,8 px ở ngưỡng 40 nên là khử răng cưa, không phải sai hình | **A** (tự viết) |

Bảng 3 tồn tại để không gán nhầm nguồn: các mục ở đây không sao chép hay chuyển giao từ repository nào, nên không có license hay attribution đi kèm.

## Tổng hợp quyết định

- **Adopt (8):** V01, V03, E02, E06, E07, E09, S01, S02.
- **Tự viết, không chuyển giao (3):** L01, L02, L03.
- **Adapt (10):** A01, A06, A07, A08, V02, V04, V05, V06, V07, E03, E05, E08.
- **Reimplement (5):** A02, A03, A04, A05, E01, E04.
- **Reference (3):** A03 (DQS), A09, V08.
- **Reject:** GPGPU wave sim, sparkle respawn `Math.random`, rippleStore singleton, Cruse reactive gait, `Water2`/`Reflector` mirror, `GodRaysEffect`, WebGPU/TSL, rapier, day-cycle streaming.

Không mục nào được đưa vào production trước khi có PoC và benchmark ở CP2/CP3. Không thêm dependency mới ở bước này; `postprocessing` chỉ cân nhắc nếu bloom chứng minh có lợi trong budget.
