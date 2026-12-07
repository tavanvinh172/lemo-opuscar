# Thẻ 06 · Cành vừa là hình vừa là mặt tương tác

## Vấn đề

Rig bám cành cần biết tâm, bán kính, tiếp tuyến và mặt phẳng trụ tại một điểm trên cành. Nếu hình cành và mặt tương tác là hai thứ riêng, chân sẽ lơ lửng hoặc chìm khi đổi độ cong, độ nghiêng hay bán kính.

## API và module

| Nhu cầu | Dùng gì | Ở đâu |
| --- | --- | --- |
| Mặt tương tác | `createBranch({points,radius,up})` → `{curve,length,radius,at(distance)}` | `runtime/environments/branch.mjs` |
| Điểm trên cành | `surface.at(distance)` → `{center,forward,normal,side,orientation}` | như trên |
| Hình cành | `Branch({surface,color,detail,bark})` | `runtime/environments/assets/branch.jsx` |
| Thân mảnh | `Stem({points,radius,color})` | như trên |
| Gỗ trong môi trường | `OrganicWood` (centerline + tiết diện bán kính) | `runtime/environments/production/` |

Mặc định: `radius` 0,155, `up` `[0,1,0]`, `Branch` `color` `#977052`, `detail` 72, `bark` true.

## Ví dụ chạy được

- [examples/v1.5/kingfisher.jsx](../examples/v1.5/kingfisher.jsx) — cành dựng từ bàn chân mà hành vi trả về, truyền `color="#b88c62"`.
- [tests/multiple-actors.jsx](../tests/multiple-actors.jsx) — một `surface` dùng cho cả `Branch` và hai actor Lá.
- Mẫu trong [API.md § Nhân vật và mặt tương tác](../API.md).

## Test bảo vệ

`tests/interaction.test.mjs`:

- IK sweep stays continuous across a branch and both travel directions

`tests/behavior.test.mjs`:

- Lá plants feet on a scene-defined tilted branch with bounded reach

`tests/v1.4.test.mjs`:

- organic meshes keep area and normals at tapered and oriented shapes

## Lỗi thường gặp

- **`up` song song với tiếp tuyến.** Hàm ném lỗi `Branch tangent and up vector must differ`.
- **Đầu vào không hữu hạn hoặc thiếu điểm.** Cần ít nhất hai điểm, `radius` dương, mọi tọa độ hữu hạn.
- **Bán kính hình khác bán kính mà rig giả định.** Chân lơ lửng hoặc chìm dù IK đúng. Giữ một `surface` cho cả hình và rig.
- **Cành render gần như đen.** Màu mặc định `#977052` nhân với vệt vỏ 0,55 dưới cel shading thành thanh tối. Truyền màu sáng hơn, hoặc `bark={false}` khi cần màu phẳng.
- **Số tam giác tăng khi tăng `detail`.** `detail` và `radius` quyết định chi phí; giảm `detail` cho cành xa.
- **Render trên ổ ngoài sinh file `._*` (AppleDouble).** Xóa trước khi bàn giao: `find <thư mục> -name "._*" -delete`.

## Nguồn và license

`createBranch`, `Branch` và `Stem` là **Lemo tự viết**; không có chuyển giao từ repo ngoài. Kỹ thuật IK dùng chung nằm ở [Thẻ 02](02-chan-khop-ik.md).

Kiểm lại 2026-12-07: `tests/behavior.test.mjs` đổi khi đăng ký ếch cây (thêm `treeFrog` vào danh sách catalog). Kỹ thuật của thẻ không đổi; `npm test` đạt 95/95.
