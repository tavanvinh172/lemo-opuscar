# VT Clips · Art Style Bible v1.4

## Tạo hình và chất liệu

Bắt đầu bằng silhouette nhận diện được ở bản thu nhỏ khoảng 230 px cao. Kiểm đầu, mắt, vị trí chi hoặc vây, đường lưng và đặc trưng loài ở chính diện, hông và 3/4. Lưu dáng trung tính và tư thế cực hạn. Xem [Visual Reference Library](benchmark/v1.4/README.md) trước khi chốt màu.

Giữ toon lì với hai đến bốn mảng sáng. Cá Cung có bụng sáng, lưng bạc xanh, dải tối và vây mỏng hổ phách. Ruồi Lá dùng nâu đồng, cánh có gân và mắt nâu đỏ. Kẹp V3 giữ bảng chàm ba tông. Mơ giữ đốm đỏ gạch và dấu đầu. Cam giữ sọc crema có biên đậm. Lá giữ mắt tháp, đuôi cuộn và phối màu lục. Kiểm hai vai trong cùng cảnh ở tỷ lệ thật, rồi kiểm vai nhỏ bằng khung phóng đại có nhãn.

`useMatteSurface` điều tiết vân nhỏ theo độ phủ pixel. `useSpeciesFinish` dùng cel bands, outline và shadow riêng theo loài. Ưu tiên vùng sắc độ rộng. Đặt phản quang ở chi tiết có chủ đích, chẳng hạn một chấm sáng nhỏ ở mắt. So crop 100% ở mép vây, hoa văn và outline trên các frame liền kề.

## Môi trường và ánh sáng

Mỗi shot chọn một vùng ưu tiên quanh hành động. Tiền cảnh đóng khung. Trung cảnh giữ mặt bám, đạo cụ và đường di chuyển rõ. Hậu cảnh dùng mảng màu ít tương phản và các cụm đủ lớn để đọc lớp. Chừa lối nhìn giữa mắt và mục tiêu. Wide cần cho biết quan hệ vị trí. Macro cần đọc được vật liệu và điểm chạm.

Chọn key có hướng, fill vừa đủ và rim nhẹ nếu cần. Dùng bóng xác định mặt bám, vây hoặc vật tiếp xúc. Giảm phản quang nước quanh tia và prey. Kính dựa vào mép bể, phản quang nhẹ và góc quy chiếu. Bể cần thấy cửa hang lẫn mặt ngoài.

## Diễn xuất và camera

Cho người xem đọc dấu hiệu chuẩn bị, hành động, hệ quả và trở lại trạng thái ổn định. Đuôi, cánh hoặc mắt nối theo nhịp chính. Kéo chậm khi động tác quá nhanh và ghi rõ minh họa. Nối nguyên nhân với hệ quả bằng mắt, điểm chạm, trục máy và thay đổi trạng thái.

Hướng cành, cạnh đá hoặc mặt nước dẫn mắt tới hành động. Chừa khoảng trống theo hướng nhìn và safe area của Shorts. Mỗi macro phải cho thấy thông tin mới. Dùng cutaway chỉ khi mặt phân lớp làm rõ hành động.

## Kiểm trước khi render

1. Bảng nhân vật và vai phụ với silhouette, vật liệu và tư thế giới hạn.
2. Showcase môi trường có wide, medium, macro và máy chuyển động.
3. Animatic hoặc bảng cut points, so cỡ, hướng và hành động.
4. Frame neo tại tiếp xúc, chuyển hành vi và chuyển camera.
5. Đoạn tương tác tắt chữ và tiếng, kiểm chuẩn bị, chạm và phản ứng.
6. So mẫu đạt, mẫu lỗi và trước/sau trong Visual Reference Library.
7. Sửa lỗi rồi đối chiếu revision cuối. Ghi Technical Pass, Agent Visual Review và Human Art Approval riêng.

Dùng [danh mục lỗi](benchmark/v1.4/DEFECTS.md), ghi mức độ, mốc, quan sát và điều kiện sửa. Quyết định của người dùng gắn với revision và scope đã duyệt.
