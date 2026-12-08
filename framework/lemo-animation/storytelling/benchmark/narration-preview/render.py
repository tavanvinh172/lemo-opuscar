"""Render one silent storyboard and three matched tempo previews. Run from the repo root."""
import argparse
import hashlib
import json
import math
import subprocess
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw

HERE = Path(__file__).resolve().parent
W, H, FPS, RATE = 540, 960, 24, 48000
TEMPOS = (1.25, 1.4, 1.5)
SCENE_STARTS = (0, 3.9, 7.8, 11.9, 15.9)
INK, EDGE, WATER = '#142a33', '#407b83', '#275760'
PALE, GOLD, MINT, HOT = '#e4f3e6', '#ffa76e', '#95d9ba', '#ed925d'


def fish(draw, x, y, t):
    tail = math.sin(t * 12) * 14
    draw.polygon([(x-30, y), (x-54, y-20+tail), (x-51, y+20+tail)], fill='#e3825e')
    draw.ellipse((x-36, y-22, x+43, y+22), fill=GOLD)
    draw.polygon([(x-12, y-17), (x-9, y-33), (x+15, y-19)], fill='#e3825e')
    draw.ellipse((x-10, y+1, x+12, y+17), fill='#f08c62')
    draw.ellipse((x+19, y-11, x+29, y-1), fill=INK)
    draw.ellipse((x+25, y-10, x+27, y-8), fill=PALE)


def tank(draw, box, phase, t, inhabited=False, compact=False):
    x, y, right, bottom = box
    width, height = right - x, bottom - y
    level = int(y + height * .21)
    draw.rounded_rectangle(box, radius=23, fill='#1b3742', outline=EDGE, width=5)
    draw.rounded_rectangle((x+8, level, right-8, bottom-8), radius=18, fill=WATER)
    draw.line((x+10, level, right-10, level), fill='#7cb7ae', width=3)
    draw.rectangle((x+12, bottom-32, right-12, bottom-12), fill='#9c8071')
    for i in range(7):
        px = x + 20 + i * (width-42)/6
        draw.arc((px-7, bottom-29, px+11, bottom-15), 185, 355, fill='#c1a58b', width=2)
    if compact:
        fish(draw, x+width*.48+math.sin(t*2)*13, (level+bottom)*.5, t)
        return
    draw.ellipse((x+19, y+22, x+35, y+38), fill=GOLD)
    for i in range(3):
        sx = right-76+i*13
        draw.arc((sx-14, bottom-105, sx+12, bottom-24), 175, 275, fill='#6fa58b', width=5)
    if phase >= 1:
        draw.rounded_rectangle((right-78, level-35, right-32, level+73), radius=9, fill=INK, outline=EDGE, width=3)
        draw.line((right-56, level+69, right-56, level+105), fill=EDGE, width=7)
        for i in range(4):
            bubble = level + 8 + ((i*19 - t*24) % 80)
            draw.ellipse((right-86-i*4, bubble, right-80-i*4, bubble+6), outline=MINT, width=1)
    if inhabited:
        fish(draw, x+width*.48+math.sin(t*2)*43, level+height*.43, t)


def tube(draw, x, y, shape, good, scale=1.0):
    width, height = 39*scale, 120*scale
    draw.rounded_rectangle((x, y, x+width, y+height), radius=12*scale, fill='#224653', outline=PALE, width=3)
    tint = MINT if good else HOT
    draw.rounded_rectangle((x+6, y+height*.44, x+width-6, y+height-7), radius=6*scale, fill=tint)
    center, top = x+width/2, y+18*scale
    if shape == 'round':
        draw.ellipse((center-5*scale, top-5*scale, center+5*scale, top+5*scale), fill=PALE)
    else:
        draw.polygon([(center, top-6*scale), (center-6*scale, top+5*scale), (center+6*scale, top+5*scale)], fill=PALE)


def arrow(draw, x, y):
    draw.line((x-22, y, x+22, y), fill=PALE, width=4)
    draw.polygon([(x+26, y), (x+12, y-8), (x+12, y+8)], fill=PALE)


