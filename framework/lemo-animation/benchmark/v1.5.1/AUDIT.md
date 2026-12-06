# Audit mô hình và mỹ thuật v1.5

Ngày 07/12/2026. Baseline mã nguồn tại `040e43db307f6a5b00a10165af789422c57586da`. Bản Bói cá 72 giây có fingerprint `18caf8ff4f20bb604c9a397d8f0fb7ebb9995364e067491973346aa93aa6e1d7`. Đầu vào đối chiếu gồm bảng nhân vật, ảnh Bói cá tắt chữ, báo cáo hình học, manifest, [Cá cung thủ v1.4](../../../../films/ca-cung-thu/out/interaction-review.jpg) và phản hồi trực tiếp của người dùng.

## Phản hồi và quyết định mỹ thuật

- Người dùng thích tạo hình Cá cung thủ, sự phối hợp thân–vây và hành động cá–ruồi–lá–nước dễ theo dõi. Đây là nhận xét về sản phẩm v1.4 đã xem.
- Người dùng chưa hài lòng về mỹ thuật tổng thể của Bói cá 72 giây, dù ghi nhận phần nghiên cứu, rig, VFX và QA. Yêu cầu duyệt mẫu mới trước khi dựng phim.
- Nhận định của agent từ hình đối chiếu và timeline: Cá cung thủ đọc tốt vì thân chuẩn bị trước tia, lần lượt thấy tác động vào vật và kết quả. Bói cá có cánh phẳng, mảng cổ tách cứng và silhouette ít thay đổi. Chuỗi giữ chim gần mặt nước kéo dài từ khoảng 27–41 giây trong story clock. Các cảnh thu nước/phô bày mồi và cơ chế bám cành đã có giá trị và được dùng để thiết kế lại tiết tấu.

## Đối chiếu kỹ thuật tìm thấy tại HEAD

| Hạng mục | Đã vào v1.5 | v1.5.1 và phạm vi |
| --- | --- | --- |
| A04 · Cánh FK và lông | [PoC 12](../v1.5/poc/12-rig/PROOF.md) và [model cũ](../../runtime/characters/kingfisher/model.mjs) xoay vai, nội suy một tấm cánh. Không có lông sơ cấp, thứ cấp hoặc bao vai độc lập. | Mỗi cánh có 59 vane camber theo lớp. Hai cấu hình gập/mở và pha ngọn lông được tính theo pose. Lemo viết độc lập, không nhập hệ xương, asset hoặc mã upstream. |
| A02/A05 · SDF và IK | Đầu/mỏ SDF đã dùng, chân two-bone IK và ngón cuộn. [Actor cũ](../../runtime/characters/kingfisher/actor.jsx) dựng 10 buffer hình học chân/mỗi pose. | Giữ kỹ thuật phù hợp, sửa hình đầu/ngực/cổ. Dùng lại buffer chân và giải đồng thời hai chân đã bám ở revision mới. |
| E02/E03 · Normal card và cụm tán | Hai mục còn bỏ trống trong [Transfer Matrix](../v1.5/TRANSFER-MATRIX.md). Rosette cũ vẫn được đặt lặp ở set. | Trộn normal cong trực tiếp trong buffer lá, gom instance có seed thành cụm ba lớp. Các nhóm gần, giữa, xa có mảng màu và độ bóng sáng riêng. |
| E04 · Ánh sáng theo art direction | [PoC 09](../v1.5/poc/09-haze/PROOF.md) đo haze, chưa tích hợp Lambert bounce/tint. Phim dùng preset golden-hour. | Preset key vàng/fill lạnh và phối cảnh bằng palette, fog, bank và phông sáng. Đối chiếu A/B thay đổi toàn set. Phần bounce riêng chưa triển khai. |
| V04/V05 · Đường nước, foam và Fresnel | [PoC 08](../v1.5/poc/08-surface/PROOF.md) có caustic/Fresnel độc lập. Phim dùng TideSurface, vành bắn/giọt và gợn sự kiện. | Fresnel hai mặt và bọt tại thời điểm mỏ cắt nước. Bọt dùng điểm tiếp xúc, chưa có depth texture để ôm hết thân. |
| V06/V08 · Tia sáng và grade | Chưa tích hợp raymarch và composer. | Dải sáng mờ ở dưới nước dùng shader plane. Grade bằng palette và ánh sáng trong scene. Composer được hoãn vì chưa có bằng chứng cần thêm pass. |

A04 đã được kiểm tra lại trực tiếp ở `wingFK`, `featherFrame`, `resolveFeathers`, `vaneWidth` và `featherCards`. Upstream dùng khớp thân/cổ tay để định khung và phân bố lông. Lemo dùng vai đã có, một lưới cho mỗi bên và ngọn lông trễ pha. So với SDF, vane riêng giữ được gờ và silhouette ở tư thế xòe. SDF vẫn thích hợp cho cổ, gò má và mỏ. Blender/GLB Hybrid có thể hữu ích nếu cần điều khiển lông bất đối xứng theo từng khớp; trong checkpoint này chưa dựng hoặc đo phương án đó. [Rig A04](https://github.com/majidmanzarpour/threejs-procedural-animals/blob/c95ae49346aa8e140a924376cec6cf0073d99512/src/core/rig/bird.js) · [Feather cards](https://github.com/majidmanzarpour/threejs-procedural-animals/blob/c95ae49346aa8e140a924376cec6cf0073d99512/src/core/build/featherCards.js) · [MIT](https://github.com/majidmanzarpour/threejs-procedural-animals/blob/c95ae49346aa8e140a924376cec6cf0073d99512/LICENSE).

Giữ hồ sơ PoC và matrix v1.5 theo thời điểm nghiên cứu. Bảng trên ghi nhận phần chuyển giao bổ sung của v1.5.1.
