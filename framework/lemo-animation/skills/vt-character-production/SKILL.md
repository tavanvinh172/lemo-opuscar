---
name: vt-character-production
description: Tạo hoặc chuyển thể nhân vật 3D cho VT Clips theo Lemo Animation Framework, gồm hồ sơ loài, look, rig, hành vi và media kiểm chứng. Dùng cho nhân vật và bài thử sản xuất của VT Clips.
---

Đọc [chuẩn](../../STANDARD.md), [workflow](../../WORKFLOW.md) và [style bible](../../ART-STYLE-BIBLE.md). Chốt câu chuyện, style, tỷ lệ, thời lượng và narration. Chạy `node tools/registry.mjs <tên-loài>` ở gốc framework để dò Character Registry, Environment Registry, Behavior Library, Camera Library và profile.

Khi đề bài là một câu chuyện hoặc phim giáo dục, chạy [lemo-storytelling](../lemo-storytelling/SKILL.md) trước đầu tư tài sản. Dùng hành động và hình kiểm chứng trong Story Specification để chọn rig, đạo cụ và điểm tương tác cần thiết.

Với Storytelling Production Test 3D, bàn giao clip từ pipeline production và bằng chứng render cùng revision. Hồ sơ Narrative Animatic Benchmark hỗ trợ chỉnh kịch bản và timing. Bằng chứng để rà mỹ thuật là nhân vật, môi trường và hành động trên clip 3D thực.

Tra [Technical Knowledge Library](../../knowledge/README.md) theo bài toán trước khi viết code. Mỗi thẻ dẫn tới API, ví dụ chạy được, test bảo vệ, lỗi thường gặp và nguồn kèm license. Kỹ thuật chưa có thẻ là kỹ thuật chưa đo, không tự viết lại.

Dùng model, rig và set hiện có qua [API production](../../API.md) nếu đạt yêu cầu. Chỉ scaffold tài sản mới khi registry thiếu khả năng cần thiết. Xác thực đặc trưng loài và chọn phương pháp dựng theo chuẩn. Dùng set cùng điểm tương tác thực tế để thử tư thế biên và mỗi hành vi phải có dấu hiệu đọc được khi tắt chữ, tiếng.

Giữ timeline thuộc phim. Đưa tài sản, logic, art kit hoặc kiểm tra dùng chung vào framework. Tăng revision khi sửa mỹ thuật hoặc chuyển động và cập nhật các phim ảnh hưởng theo phạm vi. Dựng từ `FilmComposition` với profile phù hợp hoặc dùng component React tùy chỉnh.

Chạy Quality Gates và xuất MP4, production lock, báo cáo và log sản xuất. Bàn giao ba trạng thái riêng, gắn revision camera, rig và bằng chứng với đúng phạm vi duyệt.

Dùng [Visual Reference Library](../../benchmark/v1.4/README.md) để chọn một mẫu đạt và một lỗi cần tránh. Chọn preset ánh sáng, phân lớp tiền/trung/hậu cảnh, đo silhouette nhân vật chính và vai phụ. Xem animatic, pose giới hạn và đoạn tương tác tắt chữ/tiếng trước bản xuất. Ghi lỗi, cách sửa và tiêu chí nghiệm thu theo [Visual QA](../../benchmark/v1.4/DEFECTS.md).

Sau phim, phân loại film-specific, reusable và framework-level. Chỉ đưa kết quả dùng lại vào đúng registry, art, behavior, environment hoặc QA. Bổ sung API, test và changelog.

