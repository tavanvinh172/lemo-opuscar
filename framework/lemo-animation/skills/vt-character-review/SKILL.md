---
name: vt-character-review
description: Rà soát nhân vật hoặc cảnh 3D VT Clips theo Quality Gates của Lemo Animation Framework, tách verdict kỹ thuật và mỹ thuật. Dùng khi có manifest, clip hoặc mốc cần duyệt.
---

Mở [chuẩn](../../STANDARD.md) và [phiếu mỹ thuật](../../ART-STYLE-BIBLE.md). Với Character Manifest chạy `tools/validate.mjs`. Với phim chạy `tools/validate-production.mjs`, kiểm production lock, revision, scope và nguồn gốc bằng chứng. So SHA trong cùng môi trường. Với GPU hoặc Chromium khác, dùng `tools/compare-visual.py` và ghi ngưỡng trước khi so. Kiểm mốc đầu, chuyển hành vi và cuối ở cùng cấu hình. Nếu có dấu hiệu xuyên mặt, nêu pose, cặp phần và phạm vi phép đo.

Tra [Technical Knowledge Library](../../knowledge/README.md) theo bài toán của cảnh đang rà để biết test bảo vệ và lỗi thường gặp của kỹ thuật đó. Ghi rõ khi một kỹ thuật chưa có test bảo vệ, và không coi thẻ là nguồn duyệt mỹ thuật.

Xem clip không nhãn và không tiếng trước khi đọc tên hành vi. Ghi điều thực sự nhìn thấy ở từng mốc. Xem thêm cận cảnh và ảnh thu nhỏ để phân biệt lỗi thiết kế với lỗi camera. Kiểm hỗ trợ kể chuyện qua hành động, đạo cụ và hệ quả. Với vai phụ có mặt, xác nhận hình khối và mức hoàn thiện cạnh vai chính.

Nếu rà câu chuyện, dùng [Silent Story Test](../../storytelling/SILENT-STORY-TEST.md) và [Storytelling Quality Gate](../../storytelling/QUALITY-GATE.md). Khi đã có bản xuất, đối chiếu hình cuối và cue với Story Specification theo [lemo-storytelling](../lemo-storytelling/SKILL.md).

Báo Technical Pass, Agent Review và Human Art Approval riêng. Ghi rõ phạm vi hình học, phiên bản hệ điều hành, GPU, Chromium và giới hạn chưa kiểm. Chỉ ghi `approved` khi có quyết định của người duyệt cho đúng revision, nguồn, scope và tài liệu đã duyệt.

Mở [Visual Reference Library](../../benchmark/v1.4/README.md) và [taxonomy](../../benchmark/v1.4/DEFECTS.md). Ghi bảy mốc review trong Visual QA của phim. Với mẫu có sự cố, giữ ảnh trước và sau. Báo rõ frame, pose, severity và phạm vi đo. Technical Pass không suy ra mỹ thuật đã được duyệt.

Dùng [Visual Reference v1.5.1](../../benchmark/v1.5.1/REFERENCES.md) cho chim, bố cục qua mặt nước và so nhịp với Cá cung thủ. Chấm các tiêu chí bằng quan sát ở khung hoặc thời điểm cụ thể. Dùng `validate-art-checkpoint.mjs` khi phim cần duyệt trước render. Chế độ `--require-approval` kiểm ba scope bằng quyết định của người dùng và khóa nguồn.

Ở phim bay và săn mồi, so khoảng trước/sau cut, đỉnh bank, từng lần chân nhận tải, frame mỏ cắt nước và frame cá quẫy. Đo lại chân trong tầm với, neo mồi khi quay và hai giao điểm mặt nước. Khi SHA khác ở mép lưới biến dạng, xem crop và kiểm tâm bounding sphere sau biến dạng, rồi render lại mốc lỗi đủ ba chế độ. Dùng [cặp chuẩn mỹ thuật và mốc Director’s Cut](../../benchmark/directors-cut/README.md). Gắn duyệt model hoặc preview với hồ sơ gốc của lần xem.


## Memory v1.6

[Memory workflow](../../memory/README.md#vòng-đời-sản-xuất) yêu cầu một trace từ trước khi lên kế hoạch. Ghi lại ID đã áp dụng và lý do loại bỏ, gắn kết quả Technical QA và Visual QA vào trace, rồi lưu đề xuất hoặc kinh nghiệm theo phạm vi. Giữ quyết định duyệt của người dùng trong hồ sơ đúng revision. Nếu memory không hoạt động, dùng Registry và Knowledge Library để tiếp tục.
