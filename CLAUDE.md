@AGENTS.md

Với phim hoạt hình 3D, bắt đầu từ [Lemo Animation Framework](framework/lemo-animation/README.md)
và [quy trình production](framework/lemo-animation/WORKFLOW.md).
Khi phát triển hoặc sửa câu chuyện, storyboard hay nhịp dựng, tự động đọc [Lemo Storytelling Skill](framework/lemo-animation/skills/lemo-storytelling/SKILL.md). Truy xuất Memory trước treatment. Viết Story Specification, thử storyboard sạch chữ và âm, rồi chốt Storytelling Quality Gate trước modeling production và duyệt mỹ thuật. Dùng Narration & Editing Profile theo lựa chọn lời dẫn của phim và ghi Narrative Review sau xuất.
Tra registry trước khi dựng tài sản, rồi tra [Technical Knowledge Library](framework/lemo-animation/knowledge/README.md)
theo bài toán trước khi viết code. Xem [skill sản xuất](framework/lemo-animation/skills/vt-character-production/SKILL.md)
và [skill nghiệm thu](framework/lemo-animation/skills/vt-character-review/SKILL.md).

Tại checkpoint mỹ thuật, mở [Visual Reference Library](framework/lemo-animation/benchmark/v1.5.1/REFERENCES.md), kiểm clip sạch và quyết định theo từng scope trước khi render phim đầy đủ.

Cho phim 3D, thực hiện bước `status → sync → seed → prepare` và ghi các mốc QA, kết quả và kinh nghiệm theo [Memory workflow](framework/lemo-animation/memory/README.md#vòng-đời-sản-xuất). Dùng CLI khi MCP chưa kết nối; dùng Registry và thẻ hiện tại khi DB gặp lỗi. Giữ trace để xác nhận nguồn đã dùng.
