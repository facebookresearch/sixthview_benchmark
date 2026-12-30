# Copyright (c) Meta Platforms, Inc. and affiliates.
# SPDX-License-Identifier: CC-BY-NC-4.0
"""Rebuild the illustrations from the released voxels with Python 3.10+ and Pillow."""
import json
import math
from pathlib import Path

from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / 'website/static/figures'
OUT.mkdir(exist_ok=True, parents=True)
with (ROOT / 'benchmark/golden.jsonl').open() as stream:
    item = next(row for row in map(json.loads, stream) if row['id'] == 'mb3-444')
parts = {name: set(map(tuple, coords)) for name, coords in item['pieces'].items()}
# In every x-parallel column the occupied cells follow this order. Opening
# the assembly along x and reversing that movement cannot create collisions.
offsets = {'A': -1, 'C': 0, 'B': 1}
for left, right in [('A', 'C'), ('C', 'B'), ('A', 'B')]:
    assert all(x < u for x, y, z in parts[left] for u, v, w in parts[right]
               if (y, z) == (v, w))
colors = {'A': ['#dda02c', '#f0b53b', '#ffda71', '#845517'],
          'B': ['#245994', '#367cd2', '#80b5f0', '#173d6a'],
          'C': ['#c04c27', '#ea6a39', '#ffa574', '#873620']}
origin = tuple(map(min, zip(*parts['C'])))
mark = tuple(a + b for a, b in zip(origin, (0, 2, 3)))
assert origin == (0, 1, 0) and mark == (0, 3, 3) and mark in parts['C']
# For -X, screen right is -Y, up is +Z. Check the terminal projection.
labels = {q: k for k, pts in parts.items() for q in pts}
rows = [''.join(next((labels[x, y, z] for x in range(4) if (x, y, z) in labels), '.')
                for y in reversed(range(4))) for z in reversed(range(4))]
assert item['held_out'] == '-X' and rows == item['answer_grid']
W, H, SS = 864, 480, 2
BG = '#f6f5f0'


def draw_object(im, cx, cy, az, el, scale, gap=0, only_c=False):
    draw = ImageDraw.Draw(im)
    ca, sa = math.cos(az), math.sin(az)
    ce, se = math.cos(el), math.sin(el)
    camera = (-ca * ce, -sa * ce, se)
    center = (2, 2.5 if only_c else 2, 2)

    def project(x, y, z):
        return (round(SS * (cx + scale * (sa*x - ca*y))),
                round(SS * (cy - scale * (se*(ca*x + sa*y) + ce*z))))

    faces = []
    for name in ('C' if only_c else 'ACB'):
        for voxel in sorted(parts[name]):
            x, y, z = [q - c for q, c in zip(voxel, center)]
            x += gap * offsets[name]
            depth = sum(a*b for a, b in zip((x, y, z), camera))
            for axis, direction in enumerate(camera):
                if abs(direction) < 1e-7:
                    continue
                neighbor = list(voxel)
                neighbor[axis] += 1 if direction > 0 else -1
                if tuple(neighbor) in (labels if gap == 0 and not only_c else parts[name]):
                    continue
                corners = []
                for a, b in [(0, 0), (0, 1), (1, 1), (1, 0)]:
                    d = [0] * 3
                    d[axis] = int(direction > 0)
                    d[(axis+1) % 3], d[(axis+2) % 3] = a, b
                    corners.append(project(x+d[0], y+d[1], z+d[2]))
                for u, v in corners:
                    assert 0 < u < W*SS and 0 < v < H*SS, (u, v, az, el, gap)
                faces.append((depth, axis, name, voxel, corners))
    for _, axis, name, q, polygon in sorted(faces):
        selected = only_c and q == mark
        fill = '#ffe69d' if selected else colors[name][axis]
        stroke = '#102e49' if selected else colors[name][-1]
        draw.polygon(polygon, fill)
        draw.line(polygon + polygon[:1], fill=stroke, width=6 if selected else 3, joint='curve')
    if not only_c and abs(az) < 1e-7 and abs(el) < 1e-7:
        outline = [project(-2, y, z) for y, z in [(2, 2), (-2, 2), (-2, -2), (2, -2)]]
        draw.line(outline + outline[:1], fill='#142f46', width=8, joint='curve')


def ease(t):
    t = min(1, max(0, t))
    return t*t*(3 - 2*t)


def render(kind, t):
    im = Image.new('RGB', (W*SS, H*SS), BG)
    if kind == 'assembly':
        close = ease(t / 27)
        turn = ease((t-31) / 22)
        draw_object(im, W/2, H/2, 1.24 - .50*close - .74*turn,
                    .235 + .229*close - .464*turn,
                    46 + 24*close + 20*turn, 6.67*(1-close))
    else:
        # The second camera is always antipodal. Follow a single marked cube.
        a = ease(t / 44)
        for i in [0, 1]:
            draw_object(im, W*(.25+.5*i), H/2, .75 + math.pi*(a+i),
                        .48*math.cos(math.pi*(a+i)), 68, only_c=True)
    return im.resize((W, H), Image.Resampling.LANCZOS)


def save(kind, count):
    frames = [render(kind, t) for t in range(count)]
    frames[0].save(OUT / (kind + '.png'), optimize=True)
    # One palette for the entire loop prevents color shimmer.
    strip = Image.new('RGB', (216, 120 * len(frames)))
    for i, im in enumerate(frames):
        strip.paste(im.resize((216, 120)), (0, 120*i))
    palette = strip.quantize(colors=128)
    frames = [im.quantize(palette=palette, dither=Image.Dither.NONE) for im in frames]
    delay = [850] + [60]*(count-2) + [1550] + [50]*(count-2)
    frames[0].save(OUT / (kind+'.gif'), save_all=True, loop=0, disposal=1,
                   duration=delay, append_images=frames[1:]+frames[-2:0:-1])


if __name__ == '__main__':
    save('assembly', 54)
    save('corners', 45)
