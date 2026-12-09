# Benchmark results

Lượt mở rộng chạy trên macOS ARM64, Apple M5 16 GiB, Node 26.13.1, Edge 158, ANGLE Metal. [JSON số đo](benchmark-summary.json) · [Runner](../../tools/capability-validation.mjs) · [MP4 7 giây](../../../../films/capability-research/macos/capability-reel.mp4).

| Mã | Phép thử và kết quả | Quyết định |
|---|---|---|
| B01 · Thân liên tục | 540 pose, hai hình thái và ba tuyến qua nền, vành và cửa. So cùng Catmull–Rom. Sai số link tối đa của lấy mẫu độ dài cung tại vành khoảng 0,000788, solver link dưới 2,46 × 10⁻⁹. Clearance dương ở các mốc kiểm, bán kính vòng sai dưới 2,5 × 10⁻¹⁶. | Dùng sampler cho tuyến đã biết. Fixture độc lập dùng các vòng bán kính và khoảng cách không kề làm proxy. Corn-snake bổ sung kiểm tam giác sau deform. |
| B02 · Collision/contact | 45 vị trí trên mỗi mặt kính và vành cho kết quả hit giống SAT nội bộ. Ba lượt query 135 lần tại kính khoảng 19,4 ms Lemo và 1,1 ms BVH, chưa tính khoảng 1,3 ms dựng cây. Ca vành khoảng 10,5 ms Lemo và 14,9 ms BVH. Hai phép giao mặt bỏ sót containment có chủ đích. Capsule–cành đo gap khoảng +0,00203 và xuyên −0,00200. Shape cast chạm ở TOI 0,44750, mốc nước ở 0,450 s. | Tiếp tục BVH trong lab. Sự khác biệt về tốc độ tùy lưới và chế độ query. Kiểm va chạm động toàn thân và bám bằng nhiều điểm trên lưới production vẫn cần bước riêng. |
| B03 · Physics | Bake 120 Hz, 181 frame ở 60 fps, 29 body. Rơi chạm frame 38 như `fallAt` với thời lượng giải tích, sai lệch vị trí trước khi chạm tối đa 0,00631. Khớp bỏ điểm bám ở frame 42, limb chạm nền frame 72. Prop thứ hai dịch 0,223 ở friction 0,65 và 3,636 ở 0,05. Chất hạt dồn tới 0,283 đơn vị, 9 hạt có event chạm nền. | Dùng `fallAt` khi chỉ cần quỹ đạo rơi được đạo diễn. Dùng Rapier lab cho joint/contact và xuất cache. Cảnh production thật cần xác nhận kích thước, chất liệu, hình dáng actor và hành vi. |
| B04 · Camera | Kiểm wide, medium, fit, close và dolly. Fit giữ 11/11 mốc trong vùng đo so với 0/11 của medium mặc định trong fixture dọc. Điểm chạm vẫn bị che với góc fit. Dolly có 39/61 frame che, ở cuối thấy cả hai mốc, cách nhau khoảng 398 px ở khung 540×960. | Giữ camera Lemo cho motion, lấy fit làm đề xuất bố cục và chạy `shotVisibility`. Mốc/độ tách là phép đo thị giác hình học, cần xem clip để đánh giá diễn xuất. |
| B05 · Đồ họa giải thích | 9/9 cue thay đổi pixel giữa progress 0,25 và 0,8 trên Chromium. Reel dùng cùng primitive SVG, đo và dấu chạm bám nội dung. | Giữ React/SVG. Khi neo world, dùng phép chiếu camera hiện hành. |
| B06 · Đồng bộ | Collision cho mốc 38, action và world đọc từ cache, camera −1 frame, phụ đề và Foley tại mốc, đồ họa +2 frame. Cố ý muộn Foley 5 frame và bỏ camera đều bị bắt. Sau mux, onset âm ở frame 158,0225 so với 158 theo lịch. PySceneDetect mặc định Content tìm 0/2 cut, Adaptive 1/2 ở sai số tối đa 1 frame. | Đo từng track riêng. Dùng PySceneDetect gợi ý cut. Narration tắt theo thiết lập dự án, chưa đo word alignment. |

## Determinism và hồi quy

