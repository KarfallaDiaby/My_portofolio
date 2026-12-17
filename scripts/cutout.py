#!/usr/bin/env python3
"""Cut a portrait out of a plain, light background, without any service: a luminance key.

Usage: python scripts/cutout.py <photo> <out.png>
The background must be plain and lighter than the person (the Gemini prompt asks for a
seamless light grey backdrop). Steps:
  1. find the backdrop: the light region that touches the border of the photo, and model its
     brightness smoothly (a backdrop is never lit quite evenly);
  2. the alpha comes from how much darker than the backdrop each pixel is, on a soft ramp,
     so the hair keeps its fine edge;
  3. a light place inside the person (a sheen on the forehead) is not the backdrop: only what
     is connected to the border can be transparent;
  4. the colour of the edge pixels is freed from the backdrop (un-mixed), so no light halo
     stays around the hair.
"""
import sys

import numpy as np
from PIL import Image, ImageDraw


def box_blur(a, r):
    """Box blur over the first two axes, radius r, by cumulative sums."""
    def blur_axis(x, axis):
        pad = [(0, 0)] * x.ndim
        pad[axis] = (r + 1, r)
        c = np.cumsum(np.pad(x, pad, mode='edge'), axis=axis)
        hi = np.take(c, range(2 * r + 1, c.shape[axis]), axis=axis)
        lo = np.take(c, range(0, c.shape[axis] - 2 * r - 1), axis=axis)
        return (hi - lo) / (2 * r + 1)
    return blur_axis(blur_axis(a, 0), 1)


def connected_to_border(mask):
    """The pixels of a boolean mask that are connected to the border of the image."""
    h, w = mask.shape
    # a copy: an image made from an array shares its (read-only) memory, and a fill on it is lost
    img = Image.fromarray((mask * 255).astype(np.uint8), 'L').copy()
    px = img.load()
    border = [(x, 0) for x in range(w)] + [(x, h - 1) for x in range(w)] + [(0, y) for y in range(h)] + [(w - 1, y) for y in range(h)]
    for xy in border:
        if px[xy] == 255:
            ImageDraw.floodfill(img, xy, 128, thresh=0)
    return np.asarray(img) == 128


def main():
    src, dst = sys.argv[1], sys.argv[2]
    rgb = np.asarray(Image.open(src).convert('RGB')).astype(np.float32) / 255
    L = rgb @ np.array([0.2126, 0.7152, 0.0722], dtype=np.float32)

    # 1. the backdrop, and its light: a smooth surface (second degree in x and y) fitted to
    #    the backdrop, so it is defined everywhere, also behind the person
    back = connected_to_border(L > 0.72)
    h, w = L.shape
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    xx /= w
    yy /= h
    feats = lambda x, y: np.stack([np.ones_like(x), x, y, x * x, y * y, x * y], -1)
    sel = np.flatnonzero(back.ravel())[:: max(1, int(back.sum() // 60000))]
    A = feats(xx.ravel()[sel], yy.ravel()[sel])
    coef, *_ = np.linalg.lstsq(A, rgb.reshape(-1, 3)[sel], rcond=None)
    bg = np.clip(feats(xx, yy) @ coef, 0, 1).astype(np.float32)
    bgL = bg @ np.array([0.2126, 0.7152, 0.0722], dtype=np.float32)

    # 2. a first, steep key: what is clearly the person
    diff = bgL - L
    a = np.clip((diff - 0.05) / 0.12, 0, 1)
    # only the backdrop connected to the border may be transparent (a sheen on the forehead
    # is not the backdrop)
    open_ = connected_to_border(a < 0.5)
    a = np.where(open_, a, 1.0)

    # 3. the edge, done properly: a pixel of the edge is a mix of the person and the backdrop.
    #    The colour of the person there is taken from just inside (the core, a little eroded),
    #    and the alpha is how far the pixel is from the backdrop towards that colour. A tuft of
    #    hair half over the backdrop is half transparent and dark, not opaque and grey.
    core = (box_blur((a > 0.99).astype(np.float32), 2) > 0.999).astype(np.float32)
    num = rgb * core[..., None]
    den = core.copy()
    for _ in range(2):
        num = box_blur(num, 5)
        den = box_blur(den, 5)
    fg_est = num / np.maximum(den, 1e-4)[..., None]
    fgL = fg_est @ np.array([0.2126, 0.7152, 0.0722], dtype=np.float32)
    edge_a = np.clip((bgL - L) / np.maximum(bgL - fgL, 0.08), 0, 1)
    band = (core < 0.5) & (den > 0.02)
    a = np.where(core > 0.5, 1.0, np.where(band, np.minimum(edge_a, a + 0.15), a * 0.6))
    a = np.clip(box_blur(a, 1), 0, 1)
    fg = np.where(core[..., None] > 0.5, rgb, np.where(band[..., None], fg_est, rgb))

    out = np.dstack([fg, a])
    Image.fromarray((out * 255 + 0.5).astype(np.uint8), 'RGBA').save(dst)
    ys, xs = np.nonzero(a > 0.06)
    print(f'saved {dst}: {rgb.shape[1]}x{rgb.shape[0]}, subject box x {xs.min()}..{xs.max()}, y {ys.min()}..{ys.max()}')


if __name__ == '__main__':
    main()
