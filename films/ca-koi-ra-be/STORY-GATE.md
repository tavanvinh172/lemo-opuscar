# Story Gate · ca-koi-ra-be r03

Bản rà kịch bản theo [Silent Story Test](../../framework/lemo-animation/storytelling/SILENT-STORY-TEST.md) và [Storytelling Quality Gate](../../framework/lemo-animation/storytelling/QUALITY-GATE.md).

| Trường | Nội dung |
| --- | --- |
| Story ID, revision | `ca-koi-ra-be` · `r03` (treatment và specification r03) |
| Người rà, ngày | Qoder (agent), 2026-12-11. **Tự rà**: người rà đã biết kịch bản, không phải đánh giá khán giả độc lập |
| Bản xem | 16 khung mốc render từ composition đang khóa (`out/frame-*.png`, 1080 × 1920) và `out/shot-review.jpg`; bản sạch `CaKoiRaBeClean` 540 × 960 dùng cho các lượt rà hình |
| Thời điểm | Rà hồi cứu sau khi dựng xong hình và âm thanh. Chưa có lượt xem 1× trên player; gate chỉ ghi những gì đọc được trên khung tĩnh và dữ liệu sync |
| Ảnh cuối | Nguồn khóa `44e2de86768bc5af371245730dad4ebe827e168e25bd9273931aad18396e5255…` |

## Silent Story Test

| Câu hỏi | Trả lời bằng hình + timecode | Mức | Sửa và kiểm lại |
| --- | --- | --- | --- |
| Tôi thấy vấn đề hoặc câu hỏi gì? | S00 0–1,5 s: cận qua kính, ba chú koi nhỏ, câu "Nếu bạn thả ba koi vào bể 60 lít, mình cũng từng nghĩ nó đủ."; S01 1,5–3,4 s toàn cảnh sân – cửa sổ; S02 3,4 s phá ngay bằng "Mỗi tháng, cá dài thêm. Bể thì không." | `rõ` | Hook nằm trong 1,5 s; frame 18 thấy cá và bể trước khi đọc hết câu |
| Nhân vật đang làm gì và phản ứng thế nào? | S03 6,4–11,6 s: dồn góc, đuôi quệt kính, Kohaku ngoi mặt thở gấp (frame 252); S04 15,5 s: Showa nhảy lên khỏi mép (386); S07 28,5 s: cá rời xô theo thứ tự (710); S08 31,2–36,7 s: bơi vòng, lặn và lên (784, 850) | `rõ` | Hướng mắt, nhịp đuôi và tư thế ngoi mặt đọc được; không chỉ vị trí |
| Môi trường hoặc trạng thái nào đã thay đổi? | Bể 60 l → bể 240 l (350) → ao đất (516–579) → ao đầy có lọc (636); sân trống thành ao có đá viền (940, 976) | `rõ` | Vật mốc: nhiệt kế, viên đá, cọc chia độ; nhãn chỉ là lớp giải thích |
| Điều gì cho thấy giải pháp thực sự hoạt động? | S06c 25 s: lọc và sục khí tạo bọt, gợn trên mặt ao (636); S08: cả ba chú bơi vòng qua đá với caustic trên lưng (784), rồi lặn và lên cùng khung (850); S09 39,6 s: ba chú ngoi mặt, gợn lan (976) | `rõ` về "cá dùng được không gian"; "nước tốt" chỉ ở mức thấy thiết bị chạy, không đo chất nước | Giữ giới hạn của specification: ao có lọc và sục khí, không hứa chất lượng nước |
| Cuối cùng đã đạt được gì? | S09 36,7–41,7 s: máy lùi về trục sân – cửa sổ – nhà như S01; tiền cảnh là ao có ba chú koi ngoi mặt; câu kết "Và đó là…" ở 950–998, bỏ lửng để Shorts tự lặp | `rõ` | Khung lặp đúng trục và đúng nội dung; độ cao máy khác S01 vì phải nhìn qua mặt ao, nên vòng lặp dựa vào trục và câu chữ, không dựa vào ống kính y hệt |

### Lỗi đã sửa sau các lượt rà hình

- **Payoff dưới nước không thấy cá.** Hai view tĩnh cũ đặt sai trục, 784/850 trống. Thử máy trôi theo đàn: 850 camera ra ngoài elip mặt nước, khung nâu đất; 784 cá sát ống kính. Chốt hai máy tĩnh ở vành ao đối diện đàn — S08a toàn cảnh fov 90 từ vành tây, S08b trung fov 86 từ vành đông — và đổi thứ tự shot thành toàn → trung.
- **Hook quá nhỏ.** Bản đầu mở bằng toàn cảnh sân, cá chỉ vài pixel; thêm S00 cận qua kính 0–36, dời toàn cảnh sang S01 36–82.
- **Mốc lắp bể.** Anchor 319 rơi trước khi bể mới vào khung; đổi sang 350, thấy bể kính lớn, lọc, cá chờ trong xô và caption.
- **Chữ tự xuống dòng.** Hook và câu "Bạn thấy không: chúng chen nhau thở." dài hơn bề ngang caption, bị wrap thành ba dòng và treo chữ "lít," / "thở.". Rút hook còn "ba koi" và ngắt dòng chủ động ở câu triệu chứng; render lại, mọi caption đúng hai dòng.
- **Lạm dụng "Đó là".** Năm câu gọi tên liên tiếp thành điệp khúc. Giữ một "Đó là ao đất."; đổi oxy thành "Vì nước thiếu oxy.", độ sâu thành "Thế mới đủ.", không gian thành "Bơi một vòng, không chạm bờ."; chỉ còn "Và đó là…" ở câu kết.
- **Nhịp chữ.** 14 caption, thêm câu "Không phải cá to hơn. Là cá sống đúng cỡ." ở 824–876; caption thả 682 khớp sự kiện 684; caption kết 950–998 nằm trọn nhịp cuối; mọi caption ≥ 1,8 s.

