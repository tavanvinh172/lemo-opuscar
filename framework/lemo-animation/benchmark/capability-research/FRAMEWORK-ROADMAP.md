# Framework roadmap

| Ưu tiên | Phạm vi tiếp theo | Điều kiện để dùng |
|---|---|---|
| P0 | Dùng sampler và kiểm contact tại lỗ/mép cảnh kế tiếp. | Pose giữ chiều dài, bán kính và hướng đầu. Đo clearance trên mesh đã deform và kiểm clip sạch. |
| P0 | Dùng `shotVisibility` và `checkEventSync` cho shot có hành động nhỏ và hệ quả thấy trên hình. | Camera đọc được hai landmark có vai trò, onset lấy từ các track và đo Foley sau mux. |
| P1 | Thử BVH trên lưới cảnh sản xuất với static build, refit, containment và memory budget. | Giữ parity với SAT cho giao mặt, so cùng chế độ early-exit và có số đo build/query/RSS. Thêm gói khi giảm chi phí workload thực tế. |
| P1 | Thử bake Rapier cho prop cần truyền lực và vật liệu rơi. | Đo actor/prop thật, friction và impact, kiểm checkpoint, khóa package/seed/thứ tự thêm body, dựng lại cùng frame trên các nền tảng mục tiêu. |
| P1 | So đèn và bóng Lemo với Drei/AO cùng scene, pose và máy. | Log GPU/CPU/RAM, thời gian render, kiểm lại khung seek và dấu tiếp xúc. Xác nhận nghệ thuật theo clip/revision. |
| P2 | Đánh giá PySceneDetect bằng tập clip có nhãn hard cut, dissolve, camera move. | Báo precision/recall theo loại cut. Dùng candidate và duyệt cut bằng hình. |
| P2 | Đánh giá forced alignment khi brief bật narration. | Chọn model theo ngôn ngữ và license weights, ghim hash và đối chiếu từ với mốc hành động đã đo. |
| Release | Chạy cùng fixture trên Windows, macOS và Linux, ghi backend/GPU. | Cùng cấu hình ưu tiên so hash; khác GPU dùng ngưỡng ảnh riêng. Chỉ cân nhắc version khi đã chốt phạm vi production. |
