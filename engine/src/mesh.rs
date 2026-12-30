//! Afterdark motion engine. No std, no allocator, no dependencies.
//! Writes page geometry into one vertex buffer: [x y z  u v  nx ny nz  a b].
//! World space: the page is the plane z = 0, y in [-1, 1], x in [-aspect, aspect].

const STRIDE: usize = 10;
const MAX_V: usize = 9000;
const MAX_I: usize = 30000;
static mut V: [f32; MAX_V * STRIDE] = [0.; MAX_V * STRIDE];
static mut I: [u16; MAX_I] = [0; MAX_I];
static mut NV: usize = 0;
static mut NI: usize = 0;
static mut TILE: [u8; 262144] = [0; 262144];

type V3 = [f32; 3];
const PI: f32 = 3.141_592_7;

fn sqrt(x: f32) -> f32 {
    // Bit-level guess plus two Newton steps: stable Rust, no std, error near 1e-7.
    if x <= 0. {
        return 0.;
    }
    let mut y = f32::from_bits((x.to_bits() >> 1) + 0x1fbd_1df5);
    y = 0.5 * (y + x / y);
    0.5 * (y + x / y)
}
fn floor(x: f32) -> f32 {
    let i = x as i32 as f32;
    if i > x {
        i - 1.
    } else {
        i
    }
}
fn sin(x: f32) -> f32 {
    let x = x - floor(x / (2. * PI) + 0.5) * 2. * PI;
    let y = 1.273_239_5 * x - 0.405_284_73 * x * x.abs();
    0.225 * (y * y.abs() - y) + y
}
fn cos(x: f32) -> f32 {
    sin(x + PI * 0.5)
}
fn step(a: f32, b: f32, x: f32) -> f32 {
    let t = ((x - a) / (b - a)).clamp(0., 1.);
    t * t * (3. - 2. * t)
}
fn rnd(i: u32) -> f32 {
    let mut x = i.wrapping_mul(0x9E37_79B9) ^ 0x5bd1_e995;
    x ^= x >> 15;
    x = x.wrapping_mul(0x85eb_ca6b);
    x ^= x >> 13;
    x = x.wrapping_mul(0xc2b2_ae35);
    x ^= x >> 16;
    (x & 0xff_ffff) as f32 / 16_777_216.
}
fn norm(v: V3) -> V3 {
    let l = sqrt(v[0] * v[0] + v[1] * v[1] + v[2] * v[2]).max(1e-6);
    [v[0] / l, v[1] / l, v[2] / l]
}
fn cross(a: V3, b: V3) -> V3 {
    [
        a[1] * b[2] - a[2] * b[1],
        a[2] * b[0] - a[0] * b[2],
        a[0] * b[1] - a[1] * b[0],
    ]
}
/// Rodrigues rotation around a unit axis.
fn turn(v: V3, k: V3, a: f32) -> V3 {
    let (s, c) = (sin(a), cos(a));
    let x = cross(k, v);
    let d = (k[0] * v[0] + k[1] * v[1] + k[2] * v[2]) * (1. - c);
    [
        v[0] * c + x[0] * s + k[0] * d,
        v[1] * c + x[1] * s + k[1] * d,
        v[2] * c + x[2] * s + k[2] * d,
    ]
}
fn vert(p: V3, u: f32, v: f32, n: V3, a: f32, b: f32) -> usize {
    unsafe {
        if NV >= MAX_V {
            return 0;
        }
        let row = [p[0], p[1], p[2], u, v, n[0], n[1], n[2], a, b];
        V[NV * STRIDE..NV * STRIDE + STRIDE].copy_from_slice(&row);
        NV += 1;
        NV - 1
    }
}
fn tri(a: usize, b: usize, c: usize) {
    unsafe {
        if NI + 3 > MAX_I {
            return;
        }
        I[NI] = a as u16;
        I[NI + 1] = b as u16;
        I[NI + 2] = c as u16;
        NI += 3;
    }
}
fn clear() {
    unsafe {
        NV = 0;
        NI = 0;
    }
}

