//! The page as a sheet of cloth, pinched where it was clicked and whipped away.
use crate::Rng;
use std::cell::UnsafeCell;

pub const NX: usize = 64;
pub const NY: usize = 42;
const N: usize = NX * NY;
const FRAMES: usize = 96;

struct Film(UnsafeCell<Vec<[f32; 3]>>);
unsafe impl Sync for Film {}
static FILM: Film = Film(UnsafeCell::new(Vec::new()));

#[inline]
fn pull(p: &mut [[f32; 3]], a: usize, b: usize, rest: f32, k: f32, held: &[bool]) {
    let (pa, pb) = (p[a], p[b]);
    let d = [pb[0] - pa[0], pb[1] - pa[1], pb[2] - pa[2]];
    let l = (d[0] * d[0] + d[1] * d[1] + d[2] * d[2]).sqrt().max(1e-6);
    let (wa, wb) = (if held[a] { 0.0 } else { 1.0 }, if held[b] { 0.0 } else { 1.0 });
    let s = wa + wb;
    if s == 0.0 {
        return;
    }
    let f = (l - rest) / l * k / s;
    for i in 0..3 {
        p[a][i] += d[i] * f * wa;
        p[b][i] -= d[i] * f * wb;
    }
}

pub fn bake(w: f32, h: f32, ox: f32, oy: f32, stiff: f32, flutter: f32) -> usize {
    let film = unsafe { &mut *FILM.0.get() };
    film.clear();
    // everything in heights of the page
    let asp = w / h;
    let o = [ox / h, oy / h];
    let (dx, dy) = (asp / (NX - 1) as f32, 1.0 / (NY - 1) as f32);
    let mut rng = Rng(11);
    let mut p: Vec<[f32; 3]> = (0..N).map(|i| [(i % NX) as f32 * dx, (i / NX) as f32 * dy, rng.next() * 0.0015]).collect();
    let mut old = p.clone();
    let home = p.clone();
    let grip = 0.05;
    let held: Vec<bool> = home.iter().map(|q| (q[0] - o[0]).hypot(q[1] - o[1]) < grip).collect();
    let leash: Vec<f32> = home.iter().map(|q| (q[0] - o[0]).hypot(q[1] - o[1])).collect();
    // away from the middle of the page, so the whole sheet has to follow
    let mut dir = [o[0] - asp * 0.5, (o[1] - 0.5) * 1.1 - 0.12];
    let l = dir[0].hypot(dir[1]).max(1e-3);
    dir = [dir[0] / l, dir[1] / l];
    let far = asp.hypot(1.0) + 0.9;
    let phase: Vec<f32> = (0..N).map(|_| rng.next() * 6.28).collect();
    let steps = 2;
    let dt = 1.0 / 60.0 / steps as f32;
    for f in 0..FRAMES {
        film.extend_from_slice(&p);
        for s in 0..steps {
            let t = (f as f32 + s as f32 / steps as f32) / (FRAMES - 1) as f32;
            // a small gather first, a held breath, then away
            let back = -0.05 * (t / 0.2).min(1.0) * (1.0 - ((t - 0.2) / 0.12).clamp(0.0, 1.0));
            let go = ((t - 0.2) / 0.74).max(0.0);
            let run = back + far * go * go * (1.55 - 0.55 * go);
            let lift = 0.26 * (1.0 - (-t * 9.0).exp()) + 0.1 * go;
            let squeeze = 1.0 - 0.75 * (t / 0.18).min(1.0);
            for i in 0..N {
                if held[i] {
                    old[i] = p[i];
                    p[i] = [o[0] + (home[i][0] - o[0]) * squeeze + dir[0] * run, o[1] + (home[i][1] - o[1]) * squeeze + dir[1] * run, lift + 0.02 * (i % 3) as f32];
                    continue;
                }
                let q = p[i];
                let v = [(q[0] - old[i][0]) * 0.985, (q[1] - old[i][1]) * 0.985, (q[2] - old[i][2]) * 0.975];
                old[i] = q;
                let gust = flutter * go.min(1.0) * ((q[0] * 7.0 + t * 26.0).sin() * (q[1] * 6.0 - t * 19.0 + phase[i] * 0.08).cos());
                p[i] = [q[0] + v[0], q[1] + v[1] + 0.35 * dt * dt * go.min(1.0), q[2] + v[2] + (gust * 9.0 - 1.1) * dt * dt];
            }
            for _ in 0..12 {
                for y in 0..NY {
                    for x in 0..NX {
                        let i = y * NX + x;
                        if x + 1 < NX {
                            pull(&mut p, i, i + 1, dx, 1.0, &held);
                        }
                        if y + 1 < NY {
                            pull(&mut p, i, i + NX, dy, 1.0, &held);
                        }
                        if x + 1 < NX && y + 1 < NY {
                            let d = dx.hypot(dy);
                            pull(&mut p, i, i + NX + 1, d, 0.35 * stiff, &held);
                            pull(&mut p, i + 1, i + NX, d, 0.35 * stiff, &held);
                        }
                        if x + 2 < NX {
                            pull(&mut p, i, i + 2, dx * 2.0, 0.12 * stiff, &held);
                        }
                        if y + 2 < NY {
                            pull(&mut p, i, i + 2 * NX, dy * 2.0, 0.12 * stiff, &held);
                        }
                    }
                }
            }
            // cloth does not stretch: nobody is further from the hand than the cloth between them
            let hand = [o[0] + dir[0] * run, o[1] + dir[1] * run, lift];
            for i in 0..N {
                if held[i] {
                    continue;
                }
                let d = [p[i][0] - hand[0], p[i][1] - hand[1], p[i][2] - hand[2]];
                let l = (d[0] * d[0] + d[1] * d[1] + d[2] * d[2]).sqrt();
                let max = leash[i] * 1.02 + 0.012;
                if l > max {
                    for k in 0..3 {
                        p[i][k] = hand[k] + d[k] * max / l;
                    }
                }
                p[i][2] = p[i][2].clamp(0.0, 0.8);
                // the table has some grip
                if p[i][2] < 0.003 {
                    for k in 0..2 {
                        old[i][k] += (p[i][k] - old[i][k]) * 0.3;
                    }
                }
            }
        }
    }
    NX << 16 | NY
}

