//! Breaks a sheet of glass around a point into solid pieces: faces, backs and cut sides.
//! Glass does not break into cells. Long cracks run out from the blow first, then short ones cross between them,
//! so the pieces are blades and wedges, tiny at the blow and big at the rim.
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

fn middle(poly: &[P]) -> P {
    let m = poly.len() as f32;
    poly.iter().fold([0.0, 0.0], |a, p| [a[0] + p[0] / m, a[1] + p[1] / m])
}
fn area(poly: &[P]) -> f32 {
    (0..poly.len()).map(|i| { let (a, b) = (poly[i], poly[(i + 1) % poly.len()]); a[0] * b[1] - b[0] * a[1] }).sum::<f32>().abs() * 0.5
}

/// Every piece, for one size of crack. Bigger `size`, fewer pieces.
fn crack(seed: u32, hit: P, w: f32, h: f32, spokes: usize, size: f32, pull: f32) -> Vec<Vec<P>> {
    let mut r = Rng(seed);
    let tau = std::f32::consts::TAU;
    // the long cracks. no two angles between them are alike
    let turn = r.next() * tau;
    let rays: Vec<f32> = (0..spokes).map(|i| turn + (i as f32 + (r.next() - 0.5) * 0.86) / spokes as f32 * tau).collect();
    let mut work: Vec<(Vec<P>, u32)> = Vec::new();
    let (mut a, mut b) = (Vec::new(), Vec::new());
    for i in 0..spokes {
        let (from, to) = (rays[i], rays[(i + 1) % spokes]);
        let (n0, n1) = ([from.sin(), -from.cos()], [-to.sin(), to.cos()]);
        clip(&[[0.0, 0.0], [w, 0.0], [w, h], [0.0, h]], n0, hit[0] * n0[0] + hit[1] * n0[1], &mut a);
        if a.len() < 3 { continue; }
        clip(&a, n1, hit[0] * n1[0] + hit[1] * n1[1], &mut b);
        if b.len() > 2 { work.push((b.clone(), 0)); }
    }
    let mut done = Vec::new();
    while let Some((poly, deep)) = work.pop() {
        let c = middle(&poly);
        let out = [c[0] - hit[0], c[1] - hit[1]];
        let d = out[0].hypot(out[1]).max(1.0);
        let out = [out[0] / d, out[1] / d];
        // how big a piece may be here
        let may = size * (0.16 + 1.25 * (d / h).powf(pull)) * (0.55 + 0.95 * r.next());
        let full = area(&poly);
        if full < may * may || deep > 14 || poly.len() < 3 {
            if full > 6.0 { done.push(poly); }
            continue;
        }
        let span = |n: P| { let v = poly.iter().map(|p| p[0] * n[0] + p[1] * n[1]); (v.clone().fold(f32::MAX, f32::min), v.fold(f32::MIN, f32::max)) };
        let side = [-out[1], out[0]];
        let (along, across) = (span(out), span(side));
        let long = (along.1 - along.0) / (across.1 - across.0).max(1.0);
        let chance = r.next();
        // blades may be three times as long as they are wide before they snap
        let (n, lean) = if chance < 0.24 { (if r.next() < 0.5 { out } else { side }, 1.5) } else if long > 1.25 + 1.7 * r.next() { (out, 1.25) } else { (side, 0.50) };
        let t = (r.next() - 0.5) * lean;
        let n = [n[0] * t.cos() - n[1] * t.sin(), n[0] * t.sin() + n[1] * t.cos()];
        let (lo, hi) = span(n);
        let at = lo + (hi - lo) * (0.5 + (r.next() - 0.5) * 0.42);
        clip(&poly, n, at, &mut a);
        clip(&poly, [-n[0], -n[1]], -at, &mut b);
        if a.len() < 3 || b.len() < 3 { done.push(poly.clone()); continue; }
        work.push((a.clone(), deep + 1));
        work.push((b.clone(), deep + 1));
    }
    done
}

/// Per vertex: position, centre of its piece, side (1 face, -1 back, 0 cut), distance to the edge, chance, edge normal.
#[allow(clippy::too_many_arguments)]
pub fn run(out: &mut Vec<f32>, seed: u32, x: f32, y: f32, w: f32, h: f32, count: usize, pull: f32) {
    out.clear();
    let spokes = ((count as f32).sqrt() * 0.95).clamp(9.0, 21.0) as usize;
    // look for the size that gives about as many pieces as were asked for
    let (mut lo, mut hi) = (h * 0.02, h * 1.2);
    for _ in 0..14 {
        let mid = (lo * hi).sqrt();
        if crack(seed, [x, y], w, h, spokes, mid, pull).len() > count { lo = mid } else { hi = mid }
    }
    let mut r = Rng(seed ^ 0x9e37);
    for poly in crack(seed, [x, y], w, h, spokes, (lo * hi).sqrt(), pull) {
        let m = poly.len();
        let c = middle(&poly);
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
