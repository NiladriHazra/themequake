const SECONDS = 2.6;
const EYE = 3.2;
const HIT = vec2f(0.0, 0.04);

fn box3(p: vec3f, b: vec3f, r: f32) -> f32 { let q = abs(p) - b + r; return length(max(q, vec3f(0.0))) + min(max(q.x, max(q.y, q.z)), 0.0) - r; }
fn hammer(p: vec3f) -> vec2f {
    // Chamfered head with two grooves. The handle hangs along -y.
    var h = box3(p, vec3f(0.43, 0.255, 0.255), 0.018);
    h = max(h, (abs(p.y) + abs(p.z)) * 0.7071 - 0.292);
    h = max(h, (abs(p.x) + max(abs(p.y), abs(p.z))) * 0.7071 - 0.445);
    h = max(h, -(abs(abs(p.x) - 0.27) - 0.012));
    h = min(h, max(box3(p, vec3f(0.42, 0.245, 0.245), 0.02), (abs(p.y) + abs(p.z)) * 0.7071 - 0.28));
    let q = p + vec3f(0.0, 0.72, 0.0); let r = length(q.xz);
    let g = max(r - 0.058 - 0.007 * sin(q.y * 62.0 + atan2(q.z, q.x)), abs(q.y) - 0.48) * 0.8;
    let cap = box3(p + vec3f(0.0, 1.21, 0.0), vec3f(0.078, 0.05, 0.078), 0.03);
    let collar = max(r - 0.085, abs(p.y + 0.29) - 0.05);
    let strap = length(vec2f(length(p.xy + vec2f(0.0, 1.34)) - 0.1, p.z)) - 0.014;
    let metal = min(h, min(cap, collar)); let skin = min(g, strap);
    return select(vec2f(skin, 2.0), vec2f(metal, 1.0), metal < skin);
}

// Glass breaks into spokes and rings around the hit. One corner of that web:
fn corner(r: f32, wobble: f32, ring: i32, spoke: i32, n: i32) -> vec2f {
    let j = f32(spoke % n);
    let a = (j + (h1(j * 3.0 + 5.0) - 0.5) * 0.62 + (hash(vec2f(j, f32(ring) + 40.0)) - 0.5) * 0.3) / f32(n) * 2.0 * PI;
    return HIT + r * (1.0 + (hash(vec2f(f32(ring) + 9.0, j)) - 0.5) * wobble) * vec2f(cos(a), sin(a));
}
fn side(p: vec2f, a: vec2f, b: vec2f) -> f32 { let e = b - a; return (e.x * (p.y - a.y) - e.y * (p.x - a.x)) / max(length(e), 1e-4); }
fn spinAbout(v: vec3f, k: vec3f, a: f32) -> vec3f { return v * cos(a) + cross(k, v) * sin(a) + k * dot(k, v) * (1.0 - cos(a)); }

struct Hit { at: vec2f, edge: f32, dn: f32, q: f32, up: vec3f }

