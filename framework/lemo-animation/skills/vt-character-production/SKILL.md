---
name: vt-character-production
description: Tạo hoặc chuyển thể nhân vật 3D cho VT Clips theo Lemo Animation Framework, gồm hồ sơ loài, look, rig, hành vi và media kiểm chứng. Dùng cho nhân vật và bài thử sản xuất của VT Clips.
---

Đọc [chuẩn](../../STANDARD.md), [workflow](../../WORKFLOW.md) và [style bible](../../ART-STYLE-BIBLE.md). Chốt câu chuyện, style, tỷ lệ, thời lượng và narration. Chạy `node tools/registry.mjs <tên-loài>` ở gốc framework để dò Character Registry, Environment Registry, Behavior Library, Camera Library và profile.

Dùng model, rig và set hiện có qua [API production](../../API.md) nếu đạt yêu cầu. Chỉ scaffold tài sản mới khi registry thiếu khả năng cần thiết. Xác thực đặc trưng loài và chọn phương pháp dựng theo chuẩn. Dùng set cùng điểm tương tác thực tế để thử tư thế biên và mỗi hành vi phải có dấu hiệu đọc được khi tắt chữ, tiếng.

Giữ timeline thuộc phim. Đưa tài sản, logic, art kit hoặc kiểm tra dùng chung vào framework. Tăng revision khi sửa mỹ thuật hoặc chuyển động và cập nhật các phim ảnh hưởng theo phạm vi. Dựng từ `FilmComposition` với profile phù hợp hoặc dùng component React tùy chỉnh.

Chạy Quality Gates và xuất MP4, production lock, báo cáo và log sản xuất. Bàn giao ba trạng thái riêng, gắn revision camera, rig và bằng chứng với đúng phạm vi duyệt.