#[no_mangle]
pub extern "C" fn vertices() -> *const f32 {
    unsafe { V.as_ptr() }
}
#[no_mangle]
pub extern "C" fn indices() -> *const u16 {
    unsafe { I.as_ptr() }
}
#[no_mangle]
pub extern "C" fn vertex_count() -> u32 {
    unsafe { NV as u32 }
}
/// 256 x 256 RGBA of repeatable noise, shared by every shader.
#[no_mangle]
pub extern "C" fn noise(mut seed: u32) -> *const u8 {
    unsafe {
        for b in TILE.iter_mut() {
            seed ^= seed << 13;
            seed ^= seed >> 17;
            seed ^= seed << 5;
            *b = seed as u8;
        }
        TILE.as_ptr()
    }
}

// ---------------------------------------------------------------- fracture

/// Voronoi-fracture the page around an impact and throw the pieces. `t` is seconds after impact.
#[no_mangle]
pub extern "C" fn shards(t: f32, asp: f32, ix: f32, iy: f32, count: u32, force: f32) -> u32 {
    clear();
    let n = (count as usize).clamp(12, 160);
    let mut seed = [[0f32; 2]; 160];
    let reach = sqrt(asp * asp + 1.) * 1.15;
    for (i, s) in seed.iter_mut().enumerate().take(n) {
        let k = i as u32;
        // Small pieces near the hit, big plates far out.
        let u = (i as f32 + 0.5 + rnd(k * 3 + 1) * 0.6) / n as f32;
        let r = (0.25 * u + 0.75 * u * u) * reach;
        let a = i as f32 * 2.399_963 + (rnd(k * 3 + 2) - 0.5) * 0.9;
        *s = [ix + cos(a) * r, iy + sin(a) * r];
    }
    let mut poly = [[0f32; 2]; 32];
    let mut next = [[0f32; 2]; 32];
    for i in 0..n {
        let s = seed[i];
        poly[0] = [-asp, -1.];
        poly[1] = [asp, -1.];
        poly[2] = [asp, 1.];
        poly[3] = [-asp, 1.];
        let mut m = 4;
        for (j, q) in seed.iter().enumerate().take(n) {
            if i == j || m < 3 {
                continue;
            }
            // Keep the half plane nearer to s than to q.
            let nx = q[0] - s[0];
            let ny = q[1] - s[1];
            let d = (q[0] * q[0] + q[1] * q[1] - s[0] * s[0] - s[1] * s[1]) * 0.5;
            let mut c = 0;
            for e in 0..m {
                let a = poly[e];
                let b = poly[(e + 1) % m];
                let da = a[0] * nx + a[1] * ny - d;
                let db = b[0] * nx + b[1] * ny - d;
                if da <= 0. && c < 32 {
                    next[c] = a;
                    c += 1;
                }
                if (da < 0. && db > 0.) || (da > 0. && db < 0.) {
                    let f = da / (da - db);
                    if c < 32 {
                        next[c] = [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f];
                        c += 1;
                    }
                }
            }
            m = c;
            poly[..m].copy_from_slice(&next[..m]);
        }
        if m < 3 {
            continue;
        }
        let mut g = [0f32; 2];
        for p in &poly[..m] {
            g[0] += p[0] / m as f32;
            g[1] += p[1] / m as f32;
        }
        let k = i as u32 * 7 + 100;
        let (dx, dy) = (g[0] - ix, g[1] - iy);
        let dist = sqrt(dx * dx + dy * dy).max(0.02);
        let crack = step(0., 0.05, t - dist * 0.09);
        let tau = (t - 0.13 - dist * 0.27 - rnd(k) * 0.06).max(0.);
        let push = force * (0.35 + rnd(k + 1)) * 0.75 / (0.45 + dist);
        let axis = norm([
            -dy / dist + rnd(k + 2) - 0.5,
            dx / dist + rnd(k + 3) - 0.5,
            (rnd(k + 4) - 0.5) * 0.9,
        ]);
        let angle = crack * (rnd(k + 5) - 0.5) * 0.13 + tau * (1.2 + 5. * rnd(k + 6)) * force;
        let c = [
            g[0] + dx / dist * push * tau,
            g[1] + dy / dist * push * tau + 0.35 * tau - 2.7 * tau * tau,
            crack * rnd(k + 4) * 0.035 + tau * push * 1.7 + tau * tau * 0.25,
        ];
        let shrink = 1. - 0.022 * crack;
        let th = 0.034 * crack;
        let nf = turn([0., 0., 1.], axis, angle);
        let place = |x: f32, y: f32, z: f32| {
            let v = turn([(x - g[0]) * shrink, (y - g[1]) * shrink, z], axis, angle);
            [v[0] + c[0], v[1] + c[1], v[2] + c[2]]
        };
        let uv = |p: [f32; 2]| (p[0] / asp * 0.5 + 0.5, p[1] * 0.5 + 0.5);
        let (u, v) = uv(g);
        let mid = vert(place(g[0], g[1], 0.), u, v, nf, 0., 0.);
        let first = mid + 1;
        for p in &poly[..m] {
            let (u, v) = uv(*p);
            vert(place(p[0], p[1], 0.), u, v, nf, 1., 0.);
        }
        for e in 0..m {
            tri(mid, first + e, first + (e + 1) % m);
        }
        if th > 0.001 {
            for e in 0..m {
                let a = poly[e];
                let b = poly[(e + 1) % m];
                let sn = turn(norm([b[1] - a[1], a[0] - b[0], 0.]), axis, angle);
                let (ua, va) = uv(a);
                let (ub, vb) = uv(b);
                let q = vert(place(a[0], a[1], 0.), ua, va, sn, 1., 1.);
                vert(place(b[0], b[1], 0.), ub, vb, sn, 1., 1.);
                vert(place(b[0], b[1], -th), ub, vb, sn, 0., 1.);
                vert(place(a[0], a[1], -th), ua, va, sn, 0., 1.);
                tri(q, q + 1, q + 2);
                tri(q, q + 2, q + 3);
            }
        }
    }
    unsafe { NI as u32 }
}

