# Profiling và Geometry QA · v1.5.1

## Hai lỗi hình học

| Lỗi | v1.5 | Mẫu v1.5.1 | Tiêu chí giữ nguyên |
| --- | --- | --- | --- |
| BOI-06 | 36 tam giác suy biến ở hai cánh khi gập | 0 tam giác dưới ngưỡng, 0 giá trị bất định qua 90 tổ hợp mẫu × bên cánh × mức mở × pha | Diện tích tối thiểu 1e-10. Cạnh lông giữ bề rộng hữu hạn ngay ở hai đầu. |
| BOI-07 | 57 lượt hông quá tầm trong 1.119 pose trụ của 1.728 frame, đỉnh 0,286577268 | 0 lượt quá tầm, đỉnh 0,2849999999. Độ trôi hai mốc bàn chân bằng 0. | Tầm với 0,285. Giải lại gốc thân từ cả hai chân, không chuyển điểm bám. |

Trong 240 frame preview có 146 pose hai chân bám, tất cả trong tầm. Tại mốc bắt cá, khoảng cách proxy tâm mồi tới mỏ là 0. Kiểm tốc độ thân hai phía của 11 mốc chuyển tiếp bằng bước 0,00001 giây: chênh lớn nhất 0,000549 đơn vị cảnh/giây. Seek lặp mẫu trùng với thứ tự tuần tự. Kiểm hình học giới hạn ở proxy tiếp xúc, diện tích và tầm với; chưa đo giao lông–lông, lông–cành hoặc lưới cá–mỏ cho mọi frame. Film khóa v1.5 vẫn hiển thị revision cũ bao gồm các lỗi lịch sử. [Số đo](../../../../films/boi-ca-recovery/out/geometry-profile.json).

## Chi phí

- CPU M5, Node 26.13.1, trung vị năm lượt 144 pose. Chân chuyển từ 10 buffer geometry cấp mới mỗi pose sang cập nhật tại chỗ. Từ khoảng 0,213 xuống 0,122 ms/pose. Hai cánh tăng từ khoảng 0,127 lên 0,694 ms/pose. Mỗi cánh từ 396 lên 8.496 mặt. Khác biệt chủ yếu là số đỉnh và nhu cầu tính lại normal của lông, dù buffer và index được giữ. Đầu SDF dựng khoảng 121 ms ở lần đo này và chỉ dựng khi mount hoặc đổi mẫu.
- Dùng đúng camera, set `mangrove-dappled`, ánh sáng, hành động, 36 frame, 1080 × 1920, 24 fps, H.264 CRF 17, concurrency 6. [Actor v1.5](cost-legacy.json) và [actor v1.5.1](cost-recovery.json) mất **2,52 giây và 2,39 giây** cho 36 frame. Chênh lệch nhỏ hơn mức có thể kết luận với một lượt. Bundle của lượt lạnh khác cache với lượt sau, báo riêng trong JSON.
- Chuyển động của môi trường là xoay cụm, độ biến thiên shader là uniform theo thời gian. Scene dùng chung buffer lá theo cụm và vẽ lá bằng instancing. Fresnel, bọt theo mốc và vệt sáng dùng shader mesh. Chưa phân rã thời gian GPU của từng shader, shadow map hay từng lớp môi trường. Chưa suy ra chi phí cho phim dài hoặc GPU khác.
- Hiệu suất 72 giây lịch sử và preview 10 giây khác bố cục, số frame, cache và cách dựng. So actor bằng cặp 36 frame. Preview độc lập dùng để kiểm chất lượng và đủ 240 frame. [Thời gian cùng phép đo clip](../../../../films/boi-ca-recovery/out/frames.json).

```sh
node framework/lemo-animation/benchmark/v1.5.1/measure.mjs \
  films/boi-ca/timeline.mjs films/boi-ca-recovery/motion.mjs
```

Đo render với hai composition `BoiCostLegacy` và `BoiCostRecovery` ở `preview.jsx`, dùng `render-evidence.mjs` với mốc 12, `--film=sample.mp4 --concurrency=6`. Baseline 72 giây nằm trong workspace lịch sử. Chạy hồ sơ kỹ thuật trên đúng máy và giữ cache tương đương khi muốn kết luận về tốc độ.
