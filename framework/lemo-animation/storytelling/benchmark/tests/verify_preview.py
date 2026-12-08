"""Verify delivered clips from render.py without requiring Piper or its model."""
import argparse
import json
import subprocess
from pathlib import Path

import numpy as np


def inspect_media(path):
    raw = subprocess.check_output(['ffprobe', '-v', 'error', '-show_streams', '-show_format', '-of', 'json', str(path)])
    return json.loads(raw)


def picture_hash(path):
    return subprocess.check_output(['ffmpeg', '-v', 'error', '-i', str(path), '-map', '0:v:0', '-c:v', 'copy',
                                    '-f', 'hash', '-'], text=True).strip()


def verify_output(output):
    spec_path = Path(__file__).resolve().parents[1] / 'narration-preview' / 'cues.json'
    spec = json.loads(spec_path.read_text(encoding='utf-8'))
    report = json.loads((output/'measurements.json').read_text(encoding='utf-8'))
    silent = output/report['picture']
    duration = spec['duration']
    assert report['duration'] == duration and 15 <= duration <= 20
    reference = picture_hash(silent)
    assert [stream['codec_type'] for stream in inspect_media(silent)['streams']] == ['video']
    assert set(report['variants']) == {'1.25', '1.4', '1.5'}
    measured_seconds = []
    for rate in ('1.25', '1.4', '1.5'):
        variant = report['variants'][rate]
        media = output/variant['file']
        info = inspect_media(media)
        assert abs(float(info['format']['duration']) - duration) < .05, rate
        picture, audio = info['streams']
        assert picture['codec_type'] == 'video' and int(picture['nb_frames']) == round(duration*report['fps']), rate
        assert audio['codec_type'] == 'audio' and picture_hash(media) == reference, rate
        samples = np.frombuffer(subprocess.check_output([
            'ffmpeg', '-v', 'error', '-i', str(media), '-vn', '-ar', '48000', '-ac', '1', '-f', 'f32le', '-'
        ]), dtype='<f4')
        assert len(variant['cues']) == len(spec['cues']), rate
        for expected, actual in zip(spec['cues'], variant['cues']):
            assert (actual['id'], actual['start'], actual['window_end']) == (expected['id'], expected['start'], expected['end'])
            start = round(actual['start']*48000)
            stop = start + round(actual['audio_duration']*48000)
            end = round(actual['window_end']*48000)
            assert start < stop <= end, (rate, actual)
            assert np.max(np.abs(samples[start:stop])) > .02, (rate, actual['id'])
            # Leave a short margin for rounding and AAC ringing around the last audible sample.
            if stop + 4800 < end:
                assert np.max(np.abs(samples[stop+4800:end])) < .005, (rate, actual['id'])
        measured_seconds.append(variant['audio_seconds'])
    assert measured_seconds[0] > measured_seconds[1] > measured_seconds[2]
    print(f'Four matching pictures, {round(duration*report["fps"])} frames and 15 audio windows checked. {reference}')


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('output', type=Path)
    verify_output(parser.parse_args().output)
