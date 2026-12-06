# VT Character Production Standard · Framework v1.3

Dùng cho mô hình nhân vật và cảnh hoạt hình 3D mới của VT Clips. Remotion, Three.js và React Three Fiber là pipeline chính. Pipeline cũ phục vụ tương thích và đối chiếu. Áp dụng cùng tiêu chuẩn mỹ thuật cho vai chính, vai phụ và sinh vật nền. Độ chi tiết có thể thay đổi theo vai trò và cỡ khung hình.

## Mười hai nhóm tiêu chuẩn

| Mã | Nhóm | Yêu cầu | Bằng chứng tối thiểu |
| --- | --- | --- | --- |
| S01 | Mục đích và phạm vi | Xác định hành động người xem cần hiểu, vai trò, thời lượng, tỷ lệ khung, đầu ra và giới hạn | Brief và treatment có nhịp bắt đầu, hành động, hệ quả |
| S02 | Giải phẫu và tập tính | Xác nhận loài và giai đoạn sống. Đối chiếu ít nhất hai nguồn phù hợp. Phân biệt đặc điểm bắt buộc với nét cách điệu | Ma trận đặc điểm, nguồn, ảnh hoặc góc kiểm chứng |
| S03 | Nguồn gốc và quyền sử dụng | Ghi tác giả, nguồn, điều khoản, thay đổi và vai trò của từng asset. Phân biệt ảnh tham chiếu với tài sản nhúng | Hồ sơ nguồn, credit và checksum cho asset nhúng |
| S04 | Hình học và silhouette | Lưu đề xuất và quyết định Procedural, GLB Asset hoặc Hybrid theo [phiếu chọn phương pháp](MODELING-STRATEGY.md). Loại hình dựng đơn giản nếu các khối không hội đủ giải phẫu, silhouette hoặc tạo dáng ở cỡ gần | Bộ góc tới hạn, cận các điểm nhận diện, kiểm tra giao mặt ở dáng nghỉ |
| S05 | Ngôn ngữ tạo hình | Chốt palette, viền, mức chi tiết, biểu cảm và tỷ lệ. Kiểm nhân vật phụ cạnh vai chính trong cùng ánh sáng và ở cỡ xuất | [Rubric hình ảnh](benchmark/) với sáu tiêu chí, khung hình chuẩn và ảnh so vai nếu có |
| S06 | Deformation và tiếp xúc | Dùng rig phù hợp loài. Ghi trục, đơn vị, điểm tiếp xúc và ngưỡng đã đo. Xem chậm các dáng uốn lớn | Đo xuyên nền, tự giao và kiểm tra hình ở các tư thế biên |
| S07 | Diễn xuất và phân biệt hành vi | Mỗi hành vi có nhịp chuẩn bị, thực hiện, phản ứng. Ít nhất hai dấu hiệu nhìn được. Xem clip không chữ, không tiếng | Clip mù nhãn, mốc thời gian và ghi chú đọc được hành vi |
| S08 | Camera và bố cục | Mỗi góc có một câu mô tả điều nó làm rõ. Kiểm tra hướng chuyển động, điểm nhìn và vật che khuất | Danh sách góc, dựng thử và khung trước/sau điểm cắt |
| S09 | Giải thích bằng hình | Hành động, đạo cụ hoặc đồ họa phải tự cho thấy nguyên nhân và hệ quả. Chữ bổ sung tên hoặc ý khó thấy. Thử tắt chữ | Cảnh không chữ và ghi chú về đạo cụ, quan hệ nhân quả |
| S10 | Ánh sáng, bối cảnh và tiếng | Giữ thứ bậc chủ thể, nền, đạo cụ. Đo mức âm nếu có. Ghi rõ lựa chọn narration theo yêu cầu hiện hành | Khung hoàn chỉnh ở cỡ xuất và biên bản âm thanh |
| S11 | Xác định theo frame và hiệu năng | Đồng nhất phiên bản, seed, browser, cỡ ảnh và props. So PNG trực tiếp, tuần tự và song song tại các điểm neo. Đo thời gian theo cấu hình | Hash ảnh, các mốc qua chuyển cảnh và số đo trên máy |
| S12 | Gói bàn giao và nghiệm thu | Tách verdict kỹ thuật và mỹ thuật. Đóng gói nguồn, manifest, tài sản, lệnh tạo lại và nhật ký | Validator, asset và media đã mở kiểm tra, người và thời điểm duyệt nếu có |