- Hai bake lặp lại của mỗi build Rapier cho cùng SHA-256. Đọc 181 frame theo thứ tự xáo trộn có seed và phân qua ba worker khớp dữ liệu tuần tự. Build compat và deterministic-compat cho cùng cache trong fixture này. Snapshot 3.359 byte, restore và chạy tiếp 120 step giữ transform và hash snapshot cuối. Chưa đối chiếu cùng fixture qua các OS.
- Reel có 420 frame. Mười anchor PNG khớp ở chế độ tuần tự, seek xáo trộn và ba Chromium page độc lập. Corn-snake mở đầu khớp 13 anchor giữa render tuần tự và browser page seek đảo thứ tự.
- 101/101 test Node. 19 anchor Remotion ở 6 composition khớp direct, sequential và parallel, trong đó 15 anchor có lịch sử đều khớp hash cũ. [Regression log](../../../../films/capability-research/macos/regression.log) · [Render regression](../../../../films/capability-research/macos/regression-render/regression.json).

## Corn-snake r04 và prototype 0–9 giây

Số đo lưới theo bước 1/120 giây trong cửa sổ mở đầu. Mẫu r04 có 286 thời điểm lưới giao kính/khung, prototype có 0. Chiều dài r04 1,22284–4,09579 đơn vị, prototype 3,81 với sai số nhỏ hơn 3,65 × 10⁻⁸. Prototype đạt 17 phép kiểm hình học/chuyển động gồm tự giao theo capsule, hướng đầu, trình tự đầu–đuôi và seam khi tua. Khoảng cách vành nhỏ nhất 0,00443 đơn vị nên clip và phép đo thể hiện bám sát vành, chưa chứng minh lực đỡ tại vành. Video so bản r04 đã có với prototype, và camera mở đầu của prototype có sửa góc. [Metrics](../../../../films/capability-research/macos/corn-qa/metrics-summary.json) · [Đối chiếu](../../../../films/capability-research/macos/corn-before-after.mp4) · [Patch refactor](corn-opening-refactor.patch).

Agent Review đã xem ảnh từ clip sạch và reel ở các mốc tiếp cận, vượt và hạ xuống. Bản dựng kỹ thuật có dấu chạm rõ ở B04 khi đổi góc và chuyển động đọc được khi tắt lớp giải thích ở prototype. Người dùng đã duyệt mỹ thuật prototype mở đầu 0–9 giây ngày 2026-12-09; phạm vi duyệt không gồm các cảnh r04 sau 9 giây. Các cảnh r04 sau 9 giây chỉ được kiểm chẩn đoán trên dữ liệu sẵn có.

## Production 2 · Tắc kè Lá quấn đuôi

Phim chứng minh thứ hai dùng lại rig đuôi, gió và QA của framework trên loài khác: 18 giây dọc, 1080×1920, 24 fps, 432 frame, không narration. Đuôi lấy mẫu bằng `sampleBodyRoute` (128 đoạn, dài 1,95 đơn vị), cành dựng lại theo từng frame từ `createBranch`, gust dùng chung `windAt`. Hình học: 0 xuyên qua tail–surface, tail–branch và feet–branch; khe bám lớn nhất 0,00409 cho đuôi và 0,017 cho chân. Event sync 13/13 hàng trên 5 track, mỗi track đo độc lập với dung sai riêng; lần chạy đầu bắt được lệch 22 frame vì event đặt ở cuối blend thay vì frame tiếp xúc đo được. Năm anchor khớp hash giữa direct, sequential và parallel. Media 432 frame, AAC stereo, −23,45 LUFS, không đoạn đen. Source fingerprint `41adc358…`; `validate-production --release` báo technical pass, người dùng duyệt mỹ thuật ngày 2026-12-09 với hồ sơ approval riêng giữ cùng fingerprint. [QA](../../../../films/la-quan-duoi/QA.md) · [Story gate](../../../../films/la-quan-duoi/STORY-GATE.md) · [Event sync](../../../../films/la-quan-duoi/out/event-sync.json) · [MP4](../../../../films/la-quan-duoi/out/la-quan-duoi.mp4).

## Môi trường đo

Các số thời gian và RSS đo ở lab, không đại diện peak GPU/RAM của phim. Windows có số đo vòng trước lưu ở `legacyWindows` trong JSON. Linux, GPU khác, AO/postprocessing, rod mềm và cross-platform byte equality chưa được xác nhận. [Phạm vi chi tiết](DEPENDENCY-EVALUATION.md).
