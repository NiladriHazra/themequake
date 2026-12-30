// Shared by every effect. Page space: y runs 1 (top) to -1, x runs -aspect to aspect.
// params: 0 progress, 1 going dark, 2-3 press point (uv), 4.. the effect's own controls.
var<private> t: f32;
var<private> T: f32;
var<private> D: f32;
var<private> O: vec2f;
var<private> asp: f32;
const PI = 3.14159265;

fn begin(uv: vec2f) -> vec2f {
    t = rune_param(0u);
    T = t * SECONDS;
    D = rune_param(1u);
    asp = u_rune.size.x / max(u_rune.size.y, 1.0);
    O = pageOf(vec2f(rune_param(2u), rune_param(3u)));
    return pageOf(uv);
}
fn pageOf(uv: vec2f) -> vec2f { return vec2f((uv.x * 2.0 - 1.0) * asp, 1.0 - uv.y * 2.0); }
fn uvOf(p: vec2f) -> vec2f { return clamp(vec2f(p.x / asp * 0.5 + 0.5, 0.5 - p.y * 0.5), vec2f(0.001), vec2f(0.999)); }
/// The page as it was, and the page as it will be.
fn was(p: vec2f) -> vec3f { return rune_tex0_srgb(uvOf(p)).rgb; }
fn next(p: vec2f) -> vec3f { return rune_sample_srgb(uvOf(p)).rgb; }
fn show(c: vec3f) -> vec4f { return rune_from_srgb(vec4f(clamp(c, vec3f(0.0), vec3f(1.0)), 1.0)); }

fn sat(x: f32) -> f32 { return clamp(x, 0.0, 1.0); }
fn ss(a: f32, b: f32, x: f32) -> f32 { let k = sat((x - a) / (b - a)); return k * k * (3.0 - 2.0 * k); }
fn turn(a: f32, p: vec2f) -> vec2f { let s = sin(a); let c = cos(a); return vec2f(c * p.x + s * p.y, c * p.y - s * p.x); }
fn hash(p: vec2f) -> f32 {
    var q = vec2u(bitcast<u32>(i32(p.x)), bitcast<u32>(i32(p.y)));
    q = q * vec2u(1597334677u, 3812015801u);
    let n = (q.x ^ q.y) * 1597334677u;
    return f32(n >> 8u) / 16777215.0;
}
fn h1(n: f32) -> f32 { return hash(vec2f(floor(n), 17.0)); }
fn vn(p: vec2f) -> f32 {
    let i = floor(p); let f = p - i; let u = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2f(1.0, 0.0)), u.x), mix(hash(i + vec2f(0.0, 1.0)), hash(i + vec2f(1.0, 1.0)), u.x), u.y);
}
fn fbm(p0: vec2f) -> f32 {
    var p = p0; var s = 0.0; var a = 0.5;
    for (var i = 0; i < 4; i++) { s += a * vn(p); p = vec2f(1.6 * p.x - 1.2 * p.y, 1.2 * p.x + 1.6 * p.y) + 3.7; a *= 0.5; }
    return s / 0.9375;
}
fn smin(a: f32, b: f32, k: f32) -> f32 { let h = max(k - abs(a - b), 0.0) / k; return min(a, b) - h * h * k * 0.25; }
fn rgb(i: u32) -> vec3f { return vec3f(rune_param(i), rune_param(i + 1u), rune_param(i + 2u)); }
/// Lightning from a to b. About 1 on the core, falling off as glow.
fn bolt(p: vec2f, a: vec2f, b: vec2f, s: f32) -> f32 {
    let d = b - a; let L = length(d); let u = d / max(L, 1e-4); let r = p - a;
    let x = dot(r, u); let k = x / max(L, 1e-4);
    let env = sqrt(sat(4.0 * k * (1.0 - k)));
    let off = (vn(vec2f(x * 3.0, s * 7.3)) - 0.5) * 0.42 + (vn(vec2f(x * 9.0, s * 3.1 + 40.0)) - 0.5) * 0.15 + (vn(vec2f(x * 31.0, s * 5.7 + 90.0)) - 0.5) * 0.045;
    let y = abs(dot(r, vec2f(-u.y, u.x)) - off * env) + max(max(-x, x - L), 0.0) * 2.0;
    return 0.0065 / (y + 0.0045) * exp(-y * 5.0);
}
