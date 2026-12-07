# Bói cá · Checkpoint mỹ thuật v1.5.1

Ba mẫu **A Mực ngọc**, **B Lam sông** và **C Cobalt gốm** cùng bốn góc studio. Người dùng đã duyệt mẫu B Lam sông trong clip và yêu cầu tiếp tục [Director’s Cut](../boi-ca-directors-cut/README.md). Rừng ngập mặn A/B dùng cùng cảnh, mốc thời gian và camera. B là gói thay đổi đồng thời bố cục, ánh sáng và nước.

- [Character sheet](out/character-sheet.jpg)
- [Môi trường A/B](out/environment-ab.jpg)
- [Clip sạch 10 giây](out/boi-ca-preview.mp4) · [Bảng nhịp chuyển động](out/motion-board.jpg)
- [Visual QA](QA.md) · [Production lock](out/production-lock.json) · [Audit và benchmark](../../framework/lemo-animation/benchmark/v1.5.1/AUDIT.md)

## Tạo lại trong clone

Từ gốc repo, dùng Node hỗ trợ JSON import attributes, Chromium, Pillow và FFmpeg/FFprobe. `render-evidence.mjs` dùng Chromium của Remotion mặc định. Với binary khác, thêm `--browser-executable=/đường/dẫn` vào mỗi lệnh cần render. Lưu MP4 vào `out/` để mở trực tiếp bằng QuickTime Player trên Mac.

```sh
npm --prefix framework/lemo-animation ci
npm --prefix framework/lemo-animation test
lemo_dir=framework/lemo-animation
film=films/boi-ca-recovery
lemo_stills=$(mktemp -d)
node "$lemo_dir/tools/production-lock.mjs" "$film/checkpoint.json" "$film/out/production-lock.json"
node "$lemo_dir/tools/render-evidence.mjs" "$film/preview.jsx" BoiMotion "$film/out" 22,59,66,76,110,164,207,223 \
  --manifest="$film/checkpoint.json" --film=boi-ca-preview.mp4 --concurrency=6
node "$lemo_dir/tools/render-evidence.mjs" "$film/preview.jsx" BoiEnvironmentAB "$lemo_stills/env" 0,1,2,3,4,5 \
  --manifest="$film/checkpoint.json"
for angle in perch side wing grip; do
  node "$lemo_dir/tools/render-evidence.mjs" "$film/studio.jsx" "BoiStudio-$angle" "$lemo_stills/final-$angle" 0,1,2,3 \
    --manifest="$film/checkpoint.json"
done
python3 "$film/boards.py" "$lemo_stills" "$film/out"
python3 "$lemo_dir/tools/review-board.py" "$film/out/boi-ca-preview.mp4" "$film/out/motion-board.jpg" \
  --frames=0.5,1.6,2.12,2.32,2.52,2.75,3.1,3.5,4.9,6.45,7.05,8.74 --columns=6 --tile-width=220
python3 "$lemo_dir/tools/verify-media.py" "$film/out/boi-ca-preview.mp4" "$film/out/media.json" \
  --lock="$film/out/production-lock.json"
```

Để kiểm **đúng file đã gửi duyệt**, giữ nguyên bảng ảnh và clip gốc. Báo cáo mỹ thuật lưu SHA-256 của từng file. Dựng lại trên một môi trường khác cần ghi lại bằng chứng và kiểm ảnh theo dung sai đã định. MP4 local không nằm trong Git.

```sh
node framework/lemo-animation/tools/validate-art-checkpoint.mjs \
  films/boi-ca-recovery/checkpoint.json films/boi-ca-recovery/out/art-checkpoint.json
```

Chạy kiểm chứng ở checkout `67b6ca5` với clip gốc và hồ sơ quyết định cập nhật. Mẫu B và chuyển động preview có quyết định đã ghi. Phạm vi duyệt A/B môi trường riêng còn pending. Theo chỉ đạo tiếp tục, Director’s Cut dùng môi trường trong clip, kể trong 36 giây. Bản 72 giây là đối chứng lịch sử.
