#!/usr/bin/env python3
"""Hero portrait: from the cutout to the images of the site.

Usage: python scripts/portrait.py [cutout.png] [--mono] [--face=X,Y]
Input: _photos/portrait-3-cutout.png (Karfalla, background removed; _photos/ is never published).
Steps:
  1. crop to the person, with some air above the head;
  2. clean the edge: the light of the wall that stays in the hair and on the cheek is replaced
     by the colour just inside the edge;
  3. grade for the night: highlights held down (the white shirt must not outshine the face or
     set off the glow of the desktop), the body darker towards the bottom, a touch warmer;
  4. fade the bottom (the body melts into the night) and the left edge (the arm cut by the frame);
  5. export public/portrait/karfalla.webp (1000 px high) and karfalla-sm.webp (640 px high).
With --mono: an editorial black and white (as in the reference), the skin lifted by the red
channel, a gentle S-curve, the shadows leaning to KD blue and the highlights to paper.
Prints the size ratio and the centre of the face (uv, y up), used by the dissolve.
"""
import os
import sys

import numpy as np
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ARGS = [a for a in sys.argv[1:] if not a.startswith('--')]
MONO = '--mono' in sys.argv
SRC = ARGS[0] if ARGS else os.path.join(ROOT, '_photos', 'portrait-3-cutout.png')
OUT = os.path.join(ROOT, 'public', 'portrait')
# centre of the face in the original photo (px): --face=X,Y
FACE = (575, 930)
for a in sys.argv[1:]:
    if a.startswith('--face='):
        FACE = tuple(int(v) for v in a.split('=', 1)[1].split(','))


def box_blur(a, r):
    """Box blur over the last two axes of an (h, w) or (h, w, c) array, radius r, via cumulative sums."""
    def blur_axis(x, axis):
        pad = [(0, 0)] * x.ndim
        pad[axis] = (r + 1, r)
        c = np.cumsum(np.pad(x, pad, mode='edge'), axis=axis)
        hi = np.take(c, range(2 * r + 1, c.shape[axis]), axis=axis)
        lo = np.take(c, range(0, c.shape[axis] - 2 * r - 1), axis=axis)
        return (hi - lo) / (2 * r + 1)
    return blur_axis(blur_axis(a, 0), 1)


def smoothstep(e0, e1, x):
    t = np.clip((x - e0) / (e1 - e0), 0, 1)
    return t * t * (3 - 2 * t)


def main():
    im = Image.open(SRC).convert('RGBA')
    a_full = np.asarray(im.getchannel('A'))
    ys, xs = np.nonzero(a_full > 16)
    top = max(0, ys.min() - 62)
    right = min(im.width, xs.max() + 28)
    box = (0, top, right, im.height)
    im = im.crop(box)
    px = np.asarray(im).astype(np.float32) / 255.0
    rgb, a = px[..., :3], px[..., 3]
    h, w = a.shape

    # 2. the edge: colour from just inside, where the wall light has not reached
    inner = (a > 0.92).astype(np.float32)
    est = box_blur(rgb * inner[..., None], 7) / np.maximum(box_blur(inner, 7), 1e-4)[..., None]
    keep = (a ** 3)[..., None]
    rgb = np.where(inner[..., None] > 0, rgb, est * (1 - keep) + rgb * keep)
    # and a slightly firmer edge
    a = np.clip((a - 0.06) / 0.94, 0, 1)

    # 3. the grade
    y = np.linspace(0, 1, h)[:, None]
    x = np.linspace(0, 1, w)[None, :]
    if MONO:
        # black and white: the red channel lifts dark skin, blue darkens what is blue
        g = rgb @ np.array([0.44, 0.45, 0.11], dtype=np.float32)
        # an S-curve: deeper blacks, a little air in the light, the skin keeps its depth
        g = np.clip(g + 1.1 * (g - 0.42) * g * (1 - g), 0, 1)
        # split tone: the brightness stays g; its tint leans to KD blue in the shadows and to
        # paper in the light
        t = smoothstep(0.12, 0.75, g)[..., None]
        tint = np.array([0.93, 0.96, 1.1], dtype=np.float32) * (1 - t) + np.array([1.015, 1.0, 0.97], dtype=np.float32) * t
        rgb = np.clip(g[..., None] * tint, 0, 1)
    lum = rgb @ np.array([0.2126, 0.7152, 0.0722], dtype=np.float32)
    # highlights held down: nothing whiter than about 0.8
    shoulder = 1.0 - 0.22 * smoothstep(0.55, 1.0, lum)
    rgb = rgb * shoulder[..., None]
    # the body goes darker towards the bottom; the face stays the brightest thing
    rgb = rgb * (1.0 - 0.5 * smoothstep(0.42, 1.0, y))[..., None]
    # a little contrast around the middle grey, a touch of warmth
    rgb = np.clip((rgb - 0.45) * 1.08 + 0.45, 0, 1)
    if not MONO:
        rgb = rgb * np.array([1.025, 1.0, 0.965], dtype=np.float32)

    # 4. the fades: the bottom always; a side only where the body is cut by the frame
    a = a * (1.0 - smoothstep(0.66, 0.99, y))
    if a[:, :3].mean() > 0.02:
        a = a * smoothstep(0.0, 0.12, x)
    if a[:, -3:].mean() > 0.02:
        a = a * (1.0 - smoothstep(0.88, 1.0, x))

    out = np.dstack([np.clip(rgb, 0, 1), np.clip(a, 0, 1)])
    img = Image.fromarray((out * 255 + 0.5).astype(np.uint8), 'RGBA')
    os.makedirs(OUT, exist_ok=True)
    for name, height in (('karfalla.webp', 1000), ('karfalla-sm.webp', 640)):
        width = round(w * height / h)
        path = os.path.join(OUT, name)
        img.resize((width, height), Image.LANCZOS).save(path, 'WEBP', quality=80, method=6, alpha_quality=90)
        print(f'{name}: {width}x{height}, {os.path.getsize(path) // 1024} KB')
    fx, fy = FACE[0] / w, 1 - (FACE[1] - top) / h
    print(f'aspect (w/h): {w / h:.4f}  face uv: ({fx:.3f}, {fy:.3f})  crop: {box}')


if __name__ == '__main__':
    main()
