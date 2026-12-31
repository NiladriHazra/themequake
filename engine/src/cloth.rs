//! The page as a sheet of cloth, pinched where it was clicked and whipped away.
use crate::Rng;
use core::arch::wasm32::*;
use std::cell::UnsafeCell;

pub const NX: usize = 64;
pub const NY: usize = 42;
const N: usize = NX * NY;
const FRAMES: usize = 96;

/// The sheet as it hangs now, and every frame of it so far. A frame is worked out
/// when somebody asks for it, so a click never waits for the whole film.
struct Sheet {
    film: Vec<[f32; 3]>,
    p: Vec<[f32; 3]>,
    old: Vec<[f32; 3]>,
    home: Vec<[f32; 3]>,
    held: Vec<bool>,
    leash: Vec<f32>,
    phase: Vec<f32>,
    o: [f32; 2],
    dir: [f32; 2],
    dx: f32,
    dy: f32,
    far: f32,
    stiff: f32,
    flutter: f32,
}
struct Film(UnsafeCell<Option<Sheet>>);
unsafe impl Sync for Film {}
static FILM: Film = Film(UnsafeCell::new(None));

type V = [v128; 3];
const LANES: usize = 4;

/// Four threads at once, each pulled back to its length. A point that is held has no weight in `wa` or `wb`.
#[inline(always)]
fn pull(a: &mut V, b: &mut V, wa: v128, wb: v128, rest: v128, k: v128) {
    let d = [f32x4_sub(b[0], a[0]), f32x4_sub(b[1], a[1]), f32x4_sub(b[2], a[2])];
    let q = f32x4_add(f32x4_add(f32x4_mul(d[0], d[0]), f32x4_mul(d[1], d[1])), f32x4_mul(d[2], d[2]));
    let l = f32x4_sqrt(f32x4_max(q, f32x4_splat(1e-12)));
    let s = f32x4_max(f32x4_add(wa, wb), f32x4_splat(1.0));
    let f = f32x4_div(f32x4_mul(f32x4_sub(l, rest), k), f32x4_mul(l, s));
    let (fa, fb) = (f32x4_mul(f, wa), f32x4_mul(f, wb));
    for i in 0..3 {
        a[i] = f32x4_add(a[i], f32x4_mul(d[i], fa));
        b[i] = f32x4_sub(b[i], f32x4_mul(d[i], fb));
    }
}

/// The sheet with x, y, z and weight kept apart, so four neighbours load in one go.
struct Loose {
    c: [[f32; N]; 3],
    w: [f32; N],
}
impl Loose {
    #[inline(always)]
    fn get(from: &[f32; N], i: usize, n: usize) -> v128 {
        let mut v = [0.0f32; LANES];
        v[..n].copy_from_slice(&from[i..i + n]);
        f32x4(v[0], v[1], v[2], v[3])
    }
    #[inline(always)]
    fn full(from: &[f32; N], i: usize) -> v128 {
        assert!(i + LANES <= N);
        unsafe { v128_load(from.as_ptr().add(i) as *const v128) }
    }
    /// Ties `n` points from `a` on to as many from `b` on. The two runs lie in different rows.
    fn rows(&mut self, a: usize, b: usize, n: usize, rest: f32, k: f32) {
        let (rest, k) = (f32x4_splat(rest), f32x4_splat(k));
        let mut x = 0;
        while x < n {
            let m = (n - x).min(LANES);
            let (i, j) = (a + x, b + x);
            if m == LANES {
                let mut p = [Self::full(&self.c[0], i), Self::full(&self.c[1], i), Self::full(&self.c[2], i)];
                let mut q = [Self::full(&self.c[0], j), Self::full(&self.c[1], j), Self::full(&self.c[2], j)];
                pull(&mut p, &mut q, Self::full(&self.w, i), Self::full(&self.w, j), rest, k);
                for e in 0..3 {
                    unsafe {
                        v128_store(self.c[e].as_mut_ptr().add(i) as *mut v128, p[e]);
                        v128_store(self.c[e].as_mut_ptr().add(j) as *mut v128, q[e]);
                    }
                }
            } else {
                let mut p = [Self::get(&self.c[0], i, m), Self::get(&self.c[1], i, m), Self::get(&self.c[2], i, m)];
                let mut q = [Self::get(&self.c[0], j, m), Self::get(&self.c[1], j, m), Self::get(&self.c[2], j, m)];
                pull(&mut p, &mut q, Self::get(&self.w, i, m), Self::get(&self.w, j, m), rest, k);
                for e in 0..3 {
                    let (u, v): ([f32; 4], [f32; 4]) = unsafe { (core::mem::transmute(p[e]), core::mem::transmute(q[e])) };
                    self.c[e][i..i + m].copy_from_slice(&u[..m]);
                    self.c[e][j..j + m].copy_from_slice(&v[..m]);
                }
            }
            x += LANES;
        }
    }
    /// Ties every point to the next in its row, and to the one after that, four rows at once.
    fn along(&mut self, y: usize, rest: f32, bend: f32) {
        let m = (NY - y).min(LANES);
        let zero = f32x4_splat(0.0);
        let mut p = [[zero; 3]; NX];
        let mut w = [zero; NX];
        for x in 0..NX {
            let of = |from: &[f32; N]| {
                let mut v = [0.0f32; LANES];
                for l in 0..m {
                    v[l] = from[(y + l) * NX + x];
                }
                f32x4(v[0], v[1], v[2], v[3])
            };
            p[x] = [of(&self.c[0]), of(&self.c[1]), of(&self.c[2])];
            w[x] = of(&self.w);
        }
        let (one, r1, r2, bend) = (f32x4_splat(1.0), f32x4_splat(rest), f32x4_splat(rest * 2.0), f32x4_splat(bend));
        for x in 0..NX - 1 {
            let (l, r) = p.split_at_mut(x + 1);
            pull(&mut l[x], &mut r[0], w[x], w[x + 1], r1, one);
            if x + 2 < NX {
                pull(&mut l[x], &mut r[1], w[x], w[x + 2], r2, bend);
            }
        }
        for x in 0..NX {
            for e in 0..3 {
                let v: [f32; 4] = unsafe { core::mem::transmute(p[x][e]) };
                for l in 0..m {
                    self.c[e][(y + l) * NX + x] = v[l];
                }
            }
        }
    }
}

