# Benchmark reasoning thấp và cao

Ba đề 5 giây dùng chung hợp đồng sản xuất và QA, lần lượt kiểm cá chuyển bể, rắn chui hang và vật chuyển thùng. Mỗi đề chạy cùng model, prompt, tài sản, mã framework đã đóng băng, lockfile, quyền sandbox, browser, số worker và giới hạn thời gian. Chỉ đổi `model_reasoning_effort`. Đảo thứ tự hai nhánh giữa các cặp và dùng phiên mới cho từng lượt. `--plan` chỉ lập lịch và dấu vân tay, không gọi model. Mặc định ba cặp mỗi đề. Pilot một cặp mỗi đề dùng để rà protocol.

```sh
P=framework/lemo-animation/benchmark/reasoning-levels
python3 "$P/run.py" /private/tmp/lemo-paired-plan --plan --model gpt-6.2-sol --browser "$BROWSER"
python3 "$P/run.py" /private/tmp/lemo-paired-run --model gpt-6.2-sol --browser "$BROWSER" --repeats 3
python3 "$P/review.py" /private/tmp/lemo-paired-run/results.json reviews.json scored-results.json
```

Thư mục đầu ra phải mới. Giữ session, log và media riêng. Chỉ lưu báo cáo nhỏ đã bỏ thông tin định danh nếu đưa vào repo. Runner kiểm pose và render lại từ source. Một lượt hoàn thành khi agent kết thúc bình thường, contract đạt và có MP4 sạch. Lỗi dịch vụ trước khi model hoàn tất được ghi riêng. Timeout trong tiến trình thử có thể tính là lượt production chưa hoàn thành. Không dựa vào lời model tự báo.

| Chỉ số | Cách đo |
| --- | --- |
| Tỷ lệ hoàn thành | Số lượt đạt trên số lượt hợp lệ theo nhánh. Báo cả cặp và tổng mẫu. |
| Chi phí token | Tổng input, cached input, cache write, output, reasoning output từ usage. Giữ trường vắng mặt trống. Không cộng cached vào input lần nữa. |
| Thời gian | Thời gian agent + lần render chuẩn của runner theo đồng hồ cùng máy. |
| Người dùng can thiệp | Số lần người thật thay output, cue hoặc quyết định nội dung trong phiên. Protocol tự chạy cấm can thiệp, số kỳ vọng là 0. Ghi lần chạy lại hạ tầng như một lượt riêng. |
| Tái sử dụng | Số file runtime reachable chia tổng file runtime và mã production reachable từ composition. Lưu các đường dẫn để kiểm chọn mẫu. |
| Dòng riêng | Dòng không trống ở source production. Xem lại cache và bundle do agent tạo trước khi diễn giải số dòng pilot. |
| Lỗi nghiêm trọng | Số nhóm lỗi contract: thiếu đầu ra, pose/cắt/owner/visibility/contact sai, render hỏng. |
| Storytelling | Reviewer xem MP4 sạch một lượt 1× và chấm hook, hành động, nguyên nhân, bằng chứng và payoff 0–2 mỗi mục. |
| Visual | Chấm bố cục, silhouette, tiếp xúc, chuyển động và finish 0–2 mỗi mục dựa trên clip và frame cần xem lại. |
| Human approval | Người duyệt độc lập ghi true hoặc false cho đúng clip; null khi chưa có quyết định. |

Chỉ giao thư mục `blind-review/` cho người chấm. Giữ mapping trong `plan.json` đến sau khi chấm. Dùng [mẫu](review-template.json) để nộp điểm. Báo tỷ lệ theo từng đề và tỷ lệ chung có mẫu số. Kết quả chỉ đo khoảng cách giữa hai mức reasoning khi dùng framework. Muốn đo đóng góp riêng của framework cần thử đối chứng cùng model, tài sản và đề với bản framework trước cải tiến hoặc không cung cấp capability. Một bài hoặc một vòng thử chưa đủ để kết luận tổng quát.

## Pilot ngày 12-12-2026

Cùng `gpt-6.2-sol`, một cặp mỗi đề, giới hạn 210 giây cho mỗi phiên agent; render do runner thực hiện sau đó. Mỗi bản dựng có nguồn, manifest, QA và hash MP4 trong [số liệu pilot](pilot-results.json) và [hồ sơ theo đề](pilot/). Điểm hình và kể chuyện là tự rà trên khung trích từ clip sạch. Human Approval vẫn chờ người duyệt.

| Chỉ số | Thấp | Cao |
| --- | ---: | ---: |
| MP4 qua QA độc lập | 3/3 | 2/3 |
| Phiên kết thúc trong hạn, đồng thời có MP4 qua QA | 1/3 | 0/3 |
| Thời gian agent + render trung bình | 224,88 s | 217,35 s |
| Lượt có usage token | 1/3 | 0/3 |
| Người dùng can thiệp nội dung | 0 | 0 |
| Tái sử dụng runtime trung bình trong các bài đủ mã | 76,7% (3 bài) | 85,2% (2 bài) |
| Dòng mã riêng trung bình trong các bài đủ mã | 191,3 (3 bài) | 272,5 (2 bài) |
| Tổng nhóm lỗi nghiêm trọng | 0 | 2 ở đề rắn |
| Điểm kể chuyện trung bình | 8,7/10 (3 bài) | 9,5/10 (2 bài) |
| Điểm hình trung bình | 8,0/10 (3 bài) | 9,0/10 (2 bài) |
| Human Approval | Chưa có | Chưa có |

Lượt duy nhất có usage báo 648.178 input token, trong đó 611.456 cached, và 7.580 output token, trong đó 989 reasoning. Các lượt timeout thiếu usage cuối phiên nên chưa so được chi phí token. Số giây của nhánh cao bao gồm một lượt không có render. Mẫu số khác nhau ở các điểm kể chuyện, hình ảnh và dòng mã. Kết quả chỉ cho thấy reasoning thấp tạo được bản dựng qua QA ở ba đề trong điều kiện này.

Protocol hiện hành đóng băng prompt và contract cùng runtime, báo riêng tỷ lệ có MP4 qua QA, khóa asset yêu cầu từ source graph, và đếm dòng từ các file được composition dùng. Kết quả pilot giữ cách đếm và ngân sách ở thời điểm chạy.

Pilot chia sẻ máy với các lượt render phục vụ review koi. Thời gian thực tế dùng để phát hiện timeout và giới hạn protocol. Với đợt đo đối chứng thời gian, dành riêng máy cho runner đến hết các cặp.
