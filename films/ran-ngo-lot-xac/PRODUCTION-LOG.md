# Thời gian sản xuất · Checkpoint r01

Phiên khởi tạo trace lúc 23:52:57 ngày 07/12/2026 theo giờ Việt Nam. Khóa và nghiệm thu checkpoint sau khoảng 22 phút 45 giây. Thời gian tường bao gồm đọc báo cáo và ảnh, đối chiếu sinh học, treatment, dựng phim, chỉnh hình và kiểm thử. Các tác vụ render và QA có chạy đồng thời.

| Hạng mục | Số đo |
|---|---:|
| Bundle, capture và hash 13 mốc WebGL | 30,29 giây |
| Render và mã hóa clip 336 frame, 4 luồng dựng | 9,09 giây |
| Bundle và render 16 still gồm bảng, thumbnail và storyboard | 19,32 giây |
| Hồi quy framework 95 test | 0,73 giây |
| Thu VieNeu, mix và render phim 107 giây | Sau duyệt |

Con số là lượt xuất r01 cuối trên Apple M5. Dấu thời gian từng capture nằm trong bằng chứng và nhật ký cục bộ. Thời gian trên bảng không cộng thành thời gian tường khi các tiến trình chồng lên nhau.
