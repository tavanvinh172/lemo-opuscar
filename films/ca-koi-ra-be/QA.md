# QA · ca-koi-ra-be r03

Phim thứ ba của framework: ba chú koi (Kohaku, Showa, Ogon) lớn dần trong bể kính, qua một lần nâng bể, rồi ra ao đất ngoài sân. Bản r03 giữ nhịp Shorts 1,5× nhưng đổi giọng kể sang người dạy: một người từng nuôi sai chỉ lại cho khán giả. 41,7 giây dọc 1080 × 1920, 24 fps, 1000 frame, 15 shot, 14 câu chữ, tiếng Việt, không narration.

- Revision: `ca-koi-ra-be-r03`
- Source fingerprint: `44e2de86768bc5af371245730dad4ebe827e168e25bd9273931aad18396e5255`
- Technical pass: có, sau khi cả bốn báo cáo dưới đây khớp cùng fingerprint.

## 1. Frame evidence

`out/frames.json` — 16 mốc (18, 59, 118, 190, 252, 350, 386, 443, 516, 579, 636, 710, 784, 850, 940, 976), mỗi mốc render ba cách: still trực tiếp, tuần tự `concurrency 1`, song song `concurrency 3`. Cả 16 khung có hash trùng ở ba cách, 0 mismatch: render tất định.

| Trường | Giá trị |
| --- | --- |
| Kích thước, fps, frame | 1080 × 1920 · 24 · 1000 (41,67 s) |
| Backend | `angle`, HeadlessChrome 153.0.8010.12, ANGLE Metal Renderer: Apple M5 |
| Bundle / wall (stills) | 10,4 s · 35,3 s |
| Encode film | h264 crf 17, concurrency 5, 17,6 s encode |

## 2. Geometry QA

`out/geometry-qa.json`, schema `lemo-geometry-qa/1`.

| Check | Kind | Số đo | Ngưỡng trong manifest |
| --- | --- | --- | --- |
| `koi-body` | triangleArea | 4 frame (40, 200, 388 đỉnh nhảy, 692 thả cá), 28.480 mặt, invalid 0, belowMinimum 0, minArea 2,16e-5 | belowMinimum = 0 |
| `fish-water` | contact | 2.212 mẫu, penetration 0 | = 0 |
| `fish-clearance` | contact | 2.312 mẫu, penetration 0 | = 0 |
| `jump-below-bar` | contact | 32 mẫu quanh cú nhảy (372–404), penetration 0 | = 0 |
| `release-entry` | contact | 3 điểm rơi, penetration 0 | = 0 |

Cùng bộ hàm `koiAt`/`pondStateAt` mà render dùng. Cá bị loại khỏi phép đo nước khi ở trong xô chờ (672–684), trong cửa sổ nhảy, và trong 42 frame bay khi thả (`FLIGHT = 42`, khớp cửa sổ blend thật của `releaseState`).

## 3. Event sync

`out/event-sync.json`, schema `lemo-event-sync/1`. 17 dòng, onset đo từ dữ liệu dựng và WAV, không chép giờ author:

| Track | Cách đo | Tolerance |
| --- | --- | --- |
| camera | Đổi view id; bước vị trí trong shot < 0,2 đơn vị/frame | 1 frame |
| prop | Trạng thái staging: nhấc bể cũ, hạ bể mới, stage `dig`, liner > 0, stage `full` | 8 frame |
| character | Đỉnh quỹ đạo nhảy (388), chú đầu rời xô (684), cả ba `behavior === 'surface'` (950) | 10 frame |
| caption | `activeCue` theo id cue tại frame | 6 frame |
| foley | Năng lượng dải hẹp quanh tần số tone trong WAV, so nền cục bộ | 8 frame |

Kết quả: **17/17 dòng đạt**. Delta lớn nhất 8 frame (liner Foley 534 → 542). 14 cắt máy khớp đúng bảng shot: 36, 82, 154, 226, 278, 360, 412, 474, 558, 600, 672, 748, 820, 880.

## 4. Media

`out/media.json` từ `tools/verify-media.py` trên `out/ca-koi-ra-be.mp4`:

| Trường | Giá trị |
| --- | --- |
| sha256 | `689f76b08dda6f6e0b0aec36dbd6cd6c7383f41a28e2a3ec82606fa3c6e28f44` |
| Video | h264, 1080 × 1920, 24 fps, 1000 frame, 41,67 s |
| Audio | aac, 2 kênh, 41,67 s, −18,84 LUFS, −2,59 dBTP |
| Đoạn đen ≥ 120 ms | không có |

Âm thanh nằm trong cửa sổ khai báo −30…−15 LUFS. Không narration theo thiết lập dự án; WAV tạo bằng `score.py`, không dùng mẫu ngoài.

## 5. Visual review

