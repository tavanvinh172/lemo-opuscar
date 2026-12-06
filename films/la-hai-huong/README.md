# Vì sao Lá nhìn hai hướng cùng lúc?

Production Test 002 của Lemo Animation Framework v1.3. Phim giáo dục 48 giây, 1080 × 1920, 24 fps, tiếng Việt, no narration.

[MP4](out/la-hai-huong.mp4) · [Khung duyệt](out/shot-review.jpg) · [QA](QA.md) · [Treatment](TREATMENT.md) · [Khóa nguồn](out/production-lock.json)

## Dựng lại

Từ `framework/lemo-animation/`, chạy các lệnh bên dưới. Cần Node 22 trở lên, Python 3 và FFmpeg/FFprobe. Khi dùng Chromium cài sẵn, thêm `--browser-executable=/đường/dẫn/chromium` vào lệnh render. Cấu hình render được ghi trong `out/frames.json`.

```sh
npm ci
python3 ../../films/la-hai-huong/ambience.py
node tools/production-lock.mjs ../../films/la-hai-huong/production.json ../../films/la-hai-huong/out/production-lock.json
node ../../films/la-hai-huong/geometry.mjs
node tools/render-evidence.mjs ../../films/la-hai-huong/root.jsx LaHaiHuong ../../films/la-hai-huong/out 0,84,235,450,552,650,816,940,1085,1151 --manifest=../../films/la-hai-huong/production.json --public-dir=../../films/la-hai-huong/public --film=la-hai-huong.mp4 --concurrency=6 --crf=18
python3 tools/verify-media.py ../../films/la-hai-huong/out/la-hai-huong.mp4 ../../films/la-hai-huong/out/media.json --lock ../../films/la-hai-huong/out/production-lock.json
node tools/validate-production.mjs ../../films/la-hai-huong/production.json
```

Trong checkout mới, thư mục `out/` có sẵn bảng duyệt và báo cáo mẫu. `ambience.py` tạo WAV nguồn. Asset, timeline và composition có trong commit. MP4 là đầu ra render cục bộ.
