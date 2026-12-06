# Regression v1.4

| Đối tượng | Bằng chứng thực nghiệm |
| --- | --- |
| Node | 18/18 test, gồm bảy bài mới về layout, ánh sáng, hình học hữu cơ, diễn xuất, camera và Visual QA. Cùng mã RNG cho seed giống nhau. Từ chối review cũ, gate thiếu hay lỗi critical mở. |
| Cam – Hải quỳ | 1.008 frame, 42 giây ở bản sao không có examples. 6/6 frame neo trùng bản lưu và SHA-256 MP4 trùng. |
| Pilot Mơ, Cam và Lá | 9/9 frame neo cộng lại trùng lịch sử và các chế độ trong mỗi lần render. Ba manifest cũ validate. |
| Nhiều instance và Kẹp cũ | 3 neo của composition nhiều actor, 1 neo của KepJointPilot. Khớp ba chế độ. |
| Lá – Hai hướng nhìn | 10/10 frame neo của v1.3 khớp SHA. SHA-256 MP4 trùng v1.3. Toàn bộ 59 nguồn khóa đã được đối chiếu từ Git 559d0cb và WAV sinh lại. |
| Showcase v1.4 | Môi trường 12/12 neo, nhân vật 4/4, tương tác sạch 9/9 khớp ba chế độ. MP4 decode được. |
| Test 003 | 12/12 neo trùng ba chế độ. MP4 và geometry/visual/media reports gắn cùng nguồn. |

[Regression JSON](regression.json) · [Môi trường](habitats.frames.json) · [Nhân vật](characters.frames.json) · [Phim 003](../../../../films/ca-cung-thu/out/frames.json).

Môi trường đã đo là Apple M5, ANGLE Metal, Darwin 25.5.0, Chromium 158.0.8127.36. Test visual tolerance chấp nhận sai lệch pixel nhỏ và từ chối một vùng hỏng. Đây là phép thử mô phỏng. Việc phát lại trên GPU hoặc Chromium khác vẫn cần chạy riêng.

Từ thư mục framework, chạy `npm test` và `node tools/render-v14.mjs regression`. Có thể thêm `--browser-executable=/đường/dẫn/chromium`. Lệnh `node tools/render-v14.mjs regression --verify-only` đối chiếu lại các lượt đã render. Nếu kiểm hash nguồn v1.3, dùng source lock ở Git 559d0cb. Validator trên checkout v1.4 cần thấy nguồn của revision đã khóa khi đối chiếu fingerprint.
