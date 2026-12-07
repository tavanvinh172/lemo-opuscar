# Baseline audit v1.5.1

Nhánh `experiment/vt-remotion-three`, commit `fc764d6caa82aac308b5a066fd24dbb9c8dbdeab`. SHA của nhánh remote và checkout trùng nhau khi bắt đầu. Snapshot checkpoint mỹ thuật `67b6ca5` vẫn giữ nguyên. Unit test lúc bắt đầu đạt 88/88.

| Hệ thống hiện có | Nguồn chính thức và kết quả rà soát |
| --- | --- |
| Điểm vào agent | [AGENTS](../../../../AGENTS.md), [CLAUDE](../../../../CLAUDE.md), [skills](../../skills/) khai báo quy trình bằng Markdown. Chưa có trace truy xuất. |
| Character, rig và behavior | [Character Registry](../../CHARACTER-REGISTRY.md), [catalog](../../runtime/characters/catalog.mjs), [revision manifest](../../runtime/characters/revisions.json). Tám ID, model/rig/motion revision và hành vi lấy từ API hiện có. |
| Environment và Art Style Kit | [Environment Registry](../../runtime/environments/catalog.mjs), [chuẩn môi trường](../../ENVIRONMENT-STANDARD.md), [Art Style Bible](../../ART-STYLE-BIBLE.md), [kit](../../runtime/art/). Đã có descriptor, anchor, preset và revision. |
| Interaction và Film Runtime | [API](../../API.md), [interaction](../../runtime/interaction/), [film](../../runtime/film/), [runtime revisions](../../runtime/revisions.mjs) giữ hàm thuần theo thời gian, profile và lịch diễn. |
| Manifest, lock, QA | [Workflow](../../WORKFLOW.md), [Quality Assurance](../../QUALITY-ASSURANCE.md), [validator và source lock](../../tools/), [tests](../../tests/). Lock có fingerprint, SHA-256 và revision cố định. Quyết định mỹ thuật gắn phạm vi bằng chứng. |
| Tri thức, nghiên cứu | [11 thẻ](../../knowledge/), [Research](../v1.5/RESEARCH.md), [Transfer Matrix](../v1.5/TRANSFER-MATRIX.md), [PoC](../v1.5/poc/), [Visual Reference](../directors-cut/README.md). Có provenance và giới hạn bằng prose. Thiếu chỉ mục song ngữ, quan hệ tra được và cảnh báo đổi nguồn. |
| Lịch sử sản xuất | [Cam](../../../../films/cam-hai-quy/README.md), [Lá](../../../../films/la-hai-huong/README.md), [Cá cung thủ](../../../../films/ca-cung-thu/README.md), [Bói phục hồi](../../../../films/boi-ca-recovery/README.md), [Director’s Cut](../../../../films/boi-ca-directors-cut/README.md), cảnh Kẹp và pilots Mơ/Cam/Lá. Bói 72 giây và một số MP4 có ở máy sản xuất. Dữ liệu truy xuất được ghi theo mức hiện diện; không suy ra media hoặc chấp thuận từ tên file. |
| Retrospectives, logs và regression | [Learning](../v1.5.1/LEARNING.md), [performance](../v1.5.1/PERFORMANCE.md), [regression](../directors-cut/REGRESSION.md), [post-production](../../../../films/boi-ca-directors-cut/POST-PRODUCTION.md). Có kết quả và mốc test, thiếu lịch sử lỗi có cấu trúc và bằng chứng sử dụng lại giữa các phiên. |

Baseline không có hồ sơ sở thích riêng có thể sửa/xóa, thống kê retrieval, hoặc phép đối chứng giữa phiên AI độc lập. Các nhận xét sẵn trong báo cáo có phạm vi riêng; cần dẫn nguồn nếu nhập vào hồ sơ cá nhân. Không diễn giải chúng thành quyết định duyệt mới.
