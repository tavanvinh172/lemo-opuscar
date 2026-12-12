# Production log · ca-koi-ra-be r03 → r04

## Bàn giao r04

- Revision: `ca-koi-ra-be-r04`, fingerprint `867fafc143a6bce0f9f2d1cc142db52e39162026bba0cf343994f8f75f2e2417`.
- Human Art Approval: người dùng duyệt ngày 2026-12-12; bản ghi `out/r04/human-approval.json`; `validate-production.mjs --release` trả technical pass, agentReview reviewed, humanArtApproval approved.
- Video bàn giao duy nhất: `out/r04/ca-koi-ra-be.mp4`, sha256 `1b2fc32ee9dc7e83c2e71851271eeca689e7fe0b03845602145e853add93aa30`, 1.000 frame, 41,67 s, AAC stereo −18,98 LUFS.
- r03 chỉ còn là lịch sử; không dùng `out/ca-koi-ra-be.mp4` làm bản bàn giao.

Phim thứ ba của framework: ba chú koi lớn dần trong bể kính, một lần nâng bể không đủ, rồi chuyển ra ao đất ngoài sân. Đề bài: "ba con cá koi trong bể bé nhưng càng ngày càng lớn nên phải mang ra ngoài sân xây bể dưới đất to, góc quay giống corn snake mẫu". r02 dựng lại với nhịp Shorts 1,5× và cách kể chuyện chồng nhu cầu. r03 đổi hẳn giọng kể sau góp ý của người dùng: lời cũ chỉ tả sự việc, thiếu người dạy và thiếu hồn; bản mới là một người từng nuôi sai đang chỉ lại cho khán giả, kết bằng "Và đó là…" bỏ lửng để Shorts tự lặp.

- Memory trace: `8deccfc606514e6c988273c33d925c21`
- Revision: `ca-koi-ra-be-r03`, fingerprint `44e2de86768bc5af371245730dad4ebe827e168e25bd9273931aad18396e5255`
- Narration: tắt theo thiết lập dự án. Nhạc 72 BPM và Foley, không TTS.
- Framework: dùng `koi-1.0` (model, rig vây, sáu hành vi) và môi trường `koi-courtyard-1.0` qua public API; r03 chỉ đổi phim-local (lời trên hình).

## r03 · đổi giọng kể

1. Người dùng nhận xét kịch bản chưa hay, cần kể như đang dạy khán giả. Đọc lại 13 câu cũ: phần lớn là nhãn phóng sự ("Chật. Nước bẩn.", "Đào. Lót. Bơm nước."), người kể đứng ngoài.
2. Viết lại thành 14 câu với vai người từng mắc lỗi, xưng "mình", gọi "bạn": hook thú nhận "mình cũng từng nghĩ nó đủ"; triệu chứng "Bạn thấy không"; chẩn đoán "Vì nước thiếu oxy"; cách sửa sai "To hơn. Vẫn là hộp kính"; đổi câu hỏi "Câu trả lời không ở trong nhà"; payoff "không phải quay đầu"; sửa cách nhìn "Là cá sống đúng cỡ"; kết chỉ còn "Và đó là…".
3. Render vòng đầu: hook và câu triệu chứng dài hơn bề ngang caption, bị wrap thành ba dòng và treo chữ "lít," / "thở.". Rút hook còn "ba koi", đặt ngắt dòng chủ động ở câu triệu chứng; render lại, cả 14 câu đúng hai dòng.
4. Người dùng nghe lại và yêu cầu bớt "Đó là". Giữ một nhịp "Đó là ao đất."; đổi oxy thành "Vì nước thiếu oxy.", cú nhảy thành "Nên bể kính cần nắp.", độ sâu thành "Thế mới đủ.", không gian thành "Bơi một vòng, không chạm bờ."; câu kết vẫn chỉ "Và đó là…".
5. Chốt lại fingerprint `44e2de86…`; geometry vẫn penetration 0 ở cả năm hợp đồng; event-sync 17/17 (caption thả −2, caption kết 0); 16 mốc render ba cách, 0 mismatch; media đạt 41,67 s, −18,84 LUFS / −2,59 dBTP, không đoạn đen.
6. Human Art Approval vẫn chờ người dùng duyệt bản mới; không chạy `--release`.

## r02 · trình tự

