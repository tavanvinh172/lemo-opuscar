# Bàn giao Lemo Animation Framework v1.3

## Rà soát trước khi triển khai

| Mục | Phát hiện ở v1.2 | Thay đổi và bằng chứng |
| --- | --- | --- |
| LEMO-01 | Catalog và ba actor lấy pose hoặc model dưới examples, GLB thân Lá cũng ở đó. | Runtime giữ source và GLB. Bản sao production bỏ hẳn examples vẫn bundle và render đủ 42 giây của Cam, sáu SHA khớp ảnh lịch sử. |
| LEMO-02 | Hướng dẫn repo mặc định tìm gallery, thiếu đường vào registry 3D và bước tìm tài sản. | AGENTS, CLAUDE và ba skill mô tả lookup. CLI tìm được bằng tên Việt, tên khoa học và ID. |
| LEMO-03 | Revision ký hiệu chung, approval baseline đưa thẳng vào catalog. Manifest phim kiểm nội dung bằng chứng nhưng thiếu khóa nguồn. | Bản ghi revision theo nhóm tài sản, production source lock và kiểm fingerprint. Khôi phục danh sách source, SHA và WAV của 001 từ Git + archive. Duyệt lịch sử giữ phạm vi đã ghi. |
| LEMO-04 | Công cụ so ba chế độ và geometry QA đã có. Chưa kiểm graph, pose thay đổi tham số, lock bị cũ hay nhiều instance. | Mở rộng công cụ hiện có. 11 test Node, visual tolerance với dữ liệu đúng/sai, 6 composition regression, 10 mốc phim Lá, hai validator phim. |
| LEMO-05 | Các hành vi Mơ và Lá lấy khoảng frame pilot. Cam có timeline tùy chỉnh nhưng dao động thân và vây dùng pha riêng. | Mơ nhận spline mới. Lá dùng cành cảnh, hai target mắt và điều khiển nhịp bước. Cam có nhịp chung cho thân, đuôi và vây với lựa chọn tương thích baseline. |
| LEMO-06 | Có bốn preset và height functions. Phần lớn geometry nằm trong một component registry. | Tách asset, metadata và profile đèn. Cho phép thay seed, vị trí, kích thước, số lượng và mặt bám. Rừng của Lá dùng lá nhiều lớp và cành có vân. |
| LEMO-07 | Baseline 001 tự gắn audio, captions, shot timeline và 3D scene; camera library đã dùng chung. | Film Runtime tái sử dụng assembly, cue, camera, title, caption, graphics, audio, fade và interaction. Callback React xử lý con mồi và sơ đồ đặc thù. |
| LEMO-08 | Composition khai báo kích thước rời. Thiếu hợp đồng framing và safe area theo định dạng. | Ba profile có size, FPS, framing, safe area, chữ và narration. Shorts dùng cho toàn bộ phim 002. Standard/Showcase có unit test hợp đồng; chưa có phim mới dựng mẫu bằng hai profile ngang. |
| LEMO-09 | Model, rig và tám hành vi Kẹp ở dự án POC. | Chuyển source/GLB vào thư viện. Entry legacy trỏ đến mã đã chuyển. Kiểm cả tám hành vi trong Node và một pose của entry cũ bằng Chromium. |
| LEMO-10 | Chưa có phim mới kiểm cả pipeline với Lá độc lập pilot. | 48 giây 9:16, sáu góc, tiếng Việt, no narration; dùng Lá và cành rừng từ framework. Có MP4, khung duyệt, log, lock và QA. |

## Kiến trúc

```mermaid
flowchart LR
    Agent["AGENTS · CLAUDE · Skills"] --> Registry["Registry CLI"]
    Registry --> Char["Character Registry<br/>Model · rig · behavior"]
    Registry --> Env["Environment Registry<br/>Asset · lighting · interaction"]
    Registry --> Cam["Camera Library · Production Profiles"]
    Film["Films<br/>Kịch bản · cue · âm thanh"] --> Public["Public API"]
    Example["Examples<br/>Pilot · showcase"] --> Public
    Public --> FilmRuntime["Film Runtime<br/>Lịch actor/camera · bố cục · đồ họa"]
    Public --> Char
    Public --> Env
    FilmRuntime --> Char
    FilmRuntime --> Env
    FilmRuntime --> Cam
    FilmRuntime --> Renderer["Remotion · R3F · Three.js"]
    Qualification["QA · validator · production lock"] --> Renderer
    Qualification --> Public
```

