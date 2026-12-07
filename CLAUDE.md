@AGENTS.md

Với phim hoạt hình 3D, bắt đầu từ [Lemo Animation Framework](framework/lemo-animation/README.md)
và [quy trình production](framework/lemo-animation/WORKFLOW.md).
Tra registry trước khi dựng tài sản, rồi tra [Technical Knowledge Library](framework/lemo-animation/knowledge/README.md)
theo bài toán trước khi viết code. Xem [skill sản xuất](framework/lemo-animation/skills/vt-character-production/SKILL.md)
và [skill nghiệm thu](framework/lemo-animation/skills/vt-character-review/SKILL.md).

Tại checkpoint mỹ thuật, mở [Visual Reference Library](framework/lemo-animation/benchmark/v1.5.1/REFERENCES.md), kiểm clip sạch và quyết định theo từng scope trước khi render phim đầy đủ.

Cho phim 3D, thực hiện bước `status → sync → seed → prepare` và ghi các mốc QA, kết quả và kinh nghiệm theo [Memory workflow](framework/lemo-animation/memory/README.md#vòng-đời-sản-xuất). Dùng CLI khi MCP chưa kết nối; dùng Registry và thẻ hiện tại khi DB gặp lỗi. Giữ trace để xác nhận nguồn đã dùng.
