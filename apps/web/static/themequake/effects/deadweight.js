import { blend, mix, quad, rng, sat, ss } from "../core/gl.js";
import { actor } from "../core/cast.js";
import { define } from "../core/show.js";
import { HOLE, SLIP, nature, slips } from "../core/slips.js";

const back = `uniform float u_w; float wave(vec2 p){ float d=length(p-u_o)/length(u_size); return ss(0.,.02,u_w-d-.05*fbm(p/u_size.y*5.)); }
void main(){ vec2 p=v_uv*u_size; float w=wave(p); o=vec4(mix(was(p),next(p),w),1.); }`;

export default define({
  id: "deadweight",
  name: "Deadweight",
  line: "Twenty kilos of iron lands on the page. Everything on it falls off.",
  seconds: 3.3,
  beats: [[0, 0], [0.12, 0.085], [0.32, 0.28], [0.47, 0.5], [0.6, 0.64], [1, 0.94]],
  rust: true,
  cast: ["kettlebell"],
  controls: {
    gravity: { label: "Gravity", min: 0.8, max: 7, step: 0.1, value: 3.6 },
    bounce: { label: "Bounce", min: 0, max: 0.7, step: 0.02, value: 0.28 },
    kick: { label: "Kick", min: 0, max: 3, step: 0.05, value: 1 },
    weight: { label: "Weight", min: 0.5, max: 1.6, step: 0.05, value: 1 },
    climb: { label: "Climb back", min: 0.15, max: 1, step: 0.05, value: 0.55 },
  },
  make: (gl) => ({ back: quad(gl, back), ...slips(gl), bell: actor(gl, "kettlebell", { expo: 1.25 }) }),
  scene({ gl, tools, full, core, mesh, words, w, h, ox, oy, unit, night, opts }) {
    const n = words.length;
    const film = core().pile(words, w, h, { gravity: opts.gravity, bounce: opts.bounce, kick: opts.kick, ox, oy });
    const hole = mesh(HOLE, { each: true, usage: gl.DYNAMIC_DRAW });
    const slip = mesh(SLIP, { each: true, usage: gl.DYNAMIC_DRAW });
    const H = new Float32Array(n * 13);
    const S = new Float32Array(n * 20);
    const r = rng(9);
    const luck = words.map(() => r());
    const kind = words.map((b) => nature(b, night));
    const TURN = 0.5;
    return (t, sec, base) => {
      const p = film(sat(t / TURN));
      const wave = mix(-0.05, 1.12, ss(0.3, 0.6, t));
      const up = (t - 0.53) / 0.45;
      const span = opts.climb * 0.55;
      for (let i = 0; i < n; i++) {
        const b = words[i];
        const wait = (b.y / h) * 0.5 * (1 - span) + luck[i] * 0.5 * (1 - span);
        const k = sat((up - wait) / span);
        // up, a little past, and home
        const e = 1 - (1 - k) ** 3 * Math.cos(k * 5.2) * (1 - 0.1 * k);
        const x = mix(p[i * 3] * h, b.x, e);
        const y = mix(p[i * 3 + 1] * h, b.y, e);
        const a = mix(p[i * 3 + 2], Math.round(p[i * 3 + 2] / (Math.PI * 2)) * Math.PI * 2, e);
        const lift = sat(t * 25) * (1 - ss(0.86, 1, k));
        const d = Math.hypot(x - ox, y - oy) / Math.hypot(w, h);
        H.set([b.x, b.y, b.hx, b.hy, k >= 1 ? 0 : 1, ...kind[i]], i * 13);
        S.set([b.x, b.y, b.hx, b.hy, x, y, (4 + 60 * Math.sin(k * Math.PI)) * lift * unit, a, 1, ss(0, 0.06, wave - d), lift, 1, ...kind[i]], i * 20);
      }
      const u = { ...base, u_w: wave };
      tools.back(u);
      full.draw();
      hole.fill(H);
      blend(gl, "over");
      // both pages lose their words, and the wave decides which one is seen
      tools.hole({ ...u, u_which: -1 });
      hole.draw();
      slip.fill(S);
      tools.slip({ ...u, u_cast: 1 });
      slip.draw();
      tools.slip({ ...u, u_cast: 0 });
      slip.draw();
      // it drops in from above, thuds, rocks, and is hauled back out once the light has turned
      const fall = sat(t / 0.075), size = Math.min(h * 0.3, w * 0.22) * opts.weight;
      const rest = h - size * 1.0, since = Math.max(0, t - 0.075) * 3.6;
      const hop = Math.abs(Math.sin(since * 9)) * Math.exp(-since * 6) * h * 0.07 * (0.4 + opts.bounce * 2);
      const out = ss(0.6, 0.8, t);
      if (out < 1) {
        const rock = Math.sin(since * 11) * Math.exp(-since * 2.6);
        tools.bell(base, { x: ox + (w / 2 - ox) * 0.25, y: mix(-size * 1.4, rest, fall * fall) - hop - out * out * (h + size), z: 0.35, size, yaw: 0.45 + 0.5 * fall + rock * 0.12 + out * 0.8, pitch: 0.12, roll: -0.35 * (1 - fall) + rock * 0.16 - out * 0.1, floor: 1 + (hop + out * out * h) / size, shadow: fall });
      }
      const thud = t > 0.075 ? Math.exp(-since * 7) * 0.012 : 0;
      return { shake: [Math.sin(since * 71) * thud * 0.4, Math.cos(since * 83) * thud] };
    };
  },
});