/// Position and normal of every point at a moment.
pub fn at(out: &mut Vec<f32>, t: f32) {
    let film = unsafe { &*FILM.0.get() };
    out.clear();
    if film.len() < N * FRAMES {
        return;
    }
    let f = (t.clamp(0.0, 1.0) * (FRAMES - 1) as f32).min((FRAMES - 1) as f32 - 0.001);
    let i = f as usize;
    let k = f - i as f32;
    let (a, b) = (&film[i * N..(i + 1) * N], &film[(i + 1) * N..(i + 2) * N]);
    let q = |x: usize, y: usize| {
        let j = y * NX + x;
        [a[j][0] + (b[j][0] - a[j][0]) * k, a[j][1] + (b[j][1] - a[j][1]) * k, a[j][2] + (b[j][2] - a[j][2]) * k]
    };
    for y in 0..NY {
        for x in 0..NX {
            let p = q(x, y);
            let (l, r) = (q(x.saturating_sub(1), y), q((x + 1).min(NX - 1), y));
            let (u, d) = (q(x, y.saturating_sub(1)), q(x, (y + 1).min(NY - 1)));
            let (e, f) = ([r[0] - l[0], r[1] - l[1], r[2] - l[2]], [d[0] - u[0], d[1] - u[1], d[2] - u[2]]);
            let n = [e[1] * f[2] - e[2] * f[1], e[2] * f[0] - e[0] * f[2], e[0] * f[1] - e[1] * f[0]];
            let s = (n[0] * n[0] + n[1] * n[1] + n[2] * n[2]).sqrt().max(1e-9);
            out.extend([p[0], p[1], p[2], n[0] / s, n[1] / s, n[2] / s, x as f32 / (NX - 1) as f32, y as f32 / (NY - 1) as f32]);
        }
    }
}
