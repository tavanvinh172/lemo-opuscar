from pathlib import Path
from sys import argv

from PIL import Image, ImageDraw, ImageFont


out = Path(argv[1]) if len(argv) > 1 else Path("out/r01")
font_dir = Path("/System/Library/Fonts/Supplemental")
try:
    body = ImageFont.truetype(str(font_dir / "Arial.ttf"), 20)
    label = ImageFont.truetype(str(font_dir / "Arial Bold.ttf"), 25)
    title = ImageFont.truetype(str(font_dir / "Georgia Bold.ttf"), 47)
except OSError:
    body = ImageFont.truetype("DejaVuSans.ttf", 20)
    label = ImageFont.truetype("DejaVuSans-Bold.ttf", 25)
    title = ImageFont.truetype("DejaVuSerif-Bold.ttf", 47)

beats = [
    ("00–04 giây", "Đôi mắt màu sương", "Macro mắt. Bóng tay tới gần, Mơ rụt đầu."),
    ("04–12 giây", "Nắp bể", "Máy theo Mơ tới mép. Cắt vào ngàm khóa."),
    ("12–23 giây", "Hai đầu nhiệt độ", "Ban đêm. Cắt từ bể sang đầu dò và nhiệt kế."),
    ("23–32 giây", "Nước sạch", "Máy ngang mép bát. Mõm hạ, gợn nước lan."),
    ("32–43 giây", "Có chỗ trốn", "Từ trên xuống. Mơ thu thân cạnh cửa hang."),
    ("43–53 giây", "Luồn dưới nền", "Cận mõm. Mảnh nền xô nhẹ khi thân đi qua."),
    ("53–65 giây", "Leo lên", "Máy ngang cành. Đầu dò đường, thân khóa vòng."),
    ("65–76 giây", "Vài tuần sau", "Mắt xanh đục, màu xỉn. Mơ rút lui khỏi sáng."),
    ("76–85 giây", "Cổ uốn chữ S", "Bóng tay dừng. Cutaway minh họa vảy mắt và dịch."),
    ("85–99 giây", "Da cũ lộn ra", "Cận gờ da, rồi mở khung để thấy ống da ở lại."),
    ("99–107 giây", "Chiếc bể hoàn thiện", "Lùi máy, rồi cắt về mắt trong để nối vòng lặp."),
]


def wrap(text, draw, font, width):
    lines, current = [], ""
    for word in text.split():
        candidate = (current + " " + word).strip()
        if current and draw.textlength(candidate, font=font) > width:
            lines.append(current)
            current = word
        else:
            current = candidate
    return lines + [current]


for page, offset in enumerate([0, 6], 1):
    canvas = Image.new("RGB", (1770, 1330), "#eee6d5")
    draw = ImageDraw.Draw(canvas)
    draw.text((40, 29), "Đôi mắt màu sương", font=title, fill="#30453d")
    draw.text((43, 91), f"STORYBOARD  /  R01  /  {page} TRÊN 2  ·  Khung bố trí cho bản dựng 107 giây", font=body, fill="#465950")
    for i, (time, name, note) in enumerate(beats[offset:offset + 6]):
        x = 42 + (i % 3) * 572
        y = 140 + (i // 3) * 572
        picture = Image.open(out / f"shot-{offset + i + 1:02d}.png").convert("RGB")
        canvas.paste(picture.resize((285, 507), Image.Resampling.LANCZOS), (x, y))
        draw.line((x + 308, y + 5, x + 536, y + 5), fill="#9b8a69", width=2)
        draw.text((x + 308, y + 21), time, font=body, fill="#815139")
        for j, line in enumerate(wrap(name, draw, label, 231)):
            draw.text((x + 308, y + 54 + j * 28), line, font=label, fill="#30453d")
        for j, line in enumerate(wrap(note, draw, body, 225)):
            draw.text((x + 308, y + 126 + j * 27), line, font=body, fill="#465950")
    draw.text((43, 1280), "Thời điểm lời dẫn và chuyển động của các cảnh ngoài clip thử sẽ được dựng sau duyệt.", font=body, fill="#465950")
    canvas.save(out / f"storyboard-{page}.jpg", quality=92, optimize=True)
