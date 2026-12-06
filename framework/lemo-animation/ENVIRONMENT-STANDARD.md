# Environment Production Standard v1.0

Môi trường chịu cùng vòng xem cỡ xuất với nhân vật. Mỗi set phải có mục đích câu chuyện, đường hành động và vùng tiếp xúc đã xác định. Cảnh có sinh vật và cảnh không có sinh vật cùng được kiểm ở một góc toàn và một cỡ cận liên quan đến nội dung.

| Phần | Yêu cầu pass nội bộ | Bằng chứng |
| --- | --- | --- |
| Địa hình | Có biến thiên chiều cao đúng ngữ cảnh, đọc được hướng nền. Chân, đá và đạo cụ có mép tiếp xúc. | Ảnh góc thấp và hàm cao độ hoặc số đo contact tại điểm hành động. |
| Cây và sinh vật nền | Dáng lá, cụm và tỷ lệ hợp lý. Thay nhịp mật độ theo chiều sâu. Nếu sinh vật có hành vi riêng, áp dụng rubric nhân vật phụ. | Ảnh toàn và cận cùng actor hoặc vật chuẩn kích thước. |
| Đạo cụ | Anchor, trục, định hướng và kích thước gắn với hành động. Xác định bề mặt rắn và vùng mềm có thể tiếp xúc. | Snapshot ở trước, trong và sau tương tác. Số liệu va chạm có phạm vi. |
| Vật liệu | Biến thiên màu và mức chi tiết phù hợp actor. Bề mặt gần có nét đủ đọc, bề mặt xa giảm tương phản. | Crop cỡ xuất và so với Art Style Bible. |
| Ánh sáng | Phân biệt tiền, trung và hậu cảnh. Bóng đổ củng cố bám nền. Highlight và sương giữ ưu tiên chủ thể. | Khung chung môi trường và nhân vật, khung ở góc máy khó nhất. |
| Bố cục | Đường hành động và đạo cụ đọc được trước khi chú thích. Chi tiết hậu cảnh hỗ trợ hướng nhìn. | Khung tắt chữ ở thời điểm cần giải thích. |

## Thư viện

| Set | Điểm tham chiếu và vật liệu | Bằng chứng hiện có |
| --- | --- | --- |
| `cork-terrarium` | Nền đất uốn thấp, vỏ bần, đĩa nước, thành kính | Cảnh toàn cùng Mơ |
| `reef-shallows` | Cát, sương nước, thực vật, đá và hải quỳ có phản ứng | Cảnh toàn cùng Cam và sáu shot của phim thử |
| `tropical-perch` | Nền rừng, lớp thân cây và cành có điểm bám đúng với Lá | Cảnh toàn cùng pose bước của Lá |
| `sunlit-meadow` | Địa hình lượn, cụm cỏ, lá và đá | Cảnh toàn của set, chưa có nhân vật tương tác |

[Bảng môi trường](benchmark/environments/library.png) là mẫu đánh giá nội bộ. Bốn preset dùng các quyết định vật liệu, ánh sáng và bố cục của VT. Rạn nông có thêm vòng kiểm cận trong phim. Ba preset còn lại là baseline sử dụng thử. Khi vào phim mới, kiểm lại góc cận, mức chi tiết và điểm tiếp xúc của cảnh đó.

`getEnvironment(id)` trả về palette nền, fog, giới hạn, hàm cao độ và anchors. Dùng `Environment` với `frame/fps` để trang trí chuyển động xác định theo frame. Phim có thể truyền độ phản ứng của đạo cụ và bóng kể chuyện. `environmentLight(id)` cung cấp profile đèn cho canvas. Anchor dùng đơn vị cảnh và giữ ổn định trong cùng một revision. Thiết lập camera nằm ở scene.

## Asset rời và bố cục v1.3

Asset có revision, thuộc tính cấu hình và điểm tương tác trong `environmentAssets`. Scene có thể dùng preset với `options` hoặc đặt từng `Terrain`, `Rock`, `Branch`, `Shelter`, `Plant`, `Coral`, `Anemone` và hiệu ứng nước. Mỗi preset chọn profile ánh sáng riêng. Cùng một `createBranch` đưa điểm trên cành tới rig, QA hình học và mesh hiển thị.

Rừng nhiệt đới của Production Test 002 dùng cành cong có vân, seed đá riêng và hai lớp lá sau chủ thể. Các giá trị bố cục thuộc phim. [Hợp đồng tham số](API.md#cảnh-môi-trường-và-định-dạng) · [Bảng duyệt phim](../../films/la-hai-huong/out/shot-review.jpg).

## Set production v1.4

|`id`|Tiền, trung và hậu cảnh|Điểm hành động|
|---|---|---|
| reef-garden | Đá sát máy, đá san hô mềm và hải quỳ ở giữa, tầng đá lớn xa trong màu sương. | Center hải quỳ và hình dạng mặt đá. |
| canopy-ravine | Lá gần khung, cành chính và cây dưới tán, các thân xa nhạt dần. | Arc của cành thiết lập từ Branch API. |
| terrarium-studio | Mép bể, đất/bát/hang, cửa sổ và cây ngoài bể. | Mouth của hang, lòng bát, hàm cao độ. |
| mangrove-tide | Rễ gần, tán và mặt nước trên, nền và rễ dưới nước. | Cao độ mặt nước, cành mồi và vùng tránh rễ/đá. |
| indoor-studio | Cạnh tủ và đạo cụ giữa, cửa sổ/ánh sáng phía sau. | Anchor tủ và nguồn sáng. |

Lá, cỏ hoặc cây nước dùng Foliage với hình cong và gân trên lưới. Nhánh nhỏ, xúc tu, san hô mềm và hạt nước có pha theo thời gian cục bộ và seed. Thu nhỏ nền hoặc giảm vân nếu action bị cạnh tranh. Chốt wide, medium, macro và camera move trước khi giao. [Showcase và trước/sau](benchmark/v1.4/README.md).
