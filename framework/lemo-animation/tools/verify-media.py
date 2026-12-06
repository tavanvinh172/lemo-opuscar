"""Decode a completed film, measure its audio and sample black frames."""
import argparse
from fractions import Fraction
import hashlib
import json
from pathlib import Path
import re
import subprocess

parser = argparse.ArgumentParser()
parser.add_argument('film', type=Path)
parser.add_argument('report', type=Path)
parser.add_argument('--lock', type=Path)
parser.add_argument('--ffmpeg', default='ffmpeg')
parser.add_argument('--ffprobe', default='ffprobe')
args = parser.parse_args()

def execute(program, options):
    return subprocess.run([program, *options], check=True, capture_output=True)

probe = execute(args.ffprobe, ['-v','error','-show_streams','-of','json',str(args.film)])
streams = json.loads(probe.stdout)['streams']
video = next(row for row in streams if row['codec_type'] == 'video')
audio = next((row for row in streams if row['codec_type'] == 'audio'), None)
fps = float(Fraction(video['avg_frame_rate']))
frame_size = 64 * 64
decoded = execute(args.ffmpeg, ['-v','error','-xerror','-i',str(args.film),'-map','0:v:0',
    '-vf','scale=64:64','-pix_fmt','gray','-c:v','rawvideo','-threads','1','-f','image2pipe','pipe:1']).stdout
if len(decoded) != int(video['nb_frames']) * frame_size:
    raise ValueError('Decoded frame count differs from the container')
black_segments = []
dark_start = None
for i in range(int(video['nb_frames']) + 1):
    block = decoded[i * frame_size:(i + 1) * frame_size]
    dark = bool(block) and sum(level < 26 for level in block) >= .98 * frame_size
    if dark and dark_start is None:
        dark_start = i
    if not dark and dark_start is not None:
        if (i - dark_start) / fps >= .12:
            black_segments.append([dark_start, i])
        dark_start = None
report = {
    'sha256': hashlib.sha256(args.film.read_bytes()).hexdigest(),
    'decoded': True,
    'blackSegmentsAtLeast120ms': black_segments,
    'video': {'codec':video['codec_name'], 'width':video['width'], 'height':video['height'],
              'fps':fps, 'frames':int(video['nb_frames']), 'duration':float(video['duration'])},
}
if args.lock:
    report['sourceFingerprint'] = json.loads(args.lock.read_text())['sourceFingerprint']
if audio:
    measured = execute(args.ffmpeg, ['-hide_banner','-xerror','-i',str(args.film),'-vn','-af',
        'loudnorm=I=-20:TP=-1.5:LRA=8:print_format=json','-f','null','-'])
    values = json.loads(re.search(rb'\{\s*"input_i".*?\}', measured.stderr, re.S).group())
    report['audio'] = {'codec':audio['codec_name'], 'channels':audio['channels'],'duration':float(audio['duration']),
                       'lufs':float(values['input_i']), 'dBTP':float(values['input_tp'])}
args.report.write_text(json.dumps(report, indent=2) + '\n')
print(json.dumps(report, indent=2))
