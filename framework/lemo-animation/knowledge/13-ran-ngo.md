# Thẻ 13 · Rắn ngô: bám cành và lộn da

## Vấn đề

Thân cần giữ chiều dài khi đổi từ nền sang cành. Trạng thái mắt và vảy lưng diễn tiến khác nhau trước lột. Màng đã lộn phải bắt đầu từ đúng tiết diện trên thân và giữ hình thể khi rắn rời đi.

## API và module

| Bài toán | Triển khai đã đo |
|---|---|
| Bề mặt cành và phân bố thân | [K-06](06-canh.md), `createBranch`, `Branch` và hàm `climbPose` trong [motion.mjs](../../../films/ran-ngo-lot-xac/motion.mjs) |
| Điều khiển nhịp và tầm bám | `motionCurve`, lấy mẫu lại đường tâm sau hiệu chỉnh theo độ dài cung, `scenePerformance` trong [film-motion.mjs](../../../films/ran-ngo-lot-xac/film-motion.mjs) |
| Biến đổi mắt và màu da | `eyeGeometry` và `updateCoat` trong [model.mjs](../../../films/ran-ngo-lot-xac/model.mjs) với đầu vào riêng cho mắt, độ xỉn và phần trăm lột |
| Lộn và xẹp màng | `evertedSkin({pose,amount,t})` trong [ecdysis.mjs](../../../films/ran-ngo-lot-xac/ecdysis.mjs). Vân và nếp theo chiều dọc của lượng da thực sự đã tách |
| Bể nuôi tích lũy | `Habitat({stage,night})` trong [habitat.jsx](../../../films/ran-ngo-lot-xac/habitat.jsx). Tài sản tiến theo stage, tọa độ giữ cố định |
| Uống nước | Hàm `drink` của [film-motion.mjs](../../../films/ran-ngo-lot-xac/film-motion.mjs) giữ cực trị của mõm ở mặt nước. Gợn đi từ cùng landmark trong [film.jsx](../../../films/ran-ngo-lot-xac/film.jsx) |

## Ví dụ chạy được

[Production 006 r02](../../../films/ran-ngo-lot-xac/README.md) · [Khóa nguồn](../../../films/ran-ngo-lot-xac/production-lock-visual-r02.json) · [Bảng lột xác](../../../films/ran-ngo-lot-xac/out/r02/shed-review.jpg).

## Test bảo vệ

Với tuyến đã biết qua vành hoặc cửa, `sampleBodyRoute` bảo toàn chiều dài link với bán kính do model quyết định. Chạy kiểm lưới sau deform để bắt vị trí xuyên vật giữa các vòng. Prototype mở đầu r04 và fixture đuôi thuôn dùng cùng API. [Benchmark B01](../benchmark/capability-research/BENCHMARK-RESULTS.md).

[film-geometry.mjs](../../../films/ran-ngo-lot-xac/film-geometry.mjs) dùng chính pose và model B02 của phim. Kiểm 451 pose, 113 điểm tâm/pose, lưới thân và mắt tại các pose đại diện, tam giác màng lột, tiếp xúc nước và cành chính. Hồi quy đường cung Mơ nằm trong [behavior.test.mjs](../tests/behavior.test.mjs). [Số đo](../../../films/ran-ngo-lot-xac/out/r02/geometry-qa.json) · [QA phim](../../../films/ran-ngo-lot-xac/TECHNICAL-QA-R02.md). Scope: rắn ngô, cành và mặt nền riêng của Production 006.

## Lỗi thường gặp

- Bán kính hiệu chỉnh kéo thân quá nhanh ở đầu cành. Cho độ kéo tăng dần theo vị trí, hiệu chỉnh va chạm trước khi chia lại chiều dài cung.
- Hai nhánh của tư thế chữ S nhìn tách qua camera nhưng sát nhau trong không gian. Đo proxy tại mọi bước trước khi chỉ kiểm silhouette.
- Ánh xanh đồng thời với da sáng làm người xem tưởng giai đoạn lột đã xong. Tách màu mắt khỏi lớp da cũ; kiểm cả nhịp mắt trong lại trước khi cọ.
- Nếp tính theo tỷ lệ toàn ống làm dồn quá nhiều vân khi phần da vừa tách còn ngắn. Tính theo chiều đã tách, giảm độ dày phần đã xẹp, cho phép nền nhìn qua màng.
- Thấy da biến mất từ thân chưa đủ để đọc động tác. Giữ riêng hình học ống da, so macro tại gờ lộn và hình sau khi rắn rời đi.

## Nguồn và license

Lemo tự viết, dựa trên model mo‑1.2 và tài sản runtime gốc. Nguồn sinh học nằm trong [treatment](../../../films/ran-ngo-lot-xac/TREATMENT.md). Phép kiểm thân tự giao dùng proxy, kiểm với cành là hình trụ chia theo tâm. Chưa xác minh va chạm toàn lưới vỏ–thân–đá, các loài rắn khác hay môi trường khác. Các hàm production của 006 nằm trong phim và không đổi API framework.
