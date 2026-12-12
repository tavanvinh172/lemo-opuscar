# QA · ca-koi-ra-be-r04

Bản r03 chuyển cả đàn sang ao khi bắt đầu S07; cá chưa tới lượt tự dùng đường bơi mặc định. Đồng hồ của phần rơi dừng ở 0,90 s trước mốc settle 1,30 s. Xô không dùng cùng transform với cá và QA đọc điểm đích khai báo. R04 lấy pose từ một instance mỗi cá. Trong xô, pose bám transform của xô; cả đàn chuyển qua cùng một miệng theo lịch riêng. Chuyển sang quyền sở hữu của ao khi mõm cắt mặt nước. Pha settle kết thúc ở frame 730, 736, 742 và nối vào vận tốc đường bơi.

Motion QA lấy mẫu toàn bộ phim, kể cả hai phía của mốc đổi pha. Hai đoạn đổi bể trong S04 được thể hiện bằng cú cắt sang cảnh chậu tạm rồi sang bể mới. QA lưu shot và lý do chuyển vị trí có chủ ý. Cảnh S07 kiểm thêm chóp vây đuôi đã quay theo rig, mõm, tâm và mốc đuôi với gần đúng thành xô, đất và đáy ao. Phép kiểm hình học theo landmark, không phân tích va chạm từng tam giác.

[Motion](evidence/motion-r04.json) · [Storyboard sạch](storyboard-r04.svg) · [Phiếu xem trước](STORY-GATE-r04.md)

## Sau bản dựng

Kiểm bản sạch trước khi sửa 3D. Lần render thử tiếp theo cho thấy miệng xô bị che và vây lộ xuyên thành ở góc máy cũ. R04 bố trí lại góc và đường ra. Các frame 681, 699, 710, 716, 728 cho thấy lần lượt cá trong xô, qua vành, chạm nước và chìm. Điểm cần đối chiếu ngoài phạm vi motion là cách cá được chuyển từ nhà ra sân, đã lược bằng một cú cắt. Human Art Approval đã có: người dùng duyệt bản r04 ngày 2026-12-12, bản ghi `out/r04/human-approval.json`, evidence sha256 `1b2fc32e…`; `validate-production.mjs --release` trả technical pass, agentReview reviewed, humanArtApproval approved.

- Phần riêng phim. Vị trí xô, timing cá koi và bằng chứng Foley.
- Phần dùng lại. Kiểm landmark theo mặt tiếp xúc hữu hạn, neo tác nhân vào vật đang chuyển động, ghép đường bơi sau settle.
- Phần framework. State riêng theo entity, rule cắt điện ảnh, phép kiểm liên tục, tiến độ thi công theo tiếp xúc và driver VFX theo tuổi sự kiện.

## Kết quả kiểm

- **Motion QA** qua 1.003 mốc, không có lỗi trong phạm vi phép đo. Ba điểm chạm của Ogon, Kohaku và Showa lần lượt ở frame 703,08 / 708,98 / 714,88. Foley đo ở frame 703 / 709 / 715. [Pose và điểm chạm](evidence/motion-r04.json) · [Đồng bộ](evidence/event-sync.json)
- **Geometry QA** qua 28.480 tam giác ở bốn pose hình học và các phép lấy mẫu bể, xô, ao; các phép thử hình học ghi riêng phạm vi và ngưỡng. [Báo cáo](evidence/geometry-qa.json)
- **Render QA** qua 22 mốc 1080 × 1920 và 14 mốc 540 × 960 với hash giống nhau giữa render trực tiếp, tuần tự và song song. MP4 màu 1.000 frame tại 24 fps, dài 41,67 giây, AAC stereo −18,98 LUFS. Bản sạch 1.000 frame chỉ có track hình. [Render](evidence/frames.json) · [Bản sạch](evidence/clean-frames.json) · [Media](evidence/media.json) · [Khóa nguồn](evidence/production-lock.json)
