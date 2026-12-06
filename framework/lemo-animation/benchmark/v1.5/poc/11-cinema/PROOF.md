# PoC 11 — Ngôn ngữ điện ảnh của phim 003: hook, thứ bậc thị giác, chuyển cảnh, payoff (CP3-G)

Ngày: 2026-12-06. Baseline: `7eb0896`. Đối tượng đo: `films/ca-cung-thu-1.0` (48 s, 1152 frame, 24 fps, 1080×1920), render từ root của chính phim. Trình duyệt: Microsoft Edge 158.0.4370.61, `--gl=angle`.

PoC này **không sửa phim 003 và không thêm kỹ thuật tạo hình nào**. Nó dựng một phép đo trên toàn bộ frame của phim để thay câu "phim đẹp và mượt" bằng số, rồi rút ra rubric tham chiếu cho Production Test 004.

## Mục tiêu

CP3-G cần bốn thứ trên phim đã khoá:

1. **Hook** — trong 3 giây đầu, người xem thấy ai, và có chuyển động không.
2. **Thứ bậc thị giác** — ở từng cảnh, chủ thể có tách được khỏi nền không, có bị cắt mép khung không, có đứng yên quá lâu không.
3. **Chuyển cảnh** — cắt khai báo trong timeline có khớp với cắt thật trong ảnh không, có cắt nào không khai báo không.
4. **Payoff** — cảnh cuối có giữ được chủ thể trước khi fade không.

## Đã đưa vào framework

| Thành phần | File | Ghi chú |
|---|---|---|
| Cảnh lab dựng mask | `benchmark/v1.5/lab/cinema/root.jsx` | `CinemaMaskAll`, `CinemaMaskFish`, `CinemaMaskFly`; dựng lại chiếc lá của phim để che khuất khớp với phim |
| Bộ phân tích | `benchmark/v1.5/poc/11-cinema/analyze.mjs` | đọc 1152 frame × 5 chuỗi, không giữ hai frame nào cùng lúc trong bộ nhớ |
| Số đo | `benchmark/v1.5/poc/11-cinema/evidence-cinema.json` | kết quả của lần chạy cuối |
| Cấu hình, lệnh, hash ảnh mẫu | `benchmark/v1.5/lab/cinema/render.json` | 13 ảnh tham chiếu trong `lab/cinema/out/` |

Không file nào trong `runtime/` thay đổi trong PoC này.

## Cách đo

- **Năm chuỗi frame**, mỗi chuỗi 1152 frame ở nửa tỷ lệ: phim sạch (`CaCungThuClean`), phim có chữ và đồ họa (`CaCungThu`), và ba mask.
- **Mask** dựng bằng material ghi đè: nhân vật trắng, môi trường đen, mặt sau và lưới trong suốt bị ẩn. Tia nước và gợn nước của phim là lưới trong suốt nên không vào mask, giống mọi lab khác.
- **Chuyển thành PNG** 270×480 (`-pix_fmt rgb24`) rồi đọc bằng `decodePng` của PoC 04, vì ffmpeg đi kèm Remotion không có muxer `rawvideo`.
- **Hai mức hiện diện**: *có mặt* khi che hơn 0,05% khung, *đọc được* khi che từ 0,5% khung trở lên. Một mảnh đuôi ở góc khung không phải là chủ thể.
- **Độ nổi bật** (`salience`): lõi của mask (ăn mòn 1 px) trừ dải 2–6 px ngoài mask, tính trên luma và chroma sRGB 0–255.
- **Chuyển động**: trung bình trị tuyệt đối của chênh lệch luma giữa hai frame liên tiếp; tính riêng trên từng mask để biết chủ thể có chuyển động hay chỉ máy quay.
- **Đồ họa**: những pixel chênh hơn 8 mức luma giữa phim sạch và phim có chữ.
- **Cắt cảnh**: frame có chuyển động > 6 và > 5 lần trung vị của 12 frame xung quanh; so với `shots[].start` trong timeline.

## Kết quả trên phim 003

### Cấu trúc và chuyển cảnh

| Chỉ số | Giá trị |
|---|---|
| Số cảnh | 8 |
| Thời lượng cảnh (nhỏ nhất / trung vị / lớn nhất) | 3 s / 7 s / 8 s |
| Loại máy | macro, reveal, tracking, closeUp, cutaway, medium, dolly (tracking dùng hai lần) |
| Cảnh có `purpose` khai báo | 8/8 |
| Cắt khai báo | 72, 240, 408, 576, 744, 840, 960 |
| Cắt phát hiện trong ảnh | 72, 240, 408, 576, 744, 840, 960 |
| Khớp | 7/7 |
| Cắt không khai báo | 0 |

