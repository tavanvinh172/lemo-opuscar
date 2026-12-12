"""Synthesize the score for "Lớn hơn chiếc bể" with no external samples.

A soft courtyard bed (air and lapping water), a warm 72 BPM pad and piano for the growth and the
work in the yard, and timed Foley from the cue sheet in timeline.mjs. The clock is the film's own:
cue times come from the same stage and timeline the render draws with. No narration.
"""
from array import array
import json
from math import ceil, exp, pi, sin
from pathlib import Path
from random import Random
import subprocess
import sys
import wave

RATE = 48_000
TAU = 2 * pi
BEAT = 60 / 72
project = Path(__file__).resolve().parent
cues = json.loads(subprocess.check_output([
    'node', '--input-type=module', '--eval',
    "import {fps,frames,foley} from './timeline.mjs';"
    "import {waterEvents} from './stage.mjs';"
    "const contacts=[...waterEvents.releaseSplashes,...waterEvents.surfacePlips];"
    "if(waterEvents.jumpSplash) contacts.push(waterEvents.jumpSplash);"
    "const measured=contacts.map(event=>({id:event.id,time:event.frame/fps,kind:'plip',gain:.30}));"
    "console.log(JSON.stringify({duration:frames/fps,fps,frames,foley:[...foley,...measured]}));",
], cwd=project))
length = cues['duration']
size = round(length * RATE)
track = array('f', [0.0]) * (2 * size)
rng = Random(2411)


def add(start, duration, pan, synth):
    offset = round(start * RATE)
    count = round(duration * RATE)
    left = (1 - pan) ** .5
    right = pan ** .5
    for index in range(count):
        position = offset + index
        if position < 0 or position >= size:
            continue
        value = synth(index / RATE)
        track[2 * position] += value * left
        track[2 * position + 1] += value * right


def noise():
    return rng.uniform(-1, 1)


# ---------------------------------------------------------------- Foley voices

def lap(amp):
    state = [0.0]

    def synth(t):
        state[0] += .018 * (noise() - state[0])
        envelope = sin(pi * min(1, t / 1.6)) ** 1.5
        return amp * envelope * (state[0] * 7 + .22 * sin(TAU * 72 * t))
    return synth


def plip(amp):
    def synth(t):
        frequency = 430 + 880 * exp(-t * 9)
        envelope = exp(-t * 26) * min(1, t / .004)
        return amp * envelope * (sin(TAU * frequency * t) + .28 * noise())
    return synth


def tap(amp):
    def synth(t):
        return amp * exp(-t * 70) * min(1, t / .003) * (sin(TAU * 1700 * t) + .3 * noise())
    return synth


def gasp(amp):
    state = [0.0]

    def synth(t):
        state[0] += .12 * (noise() - state[0])
        envelope = sin(pi * min(1, t / .45)) ** 2
        return amp * envelope * (state[0] * 5 + .4 * sin(TAU * 320 * t))
    return synth


def lift(amp):
    state = [0.0]

    def synth(t):
        state[0] += .03 * (noise() - state[0])
        envelope = sin(pi * min(1, t / 1.1)) ** 1.4
        return amp * envelope * (sin(TAU * 95 * t) + .5 * state[0] * 4)
    return synth


def thud(amp):
    def synth(t):
        envelope = exp(-t * 20) * min(1, t / .005)
        return amp * envelope * (sin(TAU * 62 * (1 - .2 * min(1, t / .3)) * t)
                                 + .22 * noise())
    return synth


def fill(amp):
    low = [0.0]
    high = [0.0]

    def synth(t):
        low[0] += .015 * (noise() - low[0])
        high[0] += .22 * (noise() - high[0])
        envelope = sin(pi * min(1, t / 4.0)) ** .7
        gurgle = .55 + .45 * sin(TAU * 1.7 * t) * sin(TAU * .43 * t + 1.2)
        return amp * envelope * gurgle * (low[0] * 6 + high[0] * 1.4)
    return synth


def jump(amp):
    def synth(t):
        envelope = sin(pi * min(1, t / .45)) ** 1.6
        pitch = 300 + 520 * min(1, t / .3)
        flick = .6 + .4 * sin(TAU * 23 * t)
        return amp * envelope * flick * (sin(TAU * pitch * t) + .35 * noise())
    return synth


def wind(amp):
    state = [0.0]

    def synth(t):
        state[0] += .05 * (noise() - state[0])
        envelope = sin(pi * min(1, t / 2.4)) ** 1.2
        return amp * envelope * state[0] * 4
    return synth


def tick(amp):
    def synth(t):
        return amp * exp(-t * 55) * min(1, t / .002) * sin(TAU * 1250 * t)
    return synth