pub fn bake(w: f32, h: f32, ox: f32, oy: f32, stiff: f32, flutter: f32) -> usize {
    // everything in heights of the page
    let asp = w / h;
    let o = [ox / h, oy / h];
    let (dx, dy) = (asp / (NX - 1) as f32, 1.0 / (NY - 1) as f32);
    let mut rng = Rng(11);
    let p: Vec<[f32; 3]> = (0..N).map(|i| [(i % NX) as f32 * dx, (i / NX) as f32 * dy, rng.next() * 0.0015]).collect();
    let old = p.clone();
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
    let film = Vec::with_capacity(N * FRAMES);
    unsafe { *FILM.0.get() = Some(Sheet { film, p, old, home, held, leash, phase, o, dir, dx, dy, far, stiff, flutter }) };
    NX << 16 | NY
}

/// Carries the film on until it has this many frames.
fn grow(sheet: &mut Sheet, frames: usize) {
    let (o, dir, dx, dy, far, stiff, flutter) = (sheet.o, sheet.dir, sheet.dx, sheet.dy, sheet.far, sheet.stiff, sheet.flutter);
    let Sheet { film, p, old, home, held, leash, phase, .. } = sheet;
    if film.len() / N >= frames.min(FRAMES) {
        return;
    }
    let mut loose = Box::new(Loose { c: [[0.0; N]; 3], w: [0.0; N] });
    for i in 0..N {
        loose.w[i] = if held[i] { 0.0 } else { 1.0 };
    }
    let steps = 2;
    let dt = 1.0 / 60.0 / steps as f32;
    for f in film.len() / N..frames.min(FRAMES) {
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
            for i in 0..N {
                for e in 0..3 {
                    loose.c[e][i] = p[i][e];
                }
            }
            let (slant, bend) = (0.35 * stiff, 0.12 * stiff);
            for _ in 0..12 {
                for y in (0..NY).step_by(LANES) {
                    loose.along(y, dx, bend);
                }
                for y in 0..NY - 1 {
                    let (i, below) = (y * NX, (y + 1) * NX);
                    loose.rows(i, below, NX, dy, 1.0);
                    if stiff > 0.0 {
                        loose.rows(i, below + 1, NX - 1, dx.hypot(dy), slant);
                        loose.rows(i + 1, below, NX - 1, dx.hypot(dy), slant);
                        if y + 2 < NY {
                            loose.rows(i, below + NX, NX, dy * 2.0, bend);
                        }
                    }
                }
            }
            for i in 0..N {
                for e in 0..3 {
                    p[i][e] = loose.c[e][i];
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
}

/// Position and normal of every point at a moment.
pub fn at(out: &mut Vec<f32>, t: f32) {
    out.clear();
    let Some(sheet) = (unsafe { &mut *FILM.0.get() }) else { return };
    let f = (t.clamp(0.0, 1.0) * (FRAMES - 1) as f32).min((FRAMES - 1) as f32 - 0.001);
    let i = f as usize;
    let k = f - i as f32;
    grow(sheet, i + 2);
    let film = &sheet.film;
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
