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

`production.json` mô tả checkpoint. `production-lock.json` ghim graph nguồn. File lớn trong `out/r01` được giữ trong workspace sản xuất, theo quy ước kho. Human Art Approval cho nhân vật, môi trường và chuyển động đang chờ quyết định của người dùng. Sau đó mới khóa bản thu VieNeu, timeline đầy đủ, Foley và bản xuất.
