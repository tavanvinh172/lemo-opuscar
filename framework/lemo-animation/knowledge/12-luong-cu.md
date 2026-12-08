# Thẻ 12 · Động vật lưỡng cư: phóng lưỡi và giữ mồi

## Vấn đề

Một loài phóng lưỡi bắt mồi phải giải được bốn việc trong một chuỗi liên tục: lưỡi xuất phát từ phía trước hàm dưới và lật ra ngoài, đầu lưỡi chạm đúng vị trí mồi ở nhịp chạm, mồi được giữ bằng một điểm neo trong suốt pha kéo, và bốn chi vẫn bám cành khi thân dồn về trước. Chuỗi phải là hàm thuần theo frame để tua chậm bằng frame phân số mà không đổi nhịp.

## API và module

| Nhu cầu | Dùng gì | Ở đâu |
| --- | --- | --- |
| Hình học lưỡi | `tongueProfile(pose)` → `{arc, radii}`; `tongueRadius` | `runtime/characters/tree-frog/model.mjs` |
| Mốc chi và đốm | `rear`, `front`, `feet`, `markings`, `sides`, `rearBones`, `frontBones`, `mirror` | `runtime/characters/tree-frog/model.mjs` |
| Xoay theo khớp | `rotateAbout`, `torsoPoint`, `headPoint`, `jawPoint`, `limbChain(pose, side)` | `runtime/characters/tree-frog/rig.mjs` |
| Chuỗi phóng | `frogStrike(frame)`, `strikeTiming`, `treeFrogBehaviors` | `runtime/characters/tree-frog/behaviors.mjs` |
| Giữ mồi | `heldAnchor(anchor, localPoint, {scale, rotation})`, `heldReaction(age, …)` | `runtime/interaction/held-anchor.mjs` |
| Bám cành | `twoBoneIK({root, target, upper, lower, pole})` → `{knee, end, reach, clamped}` | `runtime/interaction/ik.mjs` |
| Lớp màu | `treeFrogLooks`, `treeFrogPalette` | `runtime/characters/tree-frog/art-model.mjs` |
| Dựng | `TreeFrog({pose, look, rotation})`, `FrogTongue({pose})` | `runtime/characters/tree-frog/actor.jsx` |

`frogStrike` trả `root`, `tongueTip`, `flyPosition`, `flyRotation`, `showTongue`, `showFly`, `contact`, `x`, `y`, `footX`, `footY`, `gaze`, `throat`, `eyePress` và `art`. `footX`/`footY` là phần bù để bàn chân ở lại chỗ cũ khi thân dịch chuyển; `limbChain` giải IK từ thân tới đúng điểm đó.

## Ví dụ chạy được

- `runtime/characters/tree-frog/` — model, art profile, rig, behavior và actor của ếch cây đã đăng ký với revision `tree-frog-1.0`.
- `sampleCharacter('treeFrog', {behavior: 'strike', frame, fps, params: {look}})` rồi `RuntimeCharacter({sample})` là đường public để dựng; `Character('leafFly', …)` dựng mồi.
- Production Test 005: `films/ech-phong-luoi/` — sáu cảnh, ba cảnh tua chậm lấy mẫu frame phân số của cùng một hành vi. Phim nằm ngoài repo.

## Test bảo vệ

`tests/tree-frog.test.mjs`:

- frog strike holds the prey at the visible tongue pad through retraction
- frog strike preserves branch contacts and can be sampled out of order
- tree frog is registered with split model, art profile, rig and behavior revisions
- registered strike samples fractional frames and carries the art profile in the pose
- the stand behavior keeps the body planted for a model sheet
- limbs reach their planted contacts at every sampled pose

## Lỗi thường gặp

- **Đầu lưỡi nhô qua phía trên mõm lúc bật.** Gốc lưỡi phải là điểm ở phía trước hàm dưới (`jawPoint` của đầu hàm) và đường đi phải hạ thấp trước khi vươn tới mồi. Kiểm ở khung ngay sau nhịp phóng.
- **Chi bị kéo lệch khỏi cành.** Khi thân dồn quá xa, `twoBoneIK` kẹp ở `upper + lower` và bàn chân rời điểm bám. Đo bằng `contactMetrics` trên `end` đã đưa về tọa độ cảnh. Khe phải bằng 0 ở mọi khung.
- **Lưỡi quá ngắn sinh mặt thoái hóa.** Ống lưỡi dựng bằng `tubeMesh(arc, radii)`; đo `triangleAreas` ở mọi khung có lưỡi để chắc không có mặt hỏng hoặc dưới ngưỡng.
- **Tua chậm bằng cách đổi bảng nhịp.** Đổi nhịp làm đổi diễn xuất. Hãy giữ `strikeTiming` và lấy mẫu frame phân số; mỗi cảnh chỉ cần ánh xạ khung phim sang khung hành vi.
- **Chọn lớp màu trong phim.** Lớp màu đi theo pose (`params.look`), nên phim đổi được coat mà không đụng actor. Đừng copy actor vào thư mục phim.
- **Đo hình học từ hàm nội bộ.** Đo từ pose mà phim thực sự render qua cùng đường lấy mẫu public, nếu không thì số đo không nói gì về khung hình đã xuất.

## Nguồn và license

Kỹ thuật dựng, rig và chuỗi hành vi là **Lemo tự viết**; không chuyển giao mã từ repo ngoài. Mô tả sinh học của sự tiếp xúc và giữ mồi dựa trên:

- Noel, A. C. và cộng sự (2017), *Frog saliva and soft tongue: material properties and their role in prey capture* — https://hu.gatech.edu/wp-content/uploads/2017/02/Hu17-frog.pdf
- Kleinteich, T. và Gorb, S. N. (2015), *Frog tongue acts as muscle-powered adhesive tape* — https://pubmed.ncbi.nlm.nih.gov/26473054/

Bằng chứng trong repo gồm [test tiếp xúc](../tests/tree-frog.test.mjs), [hồ sơ đăng ký `tree-frog-1.0`](../runtime/characters/tree-frog/README.md) và [Production Test 005](../benchmark/v1.6/PRODUCTION-005.md).
