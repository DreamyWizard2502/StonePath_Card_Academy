"""Render the dice into src/sets/dice/dice.webp and letters.webp.

Only needed to change how they look: python3 scripts/dice.py [font for the letters]
Needs numpy and Pillow. Each picture is a rounded cube seen from a seat at the table, with drilled
pips, a soft lamp at the top left and its shadow on a transparent ground. Columns are the number
on top. Rows are yours, yours turned, the rival's and the rival's turned. Column seven is blank.
"""

import os
import sys
from concurrent.futures import ProcessPoolExecutor

os.environ['OMP_NUM_THREADS'] = '1'  # the pictures already run side by side
import numpy as np
from PIL import Image, ImageDraw, ImageFont

CELL, FINE, HALF, ROUND = 224, 3, 1.0, 0.24
TILT = np.radians(36)  # how far the eye leans away from straight above
SPAN = 2.1  # half the width of a picture, where a die is two wide
LAMP = np.array([-0.55, 0.12, 1.0]) / np.linalg.norm([-0.55, 0.12, 1.0])
LETTERS = ['9', '10', 'J', 'Q', 'K', 'A']
FONT = sys.argv[1] if len(sys.argv) > 1 else 'DejaVuSerif-Bold.ttf'

unit = lambda v: v / np.linalg.norm(v, axis=-1, keepdims=True)
# Opposite sides add up to seven. Each side has a normal and the direction its letter points up.
AXES = {1: (2, 1), 6: (2, -1), 2: (1, -1), 5: (1, 1), 3: (0, 1), 4: (0, -1)}
SPOTS = {
    1: [(0, 0)],
    2: [(-1, -1), (1, 1)],
    3: [(-1, -1), (0, 0), (1, 1)],
    4: [(-1, -1), (1, 1), (-1, 1), (1, -1)],
    5: [(-1, -1), (1, 1), (-1, 1), (1, -1), (0, 0)],
    6: [(-1, -1), (1, 1), (-1, 1), (1, -1), (-1, 0), (1, 0)],
}


def normal(n):
    axis, sign = AXES[n]
    v = np.zeros(3)
    v[axis] = sign
    return v


def frame(n):
    """Right and up on a side, as seen from outside."""
    out = normal(n)
    up = np.array([0, 1, 0.0]) if abs(out[2]) else np.array([0, 0, 1.0])
    return np.cross(up, out), up


def pose(top, turn):
    """Rotation that puts a side on top with its letter upright, then turns it on the table."""
    right, up = frame(top)
    flat = np.array([right, up, normal(top)])
    c, s = np.cos(turn), np.sin(turn)
    return np.array([[c, -s, 0], [s, c, 0], [0, 0, 1]]) @ flat


def box(p):
    q = np.abs(p) - (HALF - ROUND)
    return np.linalg.norm(np.maximum(q, 0), axis=-1) + np.minimum(q.max(-1), 0) - ROUND


def room(d):
    """What a polished side reflects: a dim room with one broad lamp."""
    lamp = np.clip((d @ LAMP - 0.86) / 0.1, 0, 1)
    sky = np.clip(d[:, 2], 0, 1)
    return (0.1 + 0.25 * sky**2)[:, None] * [1, 0.97, 0.92] + (lamp**2 * 1.5)[:, None] * [1, 0.97, 0.9]


def letter(n):
    """A side with its letter as a picture, 1 where the paint is."""
    size = 256
    image = Image.new('L', (size, size), 0)
    text = LETTERS[n - 1]
    font = ImageFont.truetype(FONT, 150 if len(text) < 2 else 118)
    ImageDraw.Draw(image).text((size / 2, size / 2 + 2), text, 255, font=font, anchor='mm')
    return np.asarray(image) / 255


