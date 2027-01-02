# sew.py <folder with pair.py's pictures> <site's static/page/header> : the strips, and the first picture of each to have at once
import glob, os, sys
import numpy as np
from PIL import Image
A, B = sys.argv[1:]; os.makedirs(B, exist_ok=True); HIGH, ROW = 64, 8
def soft(f, part, k):
    """the shadow is gone before the picture ends, and by day it is lighter. k: how much night"""
    a = np.asarray(Image.open(f).convert('RGBA'), np.float32); h, w = a.shape[:2]; d = h / HIGH; y, x = np.mgrid[:h, :w]; x, y = (x + .5 - w / 2) / d, (y + .5 - h / 2) / d
    out = np.hypot(np.maximum(np.abs(x) - (0 if part == 'ball' else .86 * 20), 0), y) - 19.6          # css px outside the brass
    s = np.clip((out + .5), 0, 1); far = np.clip(1 - out / 12, 0, 1) ** 1.3; a[..., 3] *= 1 - s + s * far * (.62 + .38 * k); return Image.fromarray(a.round().astype(np.uint8)).convert('RGBa')
for part in ('ball', 'badge-day', 'badge-night'):
    files = sorted(glob.glob(f'{A}/{part}-??.png')); n = len(files); shots = [soft(f, part, {'badge-day': 0, 'badge-night': 1}.get(part, min(1, max(0, (i - 2) / 25)))) for i, f in enumerate(files)]
    wide = round(shots[0].width / shots[0].height * HIGH); at = lambda i, d: shots[i].resize((wide * d, HIGH * d), Image.LANCZOS)
    rows = -(-n // ROW); strip = Image.new('RGBa', (ROW * wide * 2, rows * HIGH * 2))
    for i in range(n): strip.paste(at(i, 2), (i % ROW * wide * 2, i // ROW * HIGH * 2))
    strip.convert('RGBA').save(f'{B}/{part}-strip.webp', quality=86, alpha_quality=90, method=6)
    for name, i in ((('ball-day', 2), ('ball-night', 27)) if part == 'ball' else ((part, 0),)):
        for d, t in ((2, ''), (3, '-3x')): at(i, d).convert('RGBA').save(f'{B}/{name}{t}.webp', quality=88, alpha_quality=92, method=6)
for f in sorted(glob.glob(f'{B}/*')): print(os.path.basename(f), os.path.getsize(f))
