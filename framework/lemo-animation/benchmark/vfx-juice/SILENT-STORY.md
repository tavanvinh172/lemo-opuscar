# Silent Story Test · A/B trên clip thật 1×

Mục tiêu: kiểm tra một nhịp có còn đọc được hành động, contact và kết quả khi **không có chữ, không có tiếng**. Bài test chạy trên **clip 1× đúng nhịp của phim koi**, không phải một ảnh peak: A và B dùng cùng scene, cùng rig, cùng camera và cùng timing; B thêm lớp recipe.

## Clip dùng để kiểm

Mỗi clip có bản `Silent` (không caption, không track tiếng) trong `films/ca-koi-ra-be/out/vfx-shorts/`:

| Case | A | B |
| --- | --- | --- |
| B01 · thả ba koi | `B01ASilent.mp4` | `B01BSilent.mp4` |
| B02 · cá lớn, bể chật | `B02ASilent.mp4` | `B02BSilent.mp4` |
| B03 · nhảy chạm nước | `B03ASilent.mp4` | `B03BSilent.mp4` |
| B04 · đào ao | `B04ASilent.mp4` | `B04BSilent.mp4` |
| B05 · lắp lọc | `B05ASilent.mp4` | `B05BSilent.mp4` |
| B06 · thả cá, payoff | `B06ASilent.mp4` | `B06BSilent.mp4` |

## Cách dựng lại

```sh
cd framework/lemo-animation
for c in B03ASilent B03BSilent; do
  node node_modules/@remotion/cli/remotion-cli.js render \
    ../../films/ca-koi-ra-be/vfx-shorts/root.jsx $c \
    ../../films/ca-koi-ra-be/out/vfx-shorts/$c.mp4 \
    --gl=angle --concurrency=1 \
    --browser-executable=node_modules/.remotion/chrome-headless-shell/mac-arm64/chrome-headless-shell-mac-arm64/chrome-headless-shell
done
```

`Silent` chỉ bỏ `CaptionCue`; scene, VFX, camera và thời lượng giữ nguyên. Xem liên tục 1×, không tua từng frame, rồi trả lời: không có chữ thì có biết cái gì vừa chạm, cái gì vừa xong không?

## Kết quả đọc hình

| Case | A · scene | B · scene + recipe | Kết luận |
| --- | --- | --- | --- |
| B01 · thả ba con cá | Ba con cá rơi, không có mốc mặt nước | Splash/ripple tại từng điểm chạm, bubble sau contact | Đọc được thứ tự thả dù không có chữ |
| B02 · lớn lên | Cá bơi, không có dấu hiệu thời gian | Vòng thời gian + sparkle quanh cá | Hiểu có thay đổi theo thời gian; “chật bể” vẫn do hình cá và bể kể |
| B03 · nhảy chạm nước | Cá lao vào mặt nước, splash 3D có sẵn | Trail ở pha tiếp cận, camera punch/shake ở contact, bubble ở pha lắng | **Qua rõ**: contact và pha hành động đọc được khi tắt chữ/tiếng |
| B04 · đào ao | Xẻng chạm đất, không có phản ứng bụi | Impact + bụi tại lưỡi xẻng ở ba nhịp đào | Contact với đất đọc được; xẻng nằm trong khung ở cỡ 1080×1920 |
| B05 · lắp lọc | Thiết bị đứng yên, không có dấu hiệu hoàn tất | Checkmark + sparkle trên nắp lọc | Hiểu “xong”; thiết bị là vật thể thật, không phải icon trôi |
| B06 · thả cá payoff | Cá bơi vào ao, không có mốc nước | Gợn + bubble tại ba điểm thả, checkmark ở payoff | **Qua rõ**: payoff có contact nước dù không có chữ |

## Kết luận

- B không che hành động chính trong các clip đã xem; caption không tham gia bài test này.
- Các nhịp có contact vật lý (B01, B03, B04, B06) là nơi VFX tạo khác biệt rõ nhất khi tắt chữ/tiếng.
- B02 và B05 là nhịp thông tin; đọc được nhưng phụ thuộc chuyển động và bối cảnh thiết bị nhiều hơn contact.
- Test này không thay Human Art Approval và không chứng minh gu thẩm mỹ. Nó chỉ chứng minh tín hiệu thị giác không phụ thuộc lời dẫn.
