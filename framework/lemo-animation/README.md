# Lemo Animation Framework v1.6

Với đề bài hành vi động vật, mặc định dùng quy trình 3D và bắt đầu từ [Memory workflow](memory/README.md#vòng-đời-sản-xuất) để chuẩn bị dữ liệu trước treatment. [Production Test 005](benchmark/v1.6/PRODUCTION-005.md) dùng prompt ngắn về ếch phóng lưỡi và bàn giao checkpoint có ảnh, clip cùng trace thực tế.

Bộ tiêu chuẩn và mã dùng lại cho sản xuất nhân vật 3D VT Clips. Nền chính là Remotion + Three.js + React Three Fiber. Đầu mối pipeline cũ tiếp tục phục vụ tương thích và đối chiếu.

- [VT Character Production Standard v1.1](STANDARD.md) gồm 12 nhóm yêu cầu và 7 Quality Gates.
- [Art Style Bible](ART-STYLE-BIBLE.md) định nghĩa cách duyệt hình, vai phụ, diễn xuất và camera.
- [Workflow](WORKFLOW.md) mô tả Character Manifest, hợp đồng module và điều kiện bàn giao.
- [Storytelling v1.6](storytelling/README.md) giúp chọn cấu trúc, viết Story Specification, thử storyboard và rà nhịp dựng trước sản xuất.
- [Tổng kết Kẹp V1–V3, 10 giây và 27 giây](RETROSPECTIVE.md).
- [Chọn phương pháp dựng hình](MODELING-STRATEGY.md) mô tả Procedural, GLB Asset và Hybrid.
- [Visual Quality Benchmark](benchmark/) lưu ảnh đạt và ảnh cần sửa cùng rubric chung.
- [Kiểm chứng ba nhân vật](GENERALIZATION.md) có kết quả Mơ v1.1, cá Cam và tắc kè hoa Lá.
- [Character Registry](CHARACTER-REGISTRY.md) cung cấp Mơ, Cam, Lá, Kẹp, Cá Cung và Ruồi Lá cùng solver theo loài.
- [Environment Production Standard](ENVIRONMENT-STANDARD.md) và [bảng set](benchmark/environments/library.png) giới thiệu bốn môi trường.
- [Quality Assurance](QUALITY-ASSURANCE.md) mô tả phép đo hình học và nghiệm thu.
- [Phim kiểm chứng dùng Cam từ registry](../../films/cam-hai-quy/README.md) có lời dẫn, sáu góc và hồ sơ kỹ thuật.

- [API production và ví dụ](API.md).
- [Technical Knowledge Library](knowledge/README.md) tra cứu theo bài toán: API, ví dụ chạy được, test bảo vệ, lỗi thường gặp, nguồn và license.
- [Bàn giao v1.3](DELIVERY-v1.3.md), [changelog](CHANGELOG.md) và [Production Test 002](../../films/la-hai-huong/README.md).

- [Bàn giao v1.4](DELIVERY-v1.4.md) và [Visual Reference Library](benchmark/v1.4/README.md).
- [Production Test 003 · Cá Cung](../../films/ca-cung-thu/README.md).
- [Checkpoint Bói cá v1.5.1](../../films/boi-ca-recovery/README.md), [audit v1.5](benchmark/v1.5.1/AUDIT.md) và [ảnh đối chiếu](benchmark/v1.5.1/REFERENCES.md).
- [Bói cá · Director’s Cut](../../films/boi-ca-directors-cut/README.md) và [cặp mẫu mỹ thuật Bói v1.5.1, Cá cung thủ v1.4](benchmark/directors-cut/README.md).

## Khởi động

```sh
npm ci
node tools/registry.mjs Lá
npm test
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

Các Agent Skills được đóng gói ở [skills/](skills/). Giữ nguyên cây thư mục framework khi chia sẻ vì skill dùng tài liệu và công cụ đi kèm qua đường dẫn tương đối. Dùng [lemo-storytelling](skills/lemo-storytelling/SKILL.md) cho biên kịch và dựng thử, [effect-director](skills/effect-director/SKILL.md) cho Effect Plan và cổng VFX, [vt-character-production](skills/vt-character-production/SKILL.md) cho sản xuất, [vt-character-review](skills/vt-character-review/SKILL.md) cho nghiệm thu.

## Ranh giới tái sử dụng

Bản đầu trích bốn module art, thư viện camera và phương pháp so hash từ Kẹp. `runtime/` độc lập với model và scene của các ví dụ. Pipeline Kẹp giữ entry point cũ và dùng các module production đã chuyển vị trí. Bản rắn có hình học liên tục và cách deform riêng theo chiều dài cơ thể.

## Capability từ production koi

[Chuyển môi trường, thi công, giải thích và nước](benchmark/production-capabilities/README.md)
có ví dụ nhỏ, regression và audit thư viện. [Benchmark reasoning](benchmark/reasoning-levels/README.md)
chuẩn hóa ba đề và hai mức reasoning trên cùng model, assets và snapshot runtime.

[Visual Juice toolkit](benchmark/vfx-juice/README.md) thêm registry 26 preset, 12 event recipe, bốn năng lượng, VFX Gate, gallery và A/B B01–B06. Audit và quyết định license ở [VFX inventory](benchmark/capability-research/VFX-CAPABILITY-INVENTORY.md) và [VFX open-source research](benchmark/capability-research/OPEN-SOURCE-VFX-RESEARCH.md). Dùng [effect-director](skills/effect-director/SKILL.md) để lập Effect Plan trước khi animate.
