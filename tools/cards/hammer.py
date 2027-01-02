# our hammer as real meshes, from the same distances that the effect draws it with: hammer.py <out.npz>
import sys
import numpy as np
from skimage.measure import marching_cubes
ab, mn, mx = np.abs, np.minimum, np.maximum
hyp = lambda *a: np.sqrt(sum(x * x for x in a))
def ss(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def box(x, y, z, b, r):
    q = [ab(x) - b[0] + r, ab(y) - b[1] + r, ab(z) - b[2] + r]
    return hyp(*[mx(v, 0) for v in q]) + mn(mx(mx(q[0], q[1]), q[2]), 0) - r
def smax(a, b, k): h = mx(k - ab(a - b), 0) / k; return mx(a, b) + h * h * k / 4
def slab(x, y, z):
    h = box(x, y, z, (.62, .36, .36), .02)
    h = smax(h, (ab(y) + ab(z)) * .7071 - .425, .012)
    return smax(h, (ab(x) + mx(ab(y), ab(z))) * .7071 - .645, .012)
def knot(a, b):
    w, s = .03, 0
    for i in range(3):
        c, n = np.cos(i * 2.0944), np.sin(i * 2.0944); u, v = c * a - n * b, n * a + c * b - .062
        s = mx(s, ss(w * .5, w * .25, ab(hyp(u, v) - .098)))
    return mx(s, ss(w * .5, w * .25, ab(hyp(a, b) - .185)))
def grid(lo, hi, d):
    ax = [np.arange(l, h + d, d, dtype=np.float32) for l, h in zip(lo, hi)]
    return np.meshgrid(*ax, indexing='ij', sparse=True)
def mesh(f, lo, hi, d, tell=None):
    g = grid(lo, hi, d); v = np.broadcast_to(f(*g), tuple(a.size for a in g)).astype(np.float32)
    p, t, n, _ = marching_cubes(v, 0, spacing=(d,) * 3); p = p + np.array(lo)
    return p, t[:, ::-1], (tell(*p.T) if tell else np.zeros(len(p)))
def carve(x, y, z):
    a, b, c = ab(x), ab(y), ab(z)
    big_z, big_y = (c > b), (b >= c)
    u, v = x, np.where(big_z, y, z)
    side = a < .33
    k = np.where(side, knot(u, v), 0.)
    k = mx(k, np.where(side, ss(.009, .004, ab(mx(ab(u) - .285, ab(v) - .22))), 0.))
    end = a > .6
    return np.where(end, knot(y * 1.05, z * 1.05), k)
def head(x, y, z):
    h = slab(x, y, z); h = mx(h, -(ab(ab(x) - .40) - .013))
    for s in (1,):
        h = mx(h, -box(ab(x), y, ab(z) - .372, (.31, .245, .026), .012)); h = mx(h, -box(x, ab(y) - .372, z, (.31, .026, .245), .012))
    h = mn(h, slab(x * 1.03, y * 1.03, z * 1.03) / 1.03)
    return h + .007 * carve(x, y, z)
def polar(x, z): return hyp(x, z), np.arctan2(z, x)
def leather(x, y, z):                      # y from the middle of the head, downwards is minus
    q = y + 1.05; r, a = polar(x, z); s1, s2 = np.sin(q * 13 + a), np.sin(q * 13 - a)
    return mx(r - .078 - .02 * mx(ab(s1) ** .6 * (s1 * s2 > 0), .75 * mx(ab(s1), ab(s2))), ab(q) - .68) * .75
def ring(x, y, z, R, w, rr): r, _ = polar(x, z); return hyp(mx(ab(r - R * .5) - R * .5 + rr, 0), mx(ab(y) - w + rr, 0)) - rr
def brass(x, y, z):
    r, a = polar(x, z); d = ring(x, y + .41, z, .135, .08, .02)
    d = mn(d, ring(x, y + 1.72, z, .123, .078, .02)); d = mn(d, hyp(r - .098, y + 1.46) - .022); d = mn(d, hyp(r - .098, y + .62) - .022)
    k = hyp(x / .115, (y + 1.84) / .075, z / .115); d = mn(d, (k - 1) * .075 + .006 * np.sin(a * 10))
    return d
def band(x, y, z): return mx(slab(x * 1.012, y * 1.012, z * 1.012) / 1.012, ab(ab(x) - .40) - .009)
def strap(x, y, z):
    sy = y + 2.06; sz = z + .05 * sy
    b0 = ab(hyp(x * (1.3 + 1.1 * ss(-.10, .19, sy)), sy) - .185) - .007; b1 = ab(sz) - .034
    return (hyp(mx(b0, 0), mx(b1, 0)) + mn(mx(b0, b1), 0) - .008) * .5
out = {}
for n, f, lo, hi, d, tell in (
    ('steel', head, (-.68, -.42, -.42), (.68, .42, .42), .0055, carve), ('band', band, (-.46, -.42, -.42), (.46, .42, .42), .007, None),
    ('leather', leather, (-.13, -1.76, -.13), (.13, -.36, .13), .0035, lambda x, y, z: ss(.10, .55, ab(np.where(np.sin((y + 1.05) * 13 + np.arctan2(z, x)) * np.sin((y + 1.05) * 13 - np.arctan2(z, x)) > 0, np.sin((y + 1.05) * 13 + np.arctan2(z, x)), np.sin((y + 1.05) * 13 - np.arctan2(z, x)))))),
    ('brass', brass, (-.17, -1.95, -.17), (.17, -.30, .17), .004, None), ('strap', strap, (-.22, -2.3, -.07), (.22, -1.86, .07), .003, None)):
    p, t, k = mesh(f, lo, hi, d, tell); out |= {n + '_p': p.astype(np.float32), n + '_t': t.astype(np.int32), n + '_k': np.asarray(k, np.float32)}; print(n, len(p))
np.savez_compressed(sys.argv[1], **out)
