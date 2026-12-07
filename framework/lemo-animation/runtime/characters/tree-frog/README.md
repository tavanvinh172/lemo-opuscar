# Ếch cây · ứng viên kỹ thuật cho Production Test 005

Mẫu ếch cây cách điệu để xem duyệt. `TreeFrog` nhận pose, phối màu và góc xoay. `FrogTongue` dựng ống và đầu lưỡi theo scene coordinates. `frogStrike(frame)` trả pose chân, hàm, đầu lưỡi và ruồi theo thời gian của checkpoint. Hai component có thể dùng cùng subtree khi dựng Remotion.

`frogStrike` dùng landmark trên ruồi với `heldAnchor` và giữ gốc lưỡi ở hàm dưới. Thời điểm, chiều dài lưỡi và target hiện phụ thuộc vào bố cục r1. Các mốc chân là proxy trên cành của phim. Chưa có rig lưỡng cư đa loài hoặc Human Art Approval. [Test tiếp xúc và seek](../../../tests/tree-frog.test.mjs) · [Production Test 005](../../../benchmark/v1.6/PRODUCTION-005.md).