Timeline và ảnh khớp tuyệt đối: không có cảnh cắt nào lọt vào phim mà không khai báo, và không có cắt khai báo nào không xảy ra.

### Hook — 3 giây đầu

| Chỉ số | Giá trị | Đọc thế nào |
|---|---|---|
| Chủ thể đọc được đầu tiên | frame 0 | con ruồi, 0,904% khung, hộp 0,256×0,073, tâm (0,519; 0,433), không chạm mép |
| Ruồi đọc được từ | frame 0 | có mặt trong 100% frame của 3 s đầu |
| Cá đọc được từ | **frame 72 = 3,0 s** | đúng frame cắt đầu tiên; 0% frame trong 3 s đầu |
| Cá ở frame 0 | 0,203% khung, tâm (0,015; 0,942), chạm mép | một mảnh đuôi ở góc trái dưới, không phải chủ thể |
| Chuyển động 1 s đầu | 1,036 | |
| Chuyển động 3 s đầu | 1,556 | so với trung bình cả phim 0,991 |
| Đồ họa 3 s đầu | 4.267 px (3,3% khung), 0% trên nhân vật | |

Hook của phim 003 là **con mồi**, không phải nhân vật chính: 3 giây đầu chỉ có ruồi trên lá, cá mới đọc được khi cắt sang cảnh `reveal`. Ảnh: [clean-0000.jpg](../../lab/cinema/out/clean-0000.jpg).

### Thứ bậc thị giác từng cảnh

| # | Máy | Giây | Mục đích | Cá (% khung, tb) | Ruồi (% khung, tb) | Cá đọc được | Ruồi đọc được | ΔL | ΔC | \|ΔL\|≥10 | Chạm mép |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | macro | 3 | Nước đập tới, chân ruồi rời cạnh lá | 0,065 | 1,068 | 0% | 100% | −60,42 | +27,76 | 100% | 0% |
| 2 | reveal | 7 | Đặt cá và ruồi ở hai phía mặt nước | 2,802 | 0,127 | 100% | 0% | +15,08 | −0,46 | 100% | 64,9% |
| 3 | tracking | 7 | Cá hãm đuôi, chuyển điểm nhìn lên lá | 6,108 | 0,002 | 100% | 0% | +15,22 | −1,79 | 100% | 95,2% |
| 4 | closeUp | 7 | Thấy mắt, miệng lên sát ranh giới nước | 11,637 | 0,017 | 100% | 0% | +19,17 | −0,80 | 100% | 92,9% |
| 5 | cutaway | 7 | Lộ đường tia từ miệng qua mặt nước tới ruồi | 4,232 | 0,209 | 100% | 0% | +18,93 | −0,24 | 93,5% | 35,7% |
| 6 | tracking | 4 | Theo quỹ đạo rơi rồi giữ vùng tiếp nước | 1,816 | 0,473 | **49%** | **42,7%** | +27,73 | +2,77 | 98,4% | 100% |
| 7 | medium | 5 | Miệng cá tới điểm mồi, mồi rời khung | 5,539 | 0,035 | 100% | 0% | +11,80 | −2,64 | **81,7%** | 0% |
| 8 | dolly | 8 | Mở khung khi cá rời đi, gợn nước lắng | 3,307 | 0 | 100% | 0% | +17,03 | −0,02 | 87,5% | 65,6% |

ΔL âm ở cảnh 1 không phải lỗi: con ruồi tối hơn nền trời và nền nước rất nhiều, nên nó tách khỏi nền bằng độ tối chứ không bằng độ sáng.

### Nhịp và đồ họa từng cảnh

