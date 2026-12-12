# Nguồn và QA của sáu lượt pilot

Mỗi thư mục chứa source do model sinh và kết quả contract. `production/` có thể chép vào một thư mục trial có `framework/runtime/` và node_modules cùng lockfile đã mô tả trong [benchmark](../README.md). `qa.json` là báo cáo tại thời điểm chạy. Mục có source chưa đầy đủ phản ánh deadline của phiên.

Dấu SHA-256 của source và MP4, kết quả render, thời gian và mức reasoning nằm trong [pilot-results.json](../pilot-results.json). Media xem duyệt và log JSONL nằm trong đầu ra riêng của runner.
