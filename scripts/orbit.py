#!/usr/bin/env python3
"""Small 16:9 cards for the orbit of the hero: public/work/<slug>/orbit.webp (400 x 225).

Usage: python scripts/orbit.py
The orbit shows the ten projects from the first second, on a slow line: each card must be
light (about 10 KB). Same rule as the column: the `card` visual when there is one, else the
cover, cropped to 16:9 when it is close to it, shown whole on the colour of the identity
otherwise.
"""
import json
import math
import os
import re

from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
W, H = 400, 225


def projects():
    src = open(os.path.join(ROOT, 'src', 'content', 'projects.ts'), encoding='utf-8').read()
    out = []
    for block in re.split(r'\n  \{\n', src)[1:]:
        slug = re.search(r"slug: '([^']+)'", block)
        if not slug:
            continue
        cover = re.search(r'\bcover: (\d+)', block)
        tone = re.search(r"tone: '(#[0-9A-Fa-f]{6})'", block)
        card = re.search(r"card: \{[^}]*src: '([^']+)'", block)
        out.append({
            'slug': slug.group(1),
            'cover': int(cover.group(1)) if cover else 0,
            'tone': tone.group(1) if tone else '#111111',
            'card': card.group(1) if card else None,
        })
    return out


def main():
    media = json.load(open(os.path.join(ROOT, 'src', 'content', 'media.json'), encoding='utf-8'))
    total = 0
    for p in projects():
        path = p['card'] or media[p['slug']][p['cover']]['src']
        im = Image.open(os.path.join(ROOT, 'public', path)).convert('RGB')
        a = im.width / im.height
        if p['card'] or abs(math.log(a / (W / H))) <= 0.18:
            # cover: crop to 16:9 around the centre
            if a > W / H:
                nw = round(im.height * W / H)
                im = im.crop(((im.width - nw) // 2, 0, (im.width + nw) // 2, im.height))
            else:
                nh = round(im.width * H / W)
                im = im.crop((0, (im.height - nh) // 2, im.width, (im.height + nh) // 2))
            out = im.resize((W, H), Image.LANCZOS)
        else:
            # contain: the whole cover on the colour of the identity, with a little air
            k = min(W * 0.9 / im.width, H * 0.9 / im.height)
            small = im.resize((max(1, round(im.width * k)), max(1, round(im.height * k))), Image.LANCZOS)
            out = Image.new('RGB', (W, H), p['tone'])
            out.paste(small, ((W - small.width) // 2, (H - small.height) // 2))
        dst = os.path.join(ROOT, 'public', 'work', p['slug'], 'orbit.webp')
        out.save(dst, 'WEBP', quality=74, method=6)
        kb = os.path.getsize(dst) / 1024
        total += kb
        print(f"{p['slug']}: {kb:.1f} KB")
    print(f'total: {total:.0f} KB')


if __name__ == '__main__':
    main()
