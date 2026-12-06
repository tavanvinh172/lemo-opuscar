# Kiểm chứng Lemo Animation Framework v1.1

| Nhân vật | Hướng | Điểm bản đầu → bản sửa | Vòng sửa sau khi xem | Thời gian xuất MP4 | Tái sử dụng |
| --- | --- | --- | --- | --- | --- |
| Mơ · rắn ngô | Procedural, bề mặt tiết diện và rig spline v1.0 | 9 → 12/18 | Một lượt cải biên theo yêu cầu và một lượt tinh chỉnh cận | 6,29 giây, 216 frame | 5/7 module runtime, 71% |
| Cam · cá hề ocellaris | Procedural, thân liền và vây màng riêng | 10 → 12/18 | Một lượt sửa mép vân và điểm lặn vào hải quỳ | 7,51 giây, 144 frame | 7/9 module runtime, 78% |
| Lá · tắc kè hoa Panther | Hybrid, thân GLB gốc và rig chân, mắt, đuôi trong runtime | 10 → 12/18 | Một lượt sửa nếp gãy ở gối, đuôi và làm rõ mắt | 4,12 giây, 144 frame | 7/9 module runtime, 78% |

Điểm theo thứ tự silhouette, anatomy, material, texture, lighting, style consistency. Mơ bản v1.0 được chấm hồi cứu trên bằng chứng cũ với dãy 1/1/2/1/2/2. Cam bản đầu 2/2/2/1/2/1 vì viền dải màu và hải quỳ cứng. Lá bản đầu 1/2/2/2/2/1 vì hai vùng gãy ở gối và đuôi. Bản sửa của mỗi nhân vật nhận 2 ở cả sáu mục trong phạm vi pilot. Ảnh đối chiếu, lỗi cận bản đầu và nguồn được lưu ở [benchmark](benchmark/). Phiếu của [Mơ](examples/corn-snake/visual.json), [Cam](examples/clownfish/visual.json) và [Lá](examples/panther-chameleon/visual.json) gắn với đúng bản sửa.

Không có người chấm mỹ thuật độc lập trong lần này. Cả hai nhân vật mới giữ được hướng dựng hình qua bản xem đầu, nhưng đều cần một lượt sửa để đạt rubric nội bộ. Cần thêm mẫu và điểm từ người duyệt để đo mức cải thiện chất lượng ngay lần sản xuất đầu so với một quy trình khác.

## Sản xuất và công cụ

- Mơ mất 2 phút 44 giây theo checkpoint từ lúc vào chỉnh hình đến khi xuất MP4 mới. [Nhật ký Mơ](examples/corn-snake/PRODUCTION_LOG.csv).
- Cam mất khoảng 14 phút 31 giây từ checkpoint treatment dùng chung đến MP4 mới. Hai mốc được ghi giữa các công đoạn, có thời gian chờ và xen kẽ với Lá. [Nhật ký Cam](examples/clownfish/PRODUCTION_LOG.csv).
- Lá mất khoảng 16 phút 42 giây từ checkpoint treatment dùng chung đến MP4 mới. Đo từ lúc dựng thân riêng, khoảng 14 phút 20 giây. Đã thử xác định tầm chân trước lần xem đầu, giảm từ 0,911 xuống 0,815 đơn vị. Blender crash khi khởi tạo Metal trong sandbox và xuất thành công khi chạy lại. [Nhật ký Lá](examples/panther-chameleon/PRODUCTION_LOG.csv).

Thời gian theo đồng hồ khâu sản xuất có khoảng chờ chung và thao tác song song. Các mốc trong CSV là checkpoint, không phải giờ lao động thuần và không cộng thành tổng lần lượt cho ba nhân vật. Thời gian render MP4 là phép đo riêng của Remotion sau khi có bundle, 3 worker trên cùng máy macOS với Chromium ANGLE. Mơ có độ phân giải và độ dài khác hai bài 6 giây. Lấy các con số để tái tạo phép đo trên cùng cảnh.

