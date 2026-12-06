# Character Registry

Mơ, Cam và Lá có Human Art Approval cho phạm vi **hướng mỹ thuật baseline** theo quyết định của Vincent. Từng baseline giữ Technical Pass và bản tự rà riêng. Hồ sơ phim có quyết định mỹ thuật riêng cho revision xuất.

| ID | Baseline | Hành vi điều khiển được | Tài sản xem tĩnh |
| --- | --- | --- | --- |
| `mo` | `mo-1.1` | `crawl`, `inspect`, `shelter`, `pilot` | [Mơ GLB](examples/corn-snake/out/mo-ran-ngo.glb) |
| `cam` | `cam-1.1` | `hover`, `swim`, `turn`, `shelter`, `pilot` | [Cam GLB](examples/clownfish/out/cam.glb) |
| `la` | `la-1.1` | `observe`, `step-perch`, `settle`, `pilot` | [Lá GLB](examples/panther-chameleon/out/la.glb) |

GLB trong bảng là pose tĩnh. Thành phần R3F trong registry là asset hoạt động, gồm logic tạo pose, vật liệu và geometry. Thành phần của Lá nạp GLB thân từ bundle và thêm chân, mắt, đuôi ở runtime. Path đến mesh thân của Lá được giải quyết khi bundle. Một khung đại diện của mỗi pilot khớp SHA-256 với render baseline sau khi chuyển sang registry. [Đối chiếu SHA](benchmark/environments/registry-baseline.json).

```jsx
import {Character, sampleCharacter} from './runtime/characters/registry.jsx';

<Character id="cam" behavior="turn" frame={frame} fps={24}
  progress={turnProgress} position={[x, y, z]} />

const sample = sampleCharacter('cam', {behavior: 'turn', frame, fps: 24, progress: turnProgress});
```

`Character` là phần tử 3D dùng bên trong R3F. `position`, `rotation` và `scale` đặt cả nhân vật trong không gian của cảnh. `frame` là thời điểm do caller truyền, mặc định 0. Dùng frame cục bộ hoặc `progress` từ 0 đến 1 khi bắt đầu một đoạn hành vi có điểm đầu/cuối. Với Cam, `progress` điều khiển góc xoay nội tại của `turn`. Các chuyển động vây nhận pha từ `frame/fps`. Đường bơi và vị trí đạo cụ thuộc scene. Với Mơ và Lá, các đoạn có sẵn lấy pose trên spline hoặc cành của baseline, nên đổi behavior tại pose nối phù hợp và đặt môi trường theo điểm bám của rig. `pilot` phát pose gốc để đối chiếu.

`getCharacter(id)` cung cấp baseline, chế độ tài sản và các hành vi. `sampleCharacter` dùng được trong Node để kiểm hình học hoặc thiết kế shot. `RuntimeCharacter` vẽ sample đã tính. Mã tiêu thụ chỉ cần registry và cấu hình cảnh. Khi đưa thêm loài vào, đăng ký metadata, chuyển động và component tương ứng, rồi thêm ảnh đối chiếu của baseline.