## Tương thích và kiểm thử

| Đối tượng | Kết quả quan sát được |
| --- | --- |
| Cam – Hải quỳ | 6/6 mốc trùng SHA lịch sử và trùng từng chế độ render trong thư mục production cô lập. MP4 cô lập xuất đủ 1.008 frame. Replay geometry đạt ngưỡng Baseline 001. |
| Pilot Mơ, Cam, Lá | 9/9 mốc cộng lại trùng SHA lịch sử và trùng direct/sequential/parallel. Ba manifest cũ tiếp tục validate. |
| Hai Lá trong cùng scene + Kẹp | 3/3 mốc ở ba chế độ khớp SHA. Node kiểm pose độc lập, cành mới, đảo thứ tự cue và thay độ dài. |
| Kẹp cũ | `KepJointPilot` render pose 36 bằng source đã chuyển. Ba chế độ trùng SHA. Bằng chứng này kiểm entry cũ ở một pose. |
| Lá – hai hướng nhìn | 10/10 mốc trùng SHA trong cùng môi trường. Decode đủ 1.152 frame, geometry đo 4 cổ chân và 10 pose giới hạn. |

Render trên macOS/Apple M5, ANGLE Metal, Chromium 158.0.8127.36. Visual tolerance có ca giả lập thay một pixel và đổi cả một vùng. Chưa kiểm lại trên GPU, hệ điều hành hay Chromium khác. Các pilot dùng timeline showcase riêng. Những caller trước đây truyền `behavior="pilot"` hoặc dựa vào khoảng frame pilot của `crawl`/`step-perch` chuyển sang timeline showcase hoặc khai báo đường và các cue mới. Cảnh Cam giữ điều khiển legacy mặc định. SHA frame có phạm vi điểm neo; bản xuất mới của Cam cũng có SHA-256 MP4 trùng bản lưu lịch sử.

[Regression](benchmark/v1.3/regression.json) · [Cam cô lập](benchmark/v1.3/cam-isolated.frames.json) · [Media Cam cô lập](benchmark/v1.3/cam-isolated.media.json) · [Khóa hồi cứu 001](benchmark/baseline-001.lock.json) · [QA Lá](../../films/la-hai-huong/QA.md).

## Nguồn và cách tạo lại

Các nhóm thay đổi gồm hướng dẫn agent ở gốc/skills, `runtime/characters`, `runtime/environments`, `runtime/film`, public API, `tools`, `tests`, benchmark và source của hai phim. Pipeline Kẹp cũ có forwarder ở các module rig và đường tải GLB cập nhật. Danh sách chính xác của commit nằm trong [FILE-CHANGES-v1.3.txt](FILE-CHANGES-v1.3.txt).

- Cài package bằng `npm ci` trong `framework/lemo-animation`.
- Chạy `npm test`, `npm run test:render -- /tmp/lemo-regression --full-cam`. Nếu dùng Chromium hiện có, thêm `--browser-executable=/đường/dẫn/chromium`.
- Chạy `node examples/production-geometry-evidence.mjs /tmp/lemo-geometry`. Ba lệnh `npm run validate -- examples/<slug>/character.json` kiểm hồ sơ cũ.
- Dùng [README của Lá](../../films/la-hai-huong/README.md) để tái tạo đồng thời lock, khung, MP4 và báo cáo media.
- Dùng `node tools/historical-baseline.mjs f24edb4538ceb01b64e54a79eaf115cfda4df185 /đường/dẫn/cam-hai-quy.zip /tmp/baseline-001.lock.json` với archive gốc để đối chiếu Baseline 001. Archive lưu bản phát hành lịch sử. Renderer cũ chưa ghi fingerprint trong file bằng chứng.
- Dùng `git show --name-status --format=fuller HEAD` từ commit bàn giao để xem phiên bản và phạm vi.

Core setup của thư viện 2D dừng tại quyền ghi cache Playwright. Pipeline 3D dùng Chromium có sẵn và FFmpeg từ compositor của Remotion, chạy được đến xuất và decode. Narration của 002 tắt theo cấu hình. Technical Pass, Agent Review và Human Art Approval được ghi riêng theo từng revision.