def dig(amp):
    state = [0.0]

    def synth(t):
        state[0] += .05 * (noise() - state[0])
        envelope = exp(-t * 12) * min(1, t / .006)
        return amp * envelope * (sin(TAU * 120 * t) + .7 * state[0] * 5)
    return synth


def liner(amp):
    state = [0.0]

    def synth(t):
        state[0] += .06 * (noise() - state[0])
        envelope = sin(pi * min(1, t / .5)) ** 2
        flap = .5 + .5 * sin(TAU * 11 * t)
        return amp * envelope * flap * (sin(TAU * 240 * t) + .5 * state[0] * 4)
    return synth


def filter_(amp):
    def synth(t):
        envelope = min(1, t / .3) * min(1, (3.0 - t) / .4)
        return amp * max(0, envelope) * (sin(TAU * 120 * t) + .4 * sin(TAU * 60 * t))
    return synth


def bubble(amp):
    def synth(t):
        value = 0.0
        for offset in (.05, .38, .7):
            local = t - offset
            if local > 0:
                value += sin(TAU * (620 + 500 * exp(-local * 12)) * local) * exp(-local * 22)
        return amp * value * min(1, t / .01)
    return synth


def release(amp):
    def synth(t):
        envelope = exp(-t * 10) * min(1, t / .012)
        return .48 * amp * envelope * (sin(TAU * (480 - 35*t) * t) + .35*sin(TAU * 950*t))
    return synth


VOICES = {
    'lap': (1.6, lap, .9), 'plip': (1.3, plip, 1.3), 'tap': (.2, tap, 1.2),
    'gasp': (.6, gasp, 1.2), 'lift': (1.2, lift, 1.1), 'thud': (.6, thud, 1.2),
    'fill': (4.1, fill, 1.0), 'jump': (.6, jump, 1.2), 'wind': (2.5, wind, .7),
    'tick': (.2, tick, 1.0), 'dig': (.55, dig, 1.2), 'liner': (.6, liner, 1.1),
    'filter': (3.0, filter_, .7), 'bubble': (1.1, bubble, .9), 'release': (1.2, release, 1.2),
}


def pad(amp, frequency):
    def synth(t):
        envelope = min(1, t / 1.4) * min(1, (3.6 - t) / 1.2)
        return amp * max(0, envelope) * (sin(TAU * frequency * t)
                                         + .32 * sin(TAU * frequency * 2.002 * t)
                                         + .16 * sin(TAU * frequency * 3 * t))
    return synth


def pluck(amp, frequency):
    def synth(t):
        envelope = exp(-t * 2.4) * min(1, t / .006)
        return amp * envelope * (sin(TAU * frequency * t) + .4 * sin(TAU * frequency * 2 * t)
                                 + .14 * sin(TAU * frequency * 3 * t))
    return synth


# ---------------------------------------------------------------- bed

low_l = low_r = 0.0
for index in range(size):
    time = index / RATE
    low_l += .008 * (noise() - low_l)
    low_r += .007 * (noise() - low_r)
    fade = min(1, .8 * time, .8 * (length - time))
    air = .016 * fade
    lap_phase = .45 + .55 * sin(TAU * .21 * time + 1.1)
    track[2 * index] = air * low_l * 6 + .006 * fade * lap_phase * low_r * 3
    track[2 * index + 1] = air * low_r * 6 + .006 * fade * lap_phase * low_l * 3

# ---------------------------------------------------------------- music: 72 BPM, four-bar loop

CHORDS = [
    [174.61, 220.00, 261.63, 329.63],
    [130.81, 196.00, 261.63, 329.63],
    [146.83, 220.00, 261.63, 349.23],
    [116.54, 174.61, 233.08, 293.66],
]
bar = 4 * BEAT
for bar_index in range(ceil(length / bar)):
    start = bar_index * bar
    if start >= length:
        break
    chord = CHORDS[bar_index % 4]
    for note in chord:
        add(start, 3.6, .5, pad(.011, note))
    for beat in range(4):
        time = start + beat * BEAT
        if time >= length:
            break
        note = chord[[0, 2, 1, 3][beat]] * (2 if beat % 3 else 1)
        add(time, 1.4, .46 + .08 * (beat % 2), pluck(.017, note))

# ---------------------------------------------------------------- authored Foley

for event in cues['foley']:
    duration, voice, weight = VOICES[event['kind']]
    add(event['time'], duration, .5, voice(event['gain'] * .11 * weight))

# Keep the loudest transient below full scale so the mix never clips.
gain = .7 / max(abs(value) for value in track)
samples = array('h', (round(32767 * max(-1, min(1, value * gain))) for value in track))
if sys.byteorder != 'little':
    samples.byteswap()
with wave.open(sys.argv[1], 'wb') as out:
    out.setnchannels(2)
    out.setsampwidth(2)
    out.setframerate(RATE)
    out.writeframes(samples.tobytes())
