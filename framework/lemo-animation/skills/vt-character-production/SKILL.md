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


## Memory v1.6

[Memory workflow](../../memory/README.md#vòng-đời-sản-xuất) yêu cầu một trace từ trước khi lên kế hoạch. Ghi lại ID đã áp dụng và lý do loại bỏ, gắn kết quả Technical QA và Visual QA vào trace, rồi lưu đề xuất hoặc kinh nghiệm theo phạm vi. Giữ quyết định duyệt của người dùng trong hồ sơ đúng revision. Nếu memory không hoạt động, dùng Registry và Knowledge Library để tiếp tục.
