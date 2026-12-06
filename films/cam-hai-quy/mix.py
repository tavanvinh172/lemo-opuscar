"""Generate a local Vietnamese voice mix for the shared character film."""
import argparse
import json
from pathlib import Path
import subprocess
import wave

import numpy as np
import soundfile as sf
import soxr

HERE = Path(__file__).resolve().parent
RATE = 48000
DURATION = 42
VOICE_AT = [.55, 8.6, 14.6, 23, 33.15]

parser = argparse.ArgumentParser()
parser.add_argument('--synthesize', action='store_true')
args = parser.parse_args()
lines = json.loads((HERE / 'lines.json').read_text())
t = np.arange(RATE * DURATION) / RATE
rng = np.random.default_rng(361)
def filter_band(x, low, high=None):
    frequency = np.fft.rfftfreq(len(x), 1 / RATE)
    response = 1 / np.sqrt(1 + (low / np.maximum(frequency, .01)) ** 6)
    if high:
        response *= 1 / np.sqrt(1 + (frequency / high) ** 6)
    return np.fft.irfft(np.fft.rfft(x) * response, n=len(x))

bed = filter_band(rng.normal(size=len(t)), 65, 730)
bed = bed / np.std(bed) * .016
bed *= (.68 + .32 * np.sin(2 * np.pi * t * .15) ** 2)
score = np.zeros_like(t)
speech = np.zeros_like(t)
duck = np.ones_like(t)

def add(sound, samples, at):
    start = round(at * RATE)
    stop = min(start + len(samples), len(sound))
    sound[start:stop] += samples[:stop - start]

def fade(x, seconds):
    count = min(round(seconds * RATE), len(x) // 2)
    ramp = np.linspace(0, 1, count)
    x[:count] *= ramp
    x[-count:] *= ramp[::-1]

for item, at in zip(lines, VOICE_AT):
    source = HERE / 'out' / (item['id'] + '.aiff')
    if args.synthesize:
        source.parent.mkdir(exist_ok=True)
        subprocess.run(['/usr/bin/say', '-v', 'Linh', '-r', '172', '-o', str(source), item['text']], check=True)
    x, source_rate = sf.read(source)
    if len(x) == 0:
        raise ValueError('Empty speech file ' + str(source))
    x = filter_band(soxr.resample(x, source_rate, RATE), 90)
    x = x / max(.001, np.sqrt(np.mean(x**2)))
    x = .61 * np.tanh(x * .31)
    fade(x, .035)
    add(speech, x, at)
    duration = len(x) / RATE
    group = (t >= at - .20) & (t <= at + duration + .32)
    envelope = np.minimum(np.clip((t[group] - at + .20) / .20, 0, 1),
                          np.clip((at + duration + .32 - t[group]) / .32, 0, 1))
    duck[group] = np.minimum(duck[group], 1 - .70 * envelope)

for at, hz in [(0.3,261.63),(2.95,329.63),(5.98,293.66),(13.82,261.63),(18.0,349.23),
               (21.67,392),(25.04,523.25),(30.63,392),(32.0,349.23),(36.93,293.66),(39.64,261.63)]:
    x = np.arange(round(2.1 * RATE)) / RATE
    pulse = .043 * (np.sin(2*np.pi*hz*x) + .21*np.sin(2*np.pi*2.76*hz*x)) * np.exp(-x * 2.8)
    fade(pulse, .044)
    add(score, pulse, at)

x = np.arange(round(2.4 * RATE)) / RATE
wavelet = np.exp(-((x - 1.08) / .41) ** 2)
swish = filter_band(rng.normal(size=len(x)), 150, 1200)
add(bed, wavelet * swish * .059, 6.77)
quiet = 1 - .75 * np.exp(-((t - 7.15) / .40) ** 2) - .36 * np.exp(-((t - 21.65) / .44) ** 2)
ambience = (bed + score) * duck * quiet
stereo = np.stack((speech+ambience, speech+ambience*.94+np.roll(ambience, 120)*.053), axis=1)
stereo *= np.minimum(1, (DURATION-t)/.64)[:,None]
pcm = (np.clip(stereo, -.966, .966)*32767).astype('<i2')
out = HERE / 'public' / 'cam-mix.wav'
out.parent.mkdir(exist_ok=True)
with wave.open(str(out), 'wb') as handle:
    handle.setparams((2, 2, RATE, 0, 'NONE', 'not compressed'))
    handle.writeframes(pcm.tobytes())
