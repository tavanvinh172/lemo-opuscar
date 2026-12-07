# Ếch cây · `treeFrog`

Morphotype ếch cây không gán loài, dùng cho bài toán phóng lưỡi bắt mồi. Đăng ký trong Character Registry với revision `tree-frog-1.0`.

| Phần | File | Revision |
| --- | --- | --- |
| Model | `model.mjs` | `tree-frog-model-1.0` |
| Art profile | `art-model.mjs` | `tree-frog-model-1.0` |
| Rig | `rig.mjs` | `tree-frog-rig-1.0` |
| Behavior | `behaviors.mjs` | `tree-frog-motion-1.0` |
| Actor | `actor.jsx` | — |

`TreeFrog({pose, look, rotation})` dựng thân, chi và lưỡi. `FrogTongue({pose})` dựng ống và đầu lưỡi trong tọa độ cảnh. `look` ưu tiên tham số trực tiếp, sau đó `pose.art`, cuối cùng `moss`.

Hai hành vi qua public API:

- `strike` — `sampleCharacter('treeFrog', {behavior: 'strike', frame, fps, params: {look}})`. Pose là hàm thuần theo frame và liên tục, nên frame phân số cho phép tua chậm mà không đổi nhịp. Trả `root`, `tongueTip`, `flyPosition`, `flyRotation`, `showTongue`, `showFly`, `contact`.
- `stand` — pose trình bày trên mặt phẳng cho bảng nhân vật, không lưỡi, không ruồi.

`strikeTiming` là bảng nhịp ở 24 fps của chính hành vi: `anticipate 42, open 60, launch 64, contact 67, retract 68, enter 72, close 75, recover 104`.

`flyGrip` là landmark trên ruồi; `heldAnchor` giữ landmark đó trùng đầu lưỡi trong suốt pha kéo. Các mốc chân là proxy trên cành. Chưa có rig lưỡng cư đa loài. [Test tiếp xúc và đăng ký](../../../tests/tree-frog.test.mjs) · [Production Test 005](../../../benchmark/v1.6/PRODUCTION-005.md).
