# Vì sao Cam ở gần hải quỳ?

[MP4 42 giây](out/vi-sao-cam-o-gan-hai-quy.mp4) · [Khung phim](out/shot-review.jpg) · [Treatment](TREATMENT.md) · [Hồ sơ](production.json) · [Nhật ký](PRODUCTION_LOG.csv) · [Duyệt](REVIEW.md)

Từ thư mục framework, mở Remotion Studio hoặc tạo bản xuất. Giữ `public/cam-mix.wav` cùng dự án phim.

```sh
npx remotion studio ../../films/cam-hai-quy/root.jsx --public-dir=../../films/cam-hai-quy/public
node tools/render-evidence.mjs ../../films/cam-hai-quy/root.jsx CamHaiQuy ../../films/cam-hai-quy/out 48,199,417,630,831,1007 --film=vi-sao-cam-o-gan-hai-quy.mp4 --public-dir=../../films/cam-hai-quy/public
node examples/production-geometry-evidence.mjs
node tools/validate-production.mjs ../../films/cam-hai-quy/production.json
```

Dùng `python3 mix.py --synthesize` trên macOS với giọng Linh đã có sẵn và Python có numpy, soundfile, soxr để tạo lại nhạc, tiếng động và lời dẫn. Dùng `verify-media.py` với FFmpeg và FFprobe để ghi bằng chứng cho bản MP4 đã tạo lại.