def render_frame(t):
    scene = sum(t >= start for start in SCENE_STARTS[1:])
    age = t - SCENE_STARTS[scene]
    frame = Image.new('RGB', (W, H), INK)
    draw = ImageDraw.Draw(frame)
    for i in range(14):
        x = (i * 83 + 21) % W
        y = 148 + (i * 93 % 675)
        draw.ellipse((x, y, x+4, y+4), fill='#2a5059')
    draw.line((45, 770, 495, 770), fill='#294b53', width=3)

    if scene == 0:
        tank(draw, (179, 246, 487, 643), 0, t)
        tank(draw, (45, 495, 172, 696), 0, t, compact=True)
        draw.line((172, 596, 184, 596), fill='#5d928b', width=3)
        if age > 1.05:
            tube(draw, 253, 647-min(61, (age-1.05)*62), 'round', False, .86)
    elif scene == 1:
        tank(draw, (42, 219, 498, 669), 0, t)
        draw.ellipse((103, 321, 424, 642), fill='#173642', outline=PALE, width=4)
        draw.line((396, 588, 449, 661), fill=PALE, width=13)
        for i in range(9):
            px = 150 + (i*71) % 201
            py = 392 + (i*53) % 148 + math.sin(t*2+i)*12
            tint = HOT if age > 0.28+i*.12 else '#9c8071'
            draw.ellipse((px, py, px+14, py+14), fill=tint)
        tube(draw, 70, 605, 'round', False, .92)
    elif scene == 2:
        tank(draw, (45, 236, 495, 723), 1, t)
        draw.line((419, 373, 333, 468), fill=PALE, width=3)
        draw.rounded_rectangle((102, 449, 373, 647), radius=28, fill=INK, outline=PALE, width=3)
        for row in range(3):
            for col in range(5):
                x, y = 126+col*47, 482+row*56
                draw.rounded_rectangle((x, y, x+31, y+37), radius=5, outline=EDGE, width=3)
                if age > .38 + (row*5+col)*.16:
                    draw.ellipse((x+9, y+12, x+18, y+21), fill=MINT)
        for i in range(3):
            x = 224+i*35
            tint = MINT if age > .6+i*.93 else EDGE
            draw.ellipse((x, 686, x+12, 698), fill=tint)
    elif scene == 3:
        tank(draw, (55, 234, 485, 707), 1, t)
        draw.rounded_rectangle((80, 459, 460, 694), radius=23, fill=INK, outline=EDGE, width=3)
        tube(draw, 111, 507, 'round', False, 1.16)
        tube(draw, 178, 507, 'triangle', False, 1.16)
        arrow(draw, 267, 577)
        if age > .42:
            tube(draw, 308, 507, 'round', True, 1.16)
            tube(draw, 375, 507, 'triangle', True, 1.16)
    else:
        tank(draw, (179, 246, 487, 643), 1, t, inhabited=True)
        tube(draw, 65, 565, 'round', True)
        tube(draw, 118, 565, 'triangle', True)
    return frame


def run(*args, **kwargs):
    return subprocess.run(['ffmpeg', '-hide_banner', '-loglevel', 'error', *map(str, args)], check=True, **kwargs)


def make_storyboard(path):
    board = Image.new('RGB', (5*176+6*12, 344), '#10232a')
    for i, mark in enumerate((2.1, 6.3, 10.6, 14.4, 17.3)):
        board.paste(render_frame(mark).resize((176, 313), Image.Resampling.LANCZOS), (12+i*188, 15))
    board.save(path, quality=90, optimize=True)


def render_silent(path, duration):
    args = ['ffmpeg', '-hide_banner', '-loglevel', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24',
            '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-', '-an', '-c:v', 'libx264', '-preset', 'fast',
            '-crf', '17', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', str(path)]
    with subprocess.Popen(args, stdin=subprocess.PIPE) as encoder:
        with encoder.stdin as pipe:
            for i in range(round(duration*FPS)):
                pipe.write(render_frame(i/FPS).tobytes())
        if encoder.wait():
            raise RuntimeError('FFmpeg could not encode the silent animatic')


def mix_variant(cues, duration, baseline, tempo):
    audio = np.zeros(round(duration*RATE), dtype=np.float32)
    evidence = []
    for cue in cues:
        source = baseline / (cue['id'] + '.wav')
        output = run('-i', source, '-af', f'atempo={tempo}', '-ar', RATE, '-ac', 1, '-f', 'f32le', '-',
                     stdout=subprocess.PIPE).stdout
        samples = np.frombuffer(output, dtype='<f4')
        start, limit = round(cue['start']*RATE), round(cue['end']*RATE)
        stop = start + len(samples)
        if stop > limit:
            raise ValueError(f"{cue['id']} at {tempo}x ends {((stop-limit)/RATE):.3f}s past its window")
        audio[start:stop] = samples
        evidence.append({'id': cue['id'], 'start': cue['start'], 'window_end': cue['end'],
                         'audio_duration': round(len(samples)/RATE, 3), 'window_remaining': round((limit-stop)/RATE, 3)})
    return audio, evidence


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('output', type=Path)
    parser.add_argument('--baseline', type=Path, required=True, help='Directory of offline baseline WAVs, one per cue ID')
    args = parser.parse_args()
    spec = json.loads((HERE/'cues.json').read_text(encoding='utf-8'))
    duration, cues = spec['duration'], spec['cues']
    args.output.mkdir(parents=True, exist_ok=True)
    variants = {tempo: mix_variant(cues, duration, args.baseline, tempo) for tempo in TEMPOS}
    common_gain = .8 / max(float(np.abs(audio).max()) for audio, evidence in variants.values())
    make_storyboard(args.output/'storyboard.jpg')
    silent = args.output/'silent.mp4'
    render_silent(silent, duration)
    results = {}
    for tempo, (audio, evidence) in variants.items():
        target = args.output/f'preview-{tempo:g}x.mp4'
        run('-y', '-i', silent, '-f', 'f32le', '-ar', RATE, '-ac', 1, '-i', '-', '-map', '0:v:0', '-map', '1:a:0',
            '-c:v', 'copy', '-c:a', 'aac', '-b:a', '128k', '-movflags', '+faststart', target,
            input=(audio*common_gain).astype('<f4').tobytes())
        results[str(tempo)] = {'file': target.name, 'cues': evidence,
                               'audio_seconds': round(sum(c['audio_duration'] for c in evidence), 3)}
    report = {'duration': duration, 'fps': FPS, 'size': [W, H], 'picture': silent.name,
              'common_gain': round(common_gain, 6), 'baseline_sha256': {
                  cue['id']: hashlib.sha256((args.baseline/(cue['id']+'.wav')).read_bytes()).hexdigest() for cue in cues},
              'variants': results}
    (args.output/'measurements.json').write_text(json.dumps(report, indent=2)+'\n', encoding='utf-8')


if __name__ == '__main__':
    main()
