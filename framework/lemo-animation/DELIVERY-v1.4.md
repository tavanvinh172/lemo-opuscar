# Bàn giao Lemo Animation Framework v1.4

Bản 1.4 giữ Remotion, Three.js, React Three Fiber và các API cũ. Các set nâng cấp có ID mới. Hai actor mới dùng solver riêng theo giải phẫu. [Thay đổi](CHANGELOG.md) · [API](API.md).

| Mục | Kết quả bàn giao |
| --- | --- |
| VIS-01 | Art Style Bible theo dấu nhận diện, vật liệu theo loài, đường viền, bóng tiếp xúc và độ sâu. Visual Reference Library có ví dụ đạt/lỗi, trước/sau và tiêu chí quan sát. |
| VIS-02 | Địa hình cong, đá mòn, thân cây/cành dạng sweep, lá có gân, cỏ/cây nước instanced, san hô, hải quỳ mềm, bể, phòng, hiệu ứng mặt nước và hạt. Tám Lighting Preset. Bản dựng rạn, rừng và bể xem ở bốn loại góc. |
| VIS-03 | Cá Cung và Ruồi Lá có model, rig, chất liệu riêng, hồ sơ giải phẫu, registry và bảng quay nhiều hướng. |
| VIS-04 | Các cue phối hợp thân, mắt, miệng, đuôi, vây, chân và cánh theo loài. Có chạm lá, tia–mồi, mồi–mặt nước, cá–mồi và tránh chướng ngại dùng anchor/proxy. |
| VIS-05 | Mở rộng shot library và thêm composeView theo vùng đọc áp dụng cho Shorts, Standard và Showcase. Phim dùng tám shot để làm rõ thay đổi trạng thái. |
| VIS-06 | Graphics gắn landmark, cutaway, highlight, comparison, magnification, measurement, chỉ hướng và beat strip. Clip tương tác chạy bằng clean mode. |
| VIS-07 | Taxonomy 13 lỗi, gate có ảnh và fingerprint, ghi riêng ba trạng thái nghiệm thu. |
| VIS-08 | Post-production Review, phân loại cấp phim, dùng lại và cấp framework. Tích hợp vào workflow/skills. |
| Test 003 | MP4 dọc 48 giây về cá cung dùng tia nước. Scene dùng rễ, nước, cá và vai phụ. Có keyframe, clean clip và nhật ký. |

## Thành phẩm

- [Production Test 003](../../films/ca-cung-thu/README.md) và [QA](../../films/ca-cung-thu/QA.md).
- [Showcase môi trường](examples/v1.4/out/habitats/habitat-showcase.mp4), theo thứ tự rạn 0–8 s, rừng 8–16 s và bể 16–24 s. [Bảng ảnh](benchmark/v1.4/habitats.jpg).
- [Character Showcase](examples/v1.4/out/characters/character-showcase.mp4). [Bảng ảnh](benchmark/v1.4/characters.jpg).
- [Interaction Showcase](../../films/ca-cung-thu/out/interaction/interaction-showcase.mp4), cắt từ 17–38,7 s và tắt toàn bộ âm thanh/chữ. [Mốc chuyển động](../../films/ca-cung-thu/out/interaction-review.jpg).
- [Visual Reference Library](benchmark/v1.4/README.md), [Art Style Bible](ART-STYLE-BIBLE.md), [Production Learning Loop](PRODUCTION-LEARNING-v1.4.md) và [Regression](benchmark/v1.4/REGRESSION.md).

## Giới hạn

V1.4 đã chạy thực tế trên Apple M5, ANGLE Metal, Darwin 25.5.0, Chromium 158.0.8127.36. Có test so dung sai ảnh trên dữ liệu mô phỏng, chưa kiểm tra GPU hoặc Chromium khác. Tám preset có test cấu hình, các preset đêm và dramatic chưa có showcase riêng. Phim 003 dùng Shorts. Bố cục Standard/Showcase được kiểm qua API và các showcase ngang, chưa có bản giáo dục 003 hoàn chỉnh riêng cho hai tỷ lệ này. Tài sản mới là Agent Visual Review, chờ Human Art Approval.