| # | Máy | Chuyển động cảnh (tb) | Chuyển động chủ thể (tb) | Chủ thể đứng yên | Tâm chủ thể (x; y) | Đồ họa (px tb) | Đồ họa trên nhân vật |
|---|---|---|---|---|---|---|---|
| 1 | macro | 1,556 | 16,46 | 1,4% | (0,526; 0,492) | 4.267 | 0% |
| 2 | reveal | 0,678 | 2,077 | 0% | (0,245; 0,622) | 6.094 | 0% |
| 3 | tracking | 0,595 | 1,799 | 0% | (0,361; 0,508) | 5.711 | 0% |
| 4 | closeUp | 0,926 | 2,618 | 0% | (0,330; 0,590) | 5.900 | 0,9% |
| 5 | cutaway | 0,516 | 2,651 | 0% | (0,250; 0,692) | 7.996 | **5,4%** |
| 6 | tracking | 2,532 | 9,267 | **33,3%** | (0,116; 0,612) | 5.422 | 0% |
| 7 | medium | 0,706 | 6,631 | 0% | (0,433; 0,567) | 4.038 | 0% |
| 8 | dolly | 1,272 | 7,506 | 0% | (0,748; 0,623) | 3.973 | 0% |

Cảnh 1 có chuyển động chủ thể cao gấp 10 lần chuyển động cảnh: ruồi cử động trên một khung gần như tĩnh. Cảnh 6 ngược lại: cả khung chuyển động mạnh (2,532) vì máy quay theo con mồi rơi.

### Đồ họa

| Chỉ số | Giá trị |
|---|---|
| Frame có đồ họa | 848/1152 (73,6%) |
| Diện tích đồ họa khi có (tb) | 7.539 px = 5,8% khung ở 270×480 |
| Đồ họa nằm trên nhân vật | 1,2% (cao nhất ở cảnh 5: 5,4%) |

Chữ và đồ họa nằm ở vùng nước và vùng trời, gần như không đè lên nhân vật. Cảnh `cutaway` là ngoại lệ: vòng ngắm quanh con ruồi chồng lên chính con ruồi.

### Payoff — cảnh cuối

| Chỉ số | Giá trị |
|---|---|
| Cảnh cuối | frame 960–1152 (8 s) |
| Cá đọc được trong cảnh cuối | 100% frame |
| Độ phủ cá ở frame trước fade (1137) | 4,39% |
| Độ nổi bật trước fade | +15,13 |
| Cá chạm mép trước fade | không |
| Chuyển động cảnh cuối | 1,272 |
| Chuyển động 2 s cuối | 2,457 (trung bình cả phim: 0,991) |
| Fade | 14 frame; luma 134,88 → 125,28 → 41,52 |

Hai điều đáng ghi. Thứ nhất, ở frame cuối độ nổi bật của cá bằng 0: không phải cá mất khỏi khung (độ phủ vẫn 4,39%) mà vì fade làm cả chủ thể lẫn nền cùng tối, nên phải đọc kết cục ở frame 1137. Thứ hai, **2 giây cuối chuyển động mạnh gấp 2,5 lần trung bình phim**: cá rời đi và gợn nước vẫn chạy, phim kết thúc bằng chuyển động chứ không bằng một nhịp nghỉ.

## Những điểm yếu đo được của phim 003

Ghi lại để Test 004 biết chỗ nào phải tốt hơn mốc, không phải để phán xét phim đã khoá:

1. **Nhân vật chính vắng mặt trong 3 s đầu.** Hook là con mồi; cá chỉ đọc được từ 3,0 s.
2. **Cá bị cắt mép khung ở phần lớn frame của ba cảnh**: tracking 95,2%, closeUp 92,9%, tracking 100%; thêm reveal 64,9% và dolly 65,6%. Chỉ `macro` và `medium` giữ trọn chủ thể.
3. **Cảnh 6 mờ nhất trong phim**: cá đọc được 49% frame, ruồi 42,7%, và 1/3 frame cá gần như đứng yên (chuyển động chủ thể < 0,5).
4. **Con mồi không bao giờ đọc được ngoài cảnh 1 và 6**: ở cảnh 2–5 và 7–8 ruồi chỉ chiếm 0,002–0,209% khung. Câu chuyện được kể với cá lớn và mồi rất nhỏ.
5. **Cảnh 7 có độ nổi bật thấp nhất** trong các cảnh cá chủ đạo: ΔL +11,80 và chỉ 81,7% frame đạt |ΔL| ≥ 10.
6. **Kết thúc không lắng**: 2 s cuối chuyển động cao hơn trung bình phim.

## Sai sót đã tìm và sửa trong quá trình đo

