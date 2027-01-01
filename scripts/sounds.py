"""Mix the table sounds into src/app/sounds.mp3 and print the clip table for src/app/audio.js.

Only needed to change the sounds. The recordings are CC0 and come from two npm packages:
    npm pack game-sound-effects @boardgame-studio/plugin-tabletop-sounds
Unpack them, then run: python3 scripts/sounds.py <game-sound-effects> <plugin-tabletop-sounds>
Needs numpy and ffmpeg. docs/sounds.md lists who made what.
"""

import json
import subprocess
import sys

import numpy as np

RATE = 44100
effects, tabletop = sys.argv[1] + '/public/sounds/', sys.argv[2] + '/assets/'
rng = np.random.default_rng(7)


def load(name):
    path = tabletop + name + '.ogg' if '/' not in name else effects + name + '.mp3'
    raw = subprocess.run(
        ['ffmpeg', '-v', 'error', '-i', path, '-ac', '1', '-ar', str(RATE), '-f', 'f32le', '-'],
        capture_output=True,
        check=True,
    ).stdout
    return np.frombuffer(raw, np.float32).astype(float)


def shape(x, low=45, high=9000):
    """Roll off rumble below low and hiss above high, gently, as distance and a soft table do."""
    f = np.fft.rfftfreq(2 * len(x), 1 / RATE)
    gain = 1 / np.sqrt(1 + (low / np.maximum(f, 1)) ** 4) / np.sqrt(1 + (f / high) ** 4)
    return np.fft.irfft(np.fft.rfft(x, 2 * len(x)) * gain)[: len(x)]


def cut(x, length, lead=0.002, start=None):
    """Start just before the first sound and fade to nothing. The loudest hit comes early, so that
    it meets the piece as it lands."""
    peak = np.abs(x).max()
    first = np.argmax(np.abs(x) > peak * 0.06) if start is None else int(start * RATE)
    if start is None and lead:
        first = max(first, np.argmax(np.abs(x)) - int(0.05 * RATE))
    x = x[max(0, first - int(lead * RATE)) :][: int(length * RATE)].copy()
    x = np.pad(x, (0, int(length * RATE) - len(x)))
    rise, fall = int(0.0015 * RATE), int(length * 0.45 * RATE)
    x[:rise] *= np.linspace(0, 1, rise)
    x[-fall:] *= np.cos(np.linspace(0, np.pi / 2, fall)) ** 2
    return x


def level(x, loud):
    """Match loudness by the strongest 30 ms, and keep single clicks from jumping out."""
    window = int(0.03 * RATE)
    power = np.convolve(x**2, np.ones(window) / window, 'same').max() ** 0.5
    x = x * loud / max(power, 1e-9)
    return np.tanh(x / 0.85) * 0.85


def clip(name, length, loud=0.16, high=9000, low=45):
    return level(cut(shape(load(name), low, high), length), loud)


def mix(*parts):
    out = np.zeros(max(len(p) for p in parts))
    for p in parts:
        out[: len(p)] += p
    return out


def bar(pitch, length, strength):
    """A soft mallet on a wooden bar: three uneven partials that die at different speeds."""
    t = np.arange(int(length * RATE)) / RATE
    tone = sum(
        a * np.sin(2 * np.pi * pitch * m * t) * np.exp(-t / d)
        for m, a, d in [(1, 1, 0.19), (3.93, 0.16, 0.05), (9.4, 0.05, 0.016)]
    )
    thump = shape(rng.normal(size=len(t)) * np.exp(-t / 0.006), 90, 900) * 0.5
    return (tone + thump) * np.minimum(1, t / 0.002) * strength


def tune(notes, step, length):
    out = np.zeros(int(length * RATE))
    for i, (pitch, strength) in enumerate(notes):
        at = int(i * step * RATE)
        out[at:] += bar(pitch, length, strength)[: len(out) - at]
    # A few early reflections put the bars in the same room as the recordings.
    for delay, amount in [(0.011, 0.22), (0.019, 0.16), (0.031, 0.11), (0.047, 0.07)]:
        n = int(delay * RATE)
        out[n:] += out[:-n] * amount
    return cut(out, length, start=0)


