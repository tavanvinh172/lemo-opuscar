# PoC 07 — Vương miện nước khi vật chạm mặt nước (CP3-D c)

Ngày: 2026-12-06. Baseline: `7eb0896`. Lab độc lập, không dùng cảnh phim. Ảnh 1080×1920, `--gl=angle`, Microsoft Edge 158.0.4370.61.

## Mục tiêu

CP3-D còn thiếu (c) splash sheet/impact burst. Hiện framework chỉ có `DropletField`: 22 giọt rời bay theo quỹ đạo ballistic. Câu hỏi: một tấm nước liền nâng lên rồi vỡ có làm khoảnh khắc chạm nước đọc được như một khối nước không, và tốn bao nhiêu.

## Đã đưa vào framework

| Thành phần | File | Ghi chú |
|---|---|---|
| `splashState(age,{duration,height,radius,spread,lobes,seed})` | `runtime/vfx/splash.mjs` | hàm thuần: `rise`, `radius`, `flare`, `lobe`, `curl`, `opacity`; trả `null` khi quá `duration` |
| `crownPoint(state,{v,angle,lobes,seed,height})` | `runtime/vfx/splash.mjs` | một điểm của tấm nước; `v` từ mép nước (0) tới vành (1); jitter theo lobe được hòa trộn qua mép để không có đường nối |
| `crownSurface(state,{segments,rows,lobes,seed,height})` | `runtime/vfx/splash.mjs` | lưới vòng kín `{positions,indices,rim}` |
| `SplashCrown` | `runtime/vfx/splash.jsx` | hai mesh dùng chung geometry: mặt sau vẽ trước (`BackSide`, `renderOrder:10`), mặt trước vẽ sau (`FrontSide`, `renderOrder:11`), `depthWrite:false`; màu theo đỉnh từ màu nước ở chân tới bọt trắng ở vành |
| Export công khai | `runtime/index.jsx` | `SplashCrown` + 3 hàm `splash*`/`crown*` |
| Kiểm thử | `tests/splash.test.mjs` | 5 test: đường cong lên–đỉnh–sập, bán kính chỉ tăng và vòng chân kín, không đường nối qua mép lobe, lưới hữu hạn và kín, xác định + validation; toàn bộ **47/47 pass** |

Chi phí: 1.728 tam giác, 936 đỉnh, dựng 0,062 ms (trung vị 200 lần). Geometry dựng lại mỗi frame trong `useMemo`, không tích lũy state.

Lab: `lab/splash/root.jsx` — mặt nước trung tính, một camera cố định, một va chạm ở `age = 0`. **before** = chỉ `DropletField` (những gì framework làm được trước PoC 07); **after** = cùng `DropletField` đó cộng `SplashCrown`. Bản mask dựng lại đúng geometry từ `crownSurface` và vẽ trắng trên đen để đo silhouette.

## A/B — cùng camera, cùng thời điểm

Ảnh: [before 3](../../lab/splash/out/SplashBefore-3.png) · [after 3](../../lab/splash/out/SplashAfter-3.png) · [before 9](../../lab/splash/out/SplashBefore-9.png) · [after 9](../../lab/splash/out/SplashAfter-9.png) · [before 16](../../lab/splash/out/SplashBefore-16.png) · [after 16](../../lab/splash/out/SplashAfter-16.png) · [before 22](../../lab/splash/out/SplashBefore-22.png) · [after 22](../../lab/splash/out/SplashAfter-22.png). Cấu hình và hash: [render.json](../../lab/splash/render.json). Số đo: [evidence-splash.json](evidence-splash.json) (`analyze.mjs`).

| Frame | Tuổi | Trước: diện tích · số mảng · mảng lớn nhất | Sau: diện tích · số mảng · mảng lớn nhất | Cao hơn mép nước (trước → sau) |
|---:|---:|---|---|---|
| 3 | 0,125 s | 41.086 px · 14 · 8.159 px | 132.704 px · 6 · **121.056 px** | 358,7 → 358,7 px |
| 9 | 0,375 s | 15.335 px · 15 · 2.307 px | 162.441 px · 23 · **149.783 px** | 608,7 → 608,7 px |
| 16 | 0,667 s | 186 px · 1 · 186 px | 142.105 px · 11 · **142.092 px** | 210,7 → 264,7 px |
| 22 | 0,917 s | 0 px · 0 · 0 px | 101.510 px · 6 · **101.504 px** | — → 160,7 px |

