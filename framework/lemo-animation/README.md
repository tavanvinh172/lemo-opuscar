# Lemo Animation Framework v1.2

Bộ tiêu chuẩn và mã dùng lại cho sản xuất nhân vật 3D VT Clips. Nền chính là Remotion + Three.js + React Three Fiber. Đầu mối pipeline cũ tiếp tục phục vụ tương thích và đối chiếu.

- [VT Character Production Standard v1.1](STANDARD.md) gồm 12 nhóm yêu cầu và 7 Quality Gates.
- [Art Style Bible](ART-STYLE-BIBLE.md) định nghĩa cách duyệt hình, vai phụ, diễn xuất và camera.
- [Workflow](WORKFLOW.md) mô tả Character Manifest, hợp đồng module và điều kiện bàn giao.
- [Tổng kết Kẹp V1–V3, 10 giây và 27 giây](RETROSPECTIVE.md).
- [Chọn phương pháp dựng hình](MODELING-STRATEGY.md) mô tả Procedural, GLB Asset và Hybrid.
- [Visual Quality Benchmark](benchmark/) lưu ảnh đạt và ảnh cần sửa cùng rubric chung.
- [Kiểm chứng ba nhân vật](GENERALIZATION.md) có kết quả Mơ v1.1, cá Cam và tắc kè hoa Lá.
- [Character Registry](CHARACTER-REGISTRY.md) cung cấp nhân vật có animation runtime và GLB xem tĩnh.
- [Environment Production Standard](ENVIRONMENT-STANDARD.md) và [bảng set](benchmark/environments/library.png) giới thiệu bốn môi trường.
- [Quality Assurance](QUALITY-ASSURANCE.md) mô tả phép đo hình học và nghiệm thu.
- [Phim kiểm chứng dùng Cam từ registry](../../films/cam-hai-quy/README.md) có lời dẫn, sáu góc và hồ sơ kỹ thuật.

## Khởi động

```sh
npm ci
node tools/scaffold.mjs my-character /tmp/my-character
npm run strategy -- examples/corn-snake/character.json
npm run studio:pilot
npm run sheet:pilot
npm run render:pilot -- --concurrency=3
npm run evidence:pilot
node examples/corn-snake/export-model.mjs
node examples/corn-snake/check.mjs
npm run validate -- examples/corn-snake/character.json
```

Có thể thêm `--browser-executable=…` sau `--` nếu dùng Chromium đã cài. Dùng `npm run validate -- examples/corn-snake/character.json` sau khi đã tạo đủ output. Tùy chọn `--release` kiểm thêm người duyệt, ngày và revision mỹ thuật.

Dùng [lệnh cho hai pilot mới](GENERALIZATION.md#tạo-lại-đầu-ra) để chạy các composition và phép đo tương ứng.

Hai Agent Skills được đóng gói ở [skills/](skills/). Giữ nguyên cây thư mục framework khi chia sẻ vì skill dùng tài liệu và công cụ đi kèm qua đường dẫn tương đối. Dùng [vt-character-production](skills/vt-character-production/SKILL.md) cho sản xuất, [vt-character-review](skills/vt-character-review/SKILL.md) cho nghiệm thu. Hai tên này có thể dùng để gọi skill khi được cài trong môi trường agent.

## Ranh giới tái sử dụng

Bản đầu trích bốn module art, thư viện camera và phương pháp so hash từ Kẹp. `runtime/` độc lập với model và scene của các ví dụ. Pipeline Kẹp vẫn giữ entry point và bản module đã phát hành. Bản rắn có hình học liên tục và cách deform riêng theo chiều dài cơ thể.
