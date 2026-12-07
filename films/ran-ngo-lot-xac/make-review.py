from pathlib import Path
import json
from PIL import Image, ImageDraw, ImageFont

root = Path(__file__).resolve().parent
out = root / "out/r02"
cut = json.loads((root/"cut.json").read_text())
locked = out / "visual-locked"
font_dir = Path("/System/Library/Fonts/Supplemental")
try:
    title = ImageFont.truetype(str(font_dir/"Georgia Bold.ttf"), 36)
    text = ImageFont.truetype(str(font_dir/"Arial.ttf"),17)
except OSError:
    title = ImageFont.truetype("DejaVuSerif-Bold.ttf",36)
    text = ImageFont.truetype("DejaVuSans.ttf",17)


def frame_tile(folder,n,height):
    width=round(height*9/16)
    return Image.open(folder/f"frame-{n}.png").convert("RGB").resize((width,height),Image.Resampling.LANCZOS)


def board(name,folder,items,cols,height,padding=18):
    row_height=height+48
    cols_width=round(height*9/16)+padding
    rows=(len(items)+cols-1)//cols
    canvas=Image.new("RGB",(cols*cols_width+51,rows*row_height+85),"#ede5d1")
    draw=ImageDraw.Draw(canvas)
    draw.text((24,13),name,font=title,fill="#30483c")
    for i,(frame,label) in enumerate(items):
        x=24+i%cols*cols_width
        y=63+i//cols*row_height
        canvas.paste(frame_tile(folder,frame,height),(x,y))
        draw.text((x,y+height+5),label,font=text,fill="#355248")
        draw.text((x,y+height+25),f"{frame/cut['fps']:.2f} s  /  F{frame:04d}",font=text,fill="#5e6454")
    return canvas


shot_items=[((s["start"]+s["end"]-1)//2,f"Cảnh {s['scene']+1:02d}  /  góc {s['beat']+1:02d}") for s in cut["shots"]]
board("Đôi mắt màu sương · 36 góc máy",locked,shot_items,6,314).save(out/"shot-sheet.jpg",quality=92)
shed_dir=out/"ecdysis-final"
shed_frames=json.loads((shed_dir/"frames.json").read_text())["samples"]
names=["Hộp trú ẩm","Vài ngày sau","Cọ mõm","Mõm tì vào đá","Gờ da lộn","Thân trườn qua",
       "Đuôi thoát ra","Ống da xẹp"]
board("Lột xác · Mơ Hồng quế",shed_dir,[(row["frame"],name) for row,name in zip(shed_frames,names)],
      4,488).save(out/"shed-review.jpg",quality=93)
water=[i for i,s in enumerate(cut["shots"]) if s["scene"]==3]
eyes=[i for i,s in enumerate(cut["shots"]) if (s["scene"],s["beat"]) in ((0,0),(7,2),(8,1),(10,2))]
environment=[i for i,s in enumerate(cut["shots"]) if (s["scene"],s["beat"]) in ((1,2),(2,1),(10,0))]
board("Nhân vật và môi trường · r02",locked,[shot_items[i] for i in [*eyes,*water,*environment]],5,382).save(
      out/"look-review.jpg",quality=92)
