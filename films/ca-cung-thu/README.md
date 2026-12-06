# Cá Cung bắn nước thế nào?

Production Test 003 của Lemo Animation Framework v1.4. Phim 48 giây, 1080 × 1920, 24 fps, tiếng Việt, no narration.

[MP4](out/ca-cung-thu.mp4) · [Khung từ bản xuất](out/shot-review.jpg) · [Clip tương tác tắt chữ và âm](out/interaction/interaction-showcase.mp4) · [QA](QA.md) · [Treatment](TREATMENT.md) · [Khóa nguồn](out/production-lock.json)

## Tái tạo

Chạy từ thư mục `framework/lemo-animation`. Cần Node 22+, Python 3, FFmpeg và FFprobe cho media QA, Pillow khi dựng lại bảng ảnh. Nếu dùng Chromium đã cài, thêm `--browser-executable=/đường/dẫn/chromium` vào các lệnh Remotion.

```sh
npm ci
python3 ../../films/ca-cung-thu/ambience.py
node tools/render-v14.mjs showcases
node tools/render-v14.mjs film
python3 tools/verify-media.py ../../films/ca-cung-thu/out/ca-cung-thu.mp4 ../../films/ca-cung-thu/out/media.json --lock ../../films/ca-cung-thu/out/production-lock.json
node tools/validate-production.mjs ../../films/ca-cung-thu/production.json
npm test
node tools/render-v14.mjs regression
```

Các MP4 và WAV được tái tạo trên máy local. Bảng ảnh, frame evidence và visual review đã ghi trong commit. Nếu tạo revision mới, cập nhật report theo khung và fingerprint mới rồi chạy validator. Asset Cá Cung và Ruồi Lá nằm trong Character Registry và [hồ sơ thiết kế](DESIGN.md).
