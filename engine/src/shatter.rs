//! Breaks a sheet of glass around a point into solid pieces: faces, backs and cut sides.
use crate::Rng;

type P = [f32; 2];

fn clip(poly: &[P], n: P, d: f32, out: &mut Vec<P>) {
    out.clear();
    for i in 0..poly.len() {
        let (a, b) = (poly[i], poly[(i + 1) % poly.len()]);
        let (da, db) = (a[0] * n[0] + a[1] * n[1] - d, b[0] * n[0] + b[1] * n[1] - d);
        if da <= 0.0 {
            out.push(a);
        }
        if (da < 0.0 && db > 0.0) || (da > 0.0 && db < 0.0) {
            let t = da / (da - db);
            out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]);
        }
    }
}

/// Per vertex: position, centre of its piece, side (1 face, -1 back, 0 cut), distance to the edge, chance, edge normal.
#[allow(clippy::too_many_arguments)]
pub fn run(out: &mut Vec<f32>, seed: u32, x: f32, y: f32, w: f32, h: f32, count: usize, pull: f32) {
    out.clear();
    let mut r = Rng(seed);
    let far = [(0.0, 0.0), (w, 0.0), (0.0, h), (w, h)].iter().map(|c: &(f32, f32)| (c.0 - x).hypot(c.1 - y)).fold(0.0, f32::max);
    let mut sites: Vec<P> = Vec::with_capacity(count);
    let mut tries = 0;
    while sites.len() < count && tries < count * 60 {
        tries += 1;
        // crowded at the hit and wide further out
        let d = far * r.next().powf(pull);
        let spokes = 15.0;
        let a = ((r.next() * spokes).floor() + 0.5 + (r.next() - 0.5) * 0.85) / spokes * std::f32::consts::TAU;
        let p = [x + a.cos() * d, y + a.sin() * d];
        if p[0] > 0.0 && p[0] < w && p[1] > 0.0 && p[1] < h {
            sites.push(p);
        }
    }
    let (mut poly, mut next) = (Vec::with_capacity(24), Vec::with_capacity(24));
    for (i, s) in sites.iter().enumerate() {
        poly.clear();
        poly.extend([[0.0, 0.0], [w, 0.0], [w, h], [0.0, h]]);
        for (j, o) in sites.iter().enumerate() {
            if i == j {
                continue;
            }
            let n = [o[0] - s[0], o[1] - s[1]];
            let l = n[0].hypot(n[1]).max(1e-4);
            let n = [n[0] / l, n[1] / l];
            clip(&poly, n, (s[0] + o[0]) * 0.5 * n[0] + (s[1] + o[1]) * 0.5 * n[1], &mut next);
            std::mem::swap(&mut poly, &mut next);
            if poly.len() < 3 {
                break;
            }
        }
        if poly.len() < 3 {
            continue;
        }
        let m = poly.len();
        let c = poly.iter().fold([0.0, 0.0], |a, p| [a[0] + p[0] / m as f32, a[1] + p[1] / m as f32]);
        let chance = r.next();
        for k in 0..m {
            let (a, b) = (poly[k], poly[(k + 1) % m]);
            let (ex, ey) = (b[0] - a[0], b[1] - a[1]);
            let l = ex.hypot(ey);
            if l < 0.01 {
                continue;
            }
            let n = [ey / l, -ex / l];
            let deep = ((a[0] - c[0]) * n[0] + (a[1] - c[1]) * n[1]).abs();
            let mut put = |p: P, side: f32, e: f32| out.extend([p[0], p[1], c[0], c[1], side, e, chance, n[0], n[1]]);
            for side in [1.0, -1.0] {
                put(c, side, deep);
                put(a, side, 0.0);
                put(b, side, 0.0);
            }
            // a cut side: the last number says which end of it, so the shader can give it depth
            for (p, z) in [(a, 1.0), (b, 1.0), (b, -1.0), (a, 1.0), (b, -1.0), (a, -1.0)] {
                put(p, 0.0, z);
            }
        }
    }
}