def render(job):
    top, turn, tone, letters = job
    size = CELL * FINE
    spin = pose(top or 1, turn).T  # from the table into the die
    look = np.array([0, np.sin(TILT), -np.cos(TILT)])
    up = np.array([0, np.cos(TILT), np.sin(TILT)])
    y, x = np.mgrid[0:size, 0:size]
    x = ((x + 0.5) / size * 2 - 1) * SPAN
    y = (1 - (y + 0.5) / size * 2) * SPAN
    start = (x[..., None] * [1, 0, 0] + y[..., None] * up).reshape(-1, 3) - look * 8 + [0, 0.1, 0.9]
    inside = lambda p: (p - [0, 0, HALF]) @ spin.T
    far = np.zeros(len(start))
    # Only rays that pass close to the die can meet it.
    middle = start - [0, 0, HALF]
    off = np.linalg.norm(middle - (middle @ look)[:, None] * look, axis=1)
    going = np.flatnonzero(off < 1.5)
    far[:] = 14
    far[going] = 6
    for _ in range(40):
        step = box(inside(start[going] + far[going, None] * look))
        far[going] += step
        going = going[(step > 1e-3) & (far[going] < 12)]
    hit = far < 11.5
    color, alpha = np.zeros((len(start), 3)), np.zeros(len(start))

    # The die.
    p = inside(start[hit] + far[hit, None] * look)
    e = 1e-3
    n = unit(np.stack([box(p + e * a) - box(p - e * a) for a in np.eye(3)], -1))
    paper, ink = {
        'mine': ([0.97, 0.91, 0.78], [0.06, 0.1, 0.13]),
        'rival': ([0.56, 0.1, 0.1], [1, 0.92, 0.78]),
        'blank': ([0.1, 0.17, 0.24], [0, 0, 0]),
    }[tone]
    skin = np.tile(np.array(paper, float), (len(p), 1))
    if tone != 'blank':
        for side in range(1, 7):
            out = normal(side)
            on = p @ out > HALF - ROUND * 0.75
            right, high = frame(side)
            u, v = p @ right, p @ high
            if letters:
                art = letter(side)
                col = np.clip(((u / 0.86 + 1) / 2 * 256).astype(int), 0, 255)
                row = np.clip(((1 - v / 0.86) / 2 * 256).astype(int), 0, 255)
                paint = np.where(on & (np.abs(u) < 0.84) & (np.abs(v) < 0.84), art[row, col], 0)
                tint = [0.62, 0.1, 0.1] if side in (3, 4, 5) and tone == 'mine' else ink
                skin = skin * (1 - paint[:, None]) + np.array(tint) * paint[:, None]
                continue
            for a, b in SPOTS[side]:
                r = 0.235 if side == 1 else 0.185
                du, dv = u - a * 0.5, v - b * 0.5
                d = np.hypot(du, dv) / r
                dip = on & (d < 1)
                # A drilled bowl: the floor is painted and the normal leans toward the middle.
                lean = (du[:, None] * right + dv[:, None] * high) / r
                n[dip] = unit(out - 0.85 * lean[dip])
                paint = np.where(on, np.clip((0.97 - d) / 0.1, 0, 1), 0)[:, None]
                skin = skin * (1 - paint) + np.array(ink) * paint
    n = n @ spin  # back to the table
    world = start[hit] + far[hit, None] * look
    lit = np.clip(n @ LAMP, 0, 1)
    wrap = np.clip((n @ LAMP + 0.45) / 1.45, 0, 1)
    height = np.clip(world[:, 2] / (2 * HALF), 0, 1)
    around = (0.36 + 0.13 * n[:, 2]) * (0.55 + 0.45 * height)
    light = 0.3 * lit + 0.22 * wrap + around
    warm = np.clip(1 - lit, 0, 1)[:, None] * (np.array([0.05, 0.015, 0]) if tone == 'mine' else 0)
    gloss = unit(look - 2 * (n @ look)[:, None] * n)
    shine = 0.045 + 0.5 * (1 - np.clip(-(n @ look), 0, 1)) ** 5
    color[hit] = (skin + warm) * light[:, None] + room(gloss) * shine[:, None] * (1.6 if tone == 'rival' else 1.1)
    alpha[hit] = 1

    # Its shadow: deep where it stands, soft where the lamp is hidden.
    miss = ~hit
    ground = start[miss] + (-start[miss, 2] / look[2])[:, None] * look
    near = np.ones(len(ground))
    for t in np.linspace(0.02, 3.2, 260):
        near = np.minimum(near, 0.5 + 0.5 * box(inside(ground + t * LAMP)) / (0.2 * t + 0.02))
    near = np.clip(near, 0, 1)
    cast = 1 - near * near * (3 - 2 * near)
    contact = np.exp(-np.maximum(box(inside(ground + [0, 0, 0.3])), 0) * 3.2)
    edge = np.clip((SPAN - np.maximum(np.abs(x), np.abs(y)).ravel()[miss]) / 0.25, 0, 1)
    alpha[miss] = np.clip(0.38 * cast + 0.36 * contact, 0, 0.7) * edge

    color = np.clip(color, 0, 1) ** (1 / 1.12)
    fine = np.concatenate([color * alpha[:, None], alpha[:, None]], 1).reshape(size, size, 4)
    small = fine.reshape(CELL, FINE, CELL, FINE, 4).mean((1, 3))
    small[..., :3] /= np.maximum(small[..., 3:], 1e-4)
    return (np.clip(small, 0, 1) * 255 + 0.5).astype(np.uint8)


def sheet(path, letters, turns):
    tones = [('mine', turns[0]), ('mine', turns[1]), ('rival', turns[0]), ('rival', turns[1])]
    jobs = [(n, turn, tone, letters) for tone, turn in tones for n in range(1, 7)]
    if not letters:
        jobs += [(0, turns[0], 'blank', 0), (0, turns[1], 'blank', 0)]
    with ProcessPoolExecutor() as pool:
        parts = list(pool.map(render, jobs))
    wide = 6 if letters else 7
    out = Image.new('RGBA', (wide * CELL, 4 * CELL))
    for i, part in enumerate(parts):
        at = (i % 6, i // 6) if i < 24 else (6, i - 24)
        out.paste(Image.fromarray(part), (at[0] * CELL, at[1] * CELL))
    out.save(path, quality=78, alpha_quality=90, method=6)
    return out


if __name__ == '__main__':
    sheet('src/sets/dice/dice.webp', 0, (np.radians(-27), np.radians(20)))
    sheet('src/sets/dice/letters.webp', 1, (np.radians(-13), np.radians(10)))
