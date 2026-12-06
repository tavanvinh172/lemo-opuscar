# Thẻ 02 · Chân khớp và IK

## Vấn đề

Chân phải chạm đúng một điểm đã cho (cành, đất, mép vật) và giữ nguyên điểm đó trong khi thân chuyển động. Ngón phải cuộn quanh vật thay vì xuyên qua. Nếu giải bằng góc cố định, chân sẽ trượt hoặc lơ lửng khi thân nhấp nhô hoặc khi cành nghiêng.

## API và module

| Nhu cầu | Dùng gì | Ở đâu |
| --- | --- | --- |
| Giải khớp hai xương | `twoBoneIK({root,target,upper,lower,pole})` → `{root,knee,end,reach,clamped,upperAngle,lowerAngle}` | `runtime/interaction/ik.mjs` |
| Cuộn ngón | `curlChain({root,direction,lengths,curl,axis})` → `{points,tip,heading}` | `runtime/interaction/ik.mjs` |
| Dùng trong model chim | `legSolution`, `legMeshes` | `runtime/characters/kingfisher/model.mjs` |
| Dùng trong model bốn chân | bộ giải chân riêng của Lá | `runtime/characters/panther-chameleon/` |

Cả hai hàm là hàm thuần, không giữ state, tính lại theo từng frame. `pole` là hướng của gối và được chiếu vuông góc với trục `root → target`.

## Ví dụ chạy được

- [examples/v1.5/kingfisher.jsx](../examples/v1.5/kingfisher.jsx) — `perch` và `bob` giữ hai bàn chân đứng yên trên cành trong khi thân nhấp nhô; `dive` thu chân vào bụng.
- [tests/multiple-actors.jsx](../tests/multiple-actors.jsx) — hai actor Lá đứng trên cùng một cành nghiêng, render qua `tools/regression-render.mjs`.

## Test bảo vệ

`tests/interaction.test.mjs`:

- two-bone IK lands on reachable targets and respects the pole
- curl chain bends toes without changing segment lengths
- IK sweep stays continuous across a branch and both travel directions

`tests/kingfisher.test.mjs`:

- Bói stands along the perch axis and keeps its feet planted while the body moves
- Bói tucks its feet in the air instead of gripping
- Bói leaves the perch and regrips it without a jump between cues
- Bói beats the fish against the perch and swallows it head first

## Lỗi thường gặp

- **Target ngoài tầm với.** Hàm kẹp và trả `clamped: true`; `end` không trùng `target`. Kiểm `clamped` thay vì giả định chân luôn tới được.
- **`pole` trùng với trục `root → target`.** Sau khi chiếu vuông góc, hướng gối không xác định và dáng chân gãy. Chọn pole khác trục.
- **Đặt bàn chân không theo trục cành.** Bói đứng dọc `perchAxis` với khoảng cách 0,23 đơn vị, ngón vắt ngang cành. Đổi `perchAxis` thì phải dựng lại cành theo cùng trục.
- **Dùng pose đậu cho cảnh bay.** Khi lao hoặc hover, chân phải thu vào bụng; giữ pose bám sẽ làm ngón xuyên cành.
- **Kỳ vọng IK sửa được hình học sai.** Nếu bán kính cành khác bán kính mà model giả định, chân vẫn lơ lửng hoặc chìm. Xem [Thẻ 06](06-canh.md).
- **Kỳ vọng IK giữ được bàn chân khi thân nghiêng quá tầm chân.** Chân Bói chỉ với được 0,29 đơn vị. Khi pose kéo hông ra xa hơn thế, `settle` trong `kingfisher/behaviors.mjs` dời thân về phía bàn chân trước khi giải IK, nên bàn chân không trượt mà thân hạ xuống.

## Nguồn và license

| Kỹ thuật | Nguồn | License | Trạng thái |
| --- | --- | --- | --- |
| Femur + two-bone + toe curl (A05) | threejs-procedural-animals, `c95ae493` | MIT | Reimplement; PoC 02 và PoC 12 đạt |
| Phân rã chuỗi và xoay gốc (A06) | threejs-procedural-spider, `763f814a` | MIT | Adapt; **chưa có PoC**, chưa viết thẻ con |
| FABRIK chuỗi cổ (A09) | ossos, `d1325d87` | MIT | Reference; chưa làm |

Số đo: PoC 02 — 2.880 lời giải, sai số 1,78e-16. PoC 12 — 0 lời giải bị kẹp trên hai trục cành, sai số bàn chân ~6e-17, chân đứng yên 48 frame. Bằng chứng: [PoC 02](../benchmark/v1.5/poc/02-ik/PROOF.md), [PoC 12](../benchmark/v1.5/poc/12-rig/PROOF.md).
