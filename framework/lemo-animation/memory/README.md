# Lemo Memory v1.6

Cài Python 3.9+, Git và Node 22+ cùng dependencies đã khóa của framework (`npm ci --prefix framework/lemo-animation`). macOS dùng `python3`, Windows PowerShell dùng `py -3` hoặc `python`. Chạy từ gốc repo. SQLite đi cùng Python; index dùng FTS5 nếu có. [Kiến trúc, sơ đồ và nguồn dữ liệu](ARCHITECTURE.md).

```sh
python3 framework/lemo-animation/memory/cli.py sync
python3 framework/lemo-animation/memory/cli.py seed
python3 framework/lemo-animation/memory/cli.py status
python3 framework/lemo-animation/memory/cli.py search "giữ con mồi trên mỏ"
python3 framework/lemo-animation/memory/cli.py get K-09
python3 framework/lemo-animation/memory/cli.py verify
```

`sync` đọc source và cập nhật theo checksum. `verify` báo file mới, mất, thay đổi nguồn, thẻ có dependency đổi và chênh lệch giữa lịch sử khóa với checkout hiện tại. `verify --strict` trả mã lỗi nếu có drift. So baseline ở commit được ghi trong hồ sơ cũ. `rebuild` giữ bản ghi vận hành. Sau khi sửa runtime, đọc các thẻ và test được nêu trong báo cáo, chạy test và cập nhật chứng cứ của thẻ trước khi dùng lại. Lọc `--status stale` để kiểm toán thẻ đang chờ kiểm lại. Dùng `get` để mở một đoạn tối đa 5.000 ký tự và kiểm hồ sơ tại đường dẫn đi kèm.

## Taxonomy và evidence

Truy xuất không có điều kiện riêng cho từng đề bài. Mọi alias, quan hệ kỹ thuật và yêu cầu tương thích nằm trong [taxonomy.json](taxonomy.json):

| Khóa | Dùng để |
| --- | --- |
| `anatomy`, `negations` | Suy ra loài từ câu hỏi và loại trừ loài bị phủ định |
| `topics` | Câu hỏi → thẻ kiến thức, có scope theo loài |
| `knowledge` | Phạm vi loài của từng thẻ và `covers` để đóng khoảng trống đã có thẻ |
| `gaps` | Câu hỏi → khoảng trống; khoảng trống đã có thẻ phủ được báo trong `closed_gaps` |
| `compatibility` | Con mồi theo loài săn mồi, gợi ý môi trường, giới hạn mở rộng hành vi |
| `characters`, `environments`, `relationships` | Alias tài sản và cạnh kỹ thuật |
| `defect_categories`, `defect_category_aliases` | Danh mục lỗi theo taxonomy hình ảnh của framework |
| `retrieval` | Ngưỡng token phân biệt và alias chung chung |

Phạm vi loài lọc cứng tài sản (nhân vật, hành vi, môi trường) nhưng chỉ cộng điểm cho thẻ kiến thức, vì thẻ mô tả kỹ thuật chuyển được giữa các loài. `prepare` còn nối `uses_technique` từ tài sản đã chọn, nên kỹ thuật mà rig hoặc hành vi dùng vẫn xuất hiện dù đề bài không nêu tên nó.

Evidence được ghi theo content hash. Đường dẫn dạng `path@<commit>` ghim evidence vào một revision Git, nên bằng chứng lịch sử vẫn kiểm được sau khi file trong cây làm việc đã đổi. `verify` phân biệt `changed` với `missing`.

Dữ liệu riêng tư (DB, backup, export, trace vận hành, phản hồi người dùng) mặc định nằm ngoài repo public: DB ở `.lemo-memory/` đã được Git ignore, còn backup và export chỉ ghi vào đường dẫn người dùng chỉ định.


## Vòng đời sản xuất

