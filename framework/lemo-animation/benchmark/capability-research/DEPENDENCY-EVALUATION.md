# Dependency evaluation

Runtime ghim Remotion 4.0.543, R3F 9 và Three 0.183.2. Lab có lock riêng, kể cả build Rapier deterministic. Kiểm license code, assets, weights độc lập. Các phép chạy lab dùng dụng cụ tổng hợp và mã nội bộ. [Source đã đọc](OPEN-SOURCE-RESEARCH.md) · [Lab lock](lab-package-lock.json) · [Bytes package](dependency-size.json).

| Giải pháp | Tương thích và dependency chính | Seek và headless | Công sức cho Agent và chi phí đo được |
|---|---|---|---|
| Three.js r183 | Đã ở runtime. JS thuần cho Curve và QA, WebGL cho render. | Curve/pose explicit cho seek, Node cho hình học, Chromium cho PNG. | Thấp qua API Lemo. Đã chạy macOS và lượt Windows cũ. |
| animal-proc-anim | Processing/Java, Vector 2D. | Tách toán học mới seek được; không chạy trực tiếp trong Remotion. | Cao nếu chuyển toàn bộ. Đã đọc code, chưa đo JVM. |
| PositionBasedDynamics | C++/Eigen; demo OpenGL và build riêng cho từng OS. | Solver tích phân state, cần bake và toolchain. | Cao. Đã đọc constraints, chưa build native và chưa đo RAM. |
| three-mesh-bvh 0.10.0 | CPU, peer Three ≥0.159. Khoảng 2,64 MB unpacked. | Build/refit rõ, query hình học trong Node; browser nếu cần. | Trung bình. Cần cùng hệ tọa độ, chuẩn hóa boolean, hiểu surface/volume. B02 đo build và query. |
| Rapier compat / deterministic-compat 0.21.0 | WASM CPU, độc lập Three. Khoảng 15,04 MB và 15,13 MB unpacked. | World có state, offline bake và khóa thứ tự thêm body. Node chạy cả hai build. | Trung bình qua cache adapter. Fixture 181 frame, 29 body, 0,95 MB JSON. |
| JoltPhysics.js 1.1.2 | Emscripten/WASM CPU, cờ ABI và deterministic tùy build. | Headless khả thi với binding, cần bake. | Cao vì lifecycle, shape/joint config. Chưa chạy package. |
| camera-controls 3.1.2 | Peer Three ≥0.126.1, khoảng 0,38 MB. | Fit tức thời chạy Node với DOMRect. Driver smoothing theo delta giữ state nên cần bake nếu dùng trajectory. | Thấp cho fit một layout. Trung bình cho authoring. B04 vẫn cần QA che khuất. |
| Theatre.js | Core/Studio riêng, editor browser và state sequence. | Seek sequence được khi driver tường minh; xuất keyframes offline là đường tích hợp. | Cao để chuẩn hóa schema và callback. Chưa đo browser/RAM. |
| postprocessing 6.39.6 | Peer Three ≥0.168 <0.188, WebGL composer và FBO. | Chromium có GPU/software renderer. Pass phụ thuộc lịch sử phải reset/bake hoặc dùng pass độc lập. | Trung bình tới cao. VRAM/thời gian chưa đo. |
| Drei 10.7.9 | React 19, Fiber 9, helper và peer Three tương thích. | Bounds dùng được trong R3F; shadows có render targets, bộ đếm và hooks. | Thấp với demo tương thích, trung bình khi đảm bảo seek và chủ động invalidation. Chưa đo GPU. |
| Motion Canvas 3.17.2 | Project player, generator timeline và renderer 2D riêng. | Có chế độ render riêng; tích hợp bằng dữ liệu xuất khi cần. | Cao cho hai scheduler. Chưa đo package tree/CPU. |
| PixiJS 8.23.0 | WebGL/WebGPU riêng, thêm context trên cùng browser. | Cần quản lý assets và tick thủ công để seek. | Cao cho cue đơn giản. Chưa đo lợi ích GPU. |
| WhisperX 3.8.6 | Python, Torch, torchaudio, Transformers và model. CPU có thể, tùy thiết bị cho GPU. | Offline chỉ xuất timestamp. Khóa model, precision và backend nếu so kết quả. | Cao cho license/model ngôn ngữ. Chưa cài và chưa đo CPU/GPU/weights. |
| PySceneDetect 0.6.7.1 | Python + OpenCV 5.1.0 trong lab. Wheel OpenCV tải khoảng 25,8 MB cho macOS ARM64. | CPU headless. Detector đọc theo thứ tự, danh sách cut có thể tra theo frame. | Thấp nếu chỉ sinh candidate và đọc JSON. Lab 420 frame chạy khoảng 0,1 giây mỗi detector. |
| React Three Rapier | R3F binding và WASM chung. | Hook bước simulation theo clock. Dùng cache thay live physics cho render seek. | Trung bình/cao để ghim lịch step. Đã đọc source/demo, chưa chạy binding. |

macOS ARM64 Apple M5, Node 26.13.1, Edge 158 và ANGLE Metal đã chạy bảng mới. Windows có vòng thử trước với fixture cũ. Linux và so hash của **cùng build/cùng fixture** giữa OS chưa có số đo. JSON ghi RAM toàn máy 16 GiB và RSS process sau benchmark, gồm Node, hai WASM build và module đang sống. RSS và thời gian là số đo lab, chưa phải peak VRAM hay chi phí dựng phim. [Số đo](benchmark-summary.json).

Lock gốc có 2 package entry và Three 0.170.0. Lock framework có 307 entry kể cả gói native tùy nền tảng, dùng Three 0.183.2. Lab giữ năm direct package. B01–B06 được chạy lại với Three 0.183.2 ở cả framework và lab. Hash physics, báo cáo camera và kết luận B02 khớp lượt lab 0.183.0. [Lượt cùng phiên bản Three](../../../../films/capability-research/macos/exact-three/validation-results.json).
