const SECONDS = 3.4;
// Something is behind the page. It puts a paw through, rips four lines, and has a look at you.
var<private> slope: f32;
var<private> gap: f32;

fn lane(k: f32, y: f32) -> f32 {
    return clamp(O.x, -asp * 0.35, asp * 0.35) + (k - 1.5) * gap + slope * y + 0.018 * sin(y * 5.0 + k * 1.9) + 0.007 * sin(y * 17.0 + k * 4.0);
}
fn ease(x: f32) -> f32 { let k = sat(x); return k * k * k * (k * (k * 6.0 - 15.0) + 10.0); }
fn cap(p: vec2f, a: vec2f, b: vec2f, r1: f32, r2: f32) -> f32 {
    let ba = b - a; let h = sat(dot(p - a, ba) / dot(ba, ba));
    return length(p - a - ba * h) - mix(r1, r2, h);
}
/// Behind the page: dark, and a pair of eyes.
fn lair(at: vec2f, eye: vec3f, cutAt: vec2f) -> vec3f {
    let p = at / min(1.0, asp / 0.86);
    var c = vec3f(0.012, 0.012, 0.016) + eye * 0.035 * exp(-dot(p, p) * 1.3);
    let shut = 1.0 - ss(0.075, 0.13, t) * (1.0 - sin(sat((t - 0.655) / 0.055) * PI)) * (1.0 - ss(0.775, 0.825, t));
    let toward = clamp(cutAt * 0.5, vec2f(-0.075), vec2f(0.075)) * (1.0 - ss(0.42, 0.50, t));
    for (var i = 0; i < 2; i++) {
        let s = f32(i) * 2.0 - 1.0;
        var q = p - vec2f(s * 0.44, 0.08); q.x *= s;
        let r = turn(0.20, q);
        let w = 0.30; let x = r.x / w; let k = max(1.0 - x * x, 0.0);
        let up = 0.215 * pow(k, 0.75) * (1.0 - shut) + 0.002; let lo = -0.155 * pow(k, 0.9) * (1.0 - shut) - 0.002;
        let d = max(max(r.y - up, lo - r.y), abs(r.x) - w);
        c += eye * exp(-max(d, 0.0) * 10.0) * 0.17 * (1.0 - shut);
        if (d < 0.0) {
            let o = r - vec2f(toward.x * s, toward.y + 0.02); let l = length(o);
            let a = normalize(o + 1e-4);
            let fibre = vn(a * 13.0 + 5.0) * 0.6 + vn(a * 31.0 + l * 6.0) * 0.4;
            var iris = mix(eye * 0.35, eye, ss(0.24, 0.05, l)) * (0.55 + 0.75 * fibre);
            iris = mix(iris, mix(eye, vec3f(1.0, 0.98, 0.8), 0.55), exp(-l * l * 70.0) * 0.7);
            let wide = mix(0.075, 0.026, ss(0.44, 0.52, t));
            let slit = length(vec2f(o.x / wide, o.y / 0.185)) - 1.0;
            iris *= ss(-0.05, 0.12, slit);
            iris *= 0.35 + 0.65 * ss(0.0, 0.06, -d);
            iris += vec3f(1.0) * ss(0.036, 0.024, length(o - vec2f(-0.055 * s, 0.075))) * 0.95 + vec3f(1.0) * ss(0.016, 0.009, length(o - vec2f(0.05 * s, -0.05))) * 0.5;
            c = mix(c, iris, ss(0.0, 0.006, -d) * (1.0 - ss(0.9, 1.0, shut)));
        }
    }
    return c;
}

