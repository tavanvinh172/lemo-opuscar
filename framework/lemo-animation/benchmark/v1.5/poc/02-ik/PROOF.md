# PoC 02 · IK hai xương + toe curl

Ngày 2026-12-06. Baseline `7eb089654bde99c35829150b1f452f62e312c319`. Tham chiếu upstream: A05 `twoBone`/`poseToes` (threejs-procedural-animals), A06 `twoBoneKneeDecomposed` (threejs-procedural-spider). Trạng thái: **đạt số học**, chưa có mesh Bói cá để render.

## Mục tiêu

Có một bộ giải chân dùng chung, thuần hàm, cho Benchmark B và Bói cá:

- Hai xương giải tích, có pole, kẹp tầm với, không NaN ở cấu hình suy biến.
- Chuỗi ngón cuộn quanh bề mặt bằng phép quay Rodrigues, giữ nguyên độ dài đốt.
- Không dependency, không state, cùng input cho cùng output ở mọi frame.

Đây là lớp nền cho đậu cành của chim và cho chân bám địa hình; chưa thay rig Lá đã khóa.

## API

`runtime/interaction/ik.mjs`:

- `twoBoneIK({root, target, upper, lower, pole})` → `{root, knee, end, reach, clamped, upperAngle, lowerAngle}`. `pole` là **hướng** (không phải điểm), được chiếu vuông góc với trục root→target; nếu trùng trục, hàm chọn fallback vuông góc.
- `curlChain({root, direction, lengths, curl, axis})` → `{points, tip, heading}`. `curl` là tổng góc (radian), chia đều cho số đốt; chiều theo quy tắc bàn tay phải quanh `axis`; `axis` mặc định suy từ hướng và trục đứng.

Cả hai đều kiểm tra đầu vào và ném lỗi thay vì trả NaN.

## Phương pháp

`poc/02-ik/verify.mjs` quét 2.880 lời giải:

| Trục | Giá trị |
| --- | --- |
| Bề mặt | cành nghiêng, đất gồ ghề (seed), mép nước |
| Hướng | xuôi, ngược |
| Tốc độ | 0,5× và 1× |
| Frame | 240 mỗi tổ hợp, 24 fps tương đương 10 s |
| Xương | upper .62, lower .58, root cố định cao .98 |
| Ngón | 3 đốt .055/.050/.045, curl .55 rad |
| Seed | 20261206 (LCG nội bộ, không `Math.random`) |

Mỗi frame: giải IK, đo sai số đầu cuối, bước nhảy gối so với frame trước, khoảng cách góc phương vuông góc của gối, rồi cuộn ngón từ đầu bàn chân theo tiếp tuyến bề mặt. Chạy toàn bộ hai lần từ seed để so tính lặp lại.

```sh
cd framework/lemo-animation
node benchmark/v1.5/poc/02-ik/verify.mjs
npm test
```

## Kết quả

| Kiểm tra | Giá trị | Ngưỡng | Đạt |
| --- | ---: | ---: | --- |
| Lời giải | 2.880 | — | — |
| Sai số đầu cuối trên target trong tầm với | 1,78e-16 | 1e-12 | Có |
| Target bị kẹp ngoài tầm với | 0 | 0 | Có |
| Bước nhảy gối lớn nhất / frame | 0,0107 | 0,08 | Có |
| Gối lệch khỏi trục nhỏ nhất | 0,354 | 1e-9 | Có |
| Sai số độ dài đốt ngón | 6,94e-17 | 1e-12 | Có |
| Giá trị không hữu hạn | 0 | 0 | Có |
| Lặp lại từ seed | JSON giống hệt | — | Có |
| Thời gian giải | 14,35 ms / 2.880 lời giải (~5 µs/lời giải) | — | — |

`evidence.json` giữ toàn bộ số đo.

## Diễn giải

- IK chạm target trong sai số máy ở cả ba bề mặt, hai hướng, hai tốc độ; không có target nào vượt tầm với nên nhánh kẹp không che lỗi.
- Bước gối lớn nhất 0,0107 đơn vị/frame ở tốc độ 1×, dưới ngưỡng 0,08; không có bước nhảy rời rạc.
- Gối luôn lệch trục ít nhất 0,354 nên pole không suy biến trong bài quét.
- Chi phí ~5 µs/lời giải; với 2 chân × 2.880 frame vẫn dưới 0,1 s, phù hợp precompute hoặc eval mỗi frame.

## Giới hạn

- Đây là bằng chứng số học trên target tổng hợp, chưa phải clip chim đậu cành. Bói cá chưa có mesh; clip trước/sau (chân cứng vs IK) sẽ làm ở CP3-F khi model tồn tại, đúng methodology EXT-07.
- Chưa mô phỏng khối lượng, ma sát hay trượt chân; `curlChain` là hình học, không phải contact solver.
- Chưa tích hợp vào `RuntimeCharacter`; Lá giữ rig riêng để không đổi `la-1.2`.
- Chưa kiểm pole âm/khác trục cho từng loài; sẽ chốt khi dựng chân Bói cá.

## Kết luận chuyển giao

**Adopt** phần giải tích + **Reimplement** phần ngón (dùng Rodrigues thay vì port nguyên `poseToes`). Không thêm dependency. PoC 03 tiếp theo: tia nước / splash / giọt / gợn trên cùng khung so với phim 003.
