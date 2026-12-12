# Lemo open-source capability research

Baseline `dcf49ce171cd1717cfd9be22a84b21b9a89b1e7d` của `experiment/vt-remotion-three`.

- [Capability inventory](CAPABILITY-INVENTORY.md) và [Open-source research](OPEN-SOURCE-RESEARCH.md)
- [VFX capability inventory](VFX-CAPABILITY-INVENTORY.md), [VFX open-source research](OPEN-SOURCE-VFX-RESEARCH.md) và [VFX license manifest](VFX-LICENSE-MANIFEST.json)
- [Dependency evaluation](DEPENDENCY-EVALUATION.md) và [Integration decisions](INTEGRATION-DECISIONS.md)
- [Benchmark results](BENCHMARK-RESULTS.md) và [Framework roadmap](FRAMEWORK-ROADMAP.md)
- [Pinned upstream source](upstream-manifest.json), [lab package manifest](lab-package.json) và [lab lock](lab-package-lock.json)
- [Reel B01–B06](../../../../films/capability-research/macos/capability-reel.mp4) và [corn-snake trước/sau 0–9 giây](../../../../films/capability-research/macos/corn-before-after.mp4)
- [Manifest bàn giao](../../../../films/capability-research/macos/delivery-manifest.json) và [trace Memory](../../../../films/capability-research/macos/production-trace.json)

## Dựng lại

Từ gốc repo trên macOS/Linux, dùng Node phù hợp và Chromium hoặc Edge. Trên Windows dùng các lệnh PowerShell tương đương. Đặt `LEMO_CHROME` và `LEMO_FFMPEG` trỏ tới browser/ffmpeg, `LEMO_ANGLE` nếu cần chọn backend. Khi cài dependency từ ổ chia sẻ, cài lại các package native cho đúng OS/kiến trúc.

```sh
doc=framework/lemo-animation/benchmark/capability-research
out=films/capability-research/validation
lab=films/capability-research/lab
mkdir -p "$lab"
cp "$doc/lab-package.json" "$lab/package.json"
cp "$doc/lab-package-lock.json" "$lab/package-lock.json"
npm ci
npm ci --prefix framework/lemo-animation
npm ci --prefix "$lab"
node framework/lemo-animation/tools/capability-validation.mjs "$out" "$lab"
node framework/lemo-animation/tools/capability-reel.mjs "$out"
npm test --prefix framework/lemo-animation
node framework/lemo-animation/tools/regression-render.mjs "$out/regression-render" "--browser-executable=$LEMO_CHROME"
python3 tools/capability-report.py "$out/repository-inventory.json" --baseline dcf49ce
```

Nếu cần chạy B06 trên MP4, cài PySceneDetect và OpenCV trong venv riêng, rồi chạy `python framework/lemo-animation/tools/capability-media.py "$out"`. Các version đã đo là `scenedetect==0.6.7.1` và `opencv-python==5.1.0.95`. Linux/Windows có thể dùng wheel thích hợp với phiên bản Python ở máy.

Dựng lại corn-snake cần cây production địa phương `films/corn-snake-reference-reconstruction`, bản r04 xuất sẵn và hồ sơ `audit-r04`. Patch [corn-opening-refactor.patch](corn-opening-refactor.patch) áp dụng từ thư mục phim lên các script mở đầu gốc trong `playback-review.zip`. Checkout hiện tại ở máy thực hiện đã có patch. Các lệnh bên dưới ghi bằng chứng vào thư mục riêng.

```sh
LEMO_OPENING_STORAGE="$PWD/$out/corn-qa" node films/corn-snake-reference-reconstruction/audit-r04/verify-opening.mjs
LEMO_OPENING_STORAGE="$PWD/$out/corn-render" LEMO_WIDTH=270 node films/corn-snake-reference-reconstruction/audit-r04/render-opening.mjs --direct --clean
"$LEMO_FFMPEG" -framerate 60 -i "$out/corn-render/clean-frames/%04d.png" -frames:v 540 -c:v libx264 -pix_fmt yuv420p "$out/corn-refactored-0-9.mp4"
```

`python3 tools/capability-research.py --pinned` khôi phục các source đã ghim và xác minh hash. Chỉ URL/hash, mã, test, lock và báo cáo thuộc Git. Upstream snapshot, cache, frame ảnh, video, binary và trace cục bộ thuộc production storage.
