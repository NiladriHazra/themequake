const SECONDS = 3.0;
// A drop of glass that already holds the other page. Sun and moon meet inside it, then it floods.
var<private> A: vec2f;
var<private> B: vec2f;
var<private> tail: vec2f;
var<private> ra: f32;
var<private> rb: f32;
var<private> rt: f32;
var<private> wobble: f32;

fn pop(x: f32) -> f32 { let k = sat(x); return 1.0 - exp(-6.0 * k) * cos(k * 9.5) * (1.0 - k); }
fn drop(p: vec2f) -> f32 {
    let q = p - A; let a = atan2(q.y, q.x);
    let w = (0.030 * cos(2.0 * a + T * 2.4) + 0.018 * cos(3.0 * a - T * 3.3) + 0.010 * cos(5.0 * a + T * 4.0)) * wobble;
    var d = length(q) - ra * (1.0 + w * 2.0 / max(1.0, ra * 1.6));
    if (rt > 0.004) { d = smin(d, length(p - tail) - rt, 0.34); }
    if (rb > 0.004) { d = smin(d, length(p - B) - rb, 0.26); }
    return d;
}
fn box(q: vec2f, b: vec2f, s: f32) -> f32 {
    let d = vec2f(ss(b.x + s, b.x - s, abs(q.x)), ss(b.y + s, b.y - s, abs(q.y)));
    return d.x * d.y;
}

