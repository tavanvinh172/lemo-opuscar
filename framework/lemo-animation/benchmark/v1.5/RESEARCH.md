# EXT-02/03 · External Repository Research

Ngày: 2026-12-06. Baseline Lemo: `7eb0896` (v1.4). Phạm vi: chỉ **đọc mã nguồn**. Không chạy demo, không cài dependency, không sao chép mã. Mọi kết luận tương thích trong tài liệu này là **chưa kiểm chứng** cho đến khi có PoC ở CP2/CP3.

## Phương pháp

- Clone nông (`--depth 1`) vào `/tmp/lemo-v15-research/`; ghi `git rev-parse HEAD`; đọc `LICENSE`.
- Đọc entry point → truy vết module kỹ thuật → đọc trực tiếp hàm/class/shader.
- Đếm sao bằng HTML GitHub tại thời điểm đọc (GitHub API trả 403 trong môi trường này).
- Phân loại trạng thái: `read-only` (đã đọc mã) · `demo-run` · `PoC` · `untested`.
- Tất cả mục dưới đây là `read-only` trừ khi ghi khác.

## 1. Tổng hợp repository

| Repository | Sao | Commit | License | Stack | Trạng thái |
| --- | ---: | --- | --- | --- | --- |
| `majidmanzarpour/threejs-procedural-animals` | 78 | `c95ae493` | MIT | ES modules + Three r160+, Web Worker bake | read-only |
| `majidmanzarpour/threejs-procedural-spider` | 94 | `763f814a` | MIT | Three 0.169, Vite, rAF loop | read-only |
| `sketchpunklabs/ossos` | 511 | `d1325d87` | MIT | TypeScript, gl-matrix, engine-agnostic | read-only |
| `jsantell/THREE.IK` | 591 | `cdd36502` | MIT | Three + Babel/Rollup, FABRIK | read-only |
| `cortiz2894/stylized-components` | 449 | `1cece0a2` | MIT | Next 16, R3F 9.5, three 0.182, postprocessing 6.38 | read-only |
| `pmndrs/postprocessing` | 3038 | `a1f10355` (v6.39.6) | Zlib | Vanilla ESM, peer three 0.168–0.187 | read-only |
| `mrdoob/three.js` (examples) | — | `ac92652` (`dev`) | MIT | Three 0.183 | read-only (raw files) |
| `dgreenheck/ez-tree` | 1813 | `dcf309bd` | MIT | Three ≥0.167, Vite, seeded MWC | read-only |
| `brunosimon/folio-2025` | 2101 | `70764a94` | MIT | Three 0.187 WebGPU + TSL, rapier | read-only |
| `CloudAI-X/threejs-skills` | 4887 | `0e181866` | MIT | 13 tệp `SKILL.md`, không script | read-only |

## 2. Chi tiết theo repo

### 2.1 threejs-procedural-animals (P0 — quan trọng nhất)

- Entry `src/index.js` → `createAnimal()`; pipeline `src/core/build/pipeline.js`.
- Mô hình: `src/core/sdf/sdf.js` `SDFModel` ghép ellipsoid, cone, `T_LENS` (mắt hạnh nhân), `T_FIN` (màng vây) bằng smooth-min `sminf`; `src/core/sdf/mesher.js` `meshSDF` dùng Surface Nets băng hẹp, chiếu Newton về mặt, normal từ gradient giải tích.
- Bộ xương: `src/core/rig/bird.js` `birdBones({neckSegs,jaw,primaries,secondaries,rectrices})`, `birdLimbs()`; `src/core/rig/quadruped.js`, `snake.js`, `spider.js`, `swimmer.js`. Có 24 loài, 6 kiểu thân, gồm chim (`chicken`, `crow`, `eagle`).
- Skin: `src/core/build/weights.js` `computeWeights` — chain weight theo arc-length cho trục thân, harmonic field cho chi; render bằng **dual-quaternion skinning** `src/core/render/dqs.js`.
- IK: `src/core/motion/bird.js` `solveLeg` (femur heuristic + `twoBone()` law-of-cosines cho tibia/tarsus với pole), `poseToes` cuộn/ban ngón có giới hạn chạm đất.
- Locomotion: bảng pha `stepGround`/`stepLegs` theo tốc độ (duty 0.72→0.6), walk và hop, đầu ổn định theo không gian khi thân nhấp nhô.
- Secondary: `src/core/motion/common.js` `Spring` (implicit Euler, tắt dần tới hạn, ổn định mọi dt), thở, xòe lông, đuôi.
- Xương chim chuẩn gồm cổ nhiều đốt, hàm, cánh `humerus/ulna/hand`, chân `femur/tibia/tarsus` + 4 ngón × 2 đốt, lông `pri/sec/rec`.
- **Chuyển giao:** dựng hình/weight là build-time → bake một lần, xác định. Chuyển động dùng state (spring, pha, vận tốc) → phải precompute fixed-step hoặc viết lại dạng đóng theo `time`. Wing FK và two-bone IK là hàm thuần, eval mỗi frame được.

