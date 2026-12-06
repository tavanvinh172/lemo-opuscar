# Visual & Animation Benchmark Lab v1.5

Thư mục làm việc của Lemo Animation Framework v1.5. Baseline: commit `7eb0896` (v1.4, Production Test 003 · Cá Cung).

| Tệp | Nội dung | Trạng thái |
| --- | --- | --- |
| [BASELINE-AUDIT.md](BASELINE-AUDIT.md) | EXT-01: khóa baseline, kiểm kê mã, vì sao Cá Cung tốt hơn, giới hạn, ứng viên tổng quát hóa | Xong |
| [PLAN.md](PLAN.md) | Lộ trình CP0–CP6, ngân sách hiệu năng, ánh xạ 20 mục bàn giao | Xong |
| [RESEARCH.md](RESEARCH.md) | EXT-02/03: hồ sơ 10 repo, commit, license, file/function đã đọc | Xong (read-only) |
| [TRANSFER-MATRIX.md](TRANSFER-MATRIX.md) | EXT-04: 29 kỹ thuật, Adopt/Adapt/Reimplement/Reference/Reject | Xong; cột PoC đã điền cho các hàng đã đo |
| `poc/` | Proof of concept được chọn | [01 · Landmark + Interaction](poc/01-landmarks/PROOF.md) và [02 · IK + toe curl](poc/02-ik/PROOF.md) đạt số học; [03 · WaterJet + droplets](poc/03-water/PROOF.md) đạt phần tia/giọt, ripple còn parity; [04 · Contact + palette](poc/04-palette/PROOF.md) đạt studio A/B và palette +salience; [05 · Gợn shader theo sự kiện](poc/05-ripple/PROOF.md) đạt phần flash lúc chạm, thân vòng tương đương phim; [06 · SDF so với ghép khối](poc/06-sdf/PROOF.md) đạt phần khớp liền khối, chưa có rig hay Hybrid; [07 · Vương miện nước](poc/07-splash/PROOF.md) đạt phần thân nước liền, chưa thử trong cảnh phim; [08 · Caustic + fresnel mặt nước](poc/08-surface/PROOF.md) đạt phần lưới sáng và 0 pixel đổi ngoài vùng overlay, fresnel chưa dùng mặc định | [09 · Sương theo độ sâu](poc/09-haze/PROOF.md) đạt phần tách lớp môi trường/nhân vật với 0 px đổi ở nhân vật, props, trời và tiền cảnh; [10 · Scatter biến thể](poc/10-scatter/PROOF.md) đạt phần cấu trúc (cụm, dáng lá, bảng màu, độ nghiêng) và phép đo độ nổi bật nhân vật với 0 px đổi trong lõi nhân vật; [11 · Ngôn ngữ điện ảnh của phim 003](poc/11-cinema/PROOF.md) đạt phần đo hook, thứ bậc thị giác, chuyển cảnh và payoff trên cả 1.152 frame, kèm 15 tiêu chí rubric tham chiếu cho Test 004; [12 · Rig và animation của Bói cá](poc/12-rig/PROOF.md) đạt phần giải phẫu ±8%, IK bám cành, bốn hành vi liên tục và khớp render ↔ model IoU 0,96, chưa có tương tác hay môi trường |
| `lab/` | Ảnh/video trước–sau, JSON đo, cấu hình render | `palette/` (before/after 300, 1000), `contact/` (studio A/B), `water/` (clip + still), `ripple/` (before/after 812, 828, 838 + clip 795–843), `kingfisher/` (9 still: parts / sdf .02 / sdf .008 × side / 3-4 / mask), `kingfisher-rig/` (12 still: perch × 4 góc, dive × 2, hover × 3, mask × 2, bảng tổng + clip 120 frame), `splash/` (before/after + mask ở frame 3, 9, 16, 22), `surface/` (before/after + caustic-only + fresnel-only + footprint ở frame 780, 1000), `haze/` (before/after + depth + actors + props + transparent ở frame 150, 300, 780, 1000), `scatter/` (before/after + actors trên ba set Mangrove 300 & 1000, Reef 300, Forest 300), `cinema/` (13 ảnh tham chiếu của phim 003: clean, có chữ, mask cá, mask ruồi) |

Nguyên tắc: không dựng lại phần v1.4 đã đạt; nâng cấp bằng revision mới; mọi kỹ thuật phải qua PoC và benchmark trước khi vào production; giữ tính xác định theo frame.

Baseline phim 003: `films/ca-cung-thu` — 48 s, 1080×1920, 24 fps, no narration.
