const SECONDS = 2.5;

fn look(s: f32) -> vec2f {
    return vec2f(sin(s * PI * 3.2 - 0.9) * asp * 0.74, mix(0.72, -0.72, s) + 0.1 * sin(s * 21.0));
}

@fragment fn fs_main(in: RuneShaderIn) -> @location(0) vec4f {
    let p = begin(in.uv);
    let beam = rgb(4u); let ember = rgb(7u);
    let width = rune_param(10u); let burn = rune_param(11u); let haze = rune_param(12u);
    let s = sat((t - 0.09) / 0.62);
    let fire = ss(0.06, 0.09, t) * (1.0 - ss(0.70, 0.74, t));
    let on = step(0.0001, s);
    let spot = look(s);
    // How long ago did the beam pass, and how far has the burn eaten since?
    var f = -9.0; var heat = 0.0;
    for (var i = 0; i < 46; i++) {
        var k = f32(i) / 45.0;
        if (k > s + 0.011) { break; }
        k = min(k, s);
        let age = (s - k) + max(t - 0.71, 0.0) * 2.4;
        let d = length(p - look(k));
        f = max(f, (0.018 + age * 0.62 * burn + age * age * 1.9 * burn) * on - d);
        heat += exp(-d * 7.0 - age * 7.0) * 0.16;
    }
    let ns = fbm(p * 5.0 + 3.0) * 0.62 + fbm(p * 17.0) * 0.38;
    f += (ns - 0.52) * 0.24 * ss(0.0, 0.03, s);
    heat = min(heat * fire, 1.2);
    let wob = vec2f(vn(p * 11.0 + vec2f(0.0, -T * 7.0)), vn(p * 11.0 + vec2f(5.0, -T * 8.0))) - 0.5;
    // Paper browns, chars, glows, then it is gone.
    let edge = -f;
    let curl = normalize(p - spot + 1e-4) * exp(-max(edge, 0.0) * 16.0) * 0.03 * on;
    var a = was(p + wob * 0.03 * haze * heat + curl);
    a = mix(a, a * vec3f(0.62, 0.36, 0.18), (1.0 - ss(0.0, 0.2, edge)) * 0.9 * on);
    a = mix(a, vec3f(0.018, 0.011, 0.009), (1.0 - ss(0.012, 0.075, edge)) * on);
    let crack = ss(0.62, 0.8, vn(p * 42.0) * 0.6 + vn(p * 19.0) * 0.55) * (1.0 - ss(0.01, 0.09, edge)) * step(0.0, edge);
    let hot = exp(-abs(edge) * 62.0) * on;
    a += ember * crack * 0.9 * (0.6 + 0.4 * sin(T * 13.0 + ns * 30.0));
    let b = next(p) * (1.0 - 0.5 * exp(-max(f, 0.0) * 17.0) * (1.0 - ss(0.85, 1.0, t)));
    var c = mix(a, b, ss(-0.004, 0.006, f));
    var glow = mix(beam, ember, ss(0.0, 0.35, hot));
    glow = mix(glow, vec3f(1.0, 0.93, 0.7), ss(0.55, 1.0, hot));
    c = mix(c, glow * 1.25, sat(hot * 1.15) * (1.0 - ss(0.93, 1.0, t)));
    c += ember * exp(-abs(edge) * 9.0) * 0.24 * on * (1.0 - ss(0.8, 1.0, t));
    // Smoke, under the light.
    let sm = fbm(vec2f(p.x * 2.2 + wob.x * 0.2, p.y * 1.5 - T * 1.1) + fbm(p * 2.0 + T * 0.2)) * exp(-abs(edge) * 3.5) * ss(0.1, 0.3, t) * (1.0 - ss(0.75, 0.97, t));
    c = mix(c, vec3f(0.26, 0.23, 0.22), sat(sm * 0.62 - 0.08));
    if (fire > 0.0) {
        for (var i = 0; i < 22; i++) {
            let n = f32(i); let life = fract(T * (1.2 + h1(n)) + h1(n + 9.0));
            let born = max(s - life * 0.05, 0.0);
            let v = (vec2f(h1(n + 71.0 * floor(T * 1.3)), h1(n + 31.0 + 53.0 * floor(T * 1.7))) - vec2f(0.5, 0.25)) * vec2f(1.9, 1.6);
            let x = look(born) + v * life - vec2f(0.0, 1.4 * life * life);
            let dv = normalize(v - vec2f(0.0, 2.8 * life)); let r = p - x;
            let d = length(vec2f(dot(r, dv) * 0.22, dot(r, vec2f(-dv.y, dv.x))));
            c += mix(ember, vec3f(1.0, 0.9, 0.6), 1.0 - life) * sat(0.00055 / (d * d * 60.0 + 0.0009)) * (1.0 - life) * fire;
        }
        // The beams: wide at your eyes, needle-thin at the page.
        for (var i = 0; i < 2; i++) {
            let e = vec2f((f32(i) * 2.0 - 1.0) * (asp * 0.22 + 0.12), -1.25);
            var d = spot - e; let L = length(d); d /= L;
            let r = p - e; let x = dot(r, d); let y = abs(dot(r, vec2f(-d.y, d.x)));
            let w = mix(0.085, 0.011, sat(x / L)) * width * (1.0 + 0.13 * sin(x * 34.0 - T * 70.0));
            let within = 1.0 - ss(L - 0.012, L + 0.012, x);
            let core = (1.0 - ss(w * 0.12, w * 0.45, y)) * within; let halo = exp(-y / w * 1.25) * within;
            c = mix(c, beam, sat(halo * 0.95) * fire);
            c = mix(c, mix(beam, vec3f(1.0, 0.95, 0.85), 0.86), core * fire);
            c += beam * exp(-y * 6.0) * within * 0.16 * fire;
        }
        let r = length(p - spot);
        c += (vec3f(1.0, 0.86, 0.62) * exp(-r * r * 900.0) * 1.6 + beam * 0.05 / (r + 0.05) + ember * 0.02 / (r + 0.03)) * fire;
    }
    // Your pupils light the lower edge.
    c += beam * exp(-length((p - vec2f(0.0, -1.35)) * vec2f(1.28 / asp, 1.0)) * 2.3) * 0.55 * ss(0.0, 0.08, t) * (1.0 - ss(0.68, 0.76, t));
    c = mix(was(p), c, ss(0.0, 0.05, t));
    return show(mix(c, next(p), ss(0.94, 1.0, t)));
}
