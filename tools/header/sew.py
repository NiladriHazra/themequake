# sew.py <folder with pair.py's pictures> <site's static/page/header>
# rest.webp, rest-3x.webp: every thing as it lies there, which is all the page needs to begin with
# moves.webp: all their movements on one sheet, in three dots per px, fetched in a quiet moment. apps/web/src/lib/frames.ts knows where everything lies on it
import glob, os, sys
import numpy as np
from PIL import Image
A, B = sys.argv[1:]; os.makedirs(B, exist_ok=True)
# cell in css px, half size of the thing and the round of its corners
SIZE = {'badge': (98, 64, 36.8, 19.6, 19.6), 'ball': (64, 64, 19.6, 19.6, 19.6), 'toggle': (54, 34, 18.9, 10.8, 10.8), 'sheet': (40, 40, 11.8, 14.7, 2.6)}
def outside(part, w, h):
    """how far every dot is outside the thing, in css px"""
    W, H, hx, hy, r = SIZE[part]; d = h / H; y, x = np.mgrid[:h, :w]; qx, qy = np.abs((x + .5 - w / 2) / d) - hx + r, np.abs((y + .5 - h / 2) / d) - hy + r
    return np.hypot(np.maximum(qx, 0), np.maximum(qy, 0)) + np.minimum(np.maximum(qx, qy), 0) - r
def soft(f, part, k):
    """the shadow is gone before the picture ends, and by day it is lighter. k: how much night"""
    H, hy = SIZE[part][1], SIZE[part][3]; a = np.asarray(Image.open(f).convert('RGBA'), np.float32).copy(); out = outside(part, a.shape[1], a.shape[0])
    s = np.clip(out + .5, 0, 1); far = np.clip(1 - out / (H / 2 - hy - .4), 0, 1) ** 1.3; a[..., 3] *= 1 - s + s * far * (.62 + .38 * k); return Image.fromarray(a.round().astype(np.uint8)).convert('RGBa')
def load(name, night):
    fs = sorted(glob.glob(f'{A}/{name}-??.png')); return [soft(f, name.split('-')[0], night(i, len(fs))) for i, f in enumerate(fs)]
ball = load('ball', lambda i, n: min(1, max(0, (i - 2) / 25))); toggle = load('toggle', lambda i, n: i / (n - 1)); badge, sheet = ([load(f'{p}-{t}', lambda i, n, k=k: k) for k, t in enumerate(('day', 'night'))] for p in ('badge', 'sheet'))
class Sheet:
    def __init__(s, w, h, d): s.d, s.im = d, Image.new('RGBa', (w * d, h * d))
    def put(s, im, part, x, y, cut=None, bare=False):
        W, H = SIZE[part][:2]; im = im.resize((W * s.d, H * s.d), Image.LANCZOS)
        if bare: a = np.asarray(im, np.float32) * np.clip(.5 - outside(part, W * s.d, H * s.d), 0, 1)[..., None]; im = Image.frombytes('RGBa', im.size, a.round().astype(np.uint8).tobytes())
        if cut: im = im.crop([v * s.d for v in (cut[0], cut[1], cut[0] + cut[2], cut[1] + cut[2])])
        s.im.paste(im, (x * s.d, y * s.d))
    def save(s, name, q, aq=90): s.im.convert('RGBA').save(f'{B}/{name}.webp', quality=q, alpha_quality=aq, method=6); print(name, s.im.size, os.path.getsize(f'{B}/{name}.webp'))
for d, name in ((2, 'rest'), (3, 'rest-3x')):
    s = Sheet(196, 168, d)
    for k in (0, 1): s.put(badge[k][0], 'badge', 98 * k, 0); s.put(ball[(2, 27)[k]], 'ball', 64 * k, 64); s.put(toggle[-k], 'toggle', 128, 64 + 34 * k); s.put(sheet[k][4], 'sheet', 40 * k, 128) # the page's corner stands up a little
    s.save(name, 88)
# here only the things themselves: their shadows stay on the page underneath
s = Sheet(354, 686, 3)
for k in (0, 1):
    for j, i in enumerate((0, 2, 1)): s.put(badge[k][i], 'badge', 98 * j, 64 * k, None, True)
    for i in range(17): n = k * 17 + i; s.put(badge[k][2 + i], 'badge', n % 11 * 32, 128 + n // 11 * 32, (52, 16, 32, 32), True)
    for i in range(13): n = k * 13 + i; s.put(sheet[k][i], 'sheet', n % 8 * 40, 526 + n // 8 * 40, None, True)
for i in range(30): s.put(ball[i], 'ball', i % 8 * 42, 256 + i // 8 * 42, (11, 11, 42, 42), True)
for i in range(17): s.put(toggle[i], 'toggle', i % 6 * 54, 424 + i // 6 * 34, None, True)
s.save('moves', 60, 76)
