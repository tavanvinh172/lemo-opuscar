# Narrative Animatic Benchmark · B01 r01

Trích đoạn 19,5 giây từ kịch bản [Hai cốc nước trong](01-be-ca-moi.md). Media dọc 540 × 960, 24 fps, dựng bằng Pillow và FFmpeg. Ba bản tốc độ dùng chung hoàn toàn hình ảnh để so nhịp lời với cùng thời gian nhìn. Bản storyboard và MP4 sạch đều chỉ có hình.

Phạm vi bằng chứng là storyboard, diễn tiến ý tưởng và Test A với hình cố định. Hồ sơ kiểm chứng Remotion/Three/R3F và Test B nằm ở [Production Test 007](../../benchmark/v1.6/PRODUCTION-007.md).

![Năm khung cùng một bể, từ mẫu thử đầu, chất trong nước, bộ lọc, hai cặp mẫu thử đến cá bơi trong bể đã chuẩn bị](storyboard.jpg)

| Panel / timecode | Hình chính và hành động | Điều cần đọc | Phần chỉ lời bổ sung |
| --- | --- | --- | --- |
| 1 · 0,0–3,9s | Cá bơi ở bể nhỏ đang ổn định. Bể lớn có chấm cam ở góc và một ống thử dâng lên. | Cá chưa vào bể lớn. Nước nhìn trong dù đã có lý do để kiểm. | Câu hỏi bể mới đã sẵn sàng chưa. |
| 2 · 3,9–7,8s | Vòng phóng đại hiện trong cùng bể. Các chấm minh họa xuất hiện cạnh dấu mẫu thử. | Điều cần kiểm nằm trong nước và khó thấy bằng mắt thường. | Quan hệ chất thải → amoniac. |
| 3 · 7,8–11,9s | Bộ lọc xuất hiện. Ống nối thị giác dẫn tới ô phóng đại. Các chấm tăng dần theo mốc thời gian. | Bể vẫn chưa có cá. Trong bộ lọc có một quá trình cần thời gian. | Vi khuẩn phát triển ở bộ lọc. |
| 4 · 11,9–15,9s | Hai mẫu có dấu tròn/tam giác trước và sau. Giữ bể và bộ lọc trong khung. | Hai phép kiểm được lặp. Dấu trên ống cho thấy mỗi cặp là cùng một phép thử. | Tên hai chỉ số. Nước vẫn trong. |
| 5 · 15,9–19,5s | Trở về cỡ máy mở đầu. Cá nay bơi trong bể lớn, hai mẫu và bộ lọc còn hiện diện. | Cá chỉ vào bể sau hai phép kiểm. | Điều kiện kết thúc và quyết định chuyển cá. |

## Silent Story Test · tự rà

Rà năm panel và các mốc ở MP4 sạch. Kết quả dưới đây do người dựng tự rà, chưa có khán giả độc lập.

| Câu hỏi | Quan sát | Kết quả |
| --- | --- | --- |
| Vấn đề gì? | Panel 1–2 cho thấy hai bể đều có nước trong, cá vẫn chờ và mẫu thử được đặc tả. | Rõ nhu cầu kiểm. Hình không định danh được hóa chất. |
| Nhân vật làm gì? | Cá bơi ở bể đã quen rồi xuất hiện ở bể mới sau khi đo. Việc chuẩn bị được thể hiện qua ống và bộ lọc. | Rõ trạng thái của cá. Hành động lấy mẫu và chuyển cá còn được lược. |
| Môi trường thay đổi gì? | Chấm cam giữ cùng vị trí. Bộ lọc được bổ sung và giữ qua hai panel cuối. | Rõ. |
| Giải pháp hoạt động thế nào? | Tín hiệu hai loại mẫu đổi sau khi lọc có thời gian. | Rõ thứ tự kiểm. Chưa đủ hình để tự nêu tên hai chất hoặc toàn bộ chu trình nitơ. |
| Đạt được gì? | Cá bơi ở bể mới và hai ống kết quả còn cạnh bể. | Rõ kết quả. Hai ống là bằng chứng chính. |

**Storytelling Quality Gate** · Tự rà storyboard r01 ở phạm vi thử bố cục, mốc và đồng bộ hình–lời. Kết quả cho bản đầy đủ ở trạng thái `cần sửa`. Dựng phần hành động lấy mẫu/chuyển cá và minh họa cơ chế ở B01C, rồi làm lại Silent Story Test trước production.

| Hạng mục | Điểm /4 | Bằng chứng và việc cần làm |
| --- | ---: | --- |
| Hook, logic, tình huống | 3 / 3 / 3 | Panel 1–4 thiết lập một bể đang chờ kiểm, đưa nguyên nhân, rồi trở lại đúng phép thử. |
| Hình ảnh, phép thử | 2 / 3 | Panel 2–3 còn quy ước nhiều. Panel 4 phân biệt hai loại ống và so trước/sau ngay trong cùng khung. |
| Nhân vật, nhịp, payoff | 2 / 3 / 3 | Cá thay đổi vị trí và hành vi ở panel 1 và 5. Một đoạn ngắn còn thiếu hành động lấy mẫu và chuyển cá. |