1. **Chốt luật kể.** Ghi vào `AGENTS.md`: phim Shorts mở bằng ảnh hoặc hành động trong 1,5 s, beat 2,5–3,5 s, shot thường dưới 4 s, một nhịp thở; câu mở "Nếu bạn…", câu kết "Và đó là…". Phân tích transcript corn snake 107,52 s: lời hứa có điều kiện, "nhưng" phá ngay, vòng vấn đề → sự thật → cách sửa → gọi tên, câu gọi tên lặp, khung lặp cuối.
2. **Treatment và Story Specification r02** trước khi dựng: ba cấu trúc, chọn chồng nhu cầu; 41,7 s; 15 shot; 13 caption; bảng W0–W4; Silent Story Test mức kịch bản 86,25.
3. **Timeline.** 1000 frame, scene S01–S09, shot S00–S09 (S03a/b, S04a/b, S06a/b/c, S08a/b); cửa sổ đặt tên `beats`, `swap`, `build`, `jump`, `release`, `surfaceBeat`; growthKeys 0–1000; 13 caption có id; 8 event; cue Foley đặt lại theo frame tiếp xúc.
4. **Staging.** Cá chuyển small → tub → large → buckets → pond; blend thả theo từng chú (stagger 6 frame, arc 42 frame); overrides S03 (Kohaku ngoi mặt, Showa ăn, Ogon lượn); ao 3,2 × 2,2 m, nước elip 1,62 × 1,14 bán kính, loop trong lòng ao.
5. **Set và root.** Xô giữ hiện đúng cửa sổ, splash nhảy và gợn ngoi mặt gate theo beat; bỏ hẳn thẻ tiêu đề — chữ đầu tiên ở frame 0 là hook.
6. **Đo hình học.** Thêm `bodyCases` (40, 200, 388, 692); phát hiện blend thả 42 frame dài hơn cửa sổ loại trừ 24 frame cũ, tail chạm nước 22 mm; đặt `FLIGHT = 42` khớp blend thật. Cả năm hợp đồng penetration 0.
7. **Đồng bộ.** Caption onset theo id; release onset bắt đầu tại `release.start` và bỏ qua chú chưa có `position`; 17/17 dòng đạt, delta lớn nhất 8 frame (liner).
8. **Rà hình 1× trên khung tĩnh.** Thêm S00 cận hook; phát hiện hai shot dưới nước 748–880 không có cá; thử máy trôi theo đàn rồi bỏ; chốt hai máy tĩnh ở vành ao đối diện đàn và đổi thứ tự toàn → trung; đổi anchor lắp bể 319 → 350.
9. **Chốt nguồn, âm thanh, render.** Lock fingerprint `af922c0a…`; `score.py` xuất WAV 41,67 s; render 16 mốc ba cách (0 mismatch) và MP4 hình crf 17; mux AAC 192 kbps bằng ffmpeg bundled.
10. **Đo media và manifest.** `verify-media.py`: h264 1080 × 1920 · 24 fps · 1000 frame · 41,67 s; audio −18,84 LUFS, −2,59 dBTP; không đoạn đen ≥ 120 ms. `validate-production.mjs` không `--release`: technical pass, agentReview reviewed, humanArtApproval pending.

## r02 · lỗi gặp và cách xử lý

| Lỗi | Nguyên nhân | Xử lý |
| --- | --- | --- |
| `bodySamples` khai báo hai lần | thêm mảng case mới trùng tên cũ | đổi tên mảng authored thành `bodyCases` |
| Tail chạm nước 0,022 khi thả | blend thả 42 frame dài hơn cửa sổ loại trừ 24 frame của geometry | đặt `FLIGHT = 42` khớp `releaseState` |
| `event-sync` crash `null[0]` tại release | chú cá còn ở trạng thái `buckets`, `position` null | bắt đầu tìm từ `release.start` và bỏ qua fish chưa có `position` |
| Caption thả lệch −8 frame | caption bắt đầu 676, sự kiện 684 | dời caption sang 682 |
| Hook quá nhỏ | toàn cảnh sân làm cá chỉ vài pixel | thêm S00 cận qua kính 0–36, dời toàn cảnh sang S01 36–82 |
| 748–880 không thấy cá | hai view dưới nước cũ đặt sai trục | thay bằng máy tĩnh ở vành ao đối diện đàn |
| 850 nâu đặc | máy trôi theo đàn bị kẹp ra ngoài elip mặt nước, nhìn vào thành đất | bỏ máy trôi; đặt máy trong elip nước với biên 0,75–0,79 bán kính |
| 784 cá sát ống kính | offset theo đàn quá ngắn, cá cách máy 0,35 m | máy tĩnh cách đàn 1,6–2,4 m, fov 90/86 |
| Anchor 319 chỉ thấy tủ | bể mới chỉ hiện từ frame 324 | đổi anchor sang 350: bể đã đặt, lọc, cá trong xô, caption |
| `validate-production` báo lock stale | `production.json` cũng nằm trong lock; đổi anchors làm đổi hash | lock lại, chạy lại geometry/event-sync, đo lại media trên cùng MP4 (nguồn render không đổi) |
| ffmpeg/ffprobe hệ thống không có | macOS, binary bundled cần DYLD | bọc binary trong script `/bin/sh` tự đặt `DYLD_LIBRARY_PATH` |

## Bằng chứng cuối (r03)

`out/frames.json` · `out/geometry-qa.json` · `out/event-sync.json` · `out/media.json` · `out/shot-review.jpg` · `out/ca-koi-ra-be.mp4` · `out/score.wav` · `out/production-lock.json` — các báo cáo mang fingerprint `44e2de86768bc5af371245730dad4ebe827e168e25bd9273931aad18396e5255…`; ảnh rà và WAV không có trường fingerprint. MP4 cuối sha256 `689f76b08dda6f6e0b0aec36dbd6cd6c7383f41a28e2a3ec82606fa3c6e28f44`.

Human Art Approval: r03 không được duyệt riêng; bản này được thay bằng r04 đã duyệt.

## r04 · Production review

Rà storyboard sạch trước khi sửa S07. Ghi riêng lịch thả, lấy mẫu mõm qua mặt nước,
chốt pha settle và truyền ba sự kiện đo được sang VFX và Foley. So ảnh thử, đổi góc
nhìn để đọc rõ miệng xô, thêm hai chóp vây đuôi vào phép kiểm. Trong S04 cắt tới
chậu tạm và bể mới để thể hiện phần thao tác đã lược. Xem [QA r04](QA-r04.md).
