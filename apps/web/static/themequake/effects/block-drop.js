import { HEAD, hex, program, quad, rng, sat } from "../core/gl.js";
import { define } from "../core/show.js";

// the other page comes down in pieces. each one carries its own part of it, turns on the way, and locks where it belongs. a full row sinks flat and is the page
const V = `layout(location=0) in vec2 a_c; layout(location=1) in vec4 a_at; layout(location=2) in vec4 a_edge; layout(location=3) in vec4 a_look; layout(location=4) in vec2 a_way; uniform float u_cast,u_s; out vec2 v_l,v_p; flat out vec4 v_e,v_look; flat out vec2 v_way;
void main(){ v_l=a_c; v_p=a_at.xy+a_c*.5*u_s; v_e=a_edge; v_look=a_look; v_way=a_way; float c=cos(a_way.x),s=sin(a_way.x); vec2 k=a_c*.5*u_s*a_way.y; vec2 q=a_at.zw+vec2(c*k.x-s*k.y,s*k.x+c*k.y); if(u_cast>.5) q+=vec2(.10,.24)*u_s*(.25+a_look.w*1.6); gl_Position=vec4((q/u_size*2.-1.)*vec2(1.,-1.),0.,1.); }`;
const F = `in vec2 v_l,v_p; flat in vec4 v_e,v_look; flat in vec2 v_way; out vec4 o; uniform float u_cast,u_s,u_shine,u_tint; uniform vec3 u_a,u_b,u_c,u_d;
void main(){ vec3 k=v_look.x<.5?u_a:v_look.x<1.5?u_b:v_look.x<2.5?u_c:u_d; float up=v_look.y,lit=v_look.z;
  if(u_cast>.5){ o=vec4(0.,0.,0.,.19*up); return; }
  vec3 pg=next(v_p),paper=textureLod(u_new,vec2(.5),12.).rgb; float ink=ss(.10,.42,length(pg-paper)),lp=dot(paper,vec3(.33)); 
  // on a dark page the colours go deep, not muddy
  vec3 deep=pow(k,vec3(1.45))*.74; k=mix(deep,k,ss(.25,.6,lp)); vec3 body=mix(mix(pg,k,up*u_tint),pg,ink);
  float w=.13*up+1e-4,px=fwidth(v_l.x)+1e-4; vec4 d=mix(vec4(9.),vec4(1.-v_l.x,1.+v_l.x,1.-v_l.y,1.+v_l.y),v_e); float m=min(min(d.x,d.y),min(d.z,d.w)); vec2 n=m==d.x?vec2(1.,0.):m==d.y?vec2(-1.,0.):m==d.z?vec2(0.,1.):vec2(0.,-1.); float side=ss(w+px,w-px,m)*up;
  float c0=cos(v_way.x),s0=sin(v_way.x); n=vec2(c0*n.x-s0*n.y,s0*n.x+c0*n.y); float li=dot(n,normalize(vec2(-.5,-.86))); vec3 face=li>0.?mix(body,vec3(1.),.42*li*u_shine):body*mix(vec3(1.),vec3(.52,.48,.60),-li); vec3 c=mix(body*(1.-.035*up*v_l.y),face,side);
  c+=.16*u_shine*up*ss(px*2.5,0.,abs(m-w))*(.5+.5*li); c*=1.-.45*up*ss(px*1.5,0.,m);
  c+=mix(k,vec3(1.),.35)*lit*mix(.24,.07,ss(.25,.6,lp))*(1.-ink); o=vec4(c,1.); }`;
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

const ease = (x) => ((x = sat(x)), x * x * (3 - 2 * x));

