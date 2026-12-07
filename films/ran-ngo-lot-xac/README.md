# Production 006 · Đôi mắt màu sương

Phim giáo dục về rắn ngô Mơ. Shorts dọc 1080 × 1920, 24 fps. Treatment 107 giây có lời dẫn tiếng Việt dự kiến qua VieNeu. Bản xem duyệt r01 gồm một clip WebGL sạch 14 giây, ba tạo hình, một bảng bể ngày/đêm, storyboard, thumbnail và hồ sơ kỹ thuật.

## Xem checkpoint

- Tạo hình [A Hổ phách](out/r01/character-a.png), [B Hồng quế](out/r01/character-b.png), [C Mật ong](out/r01/character-c.png).
- [Môi trường](out/r01/environment.png) · [Clip 1×](out/r01/motion-preview.mp4) · [Thumbnail](out/r01/thumbnail.png).
- [Storyboard 1](out/r01/storyboard-1.jpg) · [Storyboard 2](out/r01/storyboard-2.jpg) · [Treatment và lời dẫn](TREATMENT.md).
- [Visual QA](VISUAL-QA.md) · [Technical QA](TECHNICAL-QA.md) · [Production Learning](PRODUCTION-LEARNING.md) · [Thời gian](PRODUCTION-LOG.md).

Clip dùng A làm mẫu chuyển động chung. Mốc 00:00 bò, 00:03.42 ngẩng, 00:04.96 leo, 00:08.38 cuộn, 00:10.38 cọ và lột, 00:11.75 mở khung nhìn ống da. Bể ban đầu và bể hoàn thiện giữ cùng tọa độ thế giới. Cảnh uống, luồn nền và phòng vệ trong storyboard có bố trí máy và mốc diễn xuất dự kiến.

## Dựng lại

Dùng Node 22+, dependencies đã khóa của framework, Chromium hỗ trợ ANGLE và Python có Pillow cho bảng storyboard. Trong thư mục phim, trỏ biến môi trường `LEMO006_BROWSER` tới Chromium headless shell rồi chạy:

```sh
./render-checkpoint.sh
python3 make-storyboard.py out/r01
node check-geometry.mjs
node ../../framework/lemo-animation/tools/validate-art-checkpoint.mjs production.json out/r01/art-checkpoint.json
```

Script tạo symlink từ `node_modules` của phim tới dependencies framework. Điều này giúp Webpack dùng một bản Three.js với React Three Fiber. Script dựng media cùng nội dung, nhưng nếu dựng trên máy khác, hãy tạo báo cáo evidence mới theo backend của máy đó. Hồ sơ duyệt người dùng thuộc lần xuất r01 đã bàn giao.

`production-r01.archive` lưu manifest lịch sử của checkpoint. `production-lock.json` là khóa nguồn lịch sử của r01. File lớn trong `out/r01` được giữ trong workspace sản xuất, theo quy ước kho. Điều kiện duyệt của checkpoint nằm trong hồ sơ r01. [Phản hồi thực tế](ART-DECISION.md) là đầu vào cho bản hình r02.

## Bản hình r02

- [MP4 94 giây](out/r02/doi-mat-mau-suong.mp4) · [Cảnh lột xác sạch 1×](out/r02/ecdysis-final/lot-xac-1x.mp4) · [Thumbnail B02](out/r02/visual-locked/character-sheet.png).
- [Phụ đề SRT](out/r02/doi-mat-mau-suong.srt) · [Shot sheet](out/r02/shot-sheet.jpg) · [Bảng lột xác](out/r02/shed-review.jpg) · [Bảng nhân vật/môi trường](out/r02/look-review.jpg).
- [Cấu trúc bản hình r02](CUT-R02.md) · [Phản hồi checkpoint](ART-DECISION.md) · [Visual QA](VISUAL-QA-R02.md) · [Technical QA](TECHNICAL-QA-R02.md) · [Production Learning](PRODUCTION-LEARNING-R02.md) · [Thời gian](PRODUCTION-LOG-R02.md).

Bản hình r02 có phụ đề, Foley và nhạc nhẹ. Lời dẫn VieNeu đang tạm để ngoài bản xuất. `cut.json` giữ timeline chính xác. `narration.json` giữ kịch bản tiếng Việt. Các WAV thử giọng ở thư mục làm việc cục bộ.

Chạy `./render-film.sh` sau khi đặt `LEMO006_BROWSER` và `LEMO006_FFMPEG` tới Chromium và FFmpeg có bộ lọc loudnorm/blackdetect. Python của script cần numpy, scipy, soundfile và Pillow. Có thể đặt `LEMO006_PYTHON` cho môi trường phù hợp. Video, audio dựng lại, các frame full-res, log dài và WAV giữ trong workspace. Bản đã render còn có [phép đo tiếp xúc bổ sung](out/r02/interaction-qa.json), [khóa nguồn](production-lock-visual-r02.json), [hồ sơ phát hành bản hình](production-visual-r02.json) và [trace r02](production-trace-r02.json). Để tái tạo checkpoint r01 đúng từng byte, dùng commit `191f1c2`.
