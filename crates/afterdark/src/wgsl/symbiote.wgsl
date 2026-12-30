const SECONDS = 2.9;
var<private> grow: f32;

fn field(p: vec2f) -> f32 {
    let q = vec2f(fbm(p * 1.2 + T * 0.12), fbm(p * 1.2 + 8.0 - T * 0.1)) - 0.5;
    var v = 1.0 - abs(2.0 * fbm(p * rune_param(4u) * 0.34 + q * 2.4 + vec2f(0.0, -T * 0.08)) - 1.0);
    v = v * v * v * v * v;
    return grow - length(p - O) - 0.95 * (1.0 - v) - 0.02;
}
fn height(p: vec2f) -> f32 {
    let f = field(p);
    let q = p * 2.1 + vec2f(fbm(p * 1.6 - T * 0.16), fbm(p * 1.6 + 4.0 + T * 0.13)) * 1.7;
    let r = 1.0 - abs(2.0 * fbm(q) - 1.0);
    return ss(-0.01, 0.32, f) * (0.42 + 0.58 * r * r) + 0.05 * fbm(q * 3.5) * ss(0.05, 0.4, f);
}

@fragment fn fs_main(in: RuneShaderIn) -> @location(0) vec4f {
    let p = begin(in.uv);
    let teeth = rune_param(5u); let gloss = rune_param(6u);
    let goo = vec3f(rune_param(7u), rune_param(8u), rune_param(9u));
    let sheen = vec3f(rune_param(10u), rune_param(11u), rune_param(12u));
    let far = length(vec2f(asp + abs(O.x), 1.0 + abs(O.y))) + 1.0;
    let g = sat(t / 0.42);
    grow = far * (g * g * 0.55 + g * 0.45);
    let f = field(p);
    // The page puckers just ahead of the goo.
    let dir = normalize(p - O + 1e-4);
    let pucker = exp(-abs(min(f, 0.0)) * 9.0) * ss(0.0, 0.06, t);
    var col = was(p + dir * pucker * 0.055);
    col *= 1.0 - 0.55 * exp(min(f, 0.0) * 22.0) * ss(0.0, 0.05, t);
    let m = ss(-0.004, 0.006, f);
    // Face space. It rushes at the camera once the jaw opens.
    let open = ss(0.46, 0.66, t);
    let z = exp(3.1 * pow(ss(0.52, 0.95, t), 1.7));
    let c = vec2f(0.0, -0.27);
    var b = (p - c) / z + c;
    b += 0.012 * vec2f(sin(T * 2.0 + b.y * 5.0), cos(T * 1.7 + b.x * 4.0)) * (1.0 - open * 0.6);
    if (m > 0.0) {
        let e = 0.0055;
        let h = height(p); let hx = height(p + vec2f(e, 0.0)) - h; let hy = height(p + vec2f(0.0, e)) - h;
        let n = normalize(vec3f(-hx, -hy, e * 4.2));
        let r = reflect(vec3f(0.0, 0.0, -1.0), n);
        let spec = pow(max(dot(r, normalize(vec3f(-0.45, 0.75, 0.62))), 0.0), 34.0) * 1.6 + pow(max(dot(r, normalize(vec3f(0.8, -0.15, 0.5))), 0.0), 14.0) * 0.28;
        let box = ss(0.5, 0.62, r.y) * (1.0 - ss(0.8, 0.95, abs(r.x * 1.1 + 0.1))) * 0.34;
        let fr = pow(1.0 - n.z, 2.2);
        var s = goo * (0.6 + 1.4 * h) + sheen * (fr * 0.55 + box) * gloss + vec3f(1.0, 0.99, 0.97) * spec * gloss;
        // A little of the page still shows in the wet surface.
        s += was(p + n.xy * 0.35) * 0.05 * fr;
        col = mix(col, s, m);
    }
    let face = ss(0.36, 0.42, t);
    if (face > 0.0) {
        let q = turn(-0.42, vec2f(abs(b.x) - 0.37, b.y - 0.24));
        let lid = ss(0.36, 0.45, t) * (1.0 - 0.94 * exp(-pow(abs(t - 0.475) / 0.009, 2.0)));
        let jag = (vn(vec2f(q.x * 20.0, 3.0 + sign(b.x))) - 0.5) * 0.05;
        let u = q.x / 0.31; let arch = max(1.0 - u * u, 0.0);
        let up = 0.17 * lid * pow(arch, 0.7) + jag * arch;
        let dn = -0.075 * lid * arch * (1.0 + 0.5 * u) + jag * 0.7 * arch;
        let eye = select(-abs(u), min(up - q.y, q.y - dn), abs(u) < 1.0);
        let em = ss(0.0, 0.012, eye);
        col = mix(col, mix(vec3f(0.72, 0.78, 0.84), vec3f(1.0), ss(0.0, 0.09, eye)), em * face);
        col += sheen * 0.16 * exp(-max(-eye, 0.0) * 16.0) * (1.0 - em) * face * lid;
        // Jaw.
        let k = b.x / 0.74; let a = max(1.0 - k * k, 0.0); let wide = ss(0.4, 0.47, t);
        let grin = -0.36 + 0.23 * k * k;
        let U = grin + (0.035 + 0.36 * open) * pow(a, 0.62) * wide;
        let L = grin - (0.035 + 0.62 * open) * pow(a, 0.62) * wide;
        let inside = select(-1.0, min(U - b.y, b.y - L), abs(k) < 1.0);
        let im = ss(0.0, 0.008, inside);
        if (im > 0.0) {
            let depth = ss(0.0, 0.3 + 0.2 * open, inside);
            let into = next(mix(p * 1.22, p, ss(0.6, 0.95, t)));
            let throat = mix(vec3f(0.17, 0.008, 0.02), into * mix(0.35, 1.0, depth), max(open * depth, ss(0.6, 0.9, t)));
            var mouth = mix(vec3f(0.42, 0.03, 0.06), throat, ss(0.0, 0.09, inside));
            let x = k * teeth; let id = floor(x); let lx = abs(fract(x) - 0.5) * 2.0;
            let bite = pow(a, 0.4) * (0.35 + 0.65 * open);
            let len = (0.13 + 0.11 * h1(id + 30.0) + 0.09 * (1.0 - ss(0.4, 1.4, abs(abs(id + 0.5) - teeth * 0.3)))) * bite;
            let id2 = floor(x + 0.5); let lx2 = abs(fract(x + 0.5) - 0.5) * 2.0;
            let len2 = (0.09 + 0.1 * h1(id2 + 60.0)) * bite;
            let t1 = len * (1.0 - pow(lx, 1.25)) - (U - b.y);
            let t2 = len2 * (1.0 - pow(lx2, 1.25)) - (b.y - L);
            let tm = max(ss(0.0, 0.008, t1), ss(0.0, 0.008, t2));
            let shade = max(t1 / max(len, 1e-4), t2 / max(len2, 1e-4));
            var ivory = mix(vec3f(0.62, 0.52, 0.38), vec3f(1.0, 0.97, 0.88), ss(0.0, 0.55, shade)) * mix(0.35, 1.0, ss(0.0, 0.05, inside));
            ivory += 0.35 * pow(max(1.0 - abs(select(lx2, lx, t1 > t2) - 0.35) * 5.0, 0.0), 2.0);
            // Spit.
            let sx = b.x * 11.0; let si = floor(sx);
            let st = (1.0 - ss(0.0, 0.09 * (0.3 + abs(b.y - grin) * 1.6), abs(fract(sx) - 0.5 + 0.08 * sin(b.y * 9.0 + si)))) * step(0.62, h1(si + 90.0)) * open * (1.0 - ss(0.6, 0.74, t));
            mouth = mix(mouth, vec3f(0.85, 0.9, 1.0), st * 0.5);
            col = mix(col, mix(mouth, ivory, tm), im);
        }
    }
    return show(mix(col, next(p), ss(0.92, 1.0, t)));
}
