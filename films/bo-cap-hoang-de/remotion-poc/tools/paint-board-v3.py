"""Assemble the three identical-view Remotion renders into a review board."""
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

out = Path(__file__).resolve().parents[1] / "out" / "duyet-hinh-v3"
fonts = Path("/System/Library/Fonts/Supplemental")
def font(size, bold=False):
    return ImageFont.truetype(str(fonts / ("Arial Bold.ttf" if bold else "Arial.ttf")), size)

board = Image.new("RGB", (2040, 756), "#f8f5eb")
draw = ImageDraw.Draw(board)
draw.text((48, 32), "Kẹp V3  /  So sánh vật liệu", font=font(48, True), fill="#212a38")
draw.text((51, 97), "Cùng GLB, góc 3/4, ánh sáng và viền. Chỉ thay đổi vật liệu.",
          font=font(25), fill="#52616d")
options = [
    ("a", "A · Mực hai tông", "Hai mảng lớn, bóng đổ gọn.", ["#202a34","#586c7b"]),
    ("b", "B · Chàm ba tông", "Tách rõ khớp và giữ sắc vỏ xanh đen.", ["#202632","#3d4a60","#687c90"]),
    ("c", "C · Lam xám có vân", "Giữ biến thiên độ sáng của texture gốc.", ["#222e36","#445864","#738b92"]),
]
for index, (key, title, caption, colors) in enumerate(options):
    x = 49 + index * 653
    with Image.open(out / f"vat-lieu-{key}.png") as image:
        board.paste(image.convert("RGB").resize((636,477),Image.Resampling.LANCZOS), (x,143))
    draw.text((x,640), title, font=font(32,True), fill="#212a38")
    draw.text((x,691), caption, font=font(25), fill="#4a5662")
    for i, color in enumerate(colors):
        px = x + 620 - 35*(len(colors)-i)
        draw.rounded_rectangle((px,646,px+26,672), radius=4, fill=color)
board.save(out / "so-sanh-vat-lieu.png")