// ------------------------------------------------------------------- cloth

const CW: usize = 57;
const CH: usize = 37;
const HITS: usize = 5;
static mut P: [V3; CW * CH] = [[0.; 3]; CW * CH];
static mut Q: [V3; CW * CH] = [[0.; 3]; CW * CH];
static mut CLOCK: f32 = -1.;
const HIT: [[f32; 2]; HITS] = [
    [0.74, 0.8],
    [0.3, 0.7],
    [0.56, 0.45],
    [0.86, 0.28],
    [0.2, 0.26],
];
fn node(k: usize) -> usize {
    let i = (HIT[k][0] * (CW - 1) as f32 + 0.5) as usize;
    let j = (HIT[k][1] * (CH - 1) as f32 + 0.5) as usize;
    j * CW + i
}
fn home(i: usize, asp: f32) -> V3 {
    [
        ((i % CW) as f32 / (CW - 1) as f32 * 2. - 1.) * asp,
        (i / CW) as f32 / (CH - 1) as f32 * 2. - 1.,
        0.,
    ]
}
fn pull(a: usize, b: usize, rest: f32, asp: f32, held: bool) {
    unsafe {
        let d = [P[b][0] - P[a][0], P[b][1] - P[a][1], P[b][2] - P[a][2]];
        let l = sqrt(d[0] * d[0] + d[1] * d[1] + d[2] * d[2]).max(1e-6);
        if l <= rest * 0.97 {
            return;
        }
        let f = (l - rest) / l * 0.5;
        let edge = |i: usize| held && (i % CW == 0 || i % CW == CW - 1 || i / CW == 0 || i / CW == CH - 1);
        let _ = asp;
        if !edge(a) {
            for c in 0..3 {
                P[a][c] += d[c] * f;
            }
        }
        if !edge(b) {
            for c in 0..3 {
                P[b][c] -= d[c] * f;
            }
        }
    }
}
/// Verlet cloth. The page is pinned at its border, five webs load it, then the pins give way.
#[no_mangle]
pub extern "C" fn cloth(t: f32, asp: f32, strength: f32) -> u32 {
    const DT: f32 = 1. / 120.;
    const SNAP: f32 = 0.42;
    unsafe {
        if CLOCK < 0. || t + 1e-4 < CLOCK {
            for i in 0..CW * CH {
                P[i] = home(i, asp);
                Q[i] = P[i];
            }
            CLOCK = 0.;
        }
        let hx = 2. * asp / (CW - 1) as f32;
        let hy = 2. / (CH - 1) as f32;
        let hd = sqrt(hx * hx + hy * hy);
        while CLOCK + DT <= t {
            CLOCK += DT;
            let s = CLOCK;
            let held = s < SNAP;
            for i in 0..CW * CH {
                let p = P[i];
                let drag = 0.988;
                let mut a = [0., if held { 0. } else { -2.2 }, 0.];
                if !held {
                    let q = (i as f32) * 0.21;
                    a[2] = sin(q + s * 9.) * 1.6;
                    a[0] = sin(p[1] * 5. + s * 11.) * 1.2;
                }
                for c in 0..3 {
                    P[i][c] = p[c] + (p[c] - Q[i][c]) * drag + a[c] * DT * DT;
                }
                Q[i] = p;
            }
            for it in 0..10 {
                for k in 0..HITS {
                    let h = home(node(k), asp);
                    let load = step(0., SNAP, s - k as f32 * 0.025);
                    let g = (s - SNAP - k as f32 * 0.012).max(0.);
                    let go = (g * g * 5.5 + g * 1.2) * strength;
                    let to = norm([asp * 1.15 - h[0], 1.7 - h[1], 0.9]);
                    let amp = load * 0.17 + go;
                    P[node(k)] = [
                        h[0] + to[0] * amp,
                        h[1] + to[1] * amp,
                        (to[2] * amp).min(1.15) + load * 0.05,
                    ];
                }
                for j in 0..CH {
                    for i in 0..CW {
                        let a = j * CW + i;
                        if i + 1 < CW {
                            pull(a, a + 1, hx, asp, held);
                        }
                        if j + 1 < CH {
                            pull(a, a + CW, hy, asp, held);
                        }
                        if i + 1 < CW && j + 1 < CH && it % 2 == 0 {
                            pull(a, a + CW + 1, hd, asp, held);
                            pull(a + 1, a + CW, hd, asp, held);
                        }
                    }
                }
                if held {
                    for i in 0..CW * CH {
                        if i % CW == 0 || i % CW == CW - 1 || i / CW == 0 || i / CW == CH - 1 {
                            P[i] = home(i, asp);
                        }
                    }
                }
            }
        }
        clear();
        for j in 0..CH {
            for i in 0..CW {
                let at = |i: usize, j: usize| P[j * CW + i];
                let l = at(i.saturating_sub(1), j);
                let r = at((i + 1).min(CW - 1), j);
                let d = at(i, j.saturating_sub(1));
                let u = at(i, (j + 1).min(CH - 1));
                let n = norm(cross(
                    [r[0] - l[0], r[1] - l[1], r[2] - l[2]],
                    [u[0] - d[0], u[1] - d[1], u[2] - d[2]],
                ));
                vert(
                    at(i, j),
                    i as f32 / (CW - 1) as f32,
                    j as f32 / (CH - 1) as f32,
                    n,
                    0.,
                    0.,
                );
            }
        }
        for j in 0..CH - 1 {
            for i in 0..CW - 1 {
                let a = j * CW + i;
                tri(a, a + 1, a + CW + 1);
                tri(a, a + CW + 1, a + CW);
            }
        }
        NI as u32
    }
}
/// World position of web hit `k`, axis `c`.
#[no_mangle]
pub extern "C" fn hit(k: u32, c: u32) -> f32 {
    unsafe { P[node(k as usize % HITS)][c as usize % 3] }
}