### 2.2 threejs-procedural-spider

- `src/core/dynamics.js` `twoBoneKnee` (cosine law + pole) và `twoBoneKneeDecomposed`: giải độ dài chuỗi trong rest frame rồi xoay cả chuỗi bằng một phép quay gốc.
- `Spider.updateLegs`: dáng đi phản ứng theo Cruse rule, có tránh chướng ngại cho gối.
- Verlet antennae, SO1 spring.
- **Chuyển giao:** chỉ lấy ý tưởng toán của `twoBoneKneeDecomposed`; dáng đi reactive **loại** cho phim scripted vì phụ thuộc trạng thái thế giới liên tục.

### 2.3 ossos

- `src/ikrig/solvers/`: `FabrikSolver.ts` (15 vòng), `NaturalCCDSolver.ts`, `LimbSolver.ts` (analytic `lawcos_sss` + swing-twist), `ArcSinSolver`, `Catenary`, `HipSolver`.
- Skin `SkinDQ/DQT/RTS/MTX`; clip `src/animation/Animator.ts`; spring `src/bonespring/implicit_euler/SpringQuat.ts`; rig mẫu `BipedRig`, `QuadrupedRig`, `IKChain`.
- **Chuyển giao:** tham chiếu sạch cho two-bone analytic, FABRIK cố định vòng lặp (deterministic), spring quaternion. Không có anatomy procedural.

### 2.4 THREE.IK

- `src/IKChain.js` FABRIK thuần, `_forward/_backward`, gộp centroid sub-chain, ràng buộc bóng.
- Mutate world matrix của `THREE.Bone` mỗi vòng; mặc định 1 vòng, `tolerance 0.01`.
- **Chuyển giao:** thấp. Toán FABRIK dễ reimplement; ossos là tham chiếu tốt hơn.

### 2.5 stylized-components

- Toon ramp `makeToonRamp()` 2×1 `DataTexture` `[90,255]`, `RedFormat`, `NearestFilter`; vá shadow: bỏ `getShadow()` khi `dot(N,L)<=0` để tránh acne trên bước shade khác 0.
- Mặt nước: Voronoi `F1 − SmoothF1` với `smin(k=0.55)`, 9 ô, tâm ô `0.5+0.5*sin(t*speed+2π*hash)`; cạnh qua `smoothstep(edge±softness)` → ramp 3 màu; alpha theo `max(t,ripple)`; fade theo khoảng cách `1-pow(d/fadeDist,strength)`. Chi phí 2×9 vòng khoảng cách mỗi fragment.
- Gợn: tối đa 8 sự kiện, mỗi sự kiện 4 vòng `1-smoothstep(0,width,|dist-(t-t0-r*spacing)*speed|)`, fade `exp(-age*decay)`.
- Giao nước–vật: `WaterDepthIntersection` — `linearDepth`, `diff=|sceneD-waterD|`, foam `1-smoothstep(0,lineWidth,diff)` + `exp(-diff/glowWidth)`.
- Vật thể chạm nước: `DragonBalls` `wave/a + cos`, `sub=1-smoothstep(wy-s,wy+s,worldY)`, foam `exp(-d²)`, Fresnel `pow(1-NdotV,4.3)*3`.
- Tia sáng dưới nước: mask nửa độ phân giải + 40 tap march về hướng mặt trời, hash dither, trọng số `decay^i` chuẩn hóa theo tổng (không tích lũy); `strands=1+1.4*smoothstep(noise)` không làm sáng thêm.
- Glints: sao 4 cánh bằng `gl_PointCoord`; **respawn dùng `Math.random()` và `life += delta`** → loại.
- **Chuyển giao:** surface/ripple/waterline/light shaft đều stateless theo `t`; wave sim ping-pong và rippleStore singleton → loại.

