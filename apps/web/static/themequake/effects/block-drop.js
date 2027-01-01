import { HEAD, hex, mix, program, quad, rng, sat } from "../core/gl.js";
import { define } from "../core/show.js";

// the page is cut into pieces that were always in it. the bottom rows clear, what stood on them falls and locks, and the other page is behind
const V = `layout(location=0) in vec2 a_c; layout(location=1) in vec4 a_at; layout(location=2) in vec4 a_edge; layout(location=3) in vec4 a_look; uniform float u_cast,u_s; out vec2 v_l,v_p,v_q; flat out vec4 v_e,v_look; flat out float v_flat;
void main(){ v_l=a_c; v_p=a_at.xy+a_c*.5*u_s; v_e=a_edge; v_look=a_look; v_flat=a_at.w; vec2 q=v_p; q.y=a_at.y+a_c.y*.5*u_s*a_at.w+a_at.z; if(u_cast>.5) q+=vec2(.06,.16)*u_s*a_look.w; v_q=q; gl_Position=vec4((q/u_size*2.-1.)*vec2(1.,-1.),0.,1.); }`;
const F = `in vec2 v_l,v_p,v_q; flat in vec4 v_e,v_look; flat in float v_flat; out vec4 o; uniform float u_cast,u_s,u_shine,u_tint; uniform vec3 u_a,u_b,u_c,u_d;
void main(){ vec3 k=v_look.x<.5?u_a:v_look.x<1.5?u_b:v_look.x<2.5?u_c:u_d; float up=v_look.y,lit=v_look.z;
  if(u_cast>.5){ o=vec4(0.,0.,0.,.34*v_look.w); return; }
  // the words stay where they are. the blocks slide away from under them
  vec3 pg=was(v_q),paper=textureLod(u_old,vec2(.5),12.).rgb; float ink=ss(.10,.42,length(pg-paper)); float lp=dot(paper,vec3(.33)); k*=mix(.50,1.,ss(.25,.6,lp)); vec3 body=mix(mix(mix(pg,paper,up*ss(.0,.02,length(v_q-v_p)/u_s)),k,up*u_tint),pg,ink);
  float w=.15*up+1e-4,px=fwidth(v_l.x)+1e-4; vec4 d=mix(vec4(9.),vec4(1.-v_l.x,1.+v_l.x,1.-v_l.y,1.+v_l.y),v_e); float m=min(min(d.x,d.y),min(d.z,d.w)); vec2 n=m==d.x?vec2(1.,0.):m==d.y?vec2(-1.,0.):m==d.z?vec2(0.,1.):vec2(0.,-1.); float side=ss(w+px,w-px,m)*up;
  float li=dot(n,normalize(vec2(-.5,-.86))); vec3 top=body*(1.+up*(.05-.07*v_l.y*.5+(vn(v_p*.55)-.5)*.03)); vec3 face=li>0.?mix(body,vec3(1.),.45*li*u_shine):body*mix(vec3(1.),vec3(.50,.46,.58),-li); vec3 c=mix(top,face,side);
  c+=.20*u_shine*up*ss(px*2.5,0.,abs(m-w))*(.5+.5*li); c*=1.-.5*up*ss(px*1.5,0.,m);
  // light from the line that is clearing
  c=mix(c,mix(k,vec3(1.),.45)*1.15,sat(lit)*.9); float thin=1.-v_flat; c=mix(c,mix(k,vec3(1.),.30+.55*thin)*(1.+.9*thin),ss(.15,.9,thin)); o=vec4(c,1.); }`;
const BACK = `uniform float u_line,u_bar; void main(){ vec2 p=v_uv*u_size; vec3 c=next(p); float y=(u_size.y-p.y)/u_size.y,x=abs(v_uv.x-.5)*2.; c+=vec3(1.,.93,.82)*u_line*(exp(-y*160.)*1.3+exp(-y*16.)*.28)*ss(1.05,.2,x*u_bar); o=vec4(c,1.); }`;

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

const ease = (x) => ((x = sat(x)), x * x * (3 - 2 * x));

