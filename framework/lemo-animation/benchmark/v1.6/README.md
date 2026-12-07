# Nghiệm thu Lemo Memory v1.6

## Truy xuất · A

Bộ 38 câu hỏi Việt/Anh gồm 34 trường hợp có kết quả và bốn trường hợp thiếu tri thức hoặc revision. Nhãn được ghi trong dataset trước khi đo. Trên bộ này, hybrid đạt hit rate, recall@5, precision@5 và MRR đều 1,00; bốn câu âm tính trả rỗng, không có sai revision. Median khoảng 4,14 ms và 2,2 KB/kết quả trên máy thử. Dataset nhỏ, cùng miền với các alias đã dùng để hiệu chỉnh. Điểm đo chỉ phản ánh bộ này. So sánh exact, metadata, FTS5, tags và quan hệ trong JSON. Quan hệ phục vụ mở rộng asset, test và nguồn sau khi tìm thấy thẻ; khi chạy một mình trên đích thẻ, nó không đủ làm bộ tìm kiếm. [Dataset](queries.json) · [Số đo](experiment-a.json).

## Có và tắt Memory · B

Hai phiên Codex độc lập dùng cùng CLI mặc định, giới hạn 360 giây và cùng SHA `3f0f676`. Nhóm tắt Memory được đọc source và tài liệu. Nhóm bật dùng index và trace CLI. Hai nhóm xuất code như nhau, cùng dùng `heldAnchor`, 180/180 kiểm tra biến đổi đạt sai số dưới 1e-8. Không có can thiệp từ người dùng.

| Quan sát | Tắt | Bật |
| --- | ---: | ---: |
| Thời lượng toàn phiên | 28,33 s | 51,37 s |
| Tìm API, theo số agent tự báo | ~11 s | ~14 s |
| Đường dẫn source được nêu trong lệnh | 4 | 4 |
| Input token cộng dồn theo CLI | 157.599 | 302.377 |
| Vòng sửa, theo agent | 0 | 0 |

Kết quả này không chứng minh Memory nhanh hơn. Việc lưu và đọc trace làm tăng công việc ở nhiệm vụ nhỏ đã có tài liệu rõ. Repo hiện chưa có thử nghiệm nhiều mẫu để suy ra hiệu suất chung. [Kết quả B](experiment-b.json).

## Truyền kinh nghiệm giữa các phiên · C

Phiên thứ nhất chạy mẫu đang lỗi tại thứ tự Euler XYZ, xác nhận nguyên nhân là thứ tự dùng để tính offset khác với thứ tự quay đạo cụ, rồi truyền cùng `order` vào `heldAnchor`. Sau sửa đạt 180/180 và ghi `EXP-CS-EULER-ORDER` có trạng thái verified và chứng cứ `QA-CS-EULER-ORDER`.

Phiên thứ hai bắt đầu ở worktree khác và nhận nhiệm vụ về chốt lệch tâm trên lá xoắn. Worktree có fixture riêng, giữ cùng baseline, không có file công việc phiên đầu. Phiên truy xuất đúng ID trên từ SQLite, áp dụng vào hàm đặt chốt, chạy 180/180 và ghi sự kiện `applied` vào trace `a27522f4d14848f0a54538f0bec9cb01`. Đây là bằng chứng truyền một kinh nghiệm đã đo qua hai phiên độc lập. Phạm vi là neo trên điểm local cố định với scale đồng nhất và phép quay cùng hệ tọa độ. [Kết quả C](experiment-c.json).

## Dựng lại

```sh
python3 framework/lemo-animation/memory/cli.py sync
python3 framework/lemo-animation/benchmark/v1.6/retrieval-benchmark.py .lemo-memory/memory.sqlite
python3 framework/lemo-animation/benchmark/v1.6/session-benchmark.py B /tmp/lemo-b --baseline 3f0f676
python3 framework/lemo-animation/benchmark/v1.6/session-benchmark.py C /tmp/lemo-c --baseline 3f0f676
python3 -m unittest discover -s framework/lemo-animation/memory/tests -v
npm --prefix framework/lemo-animation test
```

Runner dùng một thư mục mới, hai worktree tách nhau, thư viện Node đã khóa và log JSONL cục bộ. Cần Codex CLI đã đăng nhập. Trên Windows dùng đường dẫn tạm phù hợp. Benchmark B/C dùng chung tài nguyên máy và không gọi dịch vụ embedding. Giữ JSONL và DB vận hành cục bộ. [Baseline](BASELINE.md) · [Production Test 005](PRODUCTION-005.md).