1. Kiểm tra `status`, chạy `sync` và `seed`. Tạo context bằng `prepare <film-id> <revision> "<yêu cầu>" --output films/<film-id>/production-context.json`. Dùng kết quả để chọn asset revision, API, lỗi đã biết, test, khoảng trống và hướng nghiên cứu. Đọc sở thích theo scope bằng `call get_user_preferences`. Giữ phản hồi riêng trong DB cá nhân. Nếu SQLite không hoạt động, ghi nguồn đã tra từ Registry và Knowledge Library.
2. Trong sản xuất, gọi `record_production_event` với `trace_id` và `stage` = `decision`, `applied`, `excluded`, `defect` hoặc `metric`. Sự kiện áp dụng và loại bỏ cần `data.ids` và `data.reason`. Ghi kinh nghiệm đang thử ở trạng thái candidate/experimental. Liên kết lỗi tái diễn với `data.recurrence_of`.
3. QA theo [workflow](../WORKFLOW.md) và [chuẩn duyệt](../QUALITY-ASSURANCE.md). Với `record_test_evidence`, lưu lệnh, kết quả, test và đường dẫn số đo. Ghi `stage=qa` với đường dẫn bằng chứng. Quyết định mỹ thuật của người dùng thuộc hồ sơ checkpoint bên ngoài DB.
4. Sau phim, gọi `record_production_result`, sau đó dùng `stage=result` và `stage=consolidation`. Ghi phạm vi `film-specific`, `species-specific`, `reusable` hoặc `framework-level`. Rà lỗi mới và tái diễn, nêu kỹ thuật thực sự dùng, giới hạn, mã/test/thẻ cần cập nhật. Mỗi đề xuất `propose_knowledge_update` là một record. Xác minh kinh nghiệm bằng kết quả test cùng production và revision. Khi sửa record hiện có, truyền `version` đã đọc để tránh ghi đè đồng thời. Dùng `superseded_by` để trỏ tới bản kế tiếp; dùng điều kiện, loài, evidence và phạm vi cụ thể khi hai cách có kết quả khác nhau.
5. Xuất trace sau cùng bằng `trace <trace-id>`. `call get_production_metrics '{"production":"<film-id>"}'` đối chiếu truy xuất với áp dụng thực tế, lỗi, tái diễn và metrics. Ghi giây theo scope `film`, `framework_research`, `new_technique`. Các số đo chưa có để trống. Cập nhật nguồn Git, test và skills rồi chạy sync cho phiên sau.

`call <tên-tool> '<JSON>'` dùng cùng API với MCP. Dùng `call <tên-tool> -` để nạp JSON từ stdin. `delete-feedback <id>` xóa các phiên bản của phản hồi khỏi hồ sơ hiện hành. Dùng `export` để lưu hồ sơ riêng; bản export/backup đã tạo trước đó vẫn theo chính sách lưu trữ của người dùng.

## Storytelling Memory

Khi chuẩn bị phim hoặc bản thử kịch bản, đưa nhu cầu kể chuyện vào query `prepare`, chẳng hạn `storyboard môi trường sống cho hamster, phép thử trước và sau`. Dùng [K-14](../knowledge/14-ke-chuyen-truc-quan.md) và ghi ID áp dụng cùng Story Structure (`S01`–`S06`), hook, vòng tò mò, cảnh kiểm chứng, máy, diễn xuất và payoff trong `decision`/`applied`. Gắn scene ID và mốc vào từng bài học. Sau storyboard, ghi `qa` với `gate: storytelling`, bằng chứng, kết quả và các điểm cần sửa. Sau bản xuất, ghi `result` hoặc `consolidation` từ Narrative Review.

| Bài học hoặc nguồn | Chỗ lưu trong schema hiện có | Bằng chứng tối thiểu |
| --- | --- | --- |
| Kỹ thuật quan sát từ mẫu | Báo cáo nghiên cứu được index và sự kiện `decision` | Tên nguồn, mốc, điều quan sát, phần suy luận tách riêng. |
| Giả thuyết về hook, nhịp, diễn xuất, camera, payoff | `experience` ở `candidate` hoặc `experimental` | Câu hỏi và điều sẽ đo. Ghi rõ chưa có dữ liệu hiệu quả. |
| Kỹ thuật đã áp dụng ở Lemo | Trace `applied`, `production_result` hoặc `experience` | Story ID, revision, scene ID, nguồn trước/sau hoặc proof. Verified chỉ trong scope đã qua phép kiểm. |
| Lỗi kịch bản | `defect` nhóm `story` | Triệu chứng, mốc, hậu quả, biện pháp và lần kiểm lại. |
| Người dùng duyệt hoặc góp ý | `feedback` với `source` là `human`, hoặc quyết định duyệt trong hồ sơ có hash | Quyết định thật, ngày, scope, đúng bản xem. Tách khỏi Agent Review và dữ liệu khán giả. |
| Phản hồi và dữ liệu giữ chân người xem | Phản hồi trực tiếp ghi `feedback` với `classification: production_feedback`, nêu `aspect` và nguồn là khán giả. Báo cáo số liệu đính kèm `production_result` dưới dạng bằng chứng. | Nguồn thực, cửa sổ đo, phiên bản xuất và ánh xạ timecode → scene. Ghi nhóm người xem và giới hạn khi có. |

