import { HEAD, hex, mix, program, quad, rng, sat } from "../core/gl.js";
import { define } from "../core/show.js";

// falling blocks on one grid. a row that fills up flashes, splits from the middle and leaves the other page where it was
const V = `layout(location=0) in vec2 a_c; layout(location=1) in vec4 a_cell; layout(location=2) in vec4 a_at; layout(location=3) in vec4 a_edge; layout(location=4) in vec4 a_look; uniform float u_cast,u_s; out vec2 v_l,v_p; flat out vec4 v_e,v_look; flat out float v_turn;
void main(){ vec2 c=a_cell.xy,l=a_c*.5; v_l=a_c; v_p=c+l*u_s; v_e=a_edge; v_look=a_look; v_turn=a_at.z; vec2 q=v_p; if(a_look.w>0.){ q.y-=l.y*0.+(.5-l.y)*a_look.w; v_l.y=l.y+.5; } q=rot(-a_at.z)*(q-a_cell.zw)+a_cell.zw+a_at.xy; if(u_cast>.5&&a_look.w<=0.) q+=vec2(.07,.15)*u_s; gl_Position=vec4((q/u_size*2.-1.)*vec2(1.,-1.),0.,1.); }`;
const F = `in vec2 v_l,v_p; flat in vec4 v_e,v_look; flat in float v_turn; out vec4 o; uniform float u_cast,u_s,u_shine; uniform vec3 u_a,u_b,u_c,u_d;
void main(){ vec3 k=v_look.x<.5?u_a:v_look.x<1.5?u_b:v_look.x<2.5?u_c:u_d; float go=v_look.y,lit=v_look.z;
  if(u_cast>.5){ if(v_look.w>0.){ float a=v_l.y*v_l.y*.55*lit*ss(1.,.7,abs(v_l.x)); o=vec4(k*a,a*.7); return; } o=vec4(0.,0.,0.,go>0.?0.:.22); return; }
  if(v_look.w>0.) discard;
  // the sides of a piece are cut at an angle, and only where it ends. inside it is one solid shape
  float w=.17,px=fwidth(v_l.x)+1e-4; vec4 d=mix(vec4(9.),vec4(1.-v_l.x,1.+v_l.x,1.-v_l.y,1.+v_l.y),v_e); float m=min(min(d.x,d.y),min(d.z,d.w)); vec2 n=m==d.x?vec2(1.,0.):m==d.y?vec2(-1.,0.):m==d.z?vec2(0.,1.):vec2(0.,-1.); n=rot(-v_turn)*n; float side=ss(w+px,w-px,m);
  float li=dot(n,normalize(vec2(-.5,-.86))); vec3 top=k*(1.02+.07*v_l.x*-.5+.10*-v_l.y*.5)+(vn(v_p*.55)-.5)*.025; vec3 face=li>0.?mix(k,vec3(1.),.42*li*u_shine):k*mix(vec3(1.),vec3(.52,.48,.60),-li); vec3 c=mix(top,face,side);
  c+=.16*u_shine*ss(px*2.5,0.,abs(m-w))*(.5+.5*li); 
  vec4 q=mix(vec4(1.-v_l.x,1.+v_l.x,1.-v_l.y,1.+v_l.y),vec4(9.),v_e); float seam=min(min(q.x,q.y),min(q.z,q.w)); c*=1.-.16*ss(px*2.,0.,seam)*(1.-side); c*=1.-.45*ss(px*1.5,0.,m);
  c=mix(c,mix(k,vec3(1.),.75),lit*.55);
  if(go>0.){ float white=ss(0.,.22,go); c=mix(c,vec3(1.),white*.96); float half_=1.-ss(.25,1.,go); vec2 a=abs(v_l); float in_=step(max(a.x,a.y),half_); vec3 pg=next(v_p); pg+=(1.-go)*.5*ss(.3,.0,max(a.x,a.y)-half_); c=mix(pg,c,in_); } 
  o=vec4(c,1.); }`;
