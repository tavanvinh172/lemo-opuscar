# Character Registry

Dùng `node tools/registry.mjs <tên-loài>` để tìm model và hành vi. [API production](API.md) có ví dụ theo loài.

| ID | Nhân vật | Revision production | Hành vi |
| --- | --- | --- | --- |
| `mo` | Mơ · Pantherophis guttatus | `mo-1.2` | `crawl`, `inspect`, `shelter` |
| `cam` | Cam · Amphiprion ocellaris | `cam-1.2` | `hover`, `swim`, `turn`, `shelter` |
| `la` | Lá · Furcifer pardalis | `la-1.2` | `observe`, `step-perch`, `settle`, `focus` |
| `kep` | Kẹp · vai bọ cạp hoàng đế | `kep-v3.1` | `Idle`, `Explore`, `Inspect`, `Walk`, `Retreat`, `Hide`, `Defensive`, `Feed` |

Model Mơ và Cam được tạo ở runtime. Thân GLB của Lá và hai mức polygon có từ Kẹp nằm cùng mã rig trong `runtime/characters/`. Các GLB pose tĩnh ở `examples/*/out/` phục vụ xem mẫu. Kẹp dùng model Grab3D và vật liệu B. Chi tiết nguồn và quyền sử dụng có trong [CREDITS](../../films/bo-cap-hoang-de/remotion-poc/CREDITS).

Hồ sơ lịch sử mô tả việc duyệt hướng mỹ thuật Mơ, Cam và Lá ở baseline 1.1 và vật liệu B của Kẹp V3. Xem [ghi nhận phạm vi](benchmark/v1.3/historical-art-records.json). Revision chuyển động hiện tại, phim mới và những tư thế phát sinh dùng bằng chứng riêng.
