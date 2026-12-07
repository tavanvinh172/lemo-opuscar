# Bói cá · Director’s Cut

Phim dọc 36 giây, 1080 × 1920, 24 fps. Tựa tiếng Việt, tiếng nền và Foley stereo. No narration.

[Phim MP4](out/boi-ca-directors-cut.mp4) · [Đoạn tắt chữ và âm](out/clean-review.mp4) · [Bảng cảnh](out/shot-review.jpg) · [Tạo hình hai vai](out/character-pair.jpg) · [Đối chiếu môi trường](out/environment-review.jpg)

Bói đậu trên cành rừng ngập mặn, phát hiện cá, lao qua mặt nước, bắt mồi rồi bay vòng trở lại cành. Mẫu B Lam sông giữ model và bảng màu từ [checkpoint v1.5.1](../boi-ca-recovery/out/art-checkpoint.json). [Cá cung thủ v1.4](../ca-cung-thu/out/interaction-review.jpg) là tham chiếu diễn xuất và nhịp nhân–quả. [Treatment](TREATMENT.md) · [QA](QA.md) · [Production lock](out/production-lock.json) · [Nhật ký](PRODUCTION_LOG.csv) · [Tổng kết sản xuất](POST-PRODUCTION.md)

## Dựng lại

Từ gốc repo, dùng Node có JSON import attributes, Remotion với Chromium, Python 3 và FFmpeg/FFprobe. Pillow dùng để tạo bảng. Nếu dùng binary Chromium có sẵn, thêm `--browser-executable=/duong/dan` vào lệnh render.

```sh
kit=framework/lemo-animation
film=films/boi-ca-directors-cut
npm --prefix "$kit" ci
npm --prefix "$kit" test
mkdir -p "$film/out"
anchors=$(node -p 'require("./films/boi-ca-directors-cut/production.json").render.anchors.join(",")')
node "$kit/tools/production-lock.mjs" "$film/production.json" "$film/out/production-lock.json"
node "$film/geometry.mjs"
node "$kit/tools/render-evidence.mjs" "$film/root.jsx" BoiDirectorsCut "$film/out" "$anchors" \
  --manifest="$film/production.json" --film=picture.mp4 --concurrency=6
python3 "$film/score.py" "$film/out/score.wav"
ffmpeg -i "$film/out/picture.mp4" -i "$film/out/score.wav" -map 0:v:0 -map 1:a:0 -c:v copy \
  -af 'loudnorm=I=-19:TP=-2:LRA=8' -ar 48000 -c:a aac -b:a 192k -movflags +faststart \
  "$film/out/boi-ca-directors-cut.mp4"
ffmpeg -ss 14 -i "$film/out/picture.mp4" -t 17.5 -map 0:v:0 -an -vf scale=540:960 \
  -c:v libx264 -crf 18 -movflags +faststart "$film/out/clean-review.mp4"
python3 "$kit/tools/verify-media.py" "$film/out/boi-ca-directors-cut.mp4" "$film/out/media.json" \
  --lock="$film/out/production-lock.json"
node "$kit/tools/validate-production.mjs" "$film/production.json"
```

MP4 là đầu ra local. Git giữ mã nguồn, bảng ảnh, thông số render, checksum và kết quả QA. Dựng trên GPU hoặc Chromium khác cần lập lại bằng chứng hình ảnh theo dung sai môi trường của framework. [Hồi quy](../../framework/lemo-animation/benchmark/directors-cut/REGRESSION.md)
