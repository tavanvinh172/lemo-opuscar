# PoC 03 · WaterJet, droplet burst và ripple theo sự kiện

Ngày 2026-12-06. Baseline `7eb089654bde99c35829150b1f452f62e312c319`. Trạng thái: **đạt cho tia liền mạch + giọt seeded**; ripple mới đạt parity, chưa nâng shader. Ảnh/clip so sánh nằm trong [lab/water](../../lab/water/), cấu hình và SHA ở [render.json](../../lab/water/render.json).

## Mục tiêu

Thay ba primitive của phim 003 bằng một lớp VFX tái dùng, không đổi camera, ánh sáng, môi trường hay diễn xuất:

- **Trước:** `Spray` vẽ 9 khúc trụ rời trong cửa sổ `release-.67..release`, cộng một sphere ở đầu; `LandingRipple` dùng ba vòng lặp cứng.
- **Sau:** một ống cong liên tục có tiết diện tăng dần, đầu tròn; trường giọt sinh theo seed; vòng gợn theo sự kiện. Tất cả đọc từ cùng `q` của timeline.

## API

- `runtime/vfx/water.mjs`: `jetPoints`, `jetWidths`, `tubeMesh`, `seededUnit`, `dropletState`, `crownDroplets`, `rippleState`.
- `runtime/vfx/water.jsx`: `WaterJet`, `DropletField`, `RippleRings`.
- Không `Math.random`; seed là số nguyên. Không state giữa frame. Hình học ống dựng một lần theo `from/to`; độ dài nhìn thấy điều khiển bằng `drawRange` theo `progress`.

## Phương pháp

Lab dùng đúng `scene`, `seconds`, `fps`, `timeline` của phim 003; chỉ thay `Props`. `FilmComposition` clean tắt chữ/âm thanh. Before render từ `films/ca-cung-thu/root.jsx` (composition `CaCungThuClean`, không sửa file phim), after render từ `benchmark/v1.5/lab/water/root.jsx`.

| Thông số | Giá trị |
| --- | --- |
| Độ phân giải | 1080 × 1920, 24 fps |
| Ảnh neo | frame 620 (25,83 s), 651 (27,125 s), 660 (27,5 s), 830 (34,58 s) |
| Clip | frame 600–696 (4,04 s), H.264 crf 18, concurrency 6 |
| Browser | Microsoft Edge 158.0.4370.61, ANGLE Metal |
| Timeline | giữ nguyên `releaseAt 25.15`, `impactAt 27.15`, `waterAt 33.42` |

## Kết quả hình

### Frame 620 · tia đang bay

| Before | After |
| --- | --- |
| ![before 620](../../lab/water/out/before-620.png) | ![after 620](../../lab/water/out/after-620.png) |

Before là chuỗi 9 khúc chỉ phủ đoạn cuối, thấy mặt cắt và khoảng hở; after là ống liền, tiết diện tăng dần, đầu tròn. Cùng quỹ đạo, cùng màu nước.

### Frame 651 · sát impact

| Before | After |
| --- | --- |
| ![before 651](../../lab/water/out/before-651.png) | ![after 651](../../lab/water/out/after-651.png) |

Before còn hở giữa đầu tia và con mồi; after chạm liên tục tới điểm va chạm. Đây là lỗi thị giác chính của primitive cũ.

### Frame 660 · sau impact

| Before | After |
| --- | --- |
| ![before 660](../../lab/water/out/before-660.png) | ![after 660](../../lab/water/out/after-660.png) |

After tản tia bằng fade 0,64 s và bắn 22 giọt seeded quanh điểm chạm; before chỉ còn đoạn dash và 9 giọt. Ở frame này after còn vệt mờ cuối đời tia; frame 668 tia tắt hẳn.

### Frame 830 · gợn nước

| Before | After |
| --- | --- |
| ![before 830](../../lab/water/out/before-830.png) | ![after 830](../../lab/water/out/after-830.png) |

Gợn mới cho cùng bán kính/độ mờ với bản cũ ở thời điểm này (parity), chỉ khác cao độ +0,006. Chưa phải bản nâng cấp shader.

Clip: [before 600–696](../../lab/water/out/before-600-696.mp4) · [after 600–696](../../lab/water/out/after-600-696.mp4).

## Đo

| Kiểm tra | Kết quả |
| --- | --- |
| Vòng ống đúng tâm, bán kính = width profile | Sai số < 1e-12 trên 13 vòng × 10 điểm |
| Chỉ số ống | `(rings-1)×radial×6`, không NaN |
| Seed giọt lặp lại, khác index/seed | Có |
| Giọt ballistic, scale giảm, hết hạn | Có |
| Gợn chỉ hiện sau delay, giãn và mờ dần | Có |
| Test runtime | 30/30 pass (`npm test`) |
| Clip before/after warm | 22,19 s / 21,86 s cho 97 frame — chênh trong nhiễu |
| Ảnh still warm | 15,98 s / 8,76 s (khởi động và bundle chiếm phần lớn; không dùng để so chi phí/frame) |

Không có dependency mới. File phim 003 không bị sửa; before render từ đúng commit baseline.

## Visual QA (agent)

- **Đạt:** tia liền, không mặt cắt, không hở ở impact; màu/độ mờ nằm trong palette nước; đầu tia đọc được hướng; giọt không xuyên lá; gợn không nhấp nháy; không thay đổi bố cục hay diễn xuất.
- **Cần sửa ở CP3-D:** vệt mờ của tia ở 660 có thể đọc như “bóng ma” nếu đặt cạnh giọt; nên chuyển sang co ngắn + giảm tiết diện thay vì chỉ giảm alpha. Cụm giọt 22 hạt còn thưa ở Shorts; cần thêm sheet/burst và kiểm ở 1×.
- **Chưa làm:** mặt nước Voronoi, foam theo độ sâu, caustic, glint giảm quanh tia, ripple shader. Đó là V02/V04/V05/V07 của CP3-D, chưa được tính là đạt trong PoC này.

## Kết luận chuyển giao

**Adopt** `WaterJet` liền + `DropletField` seeded; **Adapt** ripple sang API sự kiện nhưng giữ hình học hiện tại. Chưa tích hợp vào phim 003 hay production Test 004; chờ CP3-D so đủ bộ water surface/foam/light. Bước tiếp theo của CP2: PoC 04 — contact shadow + palette ngập mặn, đo độ nổi bật nhân vật trên cùng frame.
