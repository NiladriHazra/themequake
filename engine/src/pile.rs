//! Boxes that fall, knock into each other and come to rest: every line, picture and button of the page.
use crate::Rng;
use std::cell::UnsafeCell;

const FRAMES: usize = 110;

#[derive(Clone, Copy)]
struct Body {
    x: [f32; 2],
    a: f32,
    v: [f32; 2],
    w: f32,
    e: [f32; 2],
    im: f32,
    ii: f32,
    wait: f32,
}
struct Film(UnsafeCell<(usize, Vec<[f32; 3]>)>);
unsafe impl Sync for Film {}
static FILM: Film = Film(UnsafeCell::new((0, Vec::new())));

fn dot(a: [f32; 2], b: [f32; 2]) -> f32 {
    a[0] * b[0] + a[1] * b[1]
}
fn cross(a: [f32; 2], b: [f32; 2]) -> f32 {
    a[0] * b[1] - a[1] * b[0]
}
fn corners(b: &Body) -> [[f32; 2]; 4] {
    let (s, c) = b.a.sin_cos();
    [[-1.0, -1.0], [1.0, -1.0], [1.0, 1.0], [-1.0, 1.0]].map(|k: [f32; 2]| {
        let l = [k[0] * b.e[0], k[1] * b.e[1]];
        [b.x[0] + l[0] * c - l[1] * s, b.x[1] + l[0] * s + l[1] * c]
    })
}
/// Least overlap along the sides of `a`: (gap, side).
fn split(a: &[[f32; 2]; 4], b: &[[f32; 2]; 4]) -> (f32, usize) {
    let mut best = (f32::MIN, 0);
    for i in 0..4 {
        let (p, q) = (a[i], a[(i + 1) % 4]);
        let l = (q[0] - p[0]).hypot(q[1] - p[1]).max(1e-6);
        let n = [(q[1] - p[1]) / l, -(q[0] - p[0]) / l];
        let g = b.iter().map(|c| dot([c[0] - p[0], c[1] - p[1]], n)).fold(f32::MAX, f32::min);
        if g > best.0 {
            best = (g, i);
        }
    }
    best
}
struct Touch {
    a: usize,
    b: usize,
    at: [f32; 2],
    n: [f32; 2],
    deep: f32,
    jn: f32,
    jt: f32,
    up: f32,
}

fn meet(i: usize, j: usize, a: &[[f32; 2]; 4], b: &[[f32; 2]; 4], out: &mut Vec<Touch>) {
    let (ga, ia) = split(a, b);
    if ga > 0.0 {
        return;
    }
    let (gb, ib) = split(b, a);
    if gb > 0.0 {
        return;
    }
    let (r, o, side, flip) = if ga >= gb - 0.0004 { (a, b, ia, false) } else { (b, a, ib, true) };
    let (p, q) = (r[side], r[(side + 1) % 4]);
    let l = (q[0] - p[0]).hypot(q[1] - p[1]).max(1e-6);
    let u = [(q[0] - p[0]) / l, (q[1] - p[1]) / l];
    let n = [u[1], -u[0]];
    // the side of the other box that faces this one most, cut to its length
    let mut face = 0;
    let mut low = f32::MAX;
    for k in 0..4 {
        let (c, d) = (o[k], o[(k + 1) % 4]);
        let m = (d[0] - c[0]).hypot(d[1] - c[1]).max(1e-6);
        let v = dot([(d[1] - c[1]) / m, -(d[0] - c[0]) / m], n);
        if v < low {
            low = v;
            face = k;
        }
    }
    let (mut c, mut d) = (o[face], o[(face + 1) % 4]);
    for (lim, s) in [(0.0, 1.0f32), (l, -1.0)] {
        let (tc, td) = ((dot([c[0] - p[0], c[1] - p[1]], u) - lim) * s, (dot([d[0] - p[0], d[1] - p[1]], u) - lim) * s);
        if tc < 0.0 && td < 0.0 {
            return;
        }
        if tc < 0.0 || td < 0.0 {
            let k = tc / (tc - td);
            let m = [c[0] + (d[0] - c[0]) * k, c[1] + (d[1] - c[1]) * k];
            if tc < 0.0 {
                c = m
            } else {
                d = m
            }
        }
    }
    let n = if flip { [-n[0], -n[1]] } else { n };
    for k in [c, d] {
        let g = dot([k[0] - p[0], k[1] - p[1]], [u[1], -u[0]]);
        if g <= 0.0 {
            out.push(Touch { a: i, b: j, at: k, n, deep: -g, jn: 0.0, jt: 0.0, up: 0.0 });
        }
    }
}

