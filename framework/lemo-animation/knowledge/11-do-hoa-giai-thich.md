# Thẻ 11 · Đồ họa giải thích

## Vấn đề

Lớp giải thích phải bám đúng landmark 3D trên khung 2D (đánh dấu, đường chỉ dẫn, đo, phóng đại, so sánh, nhịp), và phải tắt được hoàn toàn để xem diễn xuất trần. Đồ họa không được thay cho hành động đọc được.

## API và module

| Nhu cầu | Dùng gì | Ở đâu |
| --- | --- | --- |
| Chiếu 3D → 2D | `makeProjection(view,width,height)` → hàm `point → [x,y]` | `runtime/film/visual-explanation.jsx` |
| Khung SVG | `ExplanatoryGraphics({width,height,children})` | `runtime/film/graphics.jsx` |
| SVG | `TargetHighlight`, `GuideLine`, `SectionPlane`, `MeasureMark`, `Magnification` | `runtime/film/visual-explanation.jsx` |
| Cue theo frame | `ActionCue` dùng progress do caller cấp và cùng khung SVG | `runtime/film/action-cues.jsx` |
| HTML | `VisualTag`, `ComparisonPanels`, `BeatStrip` (nhận `profile`) | `runtime/film/visual-explanation.jsx` |
| Bố cục và chữ | `SafeArea`, `FilmTitle`, `Caption`, `DirectionMark` | `runtime/film/graphics.jsx` |
| Tắt lớp giải thích | `FilmComposition defaultProps={{clean:true}}` | `runtime/film/film.jsx` |

Dùng trong callback `Graphics` của scene.

## Ví dụ chạy được

- Phim 003: `films/ca-cung-thu/root.jsx` — `ScienceLayer` dùng `makeProjection` với đúng `view`, `width`, `height` của camera, rồi vẽ `GuideLine`, `SectionPlane`, `TargetHighlight` trong `ExplanatoryGraphics`, và `VisualTag`, `BeatStrip` bên ngoài. Phim nằm ngoài repo.

## Test bảo vệ

Reel B05 so hai trạng thái pixel cho chín cue. Rà thêm `clean` bằng render để thấy hành động và mốc kiểm chứng sau khi tắt lớp giải thích. [Benchmark B05](../benchmark/capability-research/BENCHMARK-RESULTS.md).

Bằng chứng thay thế: [PoC 11](../benchmark/v1.5/poc/11-cinema/PROOF.md) đo những pixel chênh hơn 8 mức luma giữa phim sạch và phim có chữ, trên toàn bộ frame của phim 003. Khi thêm test, đặt ở `tests/` và cập nhật thẻ này.

## Lỗi thường gặp

- **Đặt component HTML vào trong khung SVG.** `TargetHighlight`, `GuideLine`, `SectionPlane`, `MeasureMark`, `Magnification` là SVG và đi trong `ExplanatoryGraphics`; `VisualTag`, `ComparisonPanels`, `BeatStrip` là HTML dùng `SafeArea` và đi ngoài.
- **`makeProjection` lệch với camera.** Phải truyền đúng `view`, `width`, `height` mà camera đang dùng. Camera chiếu dùng `near` 0,04 và `far` 80, nên điểm ngoài khoảng đó chiếu sai.
- **Trùng `id` của `Magnification`.** Mỗi instance cần `id` riêng vì nó là `clipPath`.
- **Chữ che chủ thể.** Dùng máy `explanatory` để chừa khoảng trống, và kiểm ở cả hai tỉ lệ.
- **Dùng đồ họa để giải thích thứ mà diễn xuất không đọc được.** Xem clip tắt chữ và tắt tiếng trước khi thêm đồ họa.
- **Quên xem ở clean mode.** `clean: true` tắt chữ, graphics và audio; diễn xuất phải đứng vững ở chế độ này.
- **Đổi nội dung SVG theo frame mà không remount.** Phim 003 đặt `key={frame}` trên `ExplanatoryGraphics`; khi bám theo mẫu, giữ nguyên cách này.

## Nguồn và license

Lớp giải thích là **Lemo tự viết** từ v1.4; không có chuyển giao từ repo ngoài.