## Quality Gates

| Gate | Nhóm | Quyết định |
| --- | --- | --- |
| G0 Brief | S01 | Có mục tiêu nhìn được và tiêu chí test trước khi dựng. |
| G1 Research | S02–S03 | Đã chốt loài, nguồn và quyền sử dụng. Vướng nguồn thì đổi hướng trước khi rig. |
| G2 Look | S04–S05 | Đối chiếu rubric hình ảnh ở cỡ phát hành. Lưu điểm của lần xem đầu và bản sửa. Hỏng silhouette hoặc vai phụ lệch style thì sửa tại đây. |
| G3 Motion | S06–S07 | Đọc được hành vi khi tắt nhãn và tiếng. Kiểm tra biến dạng, tiếp ground và va chạm trong phạm vi công bố. |
| G4 Story | S08–S10 | Chuỗi góc làm rõ hành động và hệ quả. Kiểm cả khung và nhịp chuyển động. |
| G5 Technical | S11 | Bằng chứng xác định theo frame và ngưỡng đo đạt. Nếu đổi backend, chạy lại phép so trong backend đó. |
| G6 Delivery | S12 | Hai verdict độc lập. Technical pass xác nhận build và kiểm tra đo được. Art cần ghi người duyệt nếu phát hành. |

Validator tiếp tục hỗ trợ manifest v1.0. Với v1.1, G2 là gate mỹ thuật và có thể cần sửa trong khi trạng thái kỹ thuật đạt. Art Approval áp dụng cho đúng revision của phiếu hình.

Review mỹ thuật nội bộ có thể ghi `agent-reviewed` và bàn giao để duyệt tiếp. Không sử dụng hash, renderer hay kết quả BVH để suy ra mỹ thuật đã được duyệt. Nếu người dùng yêu cầu một mốc phê duyệt trước khi dựng tiếp, dừng đúng mốc đó. Quality gate nội bộ không tự thêm một yêu cầu chờ duyệt vào công việc đã được giao.

## Điều kiện đo

Mỗi project khai báo dung sai trước khi chạy. Dùng ít nhất ba frame đại diện cho đầu, điểm đổi hành vi hoặc camera, và cuối. Kiểm tra giá trị hợp lệ và sự hiện diện của bằng chứng bằng validator. Phạm vi và sai số của phép đo phải được ghi theo từng dự án. Không coi thử trên proxy, một bản decimate hay các đôi khớp chọn lọc là bằng chứng kiểm toàn lưới.

## Hợp đồng production v1.3

Trước khi tạo tài sản, tra registry và ghi lại lựa chọn dùng chung theo workflow. Chốt Art Style Kit, Production Profile, camera và nguồn tương tác. Phim mới dùng `lemo-production/2` với production lock và bằng chứng cùng `sourceFingerprint`. Tăng revision tài sản khi thay đổi hình hoặc chuyển động. Kiểm lại các pose, shot và môi trường chịu ảnh hưởng.

Khi phiên bản Chromium, GPU hoặc hệ điều hành thay đổi, thiết lập ngưỡng visual tolerance trước khi xem kết quả. Hash tuyệt đối vẫn là yêu cầu giữa direct, sequential và parallel trong cùng cấu hình đã khai báo. Technical Pass, Agent Review và Human Art Approval là ba kết quả riêng. Lưu hồ sơ duyệt của người dùng cho đúng revision và phạm vi.