pub fn bake(boxes: &[f32], w: f32, h: f32, gravity: f32, bounce: f32, kick: f32, ox: f32, oy: f32) -> usize {
    let (n, film) = unsafe { &mut *FILM.0.get() };
    film.clear();
    let asp = w / h;
    let mut rng = Rng(5);
    let mut b: Vec<Body> = boxes
        .chunks_exact(4)
        .map(|c| {
            let e = [(c[2] / h).max(0.004), (c[3] / h * 0.82).max(0.004)];
            let m = (e[0] * e[1] * 4.0).max(0.0005);
            let x = [c[0] / h, c[1] / h];
            let d = [x[0] - ox / h, x[1] - oy / h];
            let l = d[0].hypot(d[1]).max(0.05);
            let k = kick * 0.5 * (-l * 1.4).exp();
            Body {
                x,
                a: 0.0,
                v: [d[0] / l * k + (rng.next() - 0.5) * 0.25 * kick, d[1] / l * k - rng.next() * 0.35 * kick],
                w: (rng.next() - 0.5) * 3.2 * kick * (0.12 / e[0]).min(1.6),
                e,
                im: 1.0 / m,
                ii: 3.0 / (m * (e[0] * e[0] + e[1] * e[1])),
                wait: l * 0.16 + rng.next() * 0.1,
            }
        })
        .collect();
    *n = b.len();
    // the floor and two walls
    for (x, y, ex, ey) in [(asp * 0.5, 1.5, 6.0, 0.5), (-0.5, 0.0, 0.5, 9.0), (asp + 0.5, 0.0, 0.5, 9.0)] {
        b.push(Body { x: [x, y], a: 0.0, v: [0.0; 2], w: 0.0, e: [ex, ey], im: 0.0, ii: 0.0, wait: 0.0 });
    }
    let steps = 3;
    let dt = 1.0 / 60.0 / steps as f32;
    let mut hits: Vec<Touch> = Vec::new();
    for f in 0..FRAMES {
        film.extend(b[..*n].iter().map(|q| [q.x[0], q.x[1], q.a]));
        for s in 0..steps {
            let now = f as f32 / 60.0 + s as f32 * dt;
            for q in b[..*n].iter_mut() {
                if now > q.wait {
                    q.v[1] += gravity * dt;
                }
            }
            hits.clear();
            let c: Vec<_> = b.iter().map(corners).collect();
            let r: Vec<_> = b.iter().map(|q| q.e[0].hypot(q.e[1])).collect();
            for i in 0..*n {
                if now < b[i].wait {
                    continue;
                }
                for j in i + 1..b.len() {
                    if j < *n && (now < b[j].wait || (b[i].x[0] - b[j].x[0]).hypot(b[i].x[1] - b[j].x[1]) > r[i] + r[j] || now < 0.35) {
                        continue;
                    }
                    meet(i, j, &c[i], &c[j], &mut hits);
                }
            }
            for h in hits.iter_mut() {
                let v = speed(&b, h);
                let vn = dot(v, h.n);
                h.up = if vn < -0.25 { -bounce * vn } else { 0.0 } + (h.deep - 0.0015).max(0.0).min(0.02) * 0.18 / dt;
            }
            for _ in 0..12 {
                for h in hits.iter_mut() {
                    let (ra, rb) = arms(&b, h);
                    let (ca, cb) = (cross(ra, h.n), cross(rb, h.n));
                    let m = b[h.a].im + b[h.b].im + ca * ca * b[h.a].ii + cb * cb * b[h.b].ii;
                    let was = h.jn;
                    h.jn = (was + (h.up - dot(speed(&b, h), h.n)) / m).max(0.0);
                    push(&mut b, h, [h.n[0] * (h.jn - was), h.n[1] * (h.jn - was)], ra, rb);
                    let t = [-h.n[1], h.n[0]];
                    let (ca, cb) = (cross(ra, t), cross(rb, t));
                    let m = b[h.a].im + b[h.b].im + ca * ca * b[h.a].ii + cb * cb * b[h.b].ii;
                    let was = h.jt;
                    h.jt = (was - dot(speed(&b, h), t) / m).clamp(-0.45 * h.jn, 0.45 * h.jn);
                    push(&mut b, h, [t[0] * (h.jt - was), t[1] * (h.jt - was)], ra, rb);
                }
            }
            for q in b[..*n].iter_mut() {
                if now < q.wait {
                    continue;
                }
                q.x[0] += q.v[0] * dt;
                q.x[1] += q.v[1] * dt;
                q.a += q.w * dt;
                q.w *= 0.998;
            }
        }
    }
    *n
}
fn arms(b: &[Body], h: &Touch) -> ([f32; 2], [f32; 2]) {
    let (p, q) = (b[h.a].x, b[h.b].x);
    ([h.at[0] - p[0], h.at[1] - p[1]], [h.at[0] - q[0], h.at[1] - q[1]])
}
fn speed(b: &[Body], h: &Touch) -> [f32; 2] {
    let (ra, rb) = arms(b, h);
    let (p, q) = (&b[h.a], &b[h.b]);
    [q.v[0] - q.w * rb[1] - p.v[0] + p.w * ra[1], q.v[1] + q.w * rb[0] - p.v[1] - p.w * ra[0]]
}
fn push(b: &mut [Body], h: &Touch, j: [f32; 2], ra: [f32; 2], rb: [f32; 2]) {
    let p = &mut b[h.a];
    p.v = [p.v[0] - j[0] * p.im, p.v[1] - j[1] * p.im];
    p.w -= cross(ra, j) * p.ii;
    let q = &mut b[h.b];
    q.v = [q.v[0] + j[0] * q.im, q.v[1] + j[1] * q.im];
    q.w += cross(rb, j) * q.ii;
}

pub fn at(out: &mut Vec<f32>, t: f32) {
    let (n, film) = unsafe { &*FILM.0.get() };
    out.clear();
    let f = (t.clamp(0.0, 1.0) * (FRAMES - 1) as f32).min((FRAMES - 1) as f32 - 0.001);
    let i = f as usize;
    let k = f - i as f32;
    for j in 0..*n {
        let (a, b) = (film[i * n + j], film[(i + 1) * n + j]);
        out.extend([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]);
    }
}
