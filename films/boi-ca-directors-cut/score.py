"""Synthesize a stereo mangrove bed and timed Foley, with no external samples."""
from array import array
import json
from math import exp, pi, sin
from pathlib import Path
from random import Random
import subprocess
import sys
import wave

RATE = 48_000
TAU = 2 * pi
project = Path(__file__).resolve().parent
cues = json.loads(subprocess.check_output([
    'node', '--input-type=module', '--eval',
    "import {fps,frames,splashes,land} from './timeline.mjs'; "
    "console.log(JSON.stringify({duration:frames/fps,splashes,land}));",
], cwd=project))
length = cues['duration']
size = round(length * RATE)
track = array('f', [0.0]) * (2 * size)
rng = Random(9425)

def noise_band(previous, value, blend):
    return previous + blend * (value - previous)

bed_l = bed_r = 0.0
for index in range(size):
    time = index / RATE
    bed_l = noise_band(bed_l, rng.uniform(-1, 1), .11)
    bed_r = noise_band(bed_r, rng.uniform(-1, 1), .09)
    fade = min(1, 1.1 * time, .68 * (length - time))
    wet = ((8 <= time < 12.5) or (16.25 <= time < 424 / 24))
    slow = .60 + .29 * sin(TAU * .24 * time) + .11 * sin(TAU * .61 * time + .7)
    water = .050 * slow * fade * (.53 if wet else 1)
    track[2 * index] = water * (bed_l + .30 * bed_r)
    track[2 * index + 1] = water * (bed_r + .30 * bed_l)

def add(start, duration, pan, synth):
    offset = round(start * RATE)
    for i in range(min(round(duration * RATE), size - offset)):
        sample = synth(i / RATE)
        j = 2 * (offset + i)
        track[j] += (1 - pan) * sample
        track[j + 1] += pan * sample

def rustle(amplitude, speed, cutoff, *, tone=0):
    low = 0.0
    def voice(t):
        nonlocal low
        noise = rng.uniform(-1, 1)
        low = noise_band(low, noise, cutoff)
        return amplitude * (1 - exp(-t * 120)) * exp(-speed * t) * (
            low + .30 * (noise - low) + .37 * sin(TAU * tone * t)
        )
    return voice

def distant_call(t):
    env = sin(pi * min(1, t / .17)) ** 2
    return .008 * env * (sin(TAU * (1430 * t + 1610 * t * t)) +
        .29 * sin(TAU * (2710 * t + 2600 * t * t)))

for time, pan in [(1.43,.18),(1.68,.20),(5.62,.81),(12.90,.30),(33.62,.66),(33.87,.67)]:
    add(time,.17,pan,distant_call)
for time, pan, amplitude in [(14.39,.31,.069),(14.64,.38,.056),(17.64,.65,.088),(17.95,.61,.052),
                              (18.24,.59,.046),(21.15,.48,.029),(22.61,.36,.050),(23.57,.30,.064)]:
    add(time,.33,pan,rustle(amplitude,10,.27,tone=73))

for event in cues['splashes']:
    strength = event['strength']
    time = event['time']
    for delay,a,hz in [(0,.17,126),(.047,.113,224),(.14,.067,518),(.28,.05,715),(.42,.030,867)]:
        add(time+delay,.36,.58,rustle(a*strength,13,.35,tone=hz))

for _, contact in cues['land']:
    add(contact,.21,.36,rustle(.086,26,.39,tone=330))
add(27.97,.30,.46,rustle(.029,18,.52,tone=166))

samples = array('h', (round(32767 * max(-1, min(1, value))) for value in track))
if sys.byteorder != 'little':
    samples.byteswap()
with wave.open(sys.argv[1], 'wb') as out:
    out.setnchannels(2)
    out.setsampwidth(2)
    out.setframerate(RATE)
    out.writeframes(samples.tobytes())
