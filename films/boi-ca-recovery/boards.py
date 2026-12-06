from pathlib import Path
from PIL import Image, ImageDraw, ImageFont
import sys
scratch, out = map(Path, sys.argv[1:])
out.mkdir(parents=True, exist_ok=True)
FONT_DIR = Path('/System/Library/Fonts/Supplemental')

def txt(draw, position, text, size, ink='#e9eddd', bold=False):
    font_path = FONT_DIR / ('Arial Bold.ttf' if bold else 'Arial.ttf')
    font = ImageFont.truetype(font_path, size) if font_path.is_file() else ImageFont.load_default(size=size)
    draw.text(position, text, fill=ink, font=font)
def tile(board,image,loc,box):
    source=Image.open(image).convert('RGB')
    source.thumbnail(box,Image.Resampling.LANCZOS)
    board.paste(source,(loc[0]+(box[0]-source.width)//2,loc[1]))
styles=['A · Mực ngọc','B · Lam sông','C · Cobalt gốm','v1.5 · Đối chứng']
angles=[('perch','ĐẬU · GÓC BA PHẦN TƯ'),('side','DÁNG NGHIÊNG'),('wing','CÁNH XÒE · GÓC TỪ TRÊN'),('grip','NGÓN · ĐIỂM BÁM')]
board=Image.new('RGB',(2192,1702),'#192b29')
draw=ImageDraw.Draw(board)
txt(draw,(32,34),'BÓI CÁ  /  TẠO HÌNH v1.5.1',44,bold=True)
txt(draw,(33,93),'So sánh cùng góc máy và ánh sáng  ·  Các mẫu A / B / C dùng cùng hệ cánh',26,ink='#a1c2b5')
for column, name in enumerate(styles):
    txt(draw,(32+538*column,151),name,31,bold=True)
for row,(angle,label) in enumerate(angles):
    y=226+365*row
    txt(draw,(34,y-25),label,18,ink='#abc3a8',bold=True)
    for column in range(4):
        tile(board,scratch/f'final-{angle}'/f'frame-{column}.png',(32+538*column,y),(518,335))
board.save(out/'character-sheet.jpg',quality=94,subsampling=0)
board=Image.new('RGB',(1840,795),'#192b29')
draw=ImageDraw.Draw(board)
txt(draw,(31,34),'RỪNG NGẬP MẶN  /  MÔI TRƯỜNG A–B',43,bold=True)
txt(draw,(33,93),'Giữ nguyên chim, tư thế và camera trong từng cặp. B thay đổi bố cục, ánh sáng và mặt nước.',24,ink='#a1c2b5')
for column,label in enumerate(['TRÊN MẶT NƯỚC','QUA MẶT NƯỚC','DƯỚI MẶT NƯỚC']):
    x=31+604*column
    txt(draw,(x,159),label,26,bold=True)
    for side in range(2):
        yy=252
        txt(draw,(x+300*side,209),('A · v1.5','B · Vệt nắng')[side],22,ink='#b9d3b4',bold=True)
        tile(board,scratch/'env'/f'frame-{2*column+side}.png',(x+300*side,yy),(285,510))
board.save(out/'environment-ab.jpg',quality=94,subsampling=0)
