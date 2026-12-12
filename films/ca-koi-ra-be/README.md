# ca-koi-ra-be

Phim thứ ba của framework: ba chú koi (Kohaku, Showa, Ogon) lớn dần trong bể kính, qua một lần nâng bể, rồi ra ao đất ngoài sân. Bản r04 giữ nhịp Shorts 1,5× và giọng kể của người từng nuôi sai đang chỉ lại cho khán giả (xưng "mình", gọi "bạn"), 14 câu chữ, câu kết "Và đó là…" bỏ lửng để Shorts tự lặp. 41,7 giây dọc 1080 × 1920, 24 fps, 1000 frame, 15 shot, 22 mốc bằng chứng, tiếng Việt, không narration. Bản r04 đã được người dùng duyệt ngày 2026-12-12.

Đọc `TREATMENT.md` và `STORY-SPECIFICATION.md` trước; `STORY-GATE-r04.md` ghi kết quả rà kịch bản, `QA-r04.md` ghi kết quả kỹ thuật, `PRODUCTION-LOG.md` ghi trình tự và lỗi.

## Dựng lại

Chạy phần Node từ thư mục này, phần tool từ `framework/lemo-animation`.

```sh
# 1. Chốt nguồn, đo hình học, tạo âm thanh, đo đồng bộ
node ../../framework/lemo-animation/tools/production-lock.mjs production.json out/production-lock.json
node geometry.mjs
python3 score.py out/score.wav
node event-sync.mjs

# 2. Render 16 mốc bằng chứng và MP4 hình (từ framework/lemo-animation)
cd ../../framework/lemo-animation
node tools/render-evidence.mjs ../../films/ca-koi-ra-be/root.jsx CaKoiRaBe ../../films/ca-koi-ra-be/out \
  18,59,118,190,252,350,386,443,516,579,636,710,784,850,940,976 \
  --framework-deps --manifest=../../films/ca-koi-ra-be/production.json --film=video.mp4 \
  --browser-executable="$HOME/Library/Caches/ms-playwright/chromium_headless_shell-1243/chrome-headless-shell-mac-arm64/chrome-headless-shell"

# 3. Mux tiếng bằng ffmpeg bundled (máy không có ffmpeg hệ thống)
BIN="$PWD/node_modules/@remotion/compositor-darwin-arm64"
DYLD_LIBRARY_PATH="$BIN" "$BIN/ffmpeg" -y -v error \
  -i ../../films/ca-koi-ra-be/out/video.mp4 -i ../../films/ca-koi-ra-be/out/score.wav \
  -map 0:v:0 -map 1:a:0 -c:v copy -c:a aac -b:a 192k -shortest \
  ../../films/ca-koi-ra-be/out/ca-koi-ra-be.mp4

# 4. Đo media và rà manifest
# macOS bóc DYLD_* của tiến trình Python, nên bọc binary trong script sh tự đặt biến:
printf '#!/bin/sh\nexport DYLD_LIBRARY_PATH="%s"\nexec "%s/ffprobe" "$@"\n' "$BIN" "$BIN" > /tmp/koi-ffprobe.sh
printf '#!/bin/sh\nexport DYLD_LIBRARY_PATH="%s"\nexec "%s/ffmpeg" "$@"\n' "$BIN" "$BIN" > /tmp/koi-ffmpeg.sh
chmod +x /tmp/koi-ffprobe.sh /tmp/koi-ffmpeg.sh
python3 tools/verify-media.py "$OLDPWD/out/ca-koi-ra-be.mp4" "$OLDPWD/out/media.json" \
  --lock "$OLDPWD/out/production-lock.json" --ffmpeg /tmp/koi-ffmpeg.sh --ffprobe /tmp/koi-ffprobe.sh
node tools/validate-production.mjs ../../films/ca-koi-ra-be/production.json
```

`render-evidence.mjs` cần `--framework-deps` để dùng three 0.183.2 trong framework thay vì bản ở gốc repo. Chạy lại mọi bước từ 1 sau khi đổi nguồn trong `sourceFiles` của `production.json`; fingerprint sẽ đổi và mọi bằng chứng phải sinh lại.

## Điều khiển phim

