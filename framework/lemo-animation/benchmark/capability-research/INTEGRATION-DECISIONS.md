# Integration decisions

| Giải pháp | Quyết định | Vị trí và căn cứ |
|---|---|---|
| Three.js hiện có | **ADOPT** | Giữ Curve, geometry, camera và raycast của r183. Dùng từ code Lemo qua thuần frame và geometry. |
| animal-proc-anim | **LEARN** | Dùng ý tưởng khoảng cách chain, hướng và giới hạn góc. Processing 2D cập nhật state tuần tự. |
| PositionBasedDynamics | **LEARN** | Học distance/angular và XPBD compliance, elastic rods. Toolchain native và solver mềm chưa qua ca so sánh của Lemo. |
| three-mesh-bvh | **ADAPT · lab** | Giữ cây BVH tĩnh trong fixture, chuẩn hóa kết quả về boolean. Parity với Lemo trên kính/vành. Tốc độ thay đổi theo lưới, containment cần truy vấn riêng. |
| Rapier | **ADAPT · lab** | Fixed step, collision event, bake và checkpoint. Giữ WASM trong tool chuẩn bị dữ liệu tùy chọn. Articulated proxy và chất hạt trong B03 đủ cho thử nghiệm, cần ca quay thật trước khi dùng cho production. |
| JoltPhysics.js | **LEARN** | WASM và demo soft body đáng dùng cho đối chứng khi cần vật mềm hoặc joint phức tạp. Hiện chưa có benchmark Jolt. |
| camera-controls | **ADAPT · lab** | Fit bounds dùng được ở bước layout. Fit 11/11 mốc, điểm chạm vẫn khuất. Production giữ pose camera do Lemo resolve, QA đo ray theo landmark. |
| Theatre.js | **LEARN** | Kiến trúc sequence seek và keyframe chỉ phù hợp thử ở authoring offline với dữ liệu xuất rõ schema. |
| postprocessing | **LEARN** | Xem cách quản lý normal pass, buffer và composer. Cần hình A/B và số đo GPU. |
| Drei | **LEARN** | Tham khảo Bounds và ContactShadows. Lemo đã có giải pháp phù hợp cho lớp bóng và framing hiện tại. |
| Motion Canvas | **LEARN** | Học cách dùng component Line và timeline cho sơ đồ. Lemo đã có React SVG chạy trực tiếp theo frame. |
| PixiJS | **REJECT · runtime** | Renderer 2D và Ticker riêng làm tăng tích hợp. Chín cue hiện đã chạy trong cùng stack. |
| WhisperX | **ADAPT · thiết kế offline** | Schema nhận word timestamps để QA khi có lời. Chưa chạy model. Weights tiếng Việt mặc định có điều khoản NC. |
| PySceneDetect | **ADAPT · gợi ý biên tập** | Adaptive tìm 1/2 cut của reel. Dùng danh sách candidate bên cạnh nhãn cut, giữ quyền quyết định ở timeline. |
| React Three Rapier | **LEARN** | Tham khảo ví dụ contact event và contact skin. Bake qua Rapier trực tiếp để worker render chỉ đọc dữ liệu. |

Các API Lemo thêm vào runtime gồm `sampleBodyRoute`, `bakeFrames`, `sampleBakedFrame`, `eventFrame`, `checkEventSync`, `shotVisibility` và `ActionCue`. R04 prototype 0–9 giây gọi `sampleBodyRoute`. Tuyến bò và tiết diện thân vẫn do phim cung cấp. Test lại trên môi trường nền/vành/cửa độc lập, với thân rắn và đuôi thuôn. Runtime dùng lock hiện hành. [Benchmark](BENCHMARK-RESULTS.md) · [API](../../API.md).
