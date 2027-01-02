# our hammer as real meshes, from the same distances that the effect draws it with (static/themequake/models/hammer.js): hammer.py <out.npz>
# y is measured from the middle of the head, x points out of the broad face
import sys
import numpy as np
from skimage.measure import marching_cubes
ab, mn, mx = np.abs, np.minimum, np.maximum
hyp = lambda *a: np.sqrt(sum(x * x for x in a))
def ss(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
mix = lambda a, b, k: a + (b - a) * k
def turned(u, v, c, b, r):                 # a ring or a drum, u along its axis and v away from it
    p, q = ab(u - c[0]) - b[0] + r, ab(v - c[1]) - b[1] + r; return hyp(mx(p, 0), mx(q, 0)) + mn(mx(p, q), 0) - r
def ell(x, y, z, r): return (hyp(x / r[0], y / r[1], z / r[2]) - 1) * min(r)
def steel(x, y, z):
    f = np.where(x > 0, 1., 0.); a, r = ab(x), hyp(y, z); big = mix(.335, .415, f)
    d = turned(a + mix(.9 * mx(r - .10, 0) ** 2, .10 * r * r, f), r, (.465, 0), (.175, big), mix(.07, .035, f))
    d = mx(d, -turned(a, r, (mix(.39, .53, f), big), (.008, .014), .002))
    return mn(d, ell(x, y + 2.03, z, (.135, .125, .135)))
def enamel(x, y, z): return turned(x, hyp(y, z), (0, 0), (.34, .335 + .010 * ab(np.cos(np.arctan2(z, y) * 8 + np.pi / 2)) - .35 * x * x + .10 * x), .02) * .8
def belly(y): return .078 + .020 * ss(-.75, -1.45, y) - .014 * ss(-1.62, -1.95, y) + .012 * ss(-.62, -.36, y)
def wood(x, y, z): return mx(hyp(x, z * .90) - belly(y), ab(y + 1.1) - .86) * .9
def bands(x, y, z): r = hyp(y, z); return mn(turned(x, r, (.268, 0), (.030, .392), .018), turned(x, r, (-.268, 0), (.030, .322), .018))
def brass(x, y, z):
    r = hyp(x, z); d = ell(x, y - .350, z, (.105, .060, .105))
    for c, w, h, k in ((-.335, .150, .075, .02), (-.425, .118, .045, .015), (-1.22, belly(-1.22) + .016, .016, .010), (-1.90, .105, .030, .014)): d = mn(d, turned(r, y, (0, c), (w, h), k))
    return d
out = {}
for n, f, lo, hi, d in (('steel', steel, (-.68, -.45, -.45), (.68, .45, .45), .006), ('ball', steel, (-.16, -2.18, -.16), (.16, -1.88, .16), .004), ('enamel', enamel, (-.36, -.40, -.40), (.36, .40, .40), .005),
                        ('wood', wood, (-.13, -2.0, -.13), (.13, -.22, .13), .004), ('band', bands, (-.32, -.42, -.42), (.32, .42, .42), .005), ('brass', brass, (-.18, -1.96, -.18), (.18, .43, .18), .0045)):
    ax = [np.arange(l, h + d, d, dtype=np.float32) for l, h in zip(lo, hi)]; g = np.meshgrid(*ax, indexing='ij', sparse=True)
    v = np.broadcast_to(f(*g), tuple(a.size for a in ax)).astype(np.float32); p, t, _, _ = marching_cubes(v, 0, spacing=(d,) * 3)
    out |= {n + '_p': (p + np.array(lo)).astype(np.float32), n + '_t': t[:, ::-1].astype(np.int32)}; print(n, len(p))
np.savez_compressed(sys.argv[1], **out)