@fragment fn fs_main(in: RuneShaderIn) -> @location(0) vec4f {
    let p = begin(in.uv);
    let sun = rgb(4u); let size = rune_param(7u); let bend = rune_param(8u); let split = rune_param(9u);
    let fire = rune_param(11u);
    let flood = sat((t - 0.60) / 0.33);
    wobble = rune_param(10u) * (1.0 - 0.6 * ss(0.34, 0.5, t)) + flood * 0.7;
    let far = length(vec2f(asp, 1.0)) + 0.35;
    let r0 = 0.40 * size * min(1.0, asp / 0.72);
    A = mix(O, vec2f(0.0), ss(0.12, 0.36, t));
    tail = mix(O, vec2f(0.0), ss(0.20, 0.43, t));
    ra = r0 * pop(t / 0.22) * (1.0 - 0.10 * sin(sat((t - 0.50) / 0.12) * PI)) + pow(flood, 2.1) * far;
    rt = r0 * 0.62 * ss(0.03, 0.12, t) * (1.0 - ss(0.26, 0.44, t));
    // The moon arrives in a drop of its own going dark, and leaves in one coming back.
    let side = normalize(vec2f(-O.x * 0.8 - 0.35, -O.y * 0.7 + 0.12));
    var m = ss(0.22, 0.555, t);
    if (D < 0.5) { m = 1.0 - ss(0.36, 0.62, t); }
    B = mix(side * (asp + 1.1), A, m);
    if (D < 0.5) { B = A + side * (1.0 - m) * (asp + 1.1); }
    rb = r0 * 0.74 * step(0.001, 1.0 - m) * (1.0 - ss(0.80, 0.98, m) * 0.9);
    let d = drop(p);
    let px = 2.0 / max(u_rune.pixel_size.y, 1.0);

    // Outside: the old page under a soft shadow, with light the drop has gathered.
    let there = ss(0.0, 0.04, t);
    var c = was(p);
    let out = max(d, 0.0);
    let below = drop(p + vec2f(-0.03, 0.055));
    c *= 1.0 - (0.34 * exp(-max(below, 0.0) * 11.0) + 0.20 * exp(-out * 34.0)) * there;
    c += (sun * 0.10 + 0.05) * exp(-pow((below - 0.035) * 26.0, 2.0)) * step(0.0, d) * there;

    let e = 0.004;
    var g = vec2f(drop(p + vec2f(e, 0.0)) - drop(p - vec2f(e, 0.0)), drop(p + vec2f(0.0, e)) - drop(p - vec2f(0.0, e)));
    g /= max(length(g), 1e-5);
    let cover = sat(0.5 - d / px) * there;
    if (cover > 0.0) {
        let bev = max(min(ra * 0.92, mix(0.42, 0.30, flood)), 0.02);
        let h = sat(-d / bev);
        let k = pow(1.0 - h, 1.35);
        let n = g * min(k, 0.985); let nz = sqrt(1.0 - dot(n, n));
        let lens = bev * bend * 0.95 * (0.35 + 0.65 * sqrt(max(1.0 - k * k, 0.0)));
        var sum = vec3f(0.0); var wt = vec3f(0.0);
        for (var i = 0; i < 7; i++) {
            let x = f32(i) / 6.0;
            let r = refract(vec3f(0.0, 0.0, -1.0), vec3f(n, nz), 1.0 / (1.30 + 0.22 * split * x));
            let w = max(1.0 - abs(x - vec3f(0.08, 0.5, 0.92)) * vec3f(2.4, 2.6, 2.4), vec3f(0.0));
            sum += w * next(p + r.xy / max(-r.z, 0.2) * lens); wt += w;
        }
        var s = sum / wt;
        // Depth in the body of the glass.
        s = mix(s, s * 0.80 + vec3f(0.02, 0.035, 0.06), (1.0 - flood) * 0.8);
        s *= 1.0 - 0.34 * pow(k, 5.0) * (1.0 - flood * 0.5);

        // Sun and moon, hung in the middle of the drop.
        let gone = 1.0 - ss(0.12, 0.62, flood);
        let rs = r0 * 0.56 * pop((t - 0.10) / 0.24) * step(0.10, t) * gone;
        // The glass keeps its own dusk, so the light has something to shine against.
        let bright = ss(0.25, 0.75, dot(s, vec3f(0.3, 0.6, 0.1)));
        let dusk = mix(vec3f(0.030, 0.045, 0.085), vec3f(0.12, 0.10, 0.13) + sun * 0.12, sat(0.5 - (p.y - A.y) / max(ra, 0.1) * 0.6));
        s = mix(s, dusk + s * 0.10, bright * 0.94 * ss(0.03, 0.16, t) * (1.0 - ss(0.10, 0.62, flood)));
        if (rs > 0.002) {
            let q = (p - A - n * 0.03) / rs; let r = length(q);
            let mq = (p - B) / rs; let mr = length(mq);
            let ray = normalize(q + 1e-4);
            let hidden = ss(0.72, 1.0, m);
            let rays = 0.35 + 0.95 * fbm(ray * 2.6 + vec2f(T * 0.22, r * 0.35 - T * 0.5)) * vn(ray * 9.0 + vec2f(3.0, T * 0.3));
            let air = max(r - 1.0, 0.0);
            var halo = sun * exp(-air * 2.6) * 0.55 + mix(sun, vec3f(1.0), 0.45) * exp(-air * 9.0) * 0.55;
            halo += mix(sun, vec3f(1.0, 0.96, 0.9), 0.65) * rays * exp(-air * mix(4.5, 1.9, hidden)) * mix(0.35, 1.15, hidden);
            s += halo * fire * step(1.0, r) * gone;
            if (r < 1.0) {
                let z = sqrt(1.0 - r * r); let u = q / (0.55 + 0.45 * z);
                let boil = fbm(u * 5.0 + vec2f(T * 0.5, -T * 0.3)) * 0.6 + fbm(u * 13.0 - T * 0.7) * 0.4;
                var hot = mix(sun * vec3f(1.0, 0.62, 0.42), sun, sat(z * 1.5));
                hot = mix(hot, vec3f(1.0, 0.95, 0.80), sat((boil - 0.36) * 2.3) * (0.30 + 0.70 * z));
                s = mix(s, hot * (1.0 + 0.25 * z), sat((1.0 - r) * rs / px));
            }
            let rm = 1.045;
            if (mr < rm) {
                let v = mq / rm; let z = sqrt(max(1.0 - dot(v, v), 0.0)); let u = v / (0.5 + 0.5 * z);
                let a = fbm(u * 3.1 + 7.0); let b = fbm(u * 3.1 + 7.0 + vec2f(-0.05, 0.05));
                let f = fbm(u * 11.0 + 2.0); let f2 = fbm(u * 11.0 + 2.0 + vec2f(-0.12, 0.12));
                let lit = normalize(vec3f(A - B, 0.28 * rs + 0.02) + vec3f(1e-4));
                let nn = normalize(vec3f(v + vec2f(b - a, a - b) * 1.6 + vec2f(f2 - f, f - f2) * 0.5, z + 0.02));
                let day = sat(dot(nn, lit) * 1.15 + 0.05);
                let rock = mix(vec3f(0.42, 0.43, 0.47), vec3f(0.86, 0.85, 0.82), ss(0.34, 0.66, a)) * (0.75 + 0.5 * f);
                var moon = rock * (day * (1.0 - 0.75 * hidden) + 0.045) + sun * pow(1.0 - z, 3.0) * 0.55 * hidden;
                moon += vec3f(0.30, 0.42, 0.62) * pow(1.0 - z, 2.0) * 0.22;
                s = mix(s, moon, sat((rm - mr) * rs / px));
            }
            // The last bead of sun at the edge.
            let bead = exp(-pow((m - 0.962) / 0.022, 2.0)) * fire;
            let at = p - A + side * rs * -1.0;
            let glint = 0.010 / (dot(at, at) * 5.0 + 0.006) * 0.55 + 0.0035 / (abs(at.x) * 6.0 + abs(at.y) * 0.5 + 0.02) + 0.0035 / (abs(at.y) * 6.0 + abs(at.x) * 0.5 + 0.02);
            s += mix(sun, vec3f(1.0), 0.75) * glint * bead;
        }
        // A window bent over the surface, and a bright lip where the light grazes it.
        let L = normalize(vec2f(-0.55, 0.80));
        let still = 1.0 - ss(0.0, 0.45, flood);
        let w = n - L * 0.62; let wq = vec2f(dot(w, vec2f(L.y, -L.x)), dot(w, L) + 0.5 * pow(dot(w, vec2f(L.y, -L.x)), 2.0));
        let pane = box(wq, vec2f(0.30, 0.085), 0.02) * (1.0 - 0.7 * box(wq - vec2f(0.07, 0.0), vec2f(0.008, 0.2), 0.006));
        s += vec3f(0.95, 0.98, 1.0) * pane * 0.62 * still;
        let lip = exp(-pow((-d - 1.6 * px) / (1.5 * px), 2.0)); let face = dot(g, L);
        s += vec3f(0.92, 0.97, 1.0) * lip * (0.12 + 0.95 * pow(max(face, 0.0), 2.0) + 0.60 * pow(max(-face, 0.0), 3.0)) * (1.0 - ss(0.7, 1.0, flood) * 0.6);
        s += (vec3f(0.55, 0.75, 1.0) * 0.16 + sun * 0.14 * fire) * exp(d * 18.0) * (0.35 + 0.65 * abs(face));
        c = mix(c, s, cover);
    }
    // The eclipse goes off as the drop floods.
    let burst = sin(sat((t - 0.585) / 0.20) * PI);
    c += mix(sun, vec3f(1.0), 0.4) * exp(-length(p) * mix(4.5, 1.6, flood)) * burst * 0.55 * fire;
    return show(mix(c, next(p), ss(0.92, 1.0, t)));
}