// ------------------------------------------------------------- claw strips

/// Four claws cut the page into five strips; each strip rolls down off the page.
#[no_mangle]
pub extern "C" fn strips(t: f32, asp: f32, slope: f32, spread: f32) -> u32 {
    clear();
    const SEG: usize = 110;
    let s = (t - 0.25) / 0.13;
    let paw = 1.15 - 2.5 * step(0., 1., s) * if s > 0. { 1. } else { 0. };
    let cut = |k: usize, y: f32| -> f32 {
        if k == 0 {
            return -asp;
        }
        if k == 5 {
            return asp;
        }
        let x = ((k as f32 - 2.5) * spread + slope * y) * asp
            + 0.02 * sin(y * 4. + k as f32 * 1.7);
        x.clamp(-asp, asp)
    };
    for k in 0..5 {
        let late = [0.10, 0.03, 0., 0.05, 0.13][k];
        let go = ((t - 0.4 - late) / 0.42).clamp(0., 1.);
        let front = 1.02 - (go * go * 0.72 + go * 0.28) * 2.62;
        let base = 0.085 + 0.02 * rnd(k as u32 + 40);
        let first = unsafe { NV };
        for j in 0..=SEG {
            let y = 1. - 2. * j as f32 / SEG as f32;
            let open = step(paw, paw + 0.5, y) * 0.013;
            let l = cut(k, y) + if k == 0 { 0. } else { open };
            let r = cut(k + 1, y) - if k == 4 { 0. } else { open };
            let mut p = [0., y, 0.];
            let mut n = [0., 0., 1.];
            if y > front && go > 0. {
                let arc = y - front;
                let th = arc / base;
                let rad = base * (1. - (th * 0.012).min(0.5));
                p[1] = front + rad * sin(th);
                p[2] = base - rad * cos(th);
                n = [0., -sin(th), cos(th)];
            }
            let v = y * 0.5 + 0.5;
            // Rolls tilt a little as they come away.
            let sway = go * go * 0.12 * (rnd(k as u32 + 9) - 0.5);
            vert([l + sway * y, p[1], p[2]], l / asp * 0.5 + 0.5, v, n, 0., k as f32);
            vert([r + sway * y, p[1], p[2]], r / asp * 0.5 + 0.5, v, n, r - l, k as f32);
        }
        for j in 0..SEG {
            let a = first + j * 2;
            tri(a, a + 2, a + 1);
            tri(a + 1, a + 2, a + 3);
        }
    }
    unsafe { NI as u32 }
}