- Render `CaCungThu` dừng giữa chừng với `Error while downloading http://localhost:3000/public/tide.wav: 404`: composition có chữ kèm audio, mà thư mục `public` của bundle không phải của phim. Sửa bằng `--muted`; bản chuỗi ảnh không cần tiếng.
- ffmpeg đi kèm Remotion báo `dyld: Library not loaded: libavdevice.dylib`, rồi `Requested output format 'rawvideo' is not known`. Sửa bằng `DYLD_LIBRARY_PATH` tới thư mục compositor và chuyển sang PNG.
- Tên file chuỗi là `element-0000.jpeg` (đệm theo số frame cuối), không phải `element-0.jpeg` như lần thử 6 frame.
- Ngưỡng "có mặt" 0,05% ban đầu làm mảnh đuôi cá ở góc khung được tính là "cá có mặt từ frame 0". Tách thành hai mức *có mặt* / *đọc được* và kiểm tra bằng ảnh frame 0.
- Chọn "chủ thể" theo độ phủ trung bình chọn nhầm con cá ở cảnh 6, trong khi chủ thể kể chuyện của cảnh đó là con mồi đang rơi. Thêm cột đọc được riêng cho từng nhân vật thay vì chỉ cho chủ thể.
- Thư mục `out/` phát sinh file AppleDouble `._*` trên ổ đĩa ngoài; đã xoá.

## Chi phí

- Phân tích: **14,09 s** (13,25 s CPU) cho 1152 frame × 5 chuỗi, chạy trên một tiến trình Node.
- Thời gian render 5 chuỗi không được ghi lại trong lần này; nếu CP6 cần so sánh chi phí, đo lại bằng đúng các lệnh dưới đây.
- Dung lượng: 5 chuỗi nửa tỷ lệ khoảng 250 MB, để ngoài kho (`/tmp/cinema`).

## Tính xác định và hồi quy

- Chạy `analyze.mjs` hai lần trên cùng các chuỗi cho cùng một hash chuẩn hoá (bỏ trường `generated`): `a439fe71fe9827adac748a55066a5038acb506d4637eef3f842534e6e84278dc`.
- Phim 003 không bị sửa: `git status films/` trống.
- Không file `runtime/` nào đổi, nên bộ test vẫn **63/63 pass**.

## Giới hạn đã biết

- Chỉ đo **một phim, một loài**. Mọi ngưỡng dưới đây là tham chiếu từ một mẫu duy nhất.
- "Chủ thể" được chọn bằng độ phủ, không phải bằng ý đồ đạo diễn; cảnh 6 cho thấy hai cách chọn cho kết quả khác nhau.
- Mask và phép đo ở 270×480: lõi ăn mòn 1 px và dải 2–6 px, nên độ nổi bật nhạy với viền chống răng cưa.
- Chuyển động là chênh lệch luma giữa hai frame liên tiếp; nó gộp cả chuyển động máy quay và chuyển động nhân vật, trừ khi đọc trên mask.
- Đồ họa chỉ phát hiện pixel chênh hơn 8 mức, nên đồ họa trùng màu nền bị bỏ sót; phim có chữ đã `--muted` nên chỉ hình được so sánh.
- Công cụ này **không** đo được: chất lượng diễn xuất, bốn pha anticipation → action → reaction → recovery, secondary motion, số interactable, hay "đẹp". Những mục đó vẫn thuộc Agent Review và Human Art Approval.

## Rubric tham chiếu cho Production Test 004

Đây là **đề xuất**, chưa được người dùng duyệt và không phải phê duyệt mỹ thuật. Ngưỡng lấy từ số đo của phim 003; chỗ nào phim 003 yếu thì ngưỡng đặt cao hơn và ghi rõ là "phải tốt hơn mốc".