Tỷ lệ module đếm theo tệp mã runtime riêng biệt được dùng tại normal entry point, có tính dependency nội bộ gián tiếp, bỏ qua package npm, asset và công cụ kiểm. Ở cả ba mẫu, năm module từ v1.0 là camera, lights, materials, outline và camera presets. Cam và Lá dùng thêm cùng mô-đun hiển thị nhiều góc và thư viện mặt lưới mới. Hai tệp riêng của mỗi nhân vật là model và entry point kèm bối cảnh. Nếu tính riêng phần kế thừa từ v1.0, hai pilot mới dùng 5/9 module. Tệp Blender được tính trong chuỗi tạo asset, ở ngoài runtime. Hướng GLB Asset độc lập được kiểm tra bằng bộ chọn, hai pilot mới kiểm chứng Procedural và Hybrid.

## Kiểm tra đầu ra

- Mơ giữ nguyên hàm theo spline và kịch bản pose. Bề mặt thân 93.392 tam giác, 216 pose. Khoảng hở nền 0,013 đơn vị, độ thay đổi chiều dài tâm lớn nhất 0,729%, khoảng cách nhỏ nhất theo vỏ bao không liền kề 0,111. Xem cận để rà mép caro, vân lưng và viền đầu. Phép đo vỏ bao lấy mẫu, chưa phải phép đo va chạm mọi tam giác. [Hình học Mơ](examples/corn-snake/out/geometry.json).
- Cam có thân 101.664 tam giác, không thấy cạnh biên hoặc cạnh phi đa tạp theo chỉ số thân. Đuôi quay tối đa 0,463 rad. Bản cuối thấy Cam đổi hướng rồi hạ xuống giữa các xúc tu. Môi trường vẫn ở cấp minh họa. [Hình học Cam](examples/clownfish/out/geometry.json).
- Lá có thân GLB 69.120 tam giác. Qua 144 pose, độ trôi lớn nhất của điểm cổ chân ở pha đứng là 2,22 × 10⁻¹⁶ đơn vị. Khoảng hở cổ chân với trụ xấp xỉ cành khoảng 0,0177 đơn vị. Đã xem tiếp xúc ngón trong ảnh cận. Phép đo không bao quát va chạm toàn bộ mesh. [Hình học Lá](examples/panther-chameleon/out/geometry.json).

Mỗi nhân vật có ba PNG giống nhau theo SHA-256 giữa render trực tiếp, tuần tự và song song. Đã giải mã đủ 216/144/144 frame H.264 và xem các mốc trích từ MP4. Tất cả có **Technical Pass**. Trạng thái mỹ thuật là **đã tự rà**, chờ Art Approval của người dùng. GLB bàn giao là pose tĩnh. Chuyển động nằm trong các module runtime.

## Tạo lại đầu ra

Chạy từ thư mục framework. Các tuỳ chọn browser giống nhau cho toàn bộ lượt so frame. Lá dùng `public` riêng để Remotion phát thân GLB cho composition.

```sh
npm ci
node examples/clownfish/check.mjs
node tools/render-evidence.mjs examples/clownfish/root.jsx ClownfishFilm examples/clownfish/out 0,67,143 --sheet=ClownfishSheet --film=pilot.mp4
npm run validate -- examples/clownfish/character.json

node examples/panther-chameleon/check.mjs
node tools/render-evidence.mjs examples/panther-chameleon/root.jsx ChameleonFilm examples/panther-chameleon/out 0,62,143 --sheet=ChameleonSheet --film=pilot.mp4 --public-dir=examples/panther-chameleon/public
npm run validate -- examples/panther-chameleon/character.json
```

Có thể chạy `npx remotion studio examples/panther-chameleon/root.jsx --public-dir=examples/panther-chameleon/public` để xem Lá. Thân GLB đã được lưu trong project. Dùng `blender --background --factory-startup --python examples/panther-chameleon/author-body.py` nếu cần dựng lại asset gốc. Nếu dựng lại GLB và byte xuất thay đổi, cập nhật SHA trong manifest sau khi kiểm ảnh và hình học của phiên bản mới.