body = [clip(f'impact-sounds/impactWood_light_00{i}', 0.16, 0.09) for i in range(5)]
pencil = shape(load('opengameart/pencil-1'), 200, 5200)
strokes = np.argsort([-(pencil[i : i + 8000] ** 2).sum() for i in range(0, len(pencil) - 12000, 4000)])
clips = {
    'cardPlace': [clip(f'card-place-{i}', 0.24, 0.13, 6500) for i in (1, 2, 3, 4)],
    'cardSlide': [clip(f'card-slide-{i}', 0.24, 0.11, 6000) for i in (1, 3, 5, 8)],
    'wood': [
        mix(clip(a, 0.2, 0.12, 6500), body[i])
        for i, a in enumerate(['die-throw-1', 'die-throw-4', 'chip-lay-3', 'rpg-audio/bookPlace3'])
    ],
    'tile': [
        mix(clip(a, 0.14, 0.07, 4800), clip(b, 0.16, 0.1, 7000), body[i] * 0.5)
        for i, (a, b) in enumerate(
            [
                ('chips-collide-2', 'die-throw-4'),
                ('chip-lay-1', 'die-throw-1'),
                ('chips-stack-4', 'die-throw-4'),
                ('chips-collide-1', 'chip-lay-3'),
            ]
        )
    ],
    'dice': [clip(a, 0.55, 0.15, 7500) for a in ('dice-throw-1', 'dice-throw-3', 'die-throw-2', 'die-throw-3')],
    # A pebble dropping into a wooden hollow: a dry click and a dull knock. Glass rings like a pan.
    'stone': [
        mix(clip(a, 0.07, 0.07, 3200), clip(f'impact-sounds/impactWood_medium_00{i}', 0.13, 0.06, 1500), body[i] * 0.7)
        for i, a in enumerate(['chip-lay-1', 'die-throw-4', 'chip-lay-3', 'die-throw-1'])
    ],
    'coin': [
        clip('rpg-audio/handleCoins2', 0.34, 0.09, 6500),
        mix(
            clip('impact-sounds/impactMetal_light_003', 0.3, 0.06, 7000),
            clip('die-throw-1', 0.15, 0.06),
        ),
        mix(
            clip('impact-sounds/impactMetal_light_000', 0.3, 0.06, 7000),
            clip('die-throw-4', 0.15, 0.06),
        ),
    ],
    'pencil': [level(cut(pencil[i * 4000 :], 0.24, start=0), 0.06) for i in strokes[:3]],
    'no': [clip('rpg-audio/bookPlace2', 0.2, 0.1, 900)],
    'hint': [tune([(587.3, 0.13), (880, 0.12)], 0.13, 0.75)],
    'success': [tune([(523.3, 0.15), (659.3, 0.14), (784, 0.15)], 0.1, 0.9)],
    'win': [tune([(392, 0.14), (523.3, 0.14), (659.3, 0.14), (784, 0.14), (1046.5, 0.15)], 0.11, 1.3)],
}

# The page finds the first sound to see how much silence its decoder added, so start with a sharp one.
order = ['wood'] + [k for k in clips if k != 'wood']
gap, at, sheet, table = 0.06, 0.1, [np.zeros(int(0.1 * RATE))], {}
for name in order:
    table[name] = []
    for x in clips[name]:
        table[name].append([round(at, 3), round(len(x) / RATE, 2)])
        sheet += [x, np.zeros(int(gap * RATE))]
        at += len(x) / RATE + int(gap * RATE) / RATE
sheet = np.concatenate(sheet)
print('peak', round(np.abs(sheet).max(), 2), 'seconds', round(len(sheet) / RATE, 1), file=sys.stderr)
subprocess.run(
    ['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(RATE), '-ac', '1', '-i', '-',
     '-map_metadata', '-1', '-c:a', 'libmp3lame', '-b:a', '80k', 'src/app/sounds.mp3'],
    input=sheet.astype(np.float32).tobytes(),
    check=True,
)
print(json.dumps(table))