export default define({
  id: "block-drop",
  name: "Block Drop",
  line: "The other page falls in pieces, and every piece knows its place. Fill a row and it is the page.",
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
  scene({ gl, tools, full, mesh, w, h, ox, opts }) {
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
    // a piece can only land after the ones it stands on. near the button first, and a little out of order, the way people play
    const after = pieces.map((p, i) => new Set(p.cells.map(([x, y]) => owner.get(`${x},${y - 1}`)).filter((o) => o !== undefined && o !== i)));
    const want = pieces.map((p) => Math.min(...p.cells.map((c) => c[1])) + 1.5 * p.luck + 1.2 * Math.abs((p.cells[0][0] + 0.5) * s - ox) / w);
    const todo = new Set(pieces.map((p, i) => i).filter((i) => pieces[i].cells.some((c) => c[1] < rows))), order = [];
    while (todo.size) {
      const free = [...todo].filter((i) => ![...after[i]].some((o) => todo.has(o)));
      const i = (free.length ? free : [...todo]).sort((a, b) => want[a] - want[b])[0];
      todo.delete(i);
      order.push(i);
    }
    const full_ = new Float32Array(rows + 4), middle = (c) => [(c.reduce((a, [x]) => a + x, 0) / 4 + 0.5) * s, h - (c.reduce((a, [, y]) => a + y, 0) / 4 + 0.5) * s];
    order.forEach((i, n) => {
      const p = pieces[i], [mx, my] = middle(p.cells), lowest = Math.min(...p.cells.map((c) => c[1]));
      p.land = 0.16 + 0.68 * (n / Math.max(1, order.length - 1)) ** 0.9;
      p.cells.forEach(([, y]) => (full_[y] = Math.max(full_[y], p.land)));
      p.mid = [mx, my];
      p.drop = my + 2.6 * s;
      p.air = 0.13 + 0.07 * Math.sqrt((h - lowest * s) / h);
      p.turn = [0, 1, -1, 1, 2, -1][Math.floor(rand() * 6)];
      p.side = Math.max(-mx / s + 1, Math.min(cols - mx / s - 1, Math.round((rand() - 0.5) * 6)));
    });
    const buf = new Float32Array(pieces.length * 4 * 14), cells = mesh([4, 4, 4, 2], { each: true, usage: gl.DYNAMIC_DRAW });
    return (t, sec, base) => {
      let n = 0;
      // the ones still in the air are drawn last, over the ones that have landed
      const seen = order.filter((i) => t > pieces[i].land - pieces[i].air);
      for (const flying of [false, true]) {
        for (const i of seen) {
          const p = pieces[i], k = sat((t - p.land + p.air) / p.air);
          if (k < 1 !== flying) continue;
          const since = t - p.land, open = 1 - ease((k - 0.55) / 0.4);
          // it drifts down, makes up its mind, and drops
          const y = -p.drop * (1 - (0.55 * k + 0.45 * k ** 4)) + (since > 0 ? Math.sin(Math.min(1, since / 0.035) * Math.PI) * s * 0.035 : 0);
          const x = p.side * s * (1 - ease(k / 0.6)), turn = -p.turn * (Math.PI / 2) * (1 - ease((k - 0.12) / 0.5)), big = 1 + 0.07 * open, c = Math.cos(turn), q = Math.sin(turn);
          for (const [X, Y] of p.cells) {
            if (Y >= rows) continue;
            const hx = (X + 0.5) * s, hy = h - (Y + 0.5) * s, dx = (hx - p.mid[0]) * big, dy = (hy - p.mid[1]) * big, mid = Math.abs(hx - w / 2) / w;
            const done = (t - full_[Y] - 0.012 - mid * 0.07) / 0.065, up = 1 - ease(done);
            const lit = Math.max(since > 0 ? 0.55 * Math.exp(-since * 38) : 0, done > -0.35 && done < 1 ? Math.sin(sat((done + 0.35) / 1.35) * Math.PI) * 0.8 : 0);
            const edge = (ax, ay) => (p.cells.some(([a, b]) => a === X + ax && b === Y + ay) ? 0 : 1);
            buf.set([hx, hy, p.mid[0] + x + c * dx - q * dy, p.mid[1] + y + q * dx + c * dy, edge(1, 0), edge(-1, 0), edge(0, -1), edge(0, 1), p.hue, up, lit, open, turn, big], n);
            n += 14;
          }
        }
      }
      const u = { ...base, u_s: s + 0.5, u_a: hex(opts.a), u_b: hex(opts.b), u_c: hex(opts.c), u_d: hex(opts.d), u_shine: opts.shine, u_tint: opts.tint };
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
      return { bloom: 0.12 * sat((1 - t) * 12) };
    };
  },
});