export default define({
  id: "block-drop",
  name: "Block Drop",
  line: "Your page was blocks all along. Rows clear, the rest falls and locks, and every word stays where it was.",
  seconds: 3.1,
  controls: {
    a: { label: "First colour", type: "color", value: "#dd6b4d" },
    b: { label: "Second colour", type: "color", value: "#e6b655" },
    c: { label: "Third colour", type: "color", value: "#79ab94" },
    d: { label: "Fourth colour", type: "color", value: "#7a93c4" },
    size: { label: "Block size", min: 0.6, max: 1.8, step: 0.05, value: 1 },
    tint: { label: "Colour", min: 0, max: 1, step: 0.05, value: 1 },
    shine: { label: "Shine", min: 0, max: 2, step: 0.05, value: 0.8 },
  },
  make: (gl) => ({ back: quad(gl, BACK), block: program(gl, HEAD + V, HEAD + F) }),
  scene({ gl, tools, full, mesh, w, h, ox, oy, reach, opts }) {
    const rand = rng(23), cols = Math.max(4, Math.round(w / (Math.min(h * 0.125, w * 0.16) * opts.size))), s = w / cols, rows = Math.ceil(h / s);
    const owner = new Map(), pieces = [];
    for (let k = 0; k * 4 < rows; k++)
      for (const cells of strip(cols, rand)) {
        const up = cells.map(([x, y]) => [x, k * 4 + 3 - y]);
        up.forEach(([x, y]) => owner.set(`${x},${y}`, pieces.length));
        const near = new Set(up.flatMap(([x, y]) => [[x - 1, y], [x + 1, y], [x, y - 1], [x, y + 1]].map(([a, b]) => pieces[owner.get(`${a},${b}`)]?.hue)));
        const free = [0, 1, 2, 3].filter((c) => !near.has(c));
        pieces.push({ cells: up, hue: free.length ? free[Math.floor(rand() * free.length)] : Math.floor(rand() * 4), luck: rand() });
      }
    // the rows go in a few big clears
    const turns = Math.min(rows, Math.max(3, Math.round(rows / 3.2))), cleared = Array.from({ length: turns + 1 }, (_, g) => Math.round(rows * (g / turns) ** 1.1));
    const FROM = 0.13, beat = (0.95 - FROM) / (turns - 1 + 0.36), HIT = 0.3 * beat;
    // a piece waits for the ones it stands on. a cut piece goes on as what is left of it
    const wait = cleared.slice(1).map((gone) => {
      const out = new Float32Array(pieces.length);
      for (let pass = 0; pass < rows * 2; pass++)
        pieces.forEach((p, i) => {
          for (const [x, y] of p.cells) {
            const o = owner.get(`${x},${y - 1}`);
            if (y > gone && o !== undefined && o !== i) out[i] = Math.max(out[i], Math.min(1.5, out[o] + 0.035 + 0.17 * p.luck));
          }
        });
      const most = Math.max(...out, 0.001);
      return out.map((v) => v / most);
    });
    const buf = new Float32Array(cols * rows * 12), cells = mesh([4, 4, 4], { each: true, usage: gl.DYNAMIC_DRAW });
    return (t, sec, base) => {
      let n = 0, line = 0, bar = 1;
      for (let g = 0; g < turns; g++) {
        const a = (t - FROM - g * beat) / HIT;
        if (a > 0) {
          line += Math.min(1, a * 3) * Math.exp(-Math.max(0, a - 0.9) * 2.6);
          bar = mix(4, 0.2, sat(a * 1.6));
        }
      }
      pieces.forEach((p, i) => {
        for (const [x, y] of p.cells) {
          if (y >= rows) continue;
          const cx = (x + 0.5) * s, cy = h - (y + 0.5) * s, near = Math.hypot(cx - ox, cy - oy) / reach;
          // it was a page until the button was pressed
          const up = ease((t - 0.005 - near * 0.075) / 0.07);
          let down = 0, flat = 1, lit = 0, air = 0;
          for (let g = 0; g < turns; g++) {
            const at = FROM + g * beat, a = (t - at) / HIT;
            if (a <= 0) break;
            const mid = Math.abs(x + 0.5 - cols / 2) / cols;
            if (y < cleared[g + 1]) {
              // the light runs out from the middle, and the row is pinched into a line behind it
              const k = sat((a - mid * 0.7) / 0.6);
              lit = Math.max(lit, sat((a - mid * 0.7 + 0.2) / 0.3) * 0.45);
              flat = (1 - k) ** 3;
              break;
            }
            const size = (cleared[g + 1] - cleared[g]) * s, go = (t - at - HIT * (0.75 + 0.15 * p.luck) - wait[g][i] * beat * 0.3) / (beat * 0.33);
            const fall = sat(go);
            down += size * fall * fall;
            if (go > 0 && go < 1) air = 1;
            if (go > 1) {
              down -= Math.max(0, Math.sin(Math.min(1, (go - 1) * 3.2) * Math.PI)) * s * 0.05;
              lit = Math.max(lit, 0.42 * Math.exp(-(go - 1) * 7));
            }
          }
          if (flat < 0.002) continue;
          const open = (dx, dy) => (p.cells.some(([a, b]) => a === x + dx && b === y + dy) ? 0 : 1);
          buf.set([cx, cy, down, flat, open(1, 0), open(-1, 0), open(0, -1), open(0, 1), p.hue, up, lit, up * (0.55 + 0.45 * air)], n);
          n += 12;
        }
      });
      const u = { ...base, u_s: s + 0.5, u_a: hex(opts.a), u_b: hex(opts.b), u_c: hex(opts.c), u_d: hex(opts.d), u_shine: opts.shine, u_tint: opts.tint, u_line: Math.min(1.3, line) * sat((1 - t) * 14), u_bar: bar };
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
      return { bloom: 0.22 * sat((1 - t) * 12) };
    };
  },
});