Điểm có trọng số 68,75/100 hỗ trợ ưu tiên sửa storyboard. Quyết định này thuộc lượt tự rà kịch bản, chưa có duyệt mỹ thuật hoặc đánh giá khán giả.

## Ba bản thử lời

Dựng năm cue tiếng Việt từ một bản đọc gốc cho mỗi câu. Piper cục bộ dùng `vi_VN-vais1000-medium` revision `e929968`, Piper 1.9.0. Các bản dùng cùng gain và `atempo`, không xuất nhạc hoặc Foley để tránh che khác biệt. Từ khóa hóa học được thử lần hai với dạng viết hỗ trợ phát âm trong `say`.

| Tốc độ | Thời lượng thoại theo cue | Dư ít nhất trong cửa sổ | So transcript trên bản xuất |
| --- | ---: | ---: | --- |
| 1,25× | 10,592s | 1,138s | 9/58 sai khác token. Còn nhiều thời gian quan sát hình. Từ khóa hóa học chưa qua kiểm tự động. |
| 1,4× | 9,435s | 1,405s | 12/58 sai khác. Whisper cho dạng viết gần với `amoniac`, hai tên chất vẫn chưa qua kiểm. Nhịp chuyển có khoảng đệm. |
| 1,5× | 8,800s | 1,559s | 12/58 sai khác. Ngắn hơn 1,4× khoảng 0,635s, nhưng hình giữ nguyên nên tiết kiệm lời biến thành khoảng nghỉ. Từ khóa chưa qua kiểm. |

Số sai khác là edit distance của token tiếng Việt theo dấu, sau chuẩn hóa chữ hoa và một số cách tách viết tên chất. Whisper Small chạy offline, cùng cách giải mã cho cả ba. ASR giúp phát hiện rủi ro phát âm hoặc nhận diện. Độ tự nhiên, hấp dẫn và nghe hiểu cần người nghe thật. Một mẫu ngắn không phân biệt được sai do giọng, ASR hay tempo. Các từ khóa ở nhịp khoa học cần người nghe xác nhận trước production.

Chọn **1,4× làm nhịp thử cho câu chuyển ngắn**, lùi về **1,25× hoặc nhịp gốc cho giải thích trọng yếu** và chỉ thử **1,5× cục bộ** ở câu đơn giản. Khi hình và lời cùng dựng lại theo tốc độ, cần đo thêm phần người xem có đủ thời gian nhận tín hiệu. Với đoạn này, 5 mốc thay đổi trong 19,5s, một chuỗi vấn đề → cơ chế → điều chỉnh → đo lại, không có cue chỉ đọc tên một hình đã rõ. Phần giữ hình sau lời dành cho người xem đối chiếu ống và bể. [Narration & Editing Profile](../NARRATION-EDITING-PROFILE.md).

## Bằng chứng và dựng lại

- Nguyên luồng H.264 của cả bốn MP4 có cùng SHA-256 `3afc1dc875ee0cee176aeafdbe69239ad4aacad5f91b3f3182306e714a9418e9`. Mỗi bản 468 frame, 19,5s. Ba MP4 thử có AAC và giải mã được. [Số đo cue](narration-preview/measurements.json).
- Ước lượng cao độ trên đoạn hữu thanh bằng tự tương quan cửa sổ 40 ms cho trung vị 258,1 Hz ở bản gốc và cả ba bản tăng tốc, theo độ phân giải của phép đo. Kết quả này kiểm cao độ tổng thể của mẫu giọng.
- File cục bộ nằm ở `tmp/lemo-storytelling/`, gồm `silent.mp4`, `preview-1.25x.mp4`, `preview-1.4x.mp4`, `preview-1.5x.mp4`, `measurements.json` và `asr-review.json`. `tmp/storytelling-piper/baseline/` giữ các WAV gốc của lần thử.
- Dùng Python có NumPy, Pillow và FFmpeg/FFprobe cho render. Khi tạo lại WAV, dùng môi trường riêng có `piper-tts==1.9.0` và hai tệp model `.onnx`, `.onnx.json` cùng phiên bản. Giữ nguyên WAV gốc để so tốc độ. [Model card](https://huggingface.co/rhasspy/piper-voices/blob/e929968/vi/vi_VN/vais1000/medium/MODEL_CARD) · [FFmpeg atempo](https://ffmpeg.org/ffmpeg-filters.html#atempo).

```text
python framework/lemo-animation/storytelling/benchmark/narration-preview/synthesize.py PATH_TO_MODEL.onnx tmp/storytelling-piper/baseline
python framework/lemo-animation/storytelling/benchmark/narration-preview/render.py tmp/lemo-storytelling --baseline tmp/storytelling-piper/baseline
python framework/lemo-animation/storytelling/benchmark/tests/verify_preview.py tmp/lemo-storytelling
```