Với bản sửa mỹ thuật, thử các phương án ở cùng camera, ánh sáng và pose. Xem thêm clip sạch 1× trước khi quyết định chất lượng chuyển động. Khi người dùng yêu cầu checkpoint, gắn bằng chứng khóa nguồn với từng phạm vi nhân vật, môi trường và chuyển động. Tiếp tục theo các phạm vi người dùng duyệt hoặc chỉ đạo dùng để dựng. Ghi riêng chỉ đạo sản xuất và duyệt mỹ thuật chính thức. [Art checkpoint](../../QUALITY-ASSURANCE.md#art-checkpoint-độc-lập).

Với chim săn mồi, giữ model đã duyệt và xây nhịp bằng quỹ đạo có vận tốc, bank khi đổi hướng, lông thứ cấp/sơ cấp trễ theo vai và chân đặt lệch nhịp. Cho mồi xoay quanh neo trên mỏ. Dùng cùng event mỏ cắt nước cho gợn, giọt và Foley. Đối chiếu [Bói v1.5.1 và Cá cung thủ v1.4](../../benchmark/directors-cut/README.md) và tra các thẻ 01, 07, 08, 09, 10 của [Technical Knowledge Library](../../knowledge/README.md).


## Chọn capability trước khi viết thuật toán

Đọc [Capability Inventory](../../benchmark/capability-research/CAPABILITY-INVENTORY.md) và [Integration Decisions](../../benchmark/capability-research/INTEGRATION-DECISIONS.md).

- Thân dài đi qua mép hoặc cửa có tuyến đạo diễn sẵn thì gọi `sampleBodyRoute`. Khi bracket lỗi, kiểm tuyến đủ dài và độ cong từng link. Đo chiều dài, bán kính, tự giao và xuyên vật trên mesh đã deform. Với rig chi, bắt đầu ở `twoBoneIK` và `constrainTwoContacts`.
- Rơi hoặc lao có quỹ đạo chỉ đạo sẵn thì dùng `fallAt`, `motionCurve` và event tiếp xúc. Khi prop cần truyền lực hoặc hạt phải va chạm, thử bake ở lab. Chạy `bakeFrames` với timestep, seed, phiên bản và thứ tự object khóa. Renderer chỉ cần `sampleBakedFrame`.
- Chọn shot từ `storyCameras`, sau đó lấy hai landmark liên quan tới hành động và đo `shotVisibility` trong các frame chuẩn bị/chạm/phản ứng. Xem cả khung sạch vì fit bounds có thể che khuất tiếp xúc.
- Dùng `eventFrame` để lên lịch. Dùng `checkEventSync` với onset lấy riêng từ action, camera, Foley, phụ đề, đồ họa và trạng thái thế giới. Nếu có lời thì đưa word onset được kiểm vào track narration. Kiểm yêu cầu offset và thử một onset cố ý sai. Tự dựng track đo từ dữ liệu dựng thay vì lấy mốc đã đặt: cắt máy bằng object view đang hoạt động, tiếp xúc bằng khoảng hở nhỏ nhất giữa polyline thân/đuôi và bề mặt, phụ đề bằng `activeCue`, Foley bằng DFT dải hẹp trên WAV so với trung vị cục bộ. Khai báo dung sai riêng từng track và assert đúng số cắt thật. Không đặt event hoặc Foley ở cuối cửa sổ blend; đo frame tiếp xúc rồi mới đặt.
- Trên macOS, khi Python gọi ffmpeg/ffprobe đi kèm Remotion, System Integrity Protection bỏ `DYLD_LIBRARY_PATH` khỏi tiến trình con và ffprobe có thể SIGABRT. Dùng wrapper shell tự export biến với đường dẫn được quote; không cài ffmpeg hệ thống vì sẽ lệch toolchain của production lock.
- Dùng `ActionCue` hoặc primitive SVG sẵn có. Neo vào landmark qua `makeProjection`. Kiểm bản sạch trước khi thêm đồ họa.
- BVH, Rapier và camera-controls là ứng viên lab. Xem [bằng chứng](../../benchmark/capability-research/BENCHMARK-RESULTS.md) và chạy fixture đúng loại scene trước khi thêm gói hoặc nhận QA.

Chạy `node framework/lemo-animation/tools/capability-validation.mjs <production-storage>` từ gốc repo sau khi cài lab theo lock. So cache và render theo tuần tự, seek ngẫu nhiên và nhiều worker trong cùng môi trường. [Dựng lại](../../benchmark/capability-research/README.md).

## Memory v1.6

[Memory workflow](../../memory/README.md#vòng-đời-sản-xuất) yêu cầu một trace từ trước khi lên kế hoạch. Ghi lại ID đã áp dụng và lý do loại bỏ, gắn kết quả Technical QA và Visual QA vào trace, rồi lưu đề xuất hoặc kinh nghiệm theo phạm vi. Giữ quyết định duyệt của người dùng trong hồ sơ đúng revision. Nếu memory không hoạt động, dùng Registry và Knowledge Library để tiếp tục.