- `timeline.mjs` — fps, frame, scene, 15 shot, lớn lên, đổi bể, cú nhảy, xây ao, thả cá, 14 phụ đề, event, cue Foley. Các cửa sổ đặt tên (`beats`, `swap`, `build`, `jump`, `release`, `surfaceBeat`) để không file nào lặp số frame.
- `stage.mjs` — bể, ao, tuyến bơi, trạng thái thi công theo frame, landmark, event nước.
- `camera.mjs` — 17 view theo ngữ pháp corn snake; hai view dưới nước đặt ở vành ao đối diện đàn (S08a rộng 90° từ vành tây, S08b trung 86° từ vành đông).
- `set.jsx`, `shot.jsx`, `root.jsx` — dựng cảnh, composition `CaKoiRaBe` (có phụ đề) và `CaKoiRaBeClean` (sạch, 540 × 960) cho rà hình. Không có thẻ tiêu đề: chữ đầu tiên là hook.
- `geometry.mjs`, `event-sync.mjs`, `score.py` — QA hình học, QA đồng bộ, âm thanh.

## Kết quả

Xem `QA-r04.md` cho số đo cuối. **Human Art Approval đã có** cho r04: bản ghi `out/r04/human-approval.json`, evidence là `out/r04/ca-koi-ra-be.mp4` (sha256 `1b2fc32e…`). `validate-production.mjs --release --approval=out/r04/human-approval.json` trả technical pass, agentReview reviewed, humanArtApproval approved.

## Sáu đoạn ngắn VFX

Sáu beat độc lập (thả cá, lớn lên, nhảy, đào ao, lắp lọc, thả vào ao) có bản A không VFX và bản B có lớp sự kiện, 1080 × 1920, 24 fps, tiếng là đoạn nhạc cắt đúng cửa sổ phim. Mã, cổng VFX và bảng hash nằm ở [`vfx-shorts/README.md`](vfx-shorts/README.md); bản giao ở `out/vfx-shorts/delivery/`.

## Revision r04

Xem [QA r04](QA-r04.md), [storyboard sạch](storyboard-r04.svg) và [phiếu xem trước](STORY-GATE-r04.md). Bản r04 dùng lại đường bơi, bố cục, lời chữ và nhạc nền, thêm hai cú cắt trong cảnh đổi bể và sửa cảnh qua vành xô. Manifest khóa r04 và đã được duyệt. Bản bàn giao duy nhất là `out/r04/ca-koi-ra-be.mp4`; các file trong `out/` gốc là artifact r03 lịch sử.

Chạy từ gốc repo. Đặt `BROWSER` đến Chromium đã cài và `FFMPEG`, `FFPROBE` đến binary hoặc wrapper của FFmpeg.

```sh
mkdir -p films/ca-koi-ra-be/out/r04
node framework/lemo-animation/tools/production-lock.mjs films/ca-koi-ra-be/production.json films/ca-koi-ra-be/out/r04/production-lock.json
node films/ca-koi-ra-be/geometry.mjs
node films/ca-koi-ra-be/motion-qa.mjs
python3 films/ca-koi-ra-be/score.py films/ca-koi-ra-be/out/r04/score.wav
node films/ca-koi-ra-be/event-sync.mjs

K=films/ca-koi-ra-be
A=18,59,118,190,252,284,321,355,386,443,516,579,636,681,699,710,716,728,784,850,940,976
node framework/lemo-animation/tools/render-evidence.mjs "$K/root.jsx" CaKoiRaBe "$K/out/r04" "$A" \
  --framework-deps --browser-executable="$BROWSER" --manifest="$K/production.json" --film=video.mp4
python3 framework/lemo-animation/tools/review-board.py "$K/out/r04" "$K/out/r04/shot-review.jpg" --frames "$A"
"$FFMPEG" -y -v error -i "$K/out/r04/video.mp4" -i "$K/out/r04/score.wav" \
  -map 0:v:0 -map 1:a:0 -c:v copy -c:a aac -b:a 192k -shortest "$K/out/r04/ca-koi-ra-be.mp4"
python3 framework/lemo-animation/tools/verify-media.py "$K/out/r04/ca-koi-ra-be.mp4" "$K/out/r04/media.json" \
  --lock "$K/out/r04/production-lock.json" --ffmpeg "$FFMPEG" --ffprobe "$FFPROBE"
node framework/lemo-animation/tools/validate-production.mjs "$K/production.json"
```

Bản sạch dựng bằng composition `CaKoiRaBeClean` và cờ `--range=672-760` với `render-evidence.mjs`. Có thể bỏ range để kiểm toàn bộ nhịp kể.