const BACK = `void main(){ o=vec4(was(v_uv*u_size),1.); }`;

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
  const fit = () => {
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
        if (fit()) return true;
        out.pop();
        cells.forEach(([x, y]) => (grid[y * cols + x] = -1));
      }
    return false;
  };
  return fit() ? out : Array.from({ length: cols }, (_, x) => [0, 1, 2, 3].map((y) => [x, y]));
}

export default define({
  id: "block-drop",
  name: "Block Drop",
  line: "Blocks turn, drop and lock. Every row you fill flashes, clears and leaves the other page behind.",
  seconds: 3,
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
    // pieces over the same columns take turns, the rest come down side by side
    const free = new Float32Array(cols);
    for (const i of order) {
      const p = pieces[i], xs = p.cells.map(([x]) => x), l = Math.max(0, Math.min(...xs) - 1), r = Math.min(cols - 1, Math.max(...xs) + 1);
      p.land = 0;
      for (let x = l; x <= r; x++) p.land = Math.max(p.land, free[x]);
      p.land += rand() * 0.55;
      for (let x = l; x <= r; x++) free[x] = p.land + 1;
      // it is turned about the middle of one of its cells, so it is on the grid before and after
      const mx = xs.reduce((a, b) => a + b) / 4, my = p.cells.reduce((a, [, y]) => a + y, 0) / 4;
      p.pin = p.cells.reduce((a, c) => (Math.hypot(c[0] - mx, c[1] - my) < Math.hypot(a[0] - mx, a[1] - my) ? c : a));
      p.step = (mx < cols / 2 ? 1 : -1) * (rand() < 0.65 ? 1 : 0);
    }
    const last = Math.max(...pieces.map((p) => p.land)) || 1, FALL = 0.2;
    pieces.forEach((p) => (p.land = mix(0.2, 0.855, p.land / last)));
    order.sort((a, b) => pieces[a].land - pieces[b].land);
    // a row is full when the last of its cells is down
    const full_ = new Float32Array(strips * 4);
    pieces.forEach((p) => p.cells.forEach(([, y]) => (full_[y] = Math.max(full_[y], p.land + 0.012))));
    const buf = new Float32Array(pieces.length * 8 * 16);
    const cells = mesh([4, 4, 4, 4], { each: true, usage: gl.DYNAMIC_DRAW });
    const snap = (x) => ((x = sat(x)), 1 - (1 - x) ** 3);
    return (t, sec, base) => {
      let n = 0;
      for (const i of order) {
        const p = pieces[i];
        const k = (t - p.land + FALL) / FALL;
        if (k <= 0) continue;
        const after = t - p.land, top = h - (p.pin[1] + 0.5) * s;
        // down a little while it is turned and moved over, then dropped
        const hang = Math.max(0, top - s * 1.6), a = sat(k / 0.72), b = sat((k - 0.72) / 0.28);
        const y = k < 1 ? -mix(top + s * 3, hang, a * (1.6 - 0.6 * a)) + hang * b * b : Math.sin(sat(after / 0.035) * Math.PI) * s * 0.035;
        const turn = p.turn * (1 - snap((k - 0.3) / 0.17)) * Math.PI * 0.5, x0 = -p.step * s * (1 - snap((k - 0.52) / 0.13));
        const hit = after > 0 ? Math.exp(-after * 60) : 0;
        for (const [x, yy] of p.cells) {
          const open = (dx, dy) => (p.cells.some(([a, b]) => a === x + dx && b === yy + dy) ? 0 : 1);
          const at = [(x + 0.5) * s, h - (yy + 0.5) * s, (p.pin[0] + 0.5) * s, top, x0, y, turn, 0, open(1, 0), open(-1, 0), open(0, -1), open(0, 1)];
          const go = sat((t - full_[yy] - (Math.abs(x + 0.5 - cols / 2) / cols) * 0.05) / 0.07);
          buf.set([...at, p.hue, go, hit, 0], n);
          n += 16;
          // the streak it leaves when it drops
          const long = Math.min(hang, s * 5) * b, fade = after > 0 ? 1 - sat(after / 0.05) : 1;
          if (long > 1 && fade > 0 && open(0, 1)) {
            buf.set([...at, p.hue, 0, fade * b, long], n);
            n += 16;
          }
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
      return { bloom: 0.14 };
    };
  },
});
