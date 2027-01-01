import { HEAD, hex, mix, program, quad, rng, sat } from "../core/gl.js";
import { define } from "../core/show.js";

// falling blocks. each piece carries its part of the other page down with it, and the stack is that page
const V = `layout(location=0) in vec2 a_c; layout(location=1) in vec4 a_cell; layout(location=2) in vec4 a_at; layout(location=3) in vec4 a_edge; layout(location=4) in vec4 a_look; uniform float u_cast,u_s; out vec2 v_l,v_p; flat out vec4 v_e,v_look; flat out float v_air;
void main(){ vec2 c=a_cell.xy,l=a_c*.5; v_l=a_c; v_p=c+l*u_s; v_e=a_edge; v_look=a_look; v_air=a_at.w; vec2 q=rot(-a_at.z)*(v_p-a_cell.zw)+a_cell.zw+a_at.xy; if(u_cast>.5) q+=vec2(.10,.16)*u_s; gl_Position=vec4((q/u_size*2.-1.)*vec2(1.,-1.),0.,1.); }`;
const F = `in vec2 v_l,v_p; flat in vec4 v_e,v_look; flat in float v_air; out vec4 o; uniform float u_cast,u_s,u_shine; uniform vec3 u_a,u_b,u_c,u_d;
void main(){ if(u_cast>.5){ o=vec4(0.,0.,0.,.20*v_look.y); return; }
  vec3 k=v_look.x<.5?u_a:v_look.x<1.5?u_b:v_look.x<2.5?u_c:u_d; vec3 pg=next(v_p); float candy=v_look.y; 
  // a soft bevel on every cell and a light along the top
  vec2 a=abs(v_l); float m=max(a.x,a.y),rim=ss(.70,.96,m); vec2 n=a.x>a.y?vec2(sign(v_l.x),0.):vec2(0.,sign(v_l.y)); float li=dot(n,vec2(-.45,-.9)); vec3 c=k*(1.+rim*li*.34*u_shine); c+=.16*u_shine*ss(.7,.2,length(v_l-vec2(-.25,-.35)))*(1.-rim); 
  c=mix(pg,c,candy); float flash=v_look.z; c+=flash*mix(k,vec3(1.),.5)*.55; 
  float e=max(max(v_e.x*v_l.x,-v_e.y*v_l.x),max(v_e.z*v_l.y,-v_e.w*v_l.y)); c*=1.-.35*ss(.93,1.,e)*candy; o=vec4(c,1.); }`;
const BACK = `uniform float u_dim; void main(){ vec2 p=v_uv*u_size; o=vec4(was(p)*(1.-.0*u_dim),1.); }`;

const SHAPES = [
  [[0, 0], [1, 0], [2, 0], [3, 0]], [[0, 0], [0, 1], [0, 2], [0, 3]], [[0, 0], [1, 0], [0, 1], [1, 1]],
  [[0, 0], [1, 0], [2, 0], [1, 1]], [[0, 0], [-1, 1], [0, 1], [1, 1]], [[0, 0], [0, 1], [1, 1], [0, 2]], [[0, 0], [-1, 1], [0, 1], [0, 2]],
  [[0, 0], [1, 0], [1, 1], [2, 1]], [[0, 0], [1, 0], [-1, 1], [0, 1]], [[0, 0], [0, 1], [1, 1], [1, 2]], [[0, 0], [-1, 1], [0, 1], [-1, 2]],
  [[0, 0], [0, 1], [0, 2], [1, 2]], [[0, 0], [0, 1], [0, 2], [-1, 2]], [[0, 0], [1, 0], [2, 0], [0, 1]], [[0, 0], [1, 0], [2, 0], [2, 1]], [[0, 0], [0, 1], [1, 1], [2, 1]], [[0, 0], [-2, 1], [-1, 1], [0, 1]], [[0, 0], [1, 0], [0, 1], [0, 2]], [[0, 0], [1, 0], [1, 1], [1, 2]],
];
/** Fills a strip four rows high with whole pieces, first gap first. */
function strip(cols, rand) {
  const grid = new Int8Array(cols * 4).fill(-1);
  const out = [];
  let tries = 0;
  const go = () => {
    if (++tries > 30000) return false;
    let at = -1;
    // column by column, so a gap that can't be filled is found early
    for (let x = 0; x < cols && at < 0; x++) for (let y = 0; y < 4; y++) if (grid[y * cols + x] < 0) { at = y * cols + x; break; }
    if (at < 0) return true;
    const [X, Y] = [at % cols, Math.floor(at / cols)];
    const order = SHAPES.map((s) => [rand() + (s[0][1] === s[3][1] || s[3][1] === 3 ? 0.35 : 0), s]).sort((a, b) => a[0] - b[0]);
    for (const [, s] of order)
      for (const [dx, dy] of s) {
        const cells = s.map(([x, y]) => [X + x - dx, Y + y - dy]);
        if (!cells.every(([x, y]) => x >= 0 && x < cols && y >= 0 && y < 4 && grid[y * cols + x] < 0)) continue;
        cells.forEach(([x, y]) => (grid[y * cols + x] = 1));
        out.push(cells);
        if (go()) return true;
        out.pop();
        cells.forEach(([x, y]) => (grid[y * cols + x] = -1));
      }
    return false;
  };
  return go() ? out : Array.from({ length: cols }, (_, x) => [0, 1, 2, 3].map((y) => [x, y]));
}

