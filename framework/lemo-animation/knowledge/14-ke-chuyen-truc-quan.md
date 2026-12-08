# Thẻ 14 · Kể chuyện trực quan và kiểm chứng nhịp

## Vấn đề

Cảnh đẹp và một đạo cụ hoạt động đúng kỹ thuật vẫn có thể khiến khán giả không hiểu điều gì đã thay đổi. Lập storyboard cho thấy nhu cầu, hành động, phép thử và kết quả. Với nhịp nhanh, đo cửa sổ lời cùng thời gian giữ hình cần thiết.

## API và module

- [Story Specification](../storytelling/STORY-SPECIFICATION.md) gắn scene ID với trạng thái thế giới, mốc, cue và bằng chứng trước/sau. [Storytelling Quality Gate](../storytelling/QUALITY-GATE.md) và [Silent Story Test](../storytelling/SILENT-STORY-TEST.md) rà tính dễ hiểu trước modeling.
- Dùng `storyCameras` theo [K-10](10-camera-dien-anh.md) để giữ mốc xem trước/sau. Khi cần minh họa cơ chế ẩn, dùng lớp giải thích có thể tắt theo [K-11](11-do-hoa-giai-thich.md). Ví dụ giữ tọa độ bể theo stage đã áp dụng ở [K-13](13-ran-ngo.md).
- [Script dựng preview](../storytelling/benchmark/narration-preview/render.py) dùng cùng khung hình và các WAV cue gốc, đổi riêng tempo với FFmpeg `atempo`, rồi báo cửa sổ còn lại. Đây là công cụ benchmark, dùng riêng ngoài pipeline render của phim.

## Ví dụ chạy được

[Storyboard B01](../storytelling/benchmark/STORYBOARD-EXAMPLE.md) có hình đọc ở 1×, năm cửa sổ cue và lệnh dựng lại. [Benchmark 5 đề bài](../storytelling/benchmark/README.md) cho thấy cấu trúc thay đổi theo câu hỏi.

Ở Production 007 r02, phép thử lặp cùng góc và cùng thao tác, đổi dấu hiệu kết quả ngay trong cảnh. Kết quả kiểm lại dẫn thẳng đến cửa mở và cá tự bơi qua. Rà đoạn liên tiếp khi tắt tiếng và chữ để thấy liên hệ giữa phép thử và hành động. Với đoạn qua một lỗ mở, lấy mẫu cả vây đang gập và mở gần mặt phẳng cửa theo từng khung.

Khi sửa ánh sáng theo ảnh tham chiếu, đặt ảnh tham chiếu, khung cũ và khung mới cạnh nhau. Giữ cùng mốc, camera và tạo hình ở hai khung render để đọc đúng thay đổi về màu. Gắn quyết định CP3 với bằng chứng của bản được xem. [Production 007](../benchmark/v1.6/PRODUCTION-007.md)

## Test bảo vệ

`test_storytelling_knowledge_has_no_species_requirement` trong bộ regression Memory kiểm truy xuất K-14 với câu hỏi kể chuyện có và không có ngữ cảnh loài. [Preview regression](../storytelling/benchmark/tests/verify_preview.py) kiểm luồng hình giống nhau, thời lượng, frame, audio và cửa sổ cue của các MP4 đã dựng. Số đo không thay thế lượt xem người thật.

## Lỗi thường gặp

Thử lại với mục tiêu hay góc khác khiến người xem không so được. Hiện vật dụng mà không có hành vi sử dụng. Mượn màu ống thử làm chuẩn hóa học. Bỏ ống nghiệm trong khung kết khiến khán giả nghĩ thấy cá bơi là đủ. Đổi cả tốc độ và timeline trong cùng một lần thử giọng sẽ làm khó quy khác biệt cho tempo. Căn thời lượng cả câu và từ khóa, tránh coi cửa sổ còn dư là bằng chứng đã nghe rõ.

## Nguồn và license

Lemo tự viết phương pháp, animatic và kịch bản. Nguồn nghiên cứu và giới hạn nằm trong [Research Report](../storytelling/RESEARCH.md). Bản lời thử dùng Piper ngoại tuyến với model `vi_VN-vais1000-medium` theo [model card](https://huggingface.co/rhasspy/piper-voices/blob/e929968/vi/vi_VN/vais1000/medium/MODEL_CARD). Tập dữ liệu VAIS-1000 ghi CC BY 4.0. Narrative Animatic Benchmark đo storyboard và đoạn thử lời 19,5 giây. [Production Test 007](../benchmark/v1.6/PRODUCTION-007.md) giữ bằng chứng 3D riêng. Hiệu quả khán giả chưa được đo.