### Lớp bổ sung sau lượt sạch

| Lớp | Thông tin thêm | Kiểm lấn hình |
| --- | --- | --- |
| Phụ đề | 14 dòng tiếng Việt: mở "Nếu bạn…", xưng "mình" gọi "bạn", một nhịp "Đó là" giữa phim, kết "Và đó là…" | Cửa sổ chữ trong vùng an toàn; cả 14 câu nằm đúng hai dòng |
| Đồng bộ | Cắt máy, prop, cá, caption, Foley trong tolerance | `out/event-sync.json` — 17/17 dòng đạt, delta lớn nhất 8 frame |
| Đo hình học | Cá trong nước, không xuyên kính/bờ, không vượt thanh chắn, điểm rơi hợp lệ | `out/geometry-qa.json` — penetration 0 ở cả năm hợp đồng |

## Storytelling Quality Gate

### Điều kiện bắt buộc

- [x] Câu hỏi trung tâm rõ và hình kết trả lời được — "Điều gì phải thay đổi khi ba chú koi lớn lên?"; S09 trả bằng cùng trục sân – cửa sổ.
- [x] Tình huống sau quan hệ với tình huống trước; nêu được mất gì nếu cắt — bỏ S03 mất áp lực oxy; bỏ S04 mất bằng chứng "bể lớn hơn vẫn là kính"; bỏ S08 mất payoff không gian.
- [x] Nhân vật tương tác thực tế với môi trường — bốn hợp đồng tiếp xúc, penetration 0.
- [x] Kiến thức sinh học có nguồn và đúng phạm vi — bảy nguồn trong treatment; không hứa kích thước cuối, không dạy quy trình xây ao.
- [x] Phần bắt buộc đọc được qua Silent Story Test — tự rà, ghi rõ ở đầu tài liệu.
- [x] Tình huống nguy cơ được mô phỏng hoàn toàn — cú nhảy là hình ảnh rủi ro của bể hở, không dàn dựng trên cá thật.
- [x] Thành quả cuối nhìn thấy — ao đầy, lọc chạy, ba chú bơi rộng và ngoi mặt ở khung kết 976.

### Chấm điểm

| Hạng mục | Trọng số | Điểm | Quy đổi | Scene ID và nhận xét |
| --- | ---: | ---: | ---: | --- |
| Hook và khả năng tạo tò mò | 15% | 4 | 15,00 | S00: lời thú nhận "mình cũng từng nghĩ nó đủ" trong bể 60 lít, phá ngay bằng "Bể thì không." ở S02; hook trong 1,5 s |
| Logic câu chuyện | 15% | 4 | 15,00 | lớn → thiếu oxy → nâng bể → nhảy → ao; mỗi bước có nguyên nhân nhìn thấy |
| Chất lượng tình huống | 15% | 3 | 11,25 | S03 (oxy) và S04 (độ sâu, cú nhảy) khác nhau; S06 thi công nén 8,3 s nhờ time-lapse và tiếng |
| Kể chuyện bằng hình ảnh | 15% | 3 | 11,25 | Cú nhảy, khung lặp và payoff dưới nước đọc tốt; tăng trưởng S02 dựa vào tỉ lệ với bể và vật mốc, chưa có nhãn thời gian |
| Giải pháp và kiểm chứng | 15% | 3 | 11,25 | Có trước/sau thể tích, độ sâu, lọc và sục khí; mức "nước tốt" không đo được bằng hình |
| Nhân vật và cảm xúc | 10% | 4 | 10,00 | Người kể cùng phe khán giả và thú nhận lỗi; ba họa tiết ổn định, hành vi tự nhiên |
| Nhịp kể chuyện | 5% | 4 | 5,00 | 41,7 s, 15 shot, beat 2,2–3,4 s; một nhịp thở ở khung lặp |
| Final Payoff | 10% | 4 | 10,00 | S09 trả đúng câu hỏi; ba chú ngoi mặt và câu kết "Và đó là…" khép vòng để lặp |
| **Tổng** | 100% | | **88,75** | Tự rà; mốc gợi ý 75 chỉ để ưu tiên sửa |

### Quyết định

**Đạt** để giữ bản r03. Ba việc của specification đã kiểm lại trên khung:

1. S02 đọc được tăng trưởng mà không cần nhãn thời gian — frame 118: cá lớn hơn rõ so với bể, nhiệt kế và viên đá; vẫn nên xem 1× để chắc nhịp time-lapse.
2. S06 cho thấy lọc và sục khí chạy — frame 636: ống xả, bọt và gợn trên mặt nước.
3. S08 cho thấy cá dùng thể tích — 784 cả ba trong khung rộng; 850 ba chú ở ba lớp ngang. Chiều sâu đọc rõ hơn khi xem chuyển động lặn/lên.

Điểm còn yếu, để revision sau nếu mở rộng: S05 quá trống, 880–940 chưa thấy cá trong khung lùi, và vẫn cần một người xem độc lập rà bản sạch.

Human Art Approval chưa có và không được suy ra từ lần rà này.

## Bằng chứng

- `out/frame-*.png` — 16 khung mốc; `out/shot-review.jpg` — sheet 4 × 4.
- `out/geometry-qa.json` — cá trong nước, khoảng hở với kính/bờ, thanh chắn cú nhảy, điểm rơi khi thả.
- `out/event-sync.json` — cắt máy, prop, cá, caption, Foley đo từ dữ liệu dựng và WAV.
- `out/media.json` — thông số MP4 cuối.