@fragment fn fs_main(in: RuneShaderIn) -> @location(0) vec4f {
    let p0 = begin(in.uv);
    let eye = rgb(4u); let fur = rgb(7u);
    gap = rune_param(10u) * 0.21; let curl = rune_param(11u); slope = rune_param(12u) * 0.42;
    // The paw comes in, presses, then rips.
    let rip = sat((t - 0.17) / 0.13);
    let rush = rip * rip * (3.0 - 2.0 * rip);
    var cy = mix(1.75, 0.34, ease(t / 0.10)) + 0.06 * sin(sat((t - 0.10) / 0.07) * PI);
    cy = mix(cy, -4.6, rush);
    let jolt = exp(-pow((t - 0.235) / 0.045, 2.0));
    let p = p0 + vec2f(sin(T * 71.0), cos(T * 83.0)) * 0.012 * jolt;
    let pressed = ss(0.085, 0.10, t);
    let cutY = mix(3.0, cy + 0.08, pressed);

    // Which strip is this, and how far down has it rolled?
    var k = 0.0; var near = 9.0;
    for (var i = 0; i < 4; i++) {
        let l = lane(f32(i), p.y);
        let off = p.x - l;
        if (off > 0.0) { k = f32(i) + 1.0; }
        near = min(near, abs(off));
    }
    let late = abs(k - 2.0) * 0.035 + h1(k + 3.0) * 0.045;
    let go = sat((t - 0.305 - late) / 0.25);
    let slack = ss(0.24, 0.34, t);
    let roll = (0.050 + 0.055 * go) * curl;
    let f = mix(1.0 + roll * 1.1, -1.0 - roll * 3.0, go * go * (0.62 + 0.38 * go) );
    // Torn, not cut: the edge wanders and shows its fibres.
    let grain = (vn(p * vec2f(30.0, 46.0)) - 0.5) * 0.013 + (vn(p * 120.0) - 0.5) * 0.006;
    let open = (0.010 + 0.017 * slack * (0.6 + 0.4 * sin(p.y * 3.0 + k * 2.0))) * ss(cutY - 0.02, cutY + 0.5, p.y) + 0.004 * step(cutY, p.y);
    let torn = ss(cutY - 0.01, cutY + 0.03, p.y);
    let slit = max(near + grain * torn, 0.0) - open + (1.0 - torn) * 0.05;
    let paper = ss(0.0, 0.004, slit);

    let hole = lair(p, eye, vec2f(lane(1.5, cy) , cy));
    let day = ss(0.81, 0.93, t);
    var c = mix(hole, next(p), day);
    // Shade the strips throw into the dark.
    let r = p.y - f;
    if (r < 0.0) {
        var a = was(p + vec2f(0.0, 0.0));
        let lift = exp(r / (roll * 1.6)) * step(0.001, go);
        a *= 1.0 - 0.42 * lift;
        a *= 1.0 - 0.22 * exp(-max(slit, 0.0) * 26.0) * slack * ss(cutY, cutY + 0.4, p.y);
        let fibre = (1.0 - ss(0.002, 0.012, slit)) * ss(cutY, cutY + 0.06, p.y);
        a = mix(a, vec3f(0.90, 0.885, 0.85), fibre * 0.9);
        c = mix(c, a, paper);
    }
    if (go > 0.0 && abs(r) < roll) {
        // The roll itself: the blank back of the page, wound toward you.
        let y = r / roll; let z = sqrt(1.0 - y * y);
        let th = asin(y);
        let ghost = was(vec2f(p.x, f + roll * (PI * 0.5 + th) + 0.02));
        var b = mix(vec3f(0.93, 0.92, 0.895), ghost, 0.10);
        let light = 0.30 + 0.62 * sat(z * 0.62 + y * 0.70) + 0.16 * pow(sat(z * 0.55 + y * 0.80), 12.0);
        b *= light * (0.96 + 0.08 * vn(p * vec2f(90.0, 14.0)));
        let wound = exp(-pow((y + 0.62 + 0.10 * sin(p.x * 9.0 + k)) * 16.0, 2.0));
        b *= 1.0 - 0.35 * wound;
        c = mix(c, b, paper * ss(1.0, 1.0 - 0.012 / roll, abs(y)));
    } else if (go > 0.0 && r >= roll) {
        c *= 1.0 - 0.45 * exp(-(r - roll) / (roll * 1.1)) * paper * (1.0 - day);
    }

    // The paw.
    if (t < 0.32) {
        let along = normalize(vec2f(slope, 1.0));
        let home = vec2f(lane(1.5, cy), cy);
        var q = p - home; q = vec2f(q.x * along.y - q.y * along.x, dot(q, along));
        let g = gap / 0.21;
        q /= g;
        let push = ss(0.09, 0.13, t);
        q.y /= 1.0 + 0.16 * rush * (1.0 - rush) * 4.0;
        let hair = (vn(vec2f(q.x * 60.0, q.y * 20.0)) - 0.5) * 0.013 + (vn(vec2f(q.x * 130.0, q.y * 44.0)) - 0.5) * 0.010;
        var body = smin(cap(q, vec2f(0.0, 0.62), vec2f(0.22, 10.0), 0.26, 0.50), length((q - vec2f(0.0, 0.44)) * vec2f(0.84, 1.0)) - 0.285, 0.16);
        let arm = body;
        var toe = 9.0; var which = 0.0; var tq = vec2f(0.0);
        for (var i = 0; i < 4; i++) {
            let x = f32(i) - 1.5;
            let at = vec2f(x * 0.21, 0.22 + x * x * 0.050);
            let l = cap(q, at, at + vec2f(-x * 0.045, 0.17), 0.122, 0.105);
            if (l < toe) { toe = l; which = f32(i); tq = q - at; }
        }
        body = smin(body, toe, 0.030);
        let dd = body + hair;
        // Claws, under the toes.
        var claw = 9.0; var cs = 0.0;
        for (var i = 0; i < 4; i++) {
            let x = f32(i) - 1.5; let o = q - vec2f(x * 0.21, 0.125 + x * x * 0.050);
            let len = 0.050 + 0.125 * push; let v = sat(-o.y / len);
            let bow = 0.018 * sin(v * PI);
            let l = max(abs(o.x - bow) - 0.034 * sqrt(1.0 - v) * (1.0 - v * 0.35), max(-o.y - len, o.y - 0.03));
            if (l < claw) { claw = l; cs = (o.x - bow) / 0.034; }
        }
        let shade = exp(-max(min(dd, claw) , 0.0) * 9.0) * 0.40;
        c *= 1.0 - shade;
        let horn = mix(vec3f(0.80, 0.74, 0.64), vec3f(0.22, 0.17, 0.14), sat(cs * 0.75 + 0.45)) + vec3f(0.5) * exp(-pow((cs + 0.35) * 5.0, 2.0));
        c = mix(c, horn, ss(0.004, -0.004, claw));
        if (dd < 0.012) {
            let depth = sat(-body / 0.12);
            let strand = vn(vec2f(q.x * 60.0 + q.y * 5.0, q.y * 9.0)) * 0.6 + vn(vec2f(q.x * 140.0, q.y * 22.0)) * 0.4;
            // Each toe is a ball, the back of the paw a bigger one, lit from the upper left.
            let ball = tq / 0.125;
            var nn = vec3f(ball, sqrt(max(1.0 - dot(ball, ball), 0.05)));
            let back = vec3f(q.x / 0.36, (q.y - 0.50) / 0.55 * step(q.y, 0.50), 0.75);
            nn = normalize(mix(nn, back, ss(0.02, -0.10, arm)));
            let key = sat(dot(nn, normalize(vec3f(-0.45, 0.62, 0.64))));
            var h = fur * (0.45 + 0.9 * strand) * (0.50 + 0.65 * depth);
            h += (fur * 1.6 + vec3f(0.050, 0.055, 0.070)) * key * key * (0.35 + 1.1 * strand);
            let edge = exp(-max(-body, 0.0) * 22.0);
            h += mix(vec3f(0.42, 0.48, 0.62), eye, 0.18) * edge * (0.18 + 0.75 * strand) * (0.45 + 0.55 * ss(0.4, -0.4, q.x));
            // The folds between the toes.
            let seam = min(min(abs(q.x), abs(q.x - 0.21)), abs(q.x + 0.21));
            h *= 1.0 - 0.80 * exp(-seam * 48.0) * ss(0.48, 0.30, q.y);
            c = mix(c, h, ss(0.010, -0.006, dd));
        }
    }
    c = mix(was(p0), c, ss(0.0, 0.02, t));
    return show(mix(c, next(p0), ss(0.95, 1.0, t)));
}
