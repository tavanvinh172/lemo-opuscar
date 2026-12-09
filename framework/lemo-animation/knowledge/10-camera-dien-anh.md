# Thẻ 10 · Camera điện ảnh

## Vấn đề

Mỗi shot phải chọn máy theo mục đích kể chuyện, đặt chủ thể vào vùng an toàn của khung, và giữ chủ thể đọc được. "Chủ thể có tách khỏi nền không" phải đo được bằng số, không chỉ bằng mắt.

## API và module

| Nhu cầu | Dùng gì | Ở đâu |
| --- | --- | --- |
| Thư viện máy | `storyCameras`: `establishing`, `medium`, `macro`, `tracking`, `topDown`, `dolly`, `orbit`, `wide`, `closeUp`, `extremeCloseUp`, `pointOfView`, `reveal`, `cutaway`, `explanatory` | `runtime/cameras.mjs` |
| Mục đích | `cameraPurposes` (một câu cho từng máy) | `runtime/cameras.mjs` |
| Đặt chủ thể trong khung | `composeView(view,{width,height,safe},{subject,span})` | `runtime/cameras.mjs` |
| Lịch shot | `resolveCamera(shots,context,profile)` | `runtime/film/schedule.mjs` |
| Định dạng | `getProductionProfile(id)`: `shorts` 1080×1920, `standard` 1920×1080, `showcase` 1440×900 | `runtime/film/profiles.mjs` |

Shot khai báo `camera` + `args` để dùng `storyCameras`, hoặc `view(context)` để đặt camera riêng; `compose: {subject, span}` và `horizontalSpan` tính lại theo tỷ lệ và safe area.

## Ví dụ chạy được

- Phim 003: `shots` trong `films/ca-cung-thu/timeline.mjs` — 8 cảnh, 7 cắt khai báo, mỗi cảnh có `purpose`. Phim nằm ngoài repo.
- Phép đo điện ảnh: `benchmark/v1.5/lab/cinema/root.jsx` (dựng mask) và `benchmark/v1.5/poc/11-cinema/analyze.mjs` (đo toàn bộ frame).

## Test bảo vệ

`shotVisibility` đo chỗ landmark nằm trong khung và hướng nhìn có bị mesh che hay không. B04 có ca fit đủ mốc nhưng che điểm chạm, cùng một dolly hồi phục tầm nhìn ở cuối. [Benchmark B04](../benchmark/capability-research/BENCHMARK-RESULTS.md).

`tests/v1.4.test.mjs`:

- camera library can reframe the same subject for Shorts and Standard

Bằng chứng đo trên phim 003 ([PoC 11](../benchmark/v1.5/poc/11-cinema/PROOF.md)): 7/7 cắt khai báo khớp với cắt phát hiện trong ảnh, 0 cắt không khai báo, 8/8 cảnh có `purpose`.

## Lỗi thường gặp

- **`composeView` không đổi khoảng cách.** Nó dịch aim ở vị trí camera cố định; muốn đổi cỡ chủ thể thì dùng `span`, `horizontalSpan` hoặc đổi máy.
- **Cắt khai báo không khớp cắt thật.** `shots[].start` phải trùng frame cắt trong ảnh; PoC 11 đo chỉ số này.
- **Chủ thể quá nhỏ hoặc chạm mép khung.** Trong phép đo của PoC 11, chủ thể *có mặt* khi che hơn 0,05 % khung và *đọc được* khi che từ 0,5 % khung; một mảnh đuôi ở góc khung không phải chủ thể.
- **Dùng máy không theo mục đích.** `cameraPurposes` ghi rõ mỗi máy dùng để làm gì; `explanatory` chừa chỗ cho đường chỉ dẫn, `cutaway` giữ mặt phẳng chia lớp.
- **Coi rubric của PoC 11 là cổng nghiệm thu.** Rubric R1–R15 mới là tham chiếu, chưa được người dùng duyệt thành cổng.
- **Mong dùng lại bộ phân tích PoC 11 cho phim khác.** `analyze.mjs` đọc timeline của phim 003 và thư mục chuỗi frame cố định; chưa tách thành công cụ dùng chung.

## Nguồn và license

Thư viện máy, `composeView` và phép đo điện ảnh là **Lemo tự viết**; không có chuyển giao từ repo ngoài. Bằng chứng: [PoC 11](../benchmark/v1.5/poc/11-cinema/PROOF.md), [render.json](../benchmark/v1.5/lab/cinema/render.json).

## Camera giữ được hướng vòng

Đặt câu hỏi bằng hướng mắt, cho thấy đích rồi quay vào động tác chuẩn bị. Tách góc ngang mặt nước để thấy giao điểm và góc dưới nước để đọc mỏ–mồi. Khi chim xoay hướng, giữ camera cùng bên đường hành động, nhìn trước chủ thể một phần nhịp, mở phối cảnh để giữ cánh ngoài. Đưa cành vào lại trước khi chân hạ. Cắt cảnh theo vị trí cần đọc và dùng curve trong từng shot để đổi cao độ, độ mở và điểm ngắm. Xem trước/sau mỗi cut và các pose biên khi tắt chữ/âm.

[Camera của phim](../../../films/boi-ca-directors-cut/camera.mjs) · [Các mốc dựng](../../../films/boi-ca-directors-cut/TREATMENT.md) · [Kiểm mốc và phạm vi shot](../tests/directors-cut.test.mjs) · [Shot sheet](../../../films/boi-ca-directors-cut/out/shot-review.jpg). Lemo tự viết.