Đọc kết quả:

- **Khác biệt nằm ở khối liền, không ở độ cao.** Ở frame 3 và 9, mảng lớn nhất tăng từ 8.159 / 2.307 px lên 121.056 / 149.783 px — mắt đọc một tấm nước thay vì mười lăm chấm rời. Độ cao tối đa **không tăng** ở hai frame đầu: `DropletField` với `speed 1.6` đã bắn giọt cao hơn vành vương miện.
- **Giọt rời biến mất sớm hơn nhiều.** Ở 0,667 s chỉ còn 186 px giọt (phần lớn đã rơi xuống dưới mặt nước và bị che), trong khi tấm nước vẫn còn 142.092 px; ở 0,917 s không còn giọt nào nhưng tấm nước vẫn 101.504 px. Nhờ vậy khoảnh khắc chạm nước có thân ở cả 0,9 s thay vì chỉ ở 0,3 s đầu.
- **Số mảng ở frame 9 tăng lên 23** vì giọt tách khỏi vành thành mảng riêng — đúng với một vương miện đang vỡ, không phải lỗi.
- Chuỗi ảnh: 0,125 s là chén nước loe còn nguyên vành; 0,375 s là đỉnh với chín gai; 0,667 s các khe giữa gai hạ xuống gần mặt nước; 0,917 s là vòng mờ đang tan.

## Tính xác định và hồi quy

- `SplashAfter-9.png` render lại ở tiến trình khác: cùng sha256 `07aa801c…`.
- Sau khi export `splash` từ `runtime/index.jsx`, render lại phim `CaCungThuClean` ở frame 828: trùng byte với baseline đã lưu (`f8e65f77…`). Phim 003 không đổi.
- Bộ test: **47/47 pass** (42 cũ + 5 splash).

## Giới hạn đã biết

- **Giọt cao hơn vành.** Với `DropletField` mặc định, giọt bay cao hơn mép vương miện nên trông như hai lớp tách rời. Khi ghép, phải hạ `speed` của giọt hoặc tăng `height` của vương miện cho khớp.
- **Mặt trong tối hơn mặt ngoài** (ánh sáng quay mặt vào trong ra xa đèn), nên ở 0,125 s khối nước hơi giống một cái chén. Chưa thử làm sáng mặt trong.
- Tấm nước là một lớp đơn, không có độ dày; ở góc nhìn sát cạnh có thể mỏng như giấy.
- Không có tương tác với mặt nước: không tự tạo gợn, không có bọt ở chân. Phải ghép với `WaterRipples` (PoC 05) nếu cần.
- Tham số là số chỉnh tay, không phải mô phỏng; chưa khớp với kích thước vật hay vận tốc va chạm.
- **Chưa thử trong cảnh phim 003** với ánh sáng và camera đã khóa; số đo trên là trong lab trung tính.

## Kết luận chuyển giao

| Kỹ thuật | Kết luận | Điều kiện dùng |
|---|---|---|
| `SplashCrown` cho va chạm lớn (vật lao xuống nước) | **Adopt** | dùng cùng `DropletField`; chỉnh `speed` giọt cho khớp vành; ghép `WaterRipples` ở cùng điểm va chạm |
| `SplashCrown` cho va chạm nhỏ (côn trùng rơi xuống nước) | **Chưa kiểm chứng** | chưa đo ở tỉ lệ nhỏ; không dùng cho phim 003 |
| Chỉ dùng `DropletField` | **Giữ** | cảnh không cần thân nước, hoặc va chạm rất nhỏ |
| Caustic / fresnel mặt nước | **Chưa làm** (lúc viết PoC 07) | đã đo ở [PoC 08](../08-surface/PROOF.md) |

## Lệnh tái lập

```sh
cd framework/lemo-animation
for f in 3 9 16 22; do for c in SplashBefore SplashAfter SplashBeforeMask SplashAfterMask; do
  npx remotion still ./benchmark/v1.5/lab/splash/root.jsx $c benchmark/v1.5/lab/splash/out/$c-$f.png --frame=$f --gl=angle --browser-executable="<edge>"
done; done
node benchmark/v1.5/poc/07-splash/analyze.mjs
node --test tests/
```