### 2.6 pmndrs/postprocessing

- `EffectComposer` + `EffectPass`; `GodRaysEffect` cần vẽ cảnh nguồn sáng riêng; `BloomEffect` mipmap; `SMAAEffect`.
- Composer render mỗi frame là stateless; vòng `rAF` chỉ ở demo.
- **Chuyển giao:** có thể chạy per-frame trong Remotion nếu cần bloom/grade, nhưng chi phí và độ phức tạp cao. Ưu tiên supersampling offline (`scale: 2`) hơn MSAA/SMAA cho tính xác định.

### 2.7 three.js examples

- `examples/jsm/objects/Water.js`: camera phản chiếu + clip plane nghiêng + RT `HalfFloat` 512²; 4 tap normal map cuộn; `distortion=-normalTilt*(0.001+1/d)*20`; Fresnel `0.02+0.98*(1-θ)^5`; spec `pow(dir,100)*2`.
- `Water2.js` = Reflector + Refractor → **hai lần render cảnh mỗi frame**. `webgl_gpgpu_water` là heightfield ping-pong (state). `webgpu_volume_caustics` là TSL/WebGPU (ý tưởng chiếu caustic theo hướng khúc xạ, mã không dùng được).
- **Chuyển giao:** mirror water **loại** cho phim stylized; chỉ tham khảo công thức Fresnel/spec.

### 2.8 ez-tree

- `src/lib/tree.js`: tách **skeleton (chỉ nơi dùng RNG, MWC seed) / meshing (không RNG)** — điều kiện để LOD và re-mesh an toàn.
- `#growBranch` dùng frame tiết diện, `gnarliness` theo cấp, vector `branch.force` bị kẹp bởi bán kính; `trellis.js` bẻ hướng theo lưới trụ — force field như art direction.
- `generateChildBranches`: slot phân tầng theo chiều cao + hoán vị `shuffledIndices` để tách slot cao và slot góc (tránh xoắn ốc).
- Lá: quad, normal tùy biến `normalize(faceNormal + (vertex-origin))`, billboard hai trục vuông góc, `alphaTest`; LOD 100/250 với `sectionStride/segmentFactor/leafStride/leafScale≈1/√kept`, hysteresis 0.05, nối junction.
- Gió: 3 octave sine trên `simplex3(pos/uWindScale)`, biên độ × `uv.y` (gốc lá đứng yên).
- 16 preset JSON; demo đặt 100 cây ở r∈[175,500] chỉ làm silhouette trong sương `FogExp2`.

### 2.9 folio-2025

- `sources/Game/Terrain.js`, `World/Floor.js`: địa hình là **bản đồ dữ liệu nướng** 128×128 — r lớp cao, g lớp cỏ kiêm mask bóng nướng, b độ sâu nước/carve; màu lấy từ gradient 3 mốc.
- `World/Foliage.js`: 80 card ghép một geometry, đặt trên cầu bán kính `1-rng()³`, normal lerp 85% về normal cầu; yaw ngẫu nhiên, `lookAt` **hướng cố định** (không theo camera) → cụm tán dày, không pop.
- `Materials/MeshDefaultMaterial.js`: **bounce** từ màu địa hình cho normal hướng xuống; **core shadow dải** `smoothstep`; bóng đổ nhân rồi nhuộm màu; fog mix. Bóng có màu, không đen.
- `World/WaterSurface.js`: ripple/ice/splash/shore mask đọc từ dữ liệu địa hình; refraction `hashBlur(viewportSharedTexture)`.
- `Cycles/DayCycles.js`: 4 palette (lightColor, shadowColor, fogA/B, near/far). `Fog.js`: gradient xuyên tâm 2 màu. `Grass.js` 78.400 lá một buffer. `World/Leaves.js` particle GPU.
- **Chuyển giao:** triết lý ánh sáng/bóng màu/fog và terrain-data map; **loại** WebGPU/TSL, rapier, day cycle, streaming.

