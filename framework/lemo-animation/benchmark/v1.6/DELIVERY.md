# Bàn giao v1.6

| Hạng mục | Trạng thái |
| --- | --- |
| Baseline, kiến trúc và schema | Hoàn thành. Ghi SHA của nhánh remote, quyền sở hữu dữ liệu, ER diagram và hai migrations. |
| SQLite, index, CLI/MCP, retrieval và quan hệ | Đã triển khai và chạy kiểm tra cục bộ. Khoanh đường dẫn, lọc revision, đối chiếu checksum và dùng fallback khi thiếu FTS5. MCP stdio có kiểm handshake và các lỗi đầu vào. |
| Kinh nghiệm, lỗi, sở thích và governance | Đã triển khai. Hiện có năm kinh nghiệm lịch sử có bằng chứng. Ghi phản hồi người dùng ở hồ sơ riêng; quyết định duyệt lấy từ hồ sơ nghệ thuật. |
| Vòng lặp sản xuất và analytics | Đã kiểm chứng có trace, áp dụng, QA, ghi bằng chứng và truy xuất lại giữa hai phiên. Báo số đo theo scope. Chưa đo xu hướng qua một loạt phim hoàn chỉnh. |
| Benchmark A/B/C | A đạt 38/38 theo tiêu chí hit và âm tính trên dataset này. B không cho thấy cải thiện thời gian. C chứng minh tái sử dụng một kinh nghiệm đã kiểm chứng ở phiên độc lập. |
| Compatibility và regression | 91 unit test Node, bảy bài memory và 35 mốc render kiểm trên macOS. Director’s Cut giữ nguyên fingerprint của production lock. Có hướng dẫn Windows; chưa chạy Windows hoặc Claude Code trực tiếp. |
| Production Test 005 | Phiên Codex mới nhận prompt ngắn và tạo trace trước treatment. Đã tái sử dụng ruồi, rừng và kỹ thuật neo mồi. Checkpoint nhân vật, môi trường và chuyển động r1 đang chờ Human Art Approval. Full cut và QA toàn phim vẫn pending. |
| Backup và Git | Backup, JSON export và khôi phục đã chạy. Database đi kèm workspace thuộc dữ liệu cá nhân và đã được Git ignore. |

[Baseline](BASELINE.md) · [Kiến trúc và ER](../../memory/ARCHITECTURE.md) · [Hướng dẫn MCP và khôi phục](../../memory/README.md) · [Benchmark](README.md) · [Regression](regression.json) · [Phiên sản xuất 005](PRODUCTION-005.md).