// -------------------------------------------------------------------- bats

/// Every tile of the page becomes a bat. `time` drives the wings.
#[no_mangle]
pub extern "C" fn bats(t: f32, time: f32, asp: f32, ox: f32, oy: f32, rows: u32, chaos: f32) -> u32 {
    clear();
    let ny = (rows as usize).clamp(8, 24);
    let nx = ((ny as f32 * asp / 1.45 + 0.5) as usize).clamp(4, 40);
    let (w, h) = (asp / nx as f32, 1. / ny as f32);
    let far = sqrt((asp + ox.abs()) * (asp + ox.abs()) + (1. + oy.abs()) * (1. + oy.abs()));
    for i in 0..nx * ny {
        let k = i as u32 * 5 + 11;
        let cx = -asp + w * (2. * (i % nx) as f32 + 1.);
        let cy = -1. + h * (2. * (i / nx) as f32 + 1.);
        let (dx, dy) = (cx - ox, cy - oy);
        let d = sqrt(dx * dx + dy * dy);
        let tau = ((t - 0.04 - d / far * 0.44 - rnd(k) * 0.05) / 0.46).clamp(0., 1.);
        if tau >= 1. {
            continue;
        }
        let m = step(0., 0.2, tau);
        let e = tau * tau;
        let spin = (rnd(k + 1) - 0.5) * 2. * chaos;
        let a = spin * (tau * 3.2) + sin(tau * 5. + rnd(k + 2) * 6.) * 0.3 * m;
        let out = e * (0.9 + 1.7 * rnd(k + 3));
        let dir = [dx / (d + 0.3), dy / (d + 0.3) * 0.5 + 0.75];
        let (sa, ca) = (sin(a), cos(a));
        let p = [
            cx + (dir[0] * ca - dir[1] * sa) * out + sin(tau * 9. + rnd(k) * 6.) * 0.09 * m,
            cy + (dir[0] * sa + dir[1] * ca) * out + e * e * 1.1,
            m * 0.06 + e * (0.4 + 2.3 * rnd(k + 4) * rnd(k + 4)) + i as f32 * 1e-5,
        ];
        let flap = sin(time * (11. + 7. * rnd(k + 2)) + rnd(k) * 6.28) * 0.95 * m;
        let bank = m * (a * 0.5 + spin * 0.25);
        let grow = 1. + m * 0.35;
        let (hw, hh) = (w * (1. + m * 0.75) * grow, h * (1. + m * 0.75) * grow);
        for side in [-1f32, 1.] {
            let first = unsafe { NV };
            for (q, y) in [(0f32, -1f32), (1., -1.), (1., 1.), (0., 1.)] {
                let lx = side * q * cos(flap) * hw;
                let lz = q * sin(flap) * hw;
                let ly = y * hh;
                let (sb, cb) = (sin(bank), cos(bank));
                vert(
                    [p[0] + lx * cb - ly * sb, p[1] + lx * sb + ly * cb, p[2] + lz],
                    (cx + side * q * w) / asp * 0.5 + 0.5,
                    (cy + y * h) * 0.5 + 0.5,
                    [m, flap * side, rnd(k + 1)],
                    side * q,
                    y,
                );
            }
            tri(first, first + 1, first + 2);
            tri(first, first + 2, first + 3);
        }
    }
    unsafe { NI as u32 }
}
