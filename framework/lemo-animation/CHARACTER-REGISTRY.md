# Character Registry

Dùng `node tools/registry.mjs <tên-loài>` để tìm model và hành vi. [API production](API.md) có ví dụ theo loài.

| ID | Nhân vật | Revision production | Hành vi |
| --- | --- | --- | --- |
| `mo` | Mơ · Pantherophis guttatus | `mo-1.2` | `crawl`, `inspect`, `shelter` |
| `cam` | Cam · Amphiprion ocellaris | `cam-1.2` | `hover`, `swim`, `turn`, `shelter` |
| `la` | Lá · Furcifer pardalis | `la-1.2` | `observe`, `step-perch`, `settle`, `focus` |
| `kep` | Kẹp · vai bọ cạp hoàng đế | `kep-v3.1` | `Idle`, `Explore`, `Inspect`, `Walk`, `Retreat`, `Hide`, `Defensive`, `Feed` |
| `archer` | Cung · Toxotes jaculatrix | `archer-1.0` | `glide`, `watch`, `brace`, `shoot`, `intercept`, `recover` |
| `leafFly` | Ruồi Lá · Diptera morphotype | `leaf-fly-1.0` | `perch`, `alert`, `flutter`, `tumble`, `float` |
| `treeFrog` | Ếch cây · Anura morphotype | `tree-frog-1.0` | `strike`, `stand` |
| `boi` | Bói · Alcedo atthis | `boi-1.2` | `perch`, `bob`, `dive`, `hover`, `fly`, `beat`, `swallow` |

Model Mơ và Cam được tạo ở runtime. Thân GLB của Lá và hai mức polygon có từ Kẹp nằm cùng mã rig trong `runtime/characters/`. Các GLB pose tĩnh ở `examples/*/out/` phục vụ xem mẫu. Kẹp dùng model Grab3D và vật liệu B. Chi tiết nguồn và quyền sử dụng có trong [CREDITS](../../films/bo-cap-hoang-de/remotion-poc/CREDITS).

Hồ sơ lịch sử mô tả việc duyệt hướng mỹ thuật Mơ, Cam và Lá ở baseline 1.1 và vật liệu B của Kẹp V3. Xem [ghi nhận phạm vi](benchmark/v1.3/historical-art-records.json). Revision chuyển động hiện tại, phim mới và những tư thế phát sinh dùng bằng chứng riêng.

Cung và Ruồi Lá là asset nguyên gốc v1.4. [Hồ sơ tạo hình](../../films/ca-cung-thu/DESIGN.md) · [Bảng character showcase](benchmark/v1.4/characters.jpg).

Bói là asset nguyên gốc v1.5: sọ – mỏ – cổ dựng bằng SDF, thân/cánh/đuôi/chân bằng tham số, 40.812 tam giác. `boi-1.1` thêm `fly`, `beat`, `swallow` và tính liền mạch ở ranh giới hành vi (chân rời cành khi lao, bám lại khi đáp); `boi-1.2` thêm `gaze`, góc cộng của đầu cho tư thế mỏ chúc xuống và ngắm mồi. `dive` và `hover` không truyền `perch`, và mọi hành vi không truyền `gaze`, cho pose y hệt `boi-1.0`. Chưa dùng trong phim nào và chưa có Human Art Approval. [Bằng chứng đo](benchmark/v1.5/poc/12-rig/PROOF.md) · [Ví dụ](examples/v1.5/kingfisher.jsx). `tools/registry.mjs` tra thêm theo `aliases` trong `revisions.json`, nên `bói cá` và `kingfisher` cũng ra `boi`; các nhân vật cũ chưa có `aliases`.

Ếch cây là asset nguyên gốc v1.6 cho Production Test 005: model, art profile, rig và behavior tách thành bốn module, ba phối màu `moss`, `lime`, `jade` chọn qua `params.look`. `strike` là hàm thuần theo frame và liên tục, nên frame phân số cho phép tua chậm. Bằng chứng đăng ký: 12 mốc 1080 × 1920 của checkpoint r4 trùng SHA-256 sau khi tách module và chuyển sang public API. [Test](tests/tree-frog.test.mjs) · [Bảng nhân vật và môi trường của phim 005](../../films/ech-phong-luoi/README.md).

Mơ Hồng quế B02 là art revision dành cho [Production 006 r02](../../films/ran-ngo-lot-xac/README.md), dựa trên runtime mo-1.2. Đầu/mắt, vật liệu trước lột và quỹ đạo tiếp xúc có [phép đo của phim](../../films/ran-ngo-lot-xac/TECHNICAL-QA-R02.md). Cài đặt theo phim nằm cạnh nguồn sản xuất. [Thẻ 13](knowledge/13-ran-ngo.md).

Betta vây ngắn (`betta-1.0`, *Betta splendens*) có thân dạng tiết diện, vây khép lưới hai mặt, lắc từ thân đến đuôi và hai hành vi `hover` / `swim`. [Runtime](runtime/characters/betta/README.md) · [Production Test 007](benchmark/v1.6/PRODUCTION-007.md).
