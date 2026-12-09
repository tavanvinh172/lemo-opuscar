# Open-source research

Đối chiếu source, example, code license và release tại các revision đã ghim. Trạng thái bảo trì được ghi theo activity và tag đã quan sát. Manifest ghi SHA-256 để tải lại từng tệp. Các ví dụ upstream là bằng chứng kỹ thuật về API, với khả năng chạy trong Lemo được ghi riêng ở kết quả benchmark. [Manifest](upstream-manifest.json) · [Đánh giá dependency](DEPENDENCY-EVALUATION.md).

## argonautcode/animal-proc-anim · LEARN

Chain.resolve bám khoảng cách và kẹp góc tương đối. fabrikResolve dùng hai lượt forward/backward khi tác giả đặt đầu mút. Snake/Fish/Lizard minh họa cách lấy chain làm skeleton vẽ. Đây là Processing/PVector 2D có state qua mỗi lượt draw; dùng ý tưởng, không đưa JVM vào renderer. [Chain.pde](https://github.com/argonautcode/animal-proc-anim/blob/cb171e8c386494a9d92dd47ea3422f84f7fbaa8d/Chain.pde) · [Snake.pde](https://github.com/argonautcode/animal-proc-anim/blob/cb171e8c386494a9d92dd47ea3422f84f7fbaa8d/Snake.pde) · [Fish.pde](https://github.com/argonautcode/animal-proc-anim/blob/cb171e8c386494a9d92dd47ea3422f84f7fbaa8d/Fish.pde) · [Lizard.pde](https://github.com/argonautcode/animal-proc-anim/blob/cb171e8c386494a9d92dd47ea3422f84f7fbaa8d/Lizard.pde).

Code MIT. Nguồn 2024-07-17, tag chưa xác minh tag qua release API. [Commit](https://github.com/argonautcode/animal-proc-anim/tree/cb171e8c386494a9d92dd47ea3422f84f7fbaa8d).

## InteractiveComputerGraphics/PositionBasedDynamics · LEARN

Distance và angular constraints hiệu chỉnh pose theo trọng số/độ cứng. XPBD thêm compliance tỉ lệ theo dt² và tích lũy lambda. ElasticRod mô tả xoắn/uốn mà solver link B01 chưa xử lý. Demo cloth, rod, rigid-body dùng C++/Eigen và toolchain của dự án. [PositionBasedDynamics.cpp](https://github.com/InteractiveComputerGraphics/PositionBasedDynamics/blob/10a70bc146a97873dc3c8fef372f5217e010542e/PositionBasedDynamics/PositionBasedDynamics.cpp) · [XPBD.cpp](https://github.com/InteractiveComputerGraphics/PositionBasedDynamics/blob/10a70bc146a97873dc3c8fef372f5217e010542e/PositionBasedDynamics/XPBD.cpp) · [PositionBasedElasticRods.cpp](https://github.com/InteractiveComputerGraphics/PositionBasedDynamics/blob/10a70bc146a97873dc3c8fef372f5217e010542e/PositionBasedDynamics/PositionBasedElasticRods.cpp) · [main.cpp](https://github.com/InteractiveComputerGraphics/PositionBasedDynamics/blob/10a70bc146a97873dc3c8fef372f5217e010542e/Demos/ClothDemo/main.cpp).

Code MIT. Nguồn 2026-09-01, tag 2.2.0. [Commit](https://github.com/InteractiveComputerGraphics/PositionBasedDynamics/tree/10a70bc146a97873dc3c8fef372f5217e010542e).

## mrdoob/three.js · ADOPT

Curve.getLengths xấp xỉ độ dài bằng bảng mẫu; getPointAt chọn vị trí theo độ dài cung, chord của một link trên đoạn cong vẫn ngắn hơn cung. TubeGeometry xây Frenet frames và các vòng bán kính. Cùng stack ở B01, B04 và reel. So với việc giữ chord bằng solver Lemo khi cần chiều dài từng đốt. [Curve.js](https://github.com/mrdoob/three.js/blob/1939c35f2d92a4c870568da011aab54dabdfdd30/src/extras/core/Curve.js) · [TubeGeometry.js](https://github.com/mrdoob/three.js/blob/1939c35f2d92a4c870568da011aab54dabdfdd30/src/geometries/TubeGeometry.js) · [webgl_geometry_extrude_splines.html](https://github.com/mrdoob/three.js/blob/1939c35f2d92a4c870568da011aab54dabdfdd30/examples/webgl_geometry_extrude_splines.html).

Code MIT. Nguồn tag r183, tag r183. [Commit](https://github.com/mrdoob/three.js/tree/1939c35f2d92a4c870568da011aab54dabdfdd30).

## gkjohnson/three-mesh-bvh · ADAPT · lab

MeshBVH duyệt node, biến đổi geometry qua matrix và tái sử dụng tree tĩnh. shapecast cho phép culling theo bounds. Example character movement kiểm điểm gần nhất của capsule/triangle. intersectsGeometry là giao mặt nên vật chứa trọn vật khác trả falsy. Với geometry biến dạng có refit, chưa đo chi phí ở production. [MeshBVH.js](https://github.com/gkjohnson/three-mesh-bvh/blob/ecd2a16927255f7e9a278e6d0150d68018482408/src/core/MeshBVH.js) · [shapecast.js](https://github.com/gkjohnson/three-mesh-bvh/blob/ecd2a16927255f7e9a278e6d0150d68018482408/src/core/cast/shapecast.js) · [objectbvh_characterMovement.js](https://github.com/gkjohnson/three-mesh-bvh/blob/ecd2a16927255f7e9a278e6d0150d68018482408/example/objectbvh_characterMovement.js).

Code MIT. Nguồn 2026-12-09, tag v0.10.0. [Commit](https://github.com/gkjohnson/three-mesh-bvh/tree/ecd2a16927255f7e9a278e6d0150d68018482408).

## dimforge/rapier · ADAPT · lab

Physics pipeline resolve gravity, joint và contact; JS có event queue, castShape, snapshot. Thư viện có build compat và deterministic-compat. B02 thử capsule cast và signed contact tại một cành; B03 đo release, vật đẩy vật, hạt, và đọc lại cache. Standard và deterministic build trùng hash trong fixture macOS này. [world.ts](https://github.com/dimforge/rapier/blob/475caa3ff4646fd9a796b67d14116256f4962bc7/bindings/typescript/src.ts/pipeline/world.ts) · [shape.ts](https://github.com/dimforge/rapier/blob/475caa3ff4646fd9a796b67d14116256f4962bc7/bindings/typescript/src.ts/geometry/shape.ts) · [query_pipeline.rs](https://github.com/dimforge/rapier/blob/475caa3ff4646fd9a796b67d14116256f4962bc7/src/pipeline/query_pipeline.rs) · [contact_filter3.rs](https://github.com/dimforge/rapier/blob/475caa3ff4646fd9a796b67d14116256f4962bc7/bindings/bevy_rapier/bevy_rapier3d/examples/contact_filter3.rs) · [Điều kiện deterministic của upstream](https://rapier.rs/docs/user_guides/javascript/determinism/).

Code Apache-2.0. Nguồn 2026-10-10, tag chưa xác minh tag qua release API. [Commit](https://github.com/dimforge/rapier/tree/475caa3ff4646fd9a796b67d14116256f4962bc7).

## jrouwe/JoltPhysics.js · LEARN

CMake biên dịch bindings Emscripten và có CROSS_PLATFORM_DETERMINISTIC mặc định OFF. Soft-body demo có cấu hình vertex/face/constraint; cần quản lý vòng đời WASM. Chưa chạy vì B03 đã có đối chứng rigid Rapier, ưu tiên Jolt khi yêu cầu soft body. [CMakeLists.txt](https://github.com/jrouwe/JoltPhysics.js/blob/9d1d7aa73729b726c05402a28cbdbe129e5e2e43/CMakeLists.txt) · [HelloWorld.js](https://github.com/jrouwe/JoltPhysics.js/blob/9d1d7aa73729b726c05402a28cbdbe129e5e2e43/helloworld/HelloWorld.js) · [soft_body.html](https://github.com/jrouwe/JoltPhysics.js/blob/9d1d7aa73729b726c05402a28cbdbe129e5e2e43/Examples/soft/soft_body.html) · [LICENSE](https://github.com/jrouwe/JoltPhysics.js/blob/9d1d7aa73729b726c05402a28cbdbe129e5e2e43/Examples/assets/LICENSE).

Code MIT. Nguồn 2026-11-21, tag 1.1.2. [Commit](https://github.com/jrouwe/JoltPhysics.js/tree/9d1d7aa73729b726c05402a28cbdbe129e5e2e43).

## yomotsu/camera-controls · ADAPT · lab

CameraControls fitToBox tính khoảng cách và offset; update(delta) làm mượt qua state. B04 thử fit tức thời với update(0) và DOMRect shim trên Node. Đưa số fit vào pose camera khóa, dùng Lemo dolly khi render theo frame. [CameraControls.ts](https://github.com/yomotsu/camera-controls/blob/c51601107e266097edf6a9caa57bfa9eaa77427c/src/CameraControls.ts) · [auto-rotate.html](https://github.com/yomotsu/camera-controls/blob/c51601107e266097edf6a9caa57bfa9eaa77427c/examples/auto-rotate.html).

Code MIT. Nguồn 2026-02-02, tag v3.1.2. [Commit](https://github.com/yomotsu/camera-controls/tree/c51601107e266097edf6a9caa57bfa9eaa77427c).

## theatre-js/theatre · LEARN

Sequence position/keyframe interpolation đọc được bằng tọa độ timeline; audio playback/controller có driver theo thời gian. Xuất số liệu keyframe nếu dùng authoring. Source pin 2024 và release chưa xác minh từ API, cần cân nhắc chi phí duy trì editor. [Sequence.ts](https://github.com/theatre-js/theatre/blob/6ea82b938ea49609489f6377ded693ccc6ee8f5b/packages/core/src/sequences/Sequence.ts) · [AudioPlaybackController.ts](https://github.com/theatre-js/theatre/blob/6ea82b938ea49609489f6377ded693ccc6ee8f5b/packages/core/src/sequences/playbackControllers/AudioPlaybackController.ts) · [Scene.tsx](https://github.com/theatre-js/theatre/blob/6ea82b938ea49609489f6377ded693ccc6ee8f5b/compat-tests/fixtures/basic-react17/package/src/App/Scene.tsx).

Code Apache-2.0. Nguồn 2024-04-11, tag chưa xác minh tag qua release API. [Commit](https://github.com/theatre-js/theatre/tree/6ea82b938ea49609489f6377ded693ccc6ee8f5b).

## pmndrs/postprocessing · LEARN

EffectComposer quản lý render targets/pass; SSAO dùng depth, normals và sampling trên GPU. Peer Three bao phủ 0.183. Dựng A/B trước khi thêm composer và kiểm các pass lưu lịch sử qua seek. License Zlib cho code, manual textures CC BY 4.0 trừ ghi chú và SVG icon Apache 2.0. [EffectComposer.js](https://github.com/pmndrs/postprocessing/blob/a1f103559d15cf56cbcbb15d4373711b09418f3f/src/core/EffectComposer.js) · [SSAOEffect.js](https://github.com/pmndrs/postprocessing/blob/a1f103559d15cf56cbcbb15d4373711b09418f3f/src/effects/SSAOEffect.js) · [BloomDemo.js](https://github.com/pmndrs/postprocessing/blob/a1f103559d15cf56cbcbb15d4373711b09418f3f/demo/src/demos/BloomDemo.js) · [LICENSE.md](https://github.com/pmndrs/postprocessing/blob/a1f103559d15cf56cbcbb15d4373711b09418f3f/manual/static/img/textures/LICENSE.md) · [LICENSE.md](https://github.com/pmndrs/postprocessing/blob/a1f103559d15cf56cbcbb15d4373711b09418f3f/manual/static/img/svg/LICENSE.md).

Code Zlib. Nguồn 2026-11-01, tag v6.39.6. [Commit](https://github.com/pmndrs/postprocessing/tree/a1f103559d15cf56cbcbb15d4373711b09418f3f).

## pmndrs/drei · LEARN

Bounds có refresh/fit/clip và interpolation. ContactShadows render depth/blur targets và điều khiển lượt theo useFrame. Fiber 9 và React 19 nằm trong peer range. Lemo đã có toon/outline/contact shadow, chưa đo chi phí GPU hoặc ảnh cải thiện. [Bounds.tsx](https://github.com/pmndrs/drei/blob/cde4f6aedb2a8a2cc22ea6b6b5209ce4dca3d823/src/core/Bounds.tsx) · [ContactShadows.tsx](https://github.com/pmndrs/drei/blob/cde4f6aedb2a8a2cc22ea6b6b5209ce4dca3d823/src/core/ContactShadows.tsx) · [AccumulativeShadows.stories.tsx](https://github.com/pmndrs/drei/blob/cde4f6aedb2a8a2cc22ea6b6b5209ce4dca3d823/.storybook/stories/AccumulativeShadows.stories.tsx).

Code MIT. Nguồn 2026-12-03, tag v10.7.9. [Commit](https://github.com/pmndrs/drei/tree/cde4f6aedb2a8a2cc22ea6b6b5209ce4dca3d823).

## motion-canvas/motion-canvas · LEARN

Line có arrow/trim và tween dùng generator scheduler. Camera, timeline và export riêng hợp với authoring độc lập. Dùng thiết kế cue nhưng giữ SVG và đồng hồ Remotion của Lemo; B05 đã đổi pixel theo cả chín loại. [Line.ts](https://github.com/motion-canvas/motion-canvas/blob/7b91435c301d530351dcf5ebb91dd139c002e405/packages/2d/src/lib/components/Line.ts) · [tween.ts](https://github.com/motion-canvas/motion-canvas/blob/7b91435c301d530351dcf5ebb91dd139c002e405/packages/core/src/tweening/tween.ts) · [query.test.tsx](https://github.com/motion-canvas/motion-canvas/blob/7b91435c301d530351dcf5ebb91dd139c002e405/packages/2d/src/lib/components/__tests__/query.test.tsx).

Code MIT. Nguồn 2026-07-02, tag v3.17.2. [Commit](https://github.com/motion-canvas/motion-canvas/tree/7b91435c301d530351dcf5ebb91dd139c002e405).

## pixijs/pixijs · REJECT · runtime

Graphics cần renderer 2D riêng, Ticker chạy clock liên tục theo frame browser. Manual seek/render có thể làm được nhưng đòi thêm adapter và context. Các diagram B05 chưa cần sprite batch/WebGPU. [Ticker.ts](https://github.com/pixijs/pixijs/blob/5e6694b9b23ba16d0449d3a7a2ff053d8ed9aaa5/src/ticker/Ticker.ts) · [Graphics.ts](https://github.com/pixijs/pixijs/blob/5e6694b9b23ba16d0449d3a7a2ff053d8ed9aaa5/src/scene/graphics/shared/Graphics.ts) · [animated-sprite_particles.ts](https://github.com/pixijs/pixijs/blob/5e6694b9b23ba16d0449d3a7a2ff053d8ed9aaa5/examples/animated-sprite_particles.ts).

Code MIT. Nguồn 2026-11-30, tag v8.23.0. [Commit](https://github.com/pixijs/pixijs/tree/5e6694b9b23ba16d0449d3a7a2ff053d8ed9aaa5).

## m-bain/whisperX · ADAPT · thiết kế offline

alignment.py cắt audio theo segment rồi dùng model CTC/Wav2Vec2 để xuất từ và mốc. Phần Python/Torch/model tách khỏi renderer. BSD-2-Clause của code không cấp quyền cho weights. Model mặc định tiếng Việt CC BY-NC 4.0 nên không đưa vào mặc định thương mại. Chưa tải weights và chưa chạy ASR vì narration tắt. [alignment.py](https://github.com/m-bain/whisperX/blob/8d8e43bf3698dd1df4b011c0f1a8dd1d468ae365/whisperx/alignment.py) · [test_word_timestamp_interpolation.py](https://github.com/m-bain/whisperX/blob/8d8e43bf3698dd1df4b011c0f1a8dd1d468ae365/tests/test_word_timestamp_interpolation.py) · [pyproject.toml](https://github.com/m-bain/whisperX/blob/8d8e43bf3698dd1df4b011c0f1a8dd1d468ae365/pyproject.toml) · [Model card tiếng Việt](https://huggingface.co/nguyenvulebinh/wav2vec2-base-vi-vlsp2020).

Code BSD-2-Clause. Nguồn 2026-11-21, tag v3.8.6. [Commit](https://github.com/m-bain/whisperX/tree/8d8e43bf3698dd1df4b011c0f1a8dd1d468ae365).

## Breakthrough/PySceneDetect · ADAPT · gợi ý biên tập

ContentDetector lấy chênh hue/saturation/luma/edges, AdaptiveDetector dùng trung bình lân cận. Tag 0.7.4 thấy trên remote; phép thử dùng 0.6.7.1 với OpenCV. Adaptive tìm đúng 1/2 cut, Content tìm 0/2 với mặc định. Giữ cut do biên tập gắn nhãn làm nguồn. [content_detector.py](https://github.com/Breakthrough/PySceneDetect/blob/f8e1914f9057a2d9692738ca0fece14fc4b2ecad/scenedetect/detectors/content_detector.py) · [adaptive_detector.py](https://github.com/Breakthrough/PySceneDetect/blob/f8e1914f9057a2d9692738ca0fece14fc4b2ecad/scenedetect/detectors/adaptive_detector.py).

Code BSD-3-Clause. Nguồn 2026-12-05, tag v0.7.4. [Commit](https://github.com/Breakthrough/PySceneDetect/tree/30337dd07c3ae399def2d685e3bff3c5c26518b8).

## pmndrs/react-three-rapier · LEARN

Ví dụ contact-force và contact-skin cho thấy tích hợp R3F thực tế. Physics component gắn vòng step và callback vào cây scene. Offline bake trực tiếp cho B03 giúp render độc lập với vòng step đó. [Physics.tsx](https://github.com/pmndrs/react-three-rapier/blob/ae5c3fede5ca489fd7eaa8271e9d9c5eabc88e98/packages/react-three-rapier/src/components/Physics.tsx) · [ContactForceEventsExample.tsx](https://github.com/pmndrs/react-three-rapier/blob/ae5c3fede5ca489fd7eaa8271e9d9c5eabc88e98/demo/src/examples/contact-force-events/ContactForceEventsExample.tsx) · [ContactSkinExample.tsx](https://github.com/pmndrs/react-three-rapier/blob/ae5c3fede5ca489fd7eaa8271e9d9c5eabc88e98/demo/src/examples/contact-skin/ContactSkinExample.tsx).

Code MIT. Nguồn 2025-11-03, tag chưa xác minh tag qua release API. [Commit](https://github.com/pmndrs/react-three-rapier/tree/ae5c3fede5ca489fd7eaa8271e9d9c5eabc88e98).