Rà 16 khung mốc 1080 × 1920 trên `out/shot-review.jpg`. Đã sửa trong revision này:

- **Hook vào ngay frame 0.** Thêm S00 cận thấp qua kính (0–36, anchor 18) trước toàn cảnh sân S01 (36–82, anchor 59); chữ đầu tiên là câu điều kiện, không có thẻ tiêu đề.
- **Payoff dưới nước.** Hai view cũ không thấy cá ở 784/850. Thử máy trôi theo đàn: ở 850 camera rơi ra ngoài elip mặt nước và khung thành màu nâu đất; ở 784 cá dính sát ống kính. Chốt lại bằng hai máy tĩnh ở vành ao đối diện đàn: S08a toàn cảnh từ vành tây (fov 90), S08b trung từ vành đông (fov 86); đổi id shot để thứ tự thành toàn → trung. 16/16 khung có cá; 784 thấy cả ba, mặt nước có caustic, vành đá và lọc.
- **Mốc bằng chứng lắp bể.** Anchor 319 rơi vào lúc bể mới chưa vào khung (xuất hiện từ 324), chỉ thấy tủ. Đổi sang 350: bể kính lớn đã đặt, lọc và nhiệt kế, cá chờ trong xô, caption "Mình đổi bể 240 lít. To hơn. Vẫn là hộp kính." cùng khung.
- **Giọng kể.** Lời cũ tả sự việc ("Chật. Nước bẩn.", "Đào. Lót. Bơm nước."). Viết lại thành người từng mắc lỗi đang chỉ cho khán giả: hook thú nhận "mình cũng từng nghĩ nó đủ", triệu chứng "Bạn thấy không", payoff "không phải quay đầu" và "cá sống đúng cỡ", kết chỉ còn "Và đó là…" để Shorts tự lặp.
- **Bớt "Đó là".** Bản trước dùng "Đó là" năm lần giữa phim, đọc thành điệp khúc máy móc. Giữ đúng một nhịp "Đó là ao đất."; đổi oxy thành "Vì nước thiếu oxy.", độ sâu thành "Thế mới đủ.", không gian thành "Bơi một vòng, không chạm bờ."; câu kết vẫn "Và đó là…".
- **Nhịp chữ.** 14 caption, ngắn nhất 1,9 s; caption thả đổi sang 682 để khớp sự kiện 684; caption kết 950–998 nằm trọn nhịp cuối; thêm caption 824–876 cho shot trung dưới nước.
- **Xuống dòng.** Bản render đầu để hook và câu "Bạn thấy không" tự wrap thành ba dòng, treo chữ "lít," và "thở.". Rút hook còn "ba koi" và đặt ngắt dòng chủ động ở câu triệu chứng; render lại, cả 14 caption nằm đúng hai dòng.
- Giữ các sửa của r01: splash thả cao 0,12 sống 1,0 s; splash nhảy chỉ còn trước cắt 864; vòi lọc hạ opacity.

Lỗi minor để mở, không mất nghĩa:

- `LAWN-01` — S05 (443) là mảng cỏ trống gần như không có khung cửa; đọc nhờ caption "Câu trả lời không ở trong nhà. Ở ngoài sân." và nhịp cắt.
- `PULL-02` — trong 880–940, khung lùi cho thấy ao và gợn nhưng chưa thấy cá; ba chú nổi lên từ 950, payoff dồn vào 976.
- `STONE-03` — phiến đá vành ao tiền cảnh ở S08a đọc thành tam giác teal ở góc trái trên trong 748–800.
- `TANK-04` — S04a 278–344: bể mới chỉ hiện từ 324, nên nửa đầu shot là tủ trống; caption và cú nhảy 386 gánh phần nghĩa.

Không có lỗi critical. **Human Art Approval chưa có**: người dùng chưa duyệt `out/ca-koi-ra-be.mp4`.

## 6. Đối chiếu tài liệu

- Treatment và Story Specification đã là r03: hook 1,5 s, beat 2,2–3,4 s, 15 shot, 14 caption, câu mở "Nếu bạn…" và câu kết "Và đó là…".
- S08 ghi đúng "góc rộng 90° rồi 86°: toàn rồi trung"; shot id `underWide` đứng trước `underMedium`.
- Xô thay túi ở S07; đỉnh nhảy 388; cao độ cọc chia độ 1,2 m; thể tích 60 l và 240 l là mốc kể chuyện.

## 7. Chưa kiểm được

- Người xem độc lập: chưa có. Silent Story Test trong `STORY-GATE.md` là tự rà.
- Xem chuyển động thời gian thực: không chạy player trong môi trường này; rà bằng 16 khung mốc và các khung đơn render trong lúc sửa.
- Môi trường thứ hai (GPU/OS khác): chưa chạy; frame evidence chỉ có một môi trường.
