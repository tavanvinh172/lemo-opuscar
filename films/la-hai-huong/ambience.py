"""Generate an original, deterministic and quiet rainforest ambience."""
from array import array
from math import exp, pi, sin
from pathlib import Path
from random import Random
import sys
import wave

rate = 32000
length = 48
noise = Random(742)
slow = 0.0
detail = 0.0
samples = array('h')
for i in range(rate * length):
    t = i / rate
    random = noise.uniform(-1, 1)
    slow = 0.99 * slow + 0.01 * random
    detail = 0.71 * detail + 0.29 * random
    flutter = .73 + .20 * sin(2 * pi * .24 * t) + .07 * sin(2 * pi * 1.43 * t)
    air = .28 * slow + .035 * detail * flutter
    phase = (t + .24) % 3.71
    call = .038 * exp(-52 * (phase - .37) ** 2) * sin(2 * pi * (1080 * t + 28 * sin(phase * 8)))
    pulse = (t + 1.1) % 6.3
    call += .03 * exp(-40 * (pulse - .51) ** 2) * sin(2 * pi * (1530 * t + 12 * sin(pulse * 7)))
    fade = min(1, 2 * t, (length - t) * 1.1)
    samples.append(round((air + call) * fade * 32767))
if sys.byteorder != 'little':
    samples.byteswap()
out = Path(__file__).parent / 'public' / 'forest.wav'
out.parent.mkdir(exist_ok=True)
with wave.open(str(out), 'wb') as wav:
    wav.setparams((1, 2, rate, len(samples), 'NONE', 'not compressed'))
    wav.writeframes(samples.tobytes())
