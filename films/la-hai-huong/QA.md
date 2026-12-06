# QA · Production Test 002

**Technical Pass** cho `la-hai-huong-1.0`. **Agent Review** hoàn tất cho bản xuất đã kiểm. **Human Art Approval** đang chờ. Xem [production lock](out/production-lock.json) và [MP4](out/la-hai-huong.mp4).

| Phép kiểm | Kết quả |
| --- | --- |
| Media | H.264, 1080 × 1920, 24 fps, 1.152 frame, 48 giây. Decode đủ và không phát hiện đoạn đen từ 120 ms theo tiêu chí mẫu xám 64 × 64. |
| Âm thanh | AAC stereo, ambience gốc, −37,42 LUFS, −23,40 dBTP. No narration. |
| Tính xác định | 10 mốc cùng SHA-256 ở direct, sequential và parallel trên Apple M5, ANGLE Metal, Chromium 158.0.8127.36, Darwin 25.5.0. |
| Nguồn | Frame, hình học và media cùng source fingerprint trong production lock. |
| Bám cành | 4.608 điểm cổ chân, 4.209 điểm trụ, khe hở cực đại 0,017 đơn vị, độ trôi dưới 10⁻¹⁵, độ xuyên theo proxy bằng 0. Tầm với tối đa 0,81044 dưới tổng chiều dài hai khớp 0,835. |
| Hình học | 180.000 mặt ở chân, ngón và đuôi tại 10 pose. Không có mặt không hữu hạn hoặc dưới 10⁻¹⁰ đơn vị diện tích. |

Rà [12 khung lấy từ MP4](out/shot-review.jpg) và [10 mốc PNG](out/frames.json). Tại 3 giây đọc được Lá, cành và tiêu đề. 8–12 giây thấy mắt tháp khi chuyển góc. 16–22 giây hai đường minh họa dẫn tới hai điểm khác nhau. 24–31 giây lần lượt thấy chuẩn bị, nhấc chân và chuyển chỗ bám. 36–39 giây hai hướng thu về con mồi. 45 giây trở lại cảnh ngang để tóm tắt.

Thời gian sản xuất khoảng 14 phút theo mốc đồng hồ địa phương, gồm dựng và kiểm song song với framework. Thời gian process xuất MP4 là 18,883 giây với concurrency 6. Có hai vòng chỉnh sau bản xem đầu, lần lượt cho độ rõ môi trường và sai lệch viền phụ đề. [Nhật ký](PRODUCTION_LOG.csv).

Phim dùng tám nhóm API chính thức, tính theo vai trò gồm Character Registry cùng solver Lá, Environment Registry, Branch API, lịch Film Runtime, Camera Library, Production Profile Shorts, đồ họa giải thích cùng phụ đề, và Audio tracks. Phim sở hữu chuyển động con mồi, kịch bản, bố cục cành, lời và âm nền. Tài sản thân Lá lấy nguyên GLB của thư viện. Các đường hướng mắt là minh họa, góc xoay chưa được hiệu chuẩn cho loài. Đo độ bám qua cổ chân và không bao phủ mesh ngón, tự giao toàn thân hoặc nền khác. Bản rà thị giác dựa trên khung tại mốc hành động, chưa có đánh giá khán giả hay Human Art Approval.
