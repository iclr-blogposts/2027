"""Frames for fm_trajectory.html: the flow matching interpolant X_t = (1 - t) X_0 + t X_1 on an image.

X_1 is the Apollo 11 photo of Buzz Aldrin (NASA, public domain; assets/img/2027-04-30-flowmaps/buzz.jpeg), centre-cropped
to a square and scaled to [-1, 1]; X_0 is Gaussian noise, one fixed draw shared by every frame. Writes fm_t{000,033,067,100}.jpg next to the widget.

Usage (conda env main):  python make_fm_frames.py [--size 320] [--seed 0]
"""
import argparse, os

import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.dirname(HERE)   # the widget's folder
SRC = os.path.join(OUT, '..', '..', 'img', '2027-04-30-flowmaps', 'buzz.jpeg')
TIMES = [0.0, 0.33, 0.67, 1.0]


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--size', type=int, default=320, help='frame side in px (shown at ~170 px, so ~2x for sharp screens)')
    ap.add_argument('--seed', type=int, default=0)
    ap.add_argument('--quality', type=int, default=88)
    args = ap.parse_args()

    im = Image.open(SRC).convert('RGB')
    w, h = im.size; side = min(w, h)
    im = im.crop(((w - side) // 2, (h - side) // 2, (w - side) // 2 + side, (h - side) // 2 + side))   # centre square
    x1 = im.resize((args.size, args.size), Image.LANCZOS)
    x1 = np.asarray(x1, dtype=np.float32) / 127.5 - 1.0
    x0 = np.random.default_rng(args.seed).standard_normal(x1.shape).astype(np.float32)
    for t in TIMES:
        xt = (1 - t) * x0 + t * x1
        img = np.clip((xt + 1.0) * 127.5, 0, 255).astype(np.uint8)
        path = os.path.join(OUT, f'fm_t{round(t * 100):03d}.jpg')
        Image.fromarray(img).save(path, quality=args.quality)
        print(path, os.path.getsize(path) // 1024, 'KiB')


if __name__ == '__main__':
    main()
