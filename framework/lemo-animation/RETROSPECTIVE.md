# Từ Kẹp V1 đến Lemo Animation Framework

| Mốc | Gì đã được kiểm chứng | Kinh nghiệm đưa vào chuẩn |
| --- | --- | --- |
| Trước V1 | Có bản phim bọ cạp 1080 × 1920, khoảng hai phút, dựng bằng Blender Workbench và FFmpeg. Nhánh mới thử xuất 10 giây bằng Remotion nhưng bản kỹ thuật đầu được cất khi người dùng yêu cầu duyệt look trước. | Giữ renderer cũ làm đối chứng. G0 ghi rõ sản phẩm và mốc duyệt đã được yêu cầu. |
| V1 · `fdab168` | Bốn góc nhân vật và một khung bể bằng Three.js. Khối từ mã làm tốt việc mở đường cho layout nhưng càng, đốt và khớp đọc như hình ghép cơ khí. | G1 kiểm giải phẫu. G2 duyệt silhouette ở cỡ thật trước khi rig. |
| V2 · `ba51c6a` | Hình giải phẫu, thể tích và ánh sáng tốt hơn. Vỏ còn bóng, phòng còn thưa, chuyển động chưa được duyệt. So hai GLB, một có chi tiết và không rig, một có rig nhưng hình khối thô. | So hình học và phong cách riêng. Không chọn asset chỉ vì đã có rig. |
| V3 · `91e7eb2` | Chọn GLB CC0 400.000 tam giác. Ba mẫu vật liệu chung camera và đèn. Người dùng duyệt tạo hình V3 và chốt B chàm ba tông. | Chốt phong cách trước cảnh dài. Ghi nguồn, quyền, đặc tính topology và phương án deform. |
| 10 giây · `c565cf3` | Thử một chân, càng và khớp đuôi trên lưới 400k và 48k. Lưới 48k giữ dáng lớn nhưng mảng vỏ kém ở cận. Dùng lưới gốc, phối hợp IK tám chân, hai góc và âm thanh. Duyệt khả thi kỹ thuật. | G3 so deform khi chuyển động. G5 đo tiếp xúc và giới hạn kiểm tra. Chọn LOD bằng chất lượng ở cỡ phát, không chỉ số tam giác. |
| 27 giây · `23c731e` | Phim giáo dục, VieNeu, tám hành vi, bảy camera, dế và kẹp dài. Năm frame trùng hash sau render trực tiếp, tuần tự và song song. 39 poses kiểm BVH ở các mảng vỏ của bản 48k. Người dùng duyệt khả thi kỹ thuật. | Vai phụ phải cùng chuẩn với vai chính. Xem diễn xuất tắt nhãn. Camera và đạo cụ giải thích hành động. Benchmark có cấu hình và phạm vi. |

Kẹp V1–V3 có ba phiên bản look được xuất và hai lần chuyển phiên bản. Lịch sử commit không ghi thời gian thực hiện từng công đoạn hoặc tất cả lần sửa nội bộ. Do đó, baseline chỉ dùng để so số vòng đổi hướng lớn. Kết quả của một pilot rắn không đủ để suy rộng mức giảm vòng sửa cho mọi loài.

Đối chiếu hồ sơ gốc tại [README dự án Kẹp](../../films/bo-cap-hoang-de/remotion-poc/README.md), [hồ sơ V2](../../films/bo-cap-hoang-de/remotion-poc/VISUAL-QUALITY-V2.md) và [phim 27 giây](../../films/bo-cap-hoang-de/remotion-poc/education/README.md).