Với Causal Problem Chain và Progressive World Building, ghi trong trace hiện có dạng kể chuyện, mốc W0–W-final, loại nguyên nhân và scene ID của các phép kiểm. Dùng `decision` cho các cạnh nhân quả đã chọn và `applied` cho kỹ thuật duy trì trạng thái. Khi xuất, gắn trước/sau cùng góc và bản sạch với `qa`; dùng `result` hoặc `consolidation` để phân biệt bài học riêng phim, riêng loài và dùng lại. Dùng phạm vi hẹp khi chỉ kiểm được sự tích lũy đạo cụ hoặc một phép thử. Quyết định ở checkpoint và kết quả kiểm bản cuối lưu riêng theo revision. Các trường này nằm trong dữ liệu sự kiện của Memory v1.6.

Nếu người dùng cung cấp Analytics, đối chiếu mốc hook, tình huống, đoạn giải thích và payoff với thời điểm rời hoặc xem lại. So cùng điều kiện nếu có thể. Giữ số liệu riêng tư trong scope của production, tránh suy diễn nguyên nhân từ một đường giữ chân.

## MCP cục bộ

Codex CLI, ở thư mục repo, cấu hình bằng đường dẫn tuyệt đối:

```sh
codex mcp add lemo-memory -- python3 "/path/to/lemo-opuscar/framework/lemo-animation/memory/cli.py" mcp --write
```

Claude Code dùng `claude mcp add --transport stdio lemo-memory -- python3 "/path/to/lemo-opuscar/framework/lemo-animation/memory/cli.py" mcp --write`. Trên Windows thay `python3` bằng đường dẫn Python hoặc `py -3`. Bỏ `--write` để chỉ liệt kê và chạy nhóm đọc. Dùng `--db <path>` trước `mcp` cho hồ sơ riêng. MCP chạy JSON-RPC stdio, hỗ trợ handshake 2025-11-25 và các phiên bản tương thích được liệt kê trong server. Chạy CLI khi MCP không kết nối. [MCP specification](https://modelcontextprotocol.io/specification/2025-11-25).

## Backup, export và restore

Mặc định DB và sidecar trong `.lemo-memory/`, đã được Git ignore. Đặt `LEMO_MEMORY_DB` hoặc truyền `--db` trước subcommand để dùng DB khác. Sao lưu vào thư mục riêng và chỉ chia sẻ thông tin đã được phép công bố.

```sh
python3 framework/lemo-animation/memory/cli.py backup .lemo-memory/backup.sqlite
python3 framework/lemo-animation/memory/cli.py export .lemo-memory/private.json
python3 framework/lemo-animation/memory/cli.py --db .lemo-memory/restored.sqlite restore .lemo-memory/backup.sqlite
python3 framework/lemo-animation/memory/cli.py --db .lemo-memory/restored.sqlite rebuild
```

`import .lemo-memory/private.json` khôi phục phần vận hành từ JSON. Restore và import hợp nhất giao dịch theo ID/version, bỏ qua bản ghi trùng và dừng ở xung đột để bảo toàn lịch sử. Dùng DB đích mới nếu cần một snapshot độc lập. Để dựng lại index sau khi mất file DB, khôi phục dữ liệu vận hành trước rồi chạy `rebuild`. Host không có Python/MCP vẫn có thể dựng phim đã khóa với dependencies dựng phim.
