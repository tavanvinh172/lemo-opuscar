# Quy trình sản xuất 3D

1. Chốt đề bài, style, thời lượng, định dạng và narration. Chuẩn bị trace Memory, nghiên cứu chủ đề, dùng `node tools/registry.mjs <tên-loài>` để nhận biết tài sản và khoảng trống. Tra bằng tên Việt, tên khoa học hoặc ID.
2. Dùng [Storytelling Skill](skills/lemo-storytelling/SKILL.md). Đề xuất ba hướng, chọn Story Structure, viết treatment, [Story Specification](storytelling/STORY-SPECIFICATION.md) và cue lời dẫn nếu brief có lời. Chuẩn bị storyboard hoặc animatic và rà [Storytelling Quality Gate](storytelling/QUALITY-GATE.md) cùng Silent Story Test. Sửa mục bắt buộc trước khi đầu tư modeling hoặc animation. Việc đơn giản dùng hồ sơ ngắn với câu hỏi, hành động, phép kiểm và hình kết.
3. Sau cổng kịch bản, dùng lại tài sản đã đăng ký và duyệt hướng mỹ thuật theo phạm vi của phim. Nếu tài sản chưa đáp ứng, xác thực đặc trưng loài và quyền sử dụng, chạy `npm run strategy -- <character.json>` và chọn Procedural, GLB hoặc Hybrid. Dùng `node tools/scaffold.mjs <slug> <thư-mục>` cho hồ sơ nhân vật mới. Lưu khung nhìn đầu, đánh giá silhouette, chất liệu, pose giới hạn và điểm tiếp xúc. Với vai phụ, xem chung khung ở cỡ xuất.
4. Dùng `FilmComposition` và `storyCameras` để dựng shot. Timeline, vị trí đạo cụ, nội dung phụ đề và minh họa ở phim. Thêm React tùy chỉnh cho tương tác hoặc cảnh đặc biệt. Với hiệu ứng, lập [Effect Plan](skills/effect-director/SKILL.md) ngay trong storyboard/animatic, chọn recipe theo event và chạy `checkVfxPlan` ở frame bắt đầu/kết thúc effect và frame có caption/contact trước khi animate. Xem hành vi với chữ và âm được tắt khi đánh giá độ rõ.
5. Khai báo `production.json` và tạo production lock trước khi xuất. Đo hình học và chạy so khung direct, sequential, parallel. Rà khung ở đầu, điểm chuyển hành vi/camera và cuối. Decode MP4, kiểm thông số và âm thanh khi có. Ghi thời gian máy, thời gian sản xuất và số vòng sửa.
6. Chạy validator Character Manifest hoặc Production Manifest phù hợp. Chốt Technical Pass, Agent Review và Human Art Approval riêng. Một quyết định mỹ thuật có reviewer, ngày, revision, fingerprint nguồn, phạm vi và checksum của bằng chứng đã duyệt.
7. Sau Technical QA và Visual QA, làm Narrative Review trên chính bản xuất. Ghi hook, chuỗi nhân quả, phép thử, cue, payoff, lỗi và bài học theo [Storytelling Memory](memory/README.md#storytelling-memory). Đưa cải tiến có thể dùng lại vào framework, tăng revision của phần thay đổi và chạy lại các phim/cảnh bị ảnh hưởng. Bàn giao media, nguồn, lock, kết quả, giới hạn và lệnh tạo lại.

## Quyền sở hữu dữ liệu

| Phần | Trách nhiệm |
| --- | --- |
| `runtime/characters` | Model, rig, vật liệu, tài sản nhúng và solver theo loài. |
| `runtime/environments` | Asset, bố cục preset, ánh sáng và mặt tương tác. |
| `runtime/film` và `runtime/cameras.mjs` | Cơ chế lập lịch, đặt hình, dựng đồ họa và composition. |
| `runtime/vfx` và `runtime/qa` | Preset, recipe, energy, renderer hiệu ứng và các cổng kiểm. |
| `films` | Kịch bản, cue, target, âm thanh, dữ liệu và thành phẩm của phim. |
| `examples` | Showcase, timeline pilot và các phép kiểm mẫu. |
| `tools` | Đo và xác thực bằng chứng. |

Không lưu đường dẫn đến demo hoặc phim ở các module production. Thay đổi mỹ thuật hoặc biến dạng tạo revision mới. Hồ sơ v1.0/v1.1 vẫn được kiểm ở đường chạy cũ. Dùng [hợp đồng production](API.md) cho phim mới.

## Visual gates v1.4

Trước bản xuất, lưu bảng chính/phụ, ba lớp môi trường và các cỡ máy, animatic hoặc cut points, frame tiếp xúc, đoạn xem tắt chữ/âm và đối chiếu Visual Reference Library. Ghi các vòng theo loại lỗi và điều kiện chốt. Với phim có Visual QA, đính `visualEvidence` vào manifest và cùng fingerprint với lock.

Sau khi xuất, phân loại bài học thành phần riêng phim, tài sản dùng lại hoặc thay đổi framework. Đưa cải tiến vào module tương ứng, bổ sung test có thể lặp và cập nhật skill. Giữ source lock cũ tại revision đã xuất để tái tạo.


## Memory v1.6

[Memory workflow](memory/README.md#vòng-đời-sản-xuất) yêu cầu một trace từ trước khi lên kế hoạch. Ghi lại ID đã áp dụng và lý do loại bỏ, gắn kết quả Technical QA và Visual QA vào trace, rồi lưu đề xuất hoặc kinh nghiệm theo phạm vi. Giữ quyết định duyệt của người dùng trong hồ sơ đúng revision. Nếu memory không hoạt động, dùng Registry và Knowledge Library để tiếp tục.
