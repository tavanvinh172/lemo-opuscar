# Kiến trúc Memory v1.6

Git giữ Registry, mã, tiêu chuẩn, thẻ, benchmark và bằng chứng có kiểm soát phiên bản. SQLite lưu chỉ mục có thể tái tạo và nhật ký vận hành không thể tái tạo. Source lock hiện có giữ quyền xác định nguồn để dựng. Remotion không import memory, Python hoặc MCP. Indexer đọc API catalogue thuần bằng Node và đọc văn bản/manifest bằng Python 3.10+; không đánh giá JSX, thực thi tài liệu hay tải repository bên ngoài.

```mermaid
erDiagram
  SOURCE ||--o{ ENTRY : indexes
  ENTRY ||--o{ LINK : relates
  ENTRY ||--o{ LINK : referenced
  ENTRY ||--o{ DEPENDENCY : tracks
  RECORD ||--o{ RECORD : revises
  TRACE ||--o{ EVENT : records
  RECORD }o..o{ ENTRY : "references by stable ID"
```

- `source` lưu đường dẫn tương đối, SHA-256, Git commit cuối chạm file, trạng thái thay đổi cục bộ. `entry` lưu định danh, loại, revision, nguồn và metadata. `link` dùng khóa ngoại để giữ các quan hệ trong index. `dependency` giữ checksum lúc lập chỉ mục tài liệu để phát hiện thay đổi API; dòng thiếu được giữ để báo khi tập tin xuất hiện hoặc biến mất.
- `record` lưu sự kiện vận hành, kinh nghiệm, lỗi, đề xuất, QA và phản hồi. Mỗi ID có revision tăng dần. Định danh tham chiếu vẫn có nghĩa khi index bị xóa rồi dựng lại, nên nhật ký không phụ thuộc khóa ngoại tới bảng index. Chỉ profile riêng tư có thao tác thay/xóa toàn bộ bản ghi.
- `trace` và `event` ghi truy xuất và các mốc sử dụng trong sản xuất. Phân biệt tìm thấy, chọn dùng, thực sự áp dụng và kết quả đo. QA và quy trình duyệt mỹ thuật vẫn theo hồ sơ chuyên trách.
- SQLite giao dịch bằng WAL, bật foreign keys và có busy timeout. Python dùng FTS5 khi bản SQLite hỗ trợ và có đường tìm từ khóa khi thiếu FTS5. Không dùng embedding API.
- Cơ sở dữ liệu mặc định nằm trong `.lemo-memory/` ở gốc repo. Rebuild thay index trong một giao dịch; backup SQLite và JSON export giữ dữ liệu vận hành. Không commit DB, export riêng, prompt hoạt động thực hay log riêng tư.