export default define({
  id: "block-drop",
  name: "Block Drop",
  line: "Blocks fall, turn and lock together until the stack is the other page.",
  seconds: 2.7,
  controls: {
    a: { label: "First colour", type: "color", value: "#ff5d73" },
    b: { label: "Second colour", type: "color", value: "#ffc43d" },
    c: { label: "Third colour", type: "color", value: "#3ddc97" },
    d: { label: "Fourth colour", type: "color", value: "#5b7cff" },
    size: { label: "Block size", min: 0.6, max: 1.8, step: 0.05, value: 1 },
    shine: { label: "Shine", min: 0, max: 2, step: 0.05, value: 1 },
  },
  make: (gl) => ({ back: quad(gl, BACK), block: program(gl, HEAD + V, HEAD + F) }),
  scene({ gl, tools, full, mesh, w, h, opts }) {
    const rand = rng(23);
    const cols = Math.max(4, Math.round(w / (Math.min(h * 0.125, w * 0.16) * opts.size)));
    const s = w / cols;
    const strips = Math.ceil(h / s / 4);
    const owner = new Map();
    const pieces = [];
    for (let k = 0; k < strips; k++)
      for (const cells of strip(cols, rand)) {
        const up = cells.map(([x, y]) => [x, k * 4 + 3 - y]);
        up.forEach(([x, y]) => owner.set(`${x},${y}`, pieces.length));
        pieces.push({ cells: up, hue: (pieces.length * 3 + Math.floor(pieces.length / 5)) % 4, turn: [0, 1, -1, 1][Math.floor(rand() * 4)] });
      }
    // a piece may only fall once everything it has to pass is down
    const below = pieces.map((p, i) => [...new Set(p.cells.map(([x, y]) => owner.get(`${x},${y - 1}`)).filter((o) => o !== undefined && o !== i))]);
    const level = pieces.map((p) => Math.min(...p.cells.map(([, y]) => y)) + rand() * 1.6);
    const order = [];
    const done = new Set();
    while (order.length < pieces.length) {
      let best = -1;
      for (let i = 0; i < pieces.length; i++) if (!done.has(i) && below[i].every((b) => done.has(b)) && (best < 0 || level[i] < level[best])) best = i;
      if (best < 0) best = pieces.findIndex((_, i) => !done.has(i));
      done.add(best);
      order.push(best);
    }
    const FALL = 0.3;
    order.forEach((i, n) => (pieces[i].land = mix(0.28, 0.9, Math.pow(n / Math.max(1, order.length - 1), 0.82))));
    const buf = new Float32Array(pieces.length * 4 * 16);
    const cells = mesh([4, 4, 4, 4], { each: true, usage: gl.DYNAMIC_DRAW });
    return (t, sec, base) => {
      let n = 0;
      for (const i of order) {
        const p = pieces[i];
        const k = (t - p.land + FALL) / FALL;
        if (k <= 0) continue;
        const after = Math.max(0, t - p.land);
        const q = sat(k);
        const mid = p.cells.reduce(([a, b], [x, y]) => [a + (x + 0.5) / 4, b + (y + 0.5) / 4], [0, 0]);
        const top = h - mid[1] * s;
        // it comes in from just above the page, gathers speed, and sits down with a small give
        const give = k > 1 ? Math.sin(Math.min(1, after / 0.05) * Math.PI) * s * 0.05 : 0;
        const y = -(1 - q * q * (1.25 - 0.25 * q)) * (top + s * 2.5) + give;
        const r = sat((q - 0.3) / 0.28);
        const turn = p.turn * (1 - r * r * (3 - 2 * r)) * Math.PI * 0.5;
        const f = sat((after - 0.005) / 0.085);
        const candy = 1 - f * f * (3 - 2 * f);
        const flash = k > 1 ? Math.exp(-after * 55) * 0.5 : 0;
        for (const [x, yy] of p.cells) {
          const open = (dx, dy) => (p.cells.some(([a, b]) => a === x + dx && b === yy + dy) ? 0 : 1);
          buf.set([(x + 0.5) * s, h - (yy + 0.5) * s, mid[0] * s, top, 0, y, turn, k < 1 ? 1 : 0, open(1, 0), open(-1, 0), open(0, -1), open(0, 1), p.hue, candy, flash, 0], n);
          n += 16;
        }
      }
      const u = { ...base, u_s: s + 0.6, u_a: hex(opts.a), u_b: hex(opts.b), u_c: hex(opts.c), u_d: hex(opts.d), u_shine: opts.shine };
      tools.back(u);
      full.draw();
      if (!n) return {};
      cells.fill(buf.subarray(0, n));
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      tools.block({ ...u, u_cast: 1 });
      cells.draw();
      gl.disable(gl.BLEND);
      tools.block({ ...u, u_cast: 0 });
      cells.draw();
      return {};
    };
  },
});