### 2.10 CloudAI-X/threejs-skills

- 13 `SKILL.md` phẳng: fundamentals, geometry, materials, lighting, shaders, textures, animation, loaders, interaction, postprocessing, performance, R3F, asset pipeline. Mỗi file: Quick Start → chủ đề → WebGPU/TSL → **Common Mistakes** (mẫu cũ → cách sửa r186 + lý do) → See Also.
- Hữu ích trực tiếp: `threejs-geometry` (InstancedMesh/BatchedMesh, `computeBoundingSphere` sau khi dời instance), `threejs-lighting` (contact shadow blob bằng canvas radial gradient), `threejs-shaders` (`onBeforeCompile`, `customProgramCacheKey`, attribute instanced), `threejs-performance` (đếm draw call, `DoubleSide`+`transparent` vẽ hai lần, LOD).
- Skill nội bộ hiện tại là **hợp đồng quy trình** ngắn, trỏ về `STANDARD.md`/`WORKFLOW.md`/`DEFECTS.md`; CloudAI là **sổ tay API** tự chứa. Nên giữ kiểu nội bộ, thêm mục "Common Mistakes" + header phiên bản.

## 3. Phát hiện cắt ngang

1. **Không repo nào có splash sheet/crown/giọt nước đầy đủ.** Phần này phải reimplement; chỉ có công thức waterline/foam để tham khảo.
2. **Chia build-time / run-time là chìa khóa.** procedural-animals và ez-tree đều tách dựng hình (bake, seed) khỏi đánh giá chuyển động. Lemo nên áp dụng cùng ranh giới.
3. **Muốn deterministic thì loại state.** Spring/Verlet/ping-pong/reactive gait chỉ dùng được nếu precompute fixed-step và lưu mảng theo frame.
4. **Chiều sâu môi trường đến từ palette, bóng màu và fog, không từ đa giác.** Đây là món rẻ nhất và tác động lớn nhất cho set ngập mặn.
5. **Cánh và chân chim có công thức rõ ràng để reimplement:** SDF thân, chain weight, bird bones, two-bone IK, toe curl.

## 4. Đề xuất PoC đầu tiên (CP2/CP3)

| Thứ tự | PoC | Nguồn | Tiêu chí đạt |
| --- | --- | --- | --- |
| 1 | `landmarks(id)` + `InteractionSequence` | hợp nhất landmark nội bộ v1.4 + ý tưởng attachment/procedural-animals | Phim không import hàm model; tái tạo được tia–mồi–nước của phim 003 trong scene test |
| 2 | Hai-bone IK + toe curl trên cành | procedural-animals `solveLeg/poseToes`, spider `twoBoneKneeDecomposed` | Chân bám cành nghiêng, không trượt/xuyên, seek ổn định |
| 3 | `JetStream` + `SplashCrown` + `Droplets` + ripple uniforms | stylized-components water/ripple/waterline | Tia cong liên tục, giọt tách, splash đọc được ở 1080×1920; ≤ budget |
| 4 | Contact shadow + palette/bóng màu cho mangrove | ez-tree/folio/threejs-skills | Nhân vật hết “nổi”; set sâu hơn ở cùng hình học |

## 5. Nguồn

Tất cả commit/license ghi ở mục 1. Đường dẫn đọc chi tiết nằm trong từng mục. Không có mã nguồn nào được sao chép vào Lemo ở bước này.
