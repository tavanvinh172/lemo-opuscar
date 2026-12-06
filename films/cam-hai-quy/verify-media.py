"""Decode an MP4 and record its stream properties, loudness and hash."""
import argparse
import hashlib
import json
from pathlib import Path
import re
import subprocess
from fractions import Fraction

parser = argparse.ArgumentParser()
parser.add_argument('mp4', type=Path)
parser.add_argument('report', type=Path)
parser.add_argument('--ffmpeg', default='ffmpeg')
parser.add_argument('--ffprobe', default='ffprobe')
args = parser.parse_args()

probe = subprocess.run([args.ffprobe, '-v', 'error', '-show_streams', '-of', 'json', str(args.mp4)],
                       check=True, capture_output=True, text=True)
streams = json.loads(probe.stdout)['streams']
video = next(row for row in streams if row['codec_type'] == 'video')
audio = next(row for row in streams if row['codec_type'] == 'audio')
decode = subprocess.run([args.ffmpeg, '-nostdin', '-hide_banner', '-xerror', '-i', str(args.mp4),
                         '-af', 'loudnorm=I=-16:TP=-1.5:LRA=8:print_format=json',
                         '-vf', 'blackdetect=d=0.12:pix_th=0.10', '-f', 'null', '-'],
                        check=True, text=True, capture_output=True)
loudness = json.loads(re.search(r'\{\s*"input_i".*?\}', decode.stderr, re.S).group())
black_segments = re.findall(r'black_start:\S+ black_end:\S+ black_duration:\S+', decode.stderr)
if black_segments:
    raise ValueError('Black segment detected: ' + ', '.join(black_segments))
measured = {
    'sha256': hashlib.sha256(args.mp4.read_bytes()).hexdigest(),
    'decoded': True,
    'blackSegmentsAtLeast120ms': black_segments,
    'video': {'codec': video['codec_name'], 'width': video['width'], 'height': video['height'],
              'fps': float(Fraction(video['avg_frame_rate'])), 'frames': int(video['nb_frames']),
              'duration': float(video['duration'])},
    'audio': {'codec': audio['codec_name'], 'channels': audio['channels'], 'duration': float(audio['duration']),
              'lufs': float(loudness['input_i']), 'dBTP': float(loudness['input_tp'])},
}
args.report.write_text(json.dumps(measured, indent=2) + '\n')
print(json.dumps(measured, indent=2))
