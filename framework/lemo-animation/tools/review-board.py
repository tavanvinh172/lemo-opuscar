"""Make evidence boards from PNG anchors or decoded MP4 frames."""
import argparse
from io import BytesIO
from pathlib import Path
import subprocess
from PIL import Image, ImageDraw, ImageFont

parser = argparse.ArgumentParser()
parser.add_argument('input', type=Path)
parser.add_argument('output', type=Path)
parser.add_argument('--frames', required=True, help='Comma separated PNG frame numbers, or seconds in an MP4')
parser.add_argument('--compare', type=Path, help='PNG folder with the same numbered frames')
parser.add_argument('--columns', type=int, default=4)
parser.add_argument('--tile-width', type=int, default=300)
parser.add_argument('--ffmpeg', default='ffmpeg')
parser.add_argument('--labels', help='Comma separated labels')
args = parser.parse_args()
markers = args.frames.split(',')
labels = args.labels.split(',') if args.labels else markers
if len(labels) != len(markers) or args.columns <= 0 or args.tile_width <= 0:
    parser.error('Need one label per frame and positive board dimensions')

def image_at(source, marker):
    if source.is_dir():
        return Image.open(source / f'frame-{marker}.png').convert('RGB')
    run = subprocess.run([args.ffmpeg, '-v', 'error', '-ss', marker, '-i', str(source),
        '-frames:v','1','-vf',f'scale={args.tile_width}:-2','-f','image2pipe','-c:v','png','pipe:1'],
        check=True,capture_output=True)
    return Image.open(BytesIO(run.stdout)).convert('RGB')

images = [image_at(args.input, marker) for marker in markers]
if args.compare:
    pairs = [(image_at(args.compare, marker), after) for marker,after in zip(markers,images)]
    images = [image for pair in pairs for image in pair]
    labels = [f'{label} / {stage}' for label in labels for stage in ('v1.3','v1.4')]
height=round(args.tile_width * max(im.height / im.width for im in images))
margin=12
rows = (len(images)+args.columns-1)//args.columns
board = Image.new('RGB', (margin+args.columns*(args.tile_width+margin),margin+rows*(height+margin+29)), '#172923')
draw = ImageDraw.Draw(board)
try:
    font = ImageFont.truetype('Arial.ttf', 18)
except OSError:
    font = ImageFont.load_default(size=17)
for i,(img,label) in enumerate(zip(images,labels)):
    x=margin+(i%args.columns)*(args.tile_width+margin)
    y=margin+(i//args.columns)*(height+margin+29)
    img.thumbnail((args.tile_width,height), Image.Resampling.LANCZOS)
    board.paste(img,(x,y))
    draw.text((x,y+height+5),label,fill='#f5edce',font=font)
args.output.parent.mkdir(parents=True,exist_ok=True)
board.save(args.output,quality=92)
