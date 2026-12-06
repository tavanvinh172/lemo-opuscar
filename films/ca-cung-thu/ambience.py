"""Synthesize the film's underwater bed and four water contacts."""
from array import array
from math import exp, pi, sin
from pathlib import Path
from random import Random
import sys
import wave

rate = 32000
length = 48
random = Random(318)
slow = 0.0
detail = 0.0
samples = array('h')
for i in range(rate * length):
    t = i / rate
    n = random.uniform(-1, 1)
    slow = .988 * slow + .012 * n
    detail = .68 * detail + .32 * n
    fade = min(1, 5*t, 1.05*(length-t))
    water = (.145 * slow + .026 * detail) * (.72+.28*sin(t*1.92))
    chirp = max(0, sin(t*1.5-.6))**11
    water += .006 * chirp * sin(2*pi*(547*t+12*sin(t*1.2)))
    for point, strength, pitch in ((.32,.17,178),(25.31,.13,327),(27.15,.15,237),(33.42,.085,143)):
        age=t-point
        if 0<=age<.50:
            envelope=min(1,age*380)*exp(-age*19)
            water += strength*envelope*(.53*detail+.39*sin(2*pi*(pitch*age-38*age*age)))
    samples.append(round(fade*water*32767))
if sys.byteorder != 'little':
    samples.byteswap()
out = Path(__file__).parent / 'public' / 'tide.wav'
out.parent.mkdir(exist_ok=True)
with wave.open(str(out), 'wb') as wav:
    wav.setparams((1,2,rate,len(samples),'NONE','not compressed'))
    wav.writeframes(samples.tobytes())
