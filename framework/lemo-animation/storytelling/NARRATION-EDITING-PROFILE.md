# Narration & Editing Profile · Nhịp nhanh

Áp dụng cho phim hợp nhịp nhanh. Chốt lựa chọn narration theo brief và quy ước hiện hành. Với phim không lời, chuyển phần quan hệ nhân quả cần thiết vào hành động, camera hoặc đồ họa và giữ chỗ cho người xem quan sát.

## Viết và căn cue

- Mở bằng một hành động hoặc thay đổi. Dùng câu ngắn, động từ cụ thể. Một câu thường có một việc chính. Dùng “Nhưng”, “Thế là”, “Chưa hết” hoặc “Lần này” khi câu nối hợp nghĩa.
- Cho vấn đề hiện đúng lúc được gọi tên. Đưa đạo cụ vào đúng cửa sổ nói giải pháp. Giữ tiếp xúc và hệ quả đủ lâu để khán giả đọc lần thử. Căn tiếng động vào frame tiếp xúc. Sau đoạn dày kiến thức, dùng khoảng thở hoặc một hình có manh mối đủ lâu.
- Cỡ nhịp đề xuất là khoảng 2–5 giây giữa các thay đổi có ý nghĩa và khoảng 10–15 giây giữa thử thách mới khi cấu trúc cho phép. Thay đổi có thể nằm ngay trong cùng góc máy. Nhịp giữ có chức năng như chờ nước đổi mức hoặc xem hết một lần thử vẫn có giá trị kể chuyện.
- Ghi từ khóa cần nghe, frame hình xuất hiện, lúc âm bắt đầu/kết thúc và khoảng nghỉ. Cắt lời trùng với phần hình đã rõ. Với thuật ngữ, con số hoặc chuỗi nguyên nhân, ưu tiên đọc rõ và để hình minh họa xuất hiện trước khi thông tin khó đến.

## So tốc độ có kiểm soát

1. Dùng cùng bản thu gốc theo từng cue, cùng lời, hình, điểm cắt và âm lượng mục tiêu. Dùng `ffmpeg -af atempo=1.25` (hoặc `1.4`, `1.5`) để đổi tempo giữ cao độ. Chốt mức gain từ cùng bản gốc. Nếu có tiếng nền, giữ nguyên mix nền cho toàn bộ biến thể.
2. Neo đầu cue vào cùng mốc. Đo thời lượng hoạt động, đuôi còn trống và mọi chỗ lấn vùng bằng chứng. Nghe ở 1×, kiểm âm tiết cuối và từ khóa, đặc biệt với tiếng Việt có dấu thanh. Độ rõ và tự nhiên cần lời nhận xét từ lượt nghe, tách khỏi số đo thời lượng.
3. Ưu tiên thử 1,4–1,5× cho phần hành động, 1,25× hoặc nhịp gốc cho giải thích đòi hỏi chú ý, theo kết quả. Nếu cue lấn, thử viết lại hoặc mở cửa sổ trước khi ép toàn bài nhanh hơn. Với một giọng hoặc nhà cung cấp mới, đo lại trên chính giọng đó.

## Narrative Density

Ghi trên timeline cùng đơn vị giây. Đếm số tình huống làm thay đổi trạng thái hoặc câu hỏi, hành động có mục tiêu, vấn đề có kết quả kiểm, mệnh đề được hình minh họa. Tính thời gian không có diễn biến hoặc thời gian quan sát có chủ đích riêng. Đo tỷ lệ lời trùng hình bằng số cue chỉ đọc lại hình chia tổng cue, kèm chú giải các cue bị tính. Đọc các số cùng với khả năng kể lại, độ rõ từ khóa và kết quả Silent Story Test.

## Cấu hình v1.6

Điểm xuất phát cho nhịp nhanh là **1,4× ở câu hành động ngắn**, dùng **1,25× ở giải thích quan trọng nếu cửa sổ đủ**, và thử **1,5× cục bộ** với nhịp chuyển đơn giản. Ghi mức đã chọn theo từng cue. Đây là cấu hình thử để chỉnh theo người đọc, có bằng chứng thời lượng trong [benchmark](benchmark/STORYBOARD-EXAMPLE.md) và chưa có dữ liệu giữ chân khán giả.