@fragment fn fs_main(in: RuneShaderIn) -> @location(0) vec4f {
    let p = begin(in.uv);
    let lightning = rgb(4u); let force = rune_param(8u); let bolts = i32(rune_param(9u)); let spin = rune_param(10u);
    let pieces = rune_param(7u);
    let spokes = i32(clamp(round(sqrt(pieces * 2.2)), 8.0, 20.0));
    let rings = i32(clamp(round(pieces / f32(spokes)), 3.0, 9.0));
    let k = t - 0.3;
    let rd = normalize(vec3f(p, -EYE)); let ro = vec3f(0.0, 0.0, EYE);
    var c: vec3f;
    if (k <= 0.0) {
        // Weather rolls in over the page before the hit.
        let storm = ss(0.0, 0.26, t);
        let cloud = fbm(p * 1.4 + vec2f(T * 0.35, -T * 0.1));
        c = was(p) * (1.0 - storm * (0.3 + 0.62 * cloud));
        c += lightning * step(0.72, vn(vec2f(floor(T * 17.0), 2.0))) * storm * 0.24 * (1.0 - cloud);
    } else {
        let far = length(p - HIT);
        c = next(p);
        c = mix(c * (1.0 - 0.45 * exp(-k * 5.0)), lightning * 1.2, sat(exp(-k * 7.0) * (0.1 / (far + 0.06) + 0.35)));
        let ring = (far - k * 7.0) * 7.0;
        c += lightning * exp(-ring * ring) * exp(-k * 6.0);
        var best = -99.0; var shadow = 0.0; var got = false; var top: Hit;
        let n0 = f32(spokes); let slice = 2.0 * PI / n0;
        let edge = length(vec2f(asp, 1.04)) / cos(slice);
        let wob = min(1.9 / f32(rings), 0.4);
        let cs = cos(slice); let sn = sin(slice);
        var inner = 0.0;
        for (var i = 0; i < rings; i++) {
            if (t > 0.88) { break; }
            let outer = edge * pow(f32(i + 1) / f32(rings), 1.55);
            let r0 = inner; inner = outer;
            let R = mix(r0, outer, 0.55);
            let reach = length(vec2f((outer - r0) * 0.55 + outer * wob * 0.5, outer * 6.0 / n0));
            let w1 = select(wob, 0.0, i == rings - 1);
            // Bound where this ring's pieces can be right now, then visit only the spokes that reach here.
            let qh = max(k * 1.9 - 0.035 * R, 0.0); let ql = max(qh - 0.05, 0.0); let pf = force / (0.55 + R);
            let z0 = 1.4 * ql * pf; let z1 = min(3.0 * qh * pf, EYE - 0.8);
            if (z0 > EYE - 0.8) { continue; }
            let v = p * (EYE - 0.5 * (z0 + z1)) / EYE + vec2f(0.0, 1.65 * (qh * qh + ql * ql)) - HIT;
            let loose = reach * (1.0 + length(p) / EYE) + length(p) * 0.5 * (z1 - z0) / EYE + 1.65 * (qh * qh - ql * ql) + 0.07 * (1.0 + 2.0 * z1);
            let d0 = length(v);
            if (d0 > R + 1.05 * qh * pf + loose || d0 < R + 0.55 * ql * pf - loose) { continue; }
            let mid = atan2(v.y, v.x) / slice - 0.5;
            let fan = select(n0, asin(min(loose / max(d0, 1e-3), 1.0)) / slice, d0 > loose);
            let first = i32(ceil(mid - fan)); let many = min(i32(floor(mid + fan)) - first + 1, spokes);
            var dir = vec2f(cos(slice * (f32(first) + 0.5)), sin(slice * (f32(first) + 0.5)));
            for (var n = 0; n < many; n++) {
                let j = (first + n + spokes * 4) % spokes;
                let away = dir * R;
                dir = vec2f(dir.x * cs - dir.y * sn, dir.x * sn + dir.y * cs);
                let id = f32(i * 40 + j);
                let h0 = hash(vec2f(id, 5.0)); let h2 = fract(h0 * 57.0); let h3 = fract(h0 * 311.0); let h4 = fract(h0 * 1733.0);
                // The crack runs outward, so far pieces let go later.
                let q = max(k * 1.9 - 0.035 * R - 0.05 * h0, 0.0);
                let push = q * force / (0.55 + R);
                let m = HIT + away;
                let at = vec3f(m + away / R * (0.55 + 0.5 * h2) * push - vec2f(0.0, 3.3 * q * q), (1.4 + 1.6 * h3) * push);
                let room = EYE - at.z;
                if (room < 0.8) { continue; }
                // Skip anything that cannot cover this pixel, or sits behind what is already here.
                let gap = p - at.xy * EYE / room; let big = 1.15 * EYE * reach / max(room - reach * 0.8, 0.35);
                let sv = (gap - vec2f(0.03, -0.06) * (1.0 + at.z * 2.0)) * room / EYE;
                shadow = max(shadow, sat(1.0 - dot(sv, sv) / (reach * reach * 0.6)) / (1.0 + 2.0 * at.z));
                // A loop of one: every GPU skips a loop it never enters, not all of them skip an if.
                for (var hit = dot(gap, gap) < big * big && at.z + reach > best; hit; hit = false) {
                let w0 = select(wob, 0.0, i == 0);
                let a = corner(r0, w0, i, j, spokes); let b = corner(outer, w1, i + 1, j, spokes);
                let d = corner(outer, w1, i + 1, j + 1, spokes); let e = corner(r0, w0, i, j + 1, spokes);
                let axis = normalize(vec3f(-away.y, away.x, (h4 - 0.5) * 1.4) + 1e-3);
                let ang = q * (1.4 + 4.5 * h2) * force * select(-1.0, 1.0, h3 > 0.25);
                let up = spinAbout(vec3f(0.0, 0.0, 1.0), axis, ang);
                let dn = dot(rd, up);
                if (abs(dn) < 0.02) { continue; }
                let w = ro + rd * (dot(at - ro, up) / dn);
                if (w.z <= best) { continue; }
                let l = spinAbout(w - at, axis, -ang).xy + m;
                var s = min(min(side(l, a, b), side(l, b, d)), side(l, d, e));
                if (i > 0) { s = min(s, side(l, e, a)); }
                if (s < 0.0) { continue; }
                best = w.z; got = true; top = Hit(l, s, dn, q, up);
                }
            }
        }
        c *= 1.0 - shadow * 0.45 * (1.0 - ss(0.6, 0.95, t));
        if (got) {
            let nn = top.up * -sign(top.dn); let back = top.dn > 0.0;
            let rr = reflect(rd, nn);
            var g = was(top.at);
            if (back) { g = mix(g * 0.2, vec3f(0.2, 0.24, 0.28), 0.75); }
            g *= mix(1.0, 0.42 + 0.6 * abs(top.dn), ss(0.0, 0.1, top.q));
            // Window light sliding over each piece as it turns.
            let sky = ss(0.25, 0.5, rr.y) * (1.0 - ss(0.62, 0.75, rr.y));
            g += (vec3f(0.75, 0.88, 1.0) * sky * 0.28 + pow(max(dot(rr, normalize(vec3f(-0.3, 0.6, 0.7))), 0.0), 26.0) * 0.6) * ss(0.0, 0.08, top.q);
            let rim = 1.0 - ss(0.003, 0.012, top.edge);
            let bevel = 1.0 - ss(0.0, 0.035, top.edge);
            g += vec3f(0.6, 0.8, 0.9) * bevel * 0.12;
            g = mix(g, vec3f(0.86, 0.96, 1.0) * (0.45 + 0.55 * abs(nn.y)), rim * 0.75);
            g += lightning * (rim * 2.0 * exp(-k * 5.0) + 0.5 * exp(-k * 16.0));
            c = g;
        }
    }
    // The hammer.
    let a = sat((t - 0.04) / 0.26); let back = ss(0.45, 0.68, t);
    var at = mix(vec3f(asp * 1.1 + 0.5, 1.5, 1.35), vec3f(HIT, 0.42), a * a * (1.6 - 0.6 * a));
    at = mix(at, vec3f(-asp * 0.7 - 0.8, 2.4, 1.3), back * back);
    if (k > 0.0) { at.z += 0.1 * exp(-k * 22.0) * sin(k * 90.0); }
    let near = EYE / (EYE - at.z);
    if (t > 0.03 && t < 0.7 && length(p - at.xy * near) < 1.66 * near) {
        let sp = (1.0 - a) * spin * 2.0 * PI + back * spin * 5.0;
        var d = max(length(ro - at) - 1.6, 0.0); var m = vec2f(9.0, 0.0); var q = vec3f(0.0); var struck = false;
        for (var i = 0; i < 64; i++) {
            q = ro + rd * d - at;
            q = vec3f(turn(-0.72, q.xy), q.z);
            q = vec3f(q.x, turn(0.34, q.yz));
            let xz = turn(-1.12 + back * 0.7, q.xz); q = vec3f(xz.x, q.y, xz.y);
            q = vec3f(turn(sp, q.xy), q.z);
            m = hammer(q);
            if (m.x < 0.0015) { struck = true; break; }
            d += m.x * 0.9;
            if (d > 7.0) { break; }
        }
        if (struck) {
            let e = vec2f(0.0015, 0.0);
            var g = normalize(vec3f(hammer(q + e.xyy).x - hammer(q - e.xyy).x, hammer(q + e.yxy).x - hammer(q - e.yxy).x, hammer(q + e.yyx).x - hammer(q - e.yyx).x));
            g = vec3f(turn(-sp, g.xy), g.z);
            let xz = turn(1.12 - back * 0.7, g.xz); g = vec3f(xz.x, g.y, xz.y);
            g = vec3f(g.x, turn(-0.34, g.yz));
            g = vec3f(turn(0.72, g.xy), g.z);
            let l = normalize(vec3f(-0.5, 0.8, 0.75)); let rr = reflect(rd, g);
            let steel = m.y < 1.5;
            let brush = vn(vec2f(q.x * 5.0, (q.y + q.z) * 90.0)) * 0.5 + vn(q.yx * vec2f(40.0, 6.0)) * 0.5;
            let base = select(vec3f(0.20, 0.105, 0.055) * (0.75 + 0.5 * brush), mix(vec3f(0.30, 0.33, 0.37), vec3f(0.52, 0.55, 0.6), brush), steel);
            let env = mix(vec3f(0.05, 0.06, 0.09), vec3f(0.75, 0.85, 1.0), ss(-0.25, 0.75, rr.y + 0.12 * brush));
            var s = base * (0.18 + 0.95 * max(dot(g, l), 0.0)) + env * select(0.0, 0.42, steel);
            s += pow(max(dot(rr, l), 0.0), select(9.0, 46.0, steel)) * select(0.12, 1.3, steel);
            let charge = ss(0.1, 0.3, t) * exp(-max(k, 0.0) * 3.0);
            s += lightning * (pow(1.0 - max(dot(g, -rd), 0.0), 2.5) * 1.4 + 0.12) * charge;
            if (steel) { s += lightning * sat(bolt(q.xy * 1.4 + q.z, vec2f(-0.6, -0.1), vec2f(0.6, 0.12), floor(T * 20.0)) + bolt(q.zy * 1.4, vec2f(-0.5, 0.1), vec2f(0.5, -0.1), floor(T * 23.0) + 7.0)) * 1.3 * charge; }
            c = s;
        }
    }
    // Bolts strike along the hammer's path, then stand in the wound.
    var b = 0.0; let when = ss(0.08, 0.2, t) * (1.0 - ss(0.3, 0.52, t));
    let tip = select(HIT, at.xy * near, k < 0.0);
    if (when > 0.0) {
        for (var i = 0; i < bolts; i++) {
            let f = f32(i); let s = floor(T * 16.0 + f * 0.37) + f * 13.0;
            if (k < 0.0 && h1(s) > 0.45) { continue; }
            let sky0 = vec2f((h1(s + f) - 0.5) * 2.6 * asp, 1.15);
            b += bolt(p, sky0, tip, s) * (0.5 + 0.8 * h1(s + 2.0));
            b += 0.4 * bolt(p, mix(sky0, tip, 0.45), mix(sky0, tip, 0.6) + vec2f(h1(s + 4.0) - 0.5, -0.5) * 0.9, s + 3.0);
        }
    }
    b = min(b * when, 3.0);
    let add = sat(b * b * 0.6 + b * 0.16);
    c = mix(c, mix(lightning, vec3f(1.0), sat(b * 0.55)), add);
    if (k > 0.0) { c = mix(c, vec3f(1.0), exp(-k * 26.0) * 0.95); }
    return show(mix(c, next(p), ss(0.95, 1.0, t)));
}
