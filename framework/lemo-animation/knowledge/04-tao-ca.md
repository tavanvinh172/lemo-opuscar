# Thẻ 04 · Tạo cá

## Vấn đề

Cá cần thân – đuôi – vây chuyển động đồng bộ, mắt và mỏ hướng về mục tiêu, và một điểm miệng chính xác để tia nước hoặc đạo cụ bám theo. Nếu phim tự tính vị trí miệng bằng công thức riêng, nó sẽ lệch khỏi model khi đổi pitch hoặc yaw.

## API và module

| Nhu cầu | Dùng gì | Ở đâu |
| --- | --- | --- |
| Cá cung | `archer`: `glide`, `watch`, `brace`, `shoot`, `intercept`, `recover` | `runtime/characters/archerfish/behaviors.mjs` |
| Tham số cá cung | `clock`, `position`, `from`, `to`, `target`, `aim`, `effort`, `jet`, `transition`, `pitch`, `startPitch`, `jaw`, `yaw` | như trên |
| Landmark cá cung | `mouth`, `eyeLeft`, `eyeRight`, `head`, `body`, `tailBase`, `tailTip`, `pectoralLeft`, `pectoralRight`, `dorsal`, `anal` | `runtime/characters/archerfish/` |
| Cá hề | `cam`: `hover`, `swim`, `turn`, `shelter`; `coordination: 'coupled'` cho bản đồng bộ thân, đuôi, vây | `runtime/characters/clownfish/behaviors.mjs` |
| Dùng từ phim | `Character`, `sampleCharacter`, `getCharacter(id).landmarks`, `archerLandmarks` | `runtime/index.jsx` |

## Ví dụ chạy được

- [examples/v1.4/characters.jsx](../examples/v1.4/characters.jsx) — `CharactersShowcase`: cá cung ở hành vi `watch` nhìn một mục tiêu, cạnh ruồi lá ở hành vi `alert`.
- Phim 003: `films/ca-cung-thu/timeline.mjs` (`choreography`, `jetPoint`, `scene`) và `films/ca-cung-thu/root.jsx`. Phim nằm ngoài repo nên không có trong bản clone.

## Test bảo vệ

`tests/behavior.test.mjs`:

- Cam preserves legacy phases and offers coordinated fin and body motion

`tests/interaction.test.mjs`:

- archer exposes a stable landmark vocabulary in body space
- landmark transform reproduces production mouth math without drift
- catalog samples include landmarks only where the rig exposes them

## Lỗi thường gặp

- **Tự tính vị trí miệng.** Dùng landmark `mouth` hoặc `archerMouth`; test giữ parity với công thức của phim 003.
- **Mong cá nhìn mục tiêu khi không truyền `target`.** Khi thiếu `target`, pitch về 0,36 và `gaze` bằng 0. `gaze` chỉ bật cho `watch`, `brace`, `shoot` và tỉ lệ với `aim · transition`.
- **Pitch vượt giới hạn.** Hướng nhìn bị kẹp trong khoảng −0,32 … 0,95 rad.
- **Chỉnh `jaw` trong khi dùng `jet`.** Ở hành vi `shoot`, `jet` điều khiển cả độ mở miệng và nhịp thở; truyền `jet` từ timeline thay vì tự đặt `jaw`.
- **Pha vây nhảy giữa hai cue.** Truyền `clock` từ scene để pha nối liền.
- **Hỏi landmark không có.** Tên chưa khai báo trả `undefined`; không tự bịa điểm.
- **Cá hề thiếu đồng bộ thân – đuôi – vây.** Dùng `coordination: 'coupled'`; bỏ thì giữ pha cũ.

## Nguồn và license

Hành vi cá, landmark và mặt tương tác là **Lemo tự viết** từ v1.3/v1.4; không có chuyển giao từ repo ngoài. Landmark được tách thành API công khai ở v1.5 và đo parity với phim 003 trong [PoC 01](../benchmark/v1.5/poc/01-landmarks/PROOF.md).

Kiểm lại 2026-12-07: `runtime/index.jsx` đổi khi đăng ký ếch cây. Kỹ thuật của thẻ không đổi; `npm test` đạt 95/95.
