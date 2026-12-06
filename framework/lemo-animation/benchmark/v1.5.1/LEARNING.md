# Production Learning Loop · checkpoint

**Phản hồi đã ghi nhận.** Người dùng thích tạo hình, độ mượt, phối hợp thân–vây, tương tác và câu chuyện trực quan của Cá cung thủ. Người dùng chưa hài lòng về chất lượng mỹ thuật tổng thể của Bói cá 72 giây. Phản hồi này gắn với các sản phẩm đã xem. Ba mẫu và môi trường mới đang chờ phản hồi.

**Nhận định của agent.** Bộ đo hình học ở v1.5 phát hiện được hai lỗi nhưng mô hình chưa thể hiện các cấu trúc lông. Coverage pose không cho biết silhouette hay nhịp dựng có dễ hiểu. So cùng camera cho thấy thay lưới cánh ảnh hưởng lớn đến hình, trong khi tăng số khung hay kéo dài quan sát không giải quyết chất lượng dáng và hành động.

| Phạm vi | Giữ lại |
| --- | --- |
| Riêng phim | Curve quan sát, lao, lượn và đáp. Vị trí cành, cá, nhịp cắt và mốc bọt gắn với preview. |
| Tái sử dụng | Rig lông theo pha, chân tái dùng buffer và solver bám hai điểm, cụm tán có seed, Fresnel/bọt cục bộ/dải sáng. Mỗi mục có metadata và cách kiểm tra theo frame. |
| Framework | Rà hình ảnh và clip trước quyết định render, đánh giá từng tiêu chí, đối chiếu fingerprint và hash ảnh/clip. Lưu riêng quyết định về nhân vật, môi trường, chuyển động. |

Ở dự án sau, đặt tiêu chí nhìn được ngay trên storyboard, rồi quan sát xuất hình trước khi thống kê test. Giải quyết lỗi silhouette và contact trên một clip sạch có hậu quả nhìn thấy. Giữ model và phim đã khóa làm đối chiếu. [Art Style Bible](../../ART-STYLE-BIBLE.md) · [Technical Knowledge Library](../../knowledge/README.md).