| # | Tiêu chí | Cách đo | Phim 003 | Ngưỡng đề xuất cho 004 |
|---|---|---|---|---|
| R1 | Số cảnh | đếm `shots` | 8 | ≥ 8 |
| R2 | Thời lượng cảnh | timeline | 3–8 s, trung vị 7 s | 3–10 s, trung vị ≤ 8 s |
| R3 | Cảnh có mục đích | `purpose` khác rỗng | 8/8 | 100% |
| R4 | Cắt khai báo khớp ảnh | phát hiện cắt | 7/7 | 100%, và 0 cắt không khai báo |
| R5 | Hook có chủ thể | chủ thể bất kỳ đọc được | từ frame 0 | từ frame 0 |
| R6 | Hook có nhân vật chính | nhân vật chính đọc được | từ 3,0 s (**không đạt**) | trong 24 frame đầu — **phải tốt hơn mốc** |
| R7 | Nhịp mở đầu | chuyển động 3 s đầu ÷ trung bình phim | 1,57 | ≥ 1,0 |
| R8 | Chủ thể chính đọc được | share frame ≥ 0,5% khung, từng cảnh | 7/8 cảnh đạt | ≥ 90% frame ở mọi cảnh khai báo nó là chủ thể |
| R9 | Không cắt mép ngoài cảnh cận | share frame chạm mép ở macro/reveal/medium/dolly | 0 / 64,9% / 0 / 65,6% | ≤ 75% |
| R10 | Độ nổi bật | share frame có \|ΔL\| ≥ 10 | 81,7–100% | ≥ 90% ở từng cảnh |
| R11 | Không đứng yên | share frame chuyển động chủ thể < 0,5 | 0–33,3% | ≤ 20% ở từng cảnh |
| R12 | Đồ họa không đè nhân vật | px đồ họa trên nhân vật ÷ px đồ họa | 1,2% (cao nhất 5,4%) | ≤ 5% |
| R13 | Payoff giữ chủ thể | cảnh cuối: đọc được, không chạm mép, \|ΔL\| ≥ 10 trước fade | 100%, không, +15,13 | 100%, không, ≥ 10 |
| R14 | Kết thúc | số frame fade | 14 | ≤ 14, luma giảm đơn điệu |
| R15 | Con mồi đọc được | share frame con mồi ≥ 0,5% ở cảnh khai báo nó là chủ thể | 42,7% ở cảnh 6 | ≥ 60% — **phải tốt hơn mốc** |

R6, R8, R10, R11 và R15 đòi hỏi Test 004 vượt mốc của phim 003, nên cần người dùng xác nhận trước khi biến chúng thành cổng nghiệm thu. Những yêu cầu còn lại của đề bài Test 004 (≥ 2 interactable, bốn pha diễn xuất, secondary motion, action camera) không có phép đo ở đây.

## Kết luận chuyển giao

PoC 11 là **công cụ đo**, không phải kỹ thuật tạo hình, nên không có gì để chuyển vào `runtime/`. Nếu Production Test 004 dùng lại nó, đề xuất tách ở CP4 thành `tools/measure-cinema.mjs` với tham số (root của phim, thư mục chuỗi, timeline) thay vì đường dẫn cứng vào phim 003. Cho tới lúc đó nó ở nguyên trong benchmark.

## Lệnh tái lập

```bash
cd framework/lemo-animation
# 1. Năm chuỗi frame ở nửa tỷ lệ (chạy từ thư mục chứa node_modules)
npx remotion render ../../films/ca-cung-thu/root.jsx CaCungThuClean /tmp/cinema/film \
  --sequence --image-format=jpeg --jpeg-quality=90 --scale=0.5 --gl=angle \
  --browser-executable="/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge"
npx remotion render ../../films/ca-cung-thu/root.jsx CaCungThu /tmp/cinema/film-graphics \
  --sequence --image-format=jpeg --jpeg-quality=90 --scale=0.5 --muted --gl=angle \
  --browser-executable="/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge"
for pair in all:CinemaMaskAll fish:CinemaMaskFish fly:CinemaMaskFly; do
  npx remotion render ./benchmark/v1.5/lab/cinema/root.jsx ${pair##*:} /tmp/cinema/mask-${pair%%:*} \
    --sequence --image-format=jpeg --jpeg-quality=90 --scale=0.5 --gl=angle \
    --browser-executable="/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge"
done
# 2. Chuyển sang PNG 270x480 bằng ffmpeg của Remotion
export DYLD_LIBRARY_PATH=framework/lemo-animation/node_modules/@remotion/compositor-darwin-arm64
for name in film film-graphics mask-all mask-fish mask-fly; do
  mkdir -p /tmp/cinema/png/$name
  $DYLD_LIBRARY_PATH/ffmpeg -i /tmp/cinema/$name/element-%04d.jpeg \
    -vf "scale=270:480:flags=area" -pix_fmt rgb24 /tmp/cinema/png/$name/%04d.png
done
# 3. Đo
node benchmark/v1.5/poc/11-cinema/analyze.mjs
```

Cấu hình đầy đủ và hash ảnh mẫu: [render.json](../../lab/cinema/render.json). Số đo: [evidence-cinema.json](evidence-cinema.json).
