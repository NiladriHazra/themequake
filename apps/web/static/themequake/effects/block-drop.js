import { HEAD, hex, program, quad, rng, sat } from "../core/gl.js";
import { define } from "../core/show.js";

// the other page comes down in pieces. each one carries its own part of it, keeps to the grid, and locks where it belongs. a full row is wiped clean and is the page
const V = `layout(location=0) in vec2 a_c; layout(location=1) in vec4 a_at; layout(location=2) in vec4 a_edge; layout(location=3) in vec4 a_look; layout(location=4) in vec2 a_way; uniform float u_cast,u_s; out vec2 v_l,v_p; flat out vec4 v_e,v_look; flat out vec2 v_way;
void main(){ v_l=a_c; v_p=a_at.xy+a_c*.5*u_s; v_e=a_edge; v_look=a_look; v_way=a_way; float c=cos(a_way.x),s=sin(a_way.x); vec2 k=a_c*.5*u_s; vec2 q=a_at.zw+vec2(c*k.x-s*k.y,s*k.x+c*k.y); if(u_cast>0.) q+=vec2(.35,1.)*u_s*(u_cast*(.035+.085*a_look.w)); gl_Position=vec4((q/u_size*2.-1.)*vec2(1.,-1.),0.,1.); }`;
const F = `in vec2 v_l,v_p; flat in vec4 v_e,v_look; flat in vec2 v_way; out vec4 o; uniform float u_cast,u_s,u_shine,u_tint; uniform vec3 u_a,u_b,u_c,u_d;
void main(){ vec3 k=v_look.x<.5?u_a:v_look.x<1.5?u_b:v_look.x<2.5?u_c:u_d; 
  // a full row: a line runs out from the middle, and behind it there is only the page
  float sw=v_look.y*1.12-abs(v_p.x/u_size.x-.5)*2.,page=v_look.y>0.?ss(-.004,.004,sw):0.,up=1.-page;
  if(u_cast>0.){ o=vec4(0.,0.,0.,mix(.060,.030,v_look.w)*up); return; }
  vec3 pg=next(v_p),paper=textureLod(u_new,vec2(.5),12.).rgb; float ink=ss(.10,.42,length(pg-paper)),lp=dot(paper,vec3(.33)),pale=ss(.25,.6,lp); 
  // on a dark page the colours go deep, not muddy
  vec3 deep=pow(k,vec3(1.45))*.74; k=mix(deep,k,pale); 
  // lit from the top left: a soft fall of light over the whole piece, a fine bevel, and a hair of bright edge
  float fall=.5-.5*v_l.y; vec3 skin=k*(1.+(.10*fall-.05)*u_shine); skin=mix(skin,skin*skin*1.05,.18);
  vec3 body=mix(mix(pg,skin,up*u_tint),pg,ink);
  float w=.070,px=fwidth(v_l.x)+1e-4; vec4 d=mix(vec4(9.),vec4(1.-v_l.x,1.+v_l.x,1.-v_l.y,1.+v_l.y),v_e); float m=min(min(d.x,d.y),min(d.z,d.w)); vec2 n=m==d.x?vec2(1.,0.):m==d.y?vec2(-1.,0.):m==d.z?vec2(0.,1.):vec2(0.,-1.); float side=ss(w+px,w-px,m)*up;
  float c0=cos(v_way.x),s0=sin(v_way.x); n=vec2(c0*n.x-s0*n.y,s0*n.x+c0*n.y); float li=dot(n,normalize(vec2(-.5,-.86))); vec3 face=li>0.?mix(body,vec3(1.),.34*li*u_shine):body*mix(vec3(1.),vec3(.60,.56,.66),-li); vec3 c=mix(body,face,side);
  c+=.10*u_shine*up*ss(px*2.,0.,abs(m-w))*sat(li); c*=1.-.30*up*ss(px*1.3,0.,m);
  c+=mix(k,vec3(1.),.35)*v_look.z*mix(.16,.05,pale)*(1.-ink)*up;
  c=mix(c,mix(k,vec3(1.),.25),v_look.y>0.?exp(-pow(sw/.012,2.))*.75*ss(1.,.9,v_look.y):0.); o=vec4(c,1.); }`;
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
    const want = pieces.map((p) => Math.min(...p.cells.map((c) => c[1])) + 1.1 * p.luck + 1.2 * Math.abs((p.cells[0][0] + 0.5) * s - ox) / w);
    const todo = new Set(pieces.map((p, i) => i).filter((i) => pieces[i].cells.some((c) => c[1] < rows))), order = [];
    while (todo.size) {
      const free = [...todo].filter((i) => ![...after[i]].some((o) => todo.has(o)));
      const i = (free.length ? free : [...todo]).sort((a, b) => want[a] - want[b])[0];
      todo.delete(i);
      order.push(i);
    }
    const full_ = new Float32Array(rows + 4), FALL = 0.17;
    // every piece falls the same way: steady at first, then a drop. so one that lands later is always above, and never catches up
    const high = (left) => (h / FALL) * 0.62 * left + h * 0.42 * (1 - Math.exp(-left / 0.022));
    // where its cells are, left of its time to land, in blocks
    const place = (p, left) => {
      const up = high(left) / s, turned = left > p.spun ? p.turn : 0, shift = left > p.slid ? p.side : 0, [X, Y] = p.pivot;
      return p.cells.map(([x, y]) => {
        const [a, b] = [x - X, y - Y];
        const [c, d] = turned === 1 ? [b, -a] : turned === -1 ? [-b, a] : [a, b];
        return [X + c + shift, Y + d + up];
      });
    };
    const clash = (p, done) => {
      for (let left = 0.004; left < FALL * 1.5; left += 0.007) {
        const mine = place(p, left);
        for (const o of done) {
          const rest = o.land - (p.land - left);
          if (rest > FALL * 1.6) continue;
          const theirs = place(o, Math.max(0, rest));
          for (const [a, b] of mine) for (const [c, d] of theirs) if (Math.abs(a - c) < 0.98 && Math.abs(b - d) < 0.98) return true;
        }
        if (mine.some(([a]) => a < 0 || a >= cols)) return true;
      }
      return false;
    };
    const fallen = [];
    order.forEach((i, n) => {
      const p = pieces[i], mx = p.cells.reduce((a, [x]) => a + x, 0) / 4, my = p.cells.reduce((a, [, y]) => a + y, 0) / 4;
      p.land = 0.15 + 0.72 * (n / Math.max(1, order.length - 1)) ** 0.92;
      p.cells.forEach(([, y]) => (full_[y] = Math.max(full_[y], p.land)));
      p.pivot = [...p.cells].sort((a, b) => Math.hypot(a[0] - mx, a[1] - my) - Math.hypot(b[0] - mx, b[1] - my))[0];
      // it is turned once and moved over once on the way, if there is room for it
      p.spun = FALL * (0.62 + 0.2 * rand());
      p.slid = FALL * (0.34 + 0.16 * rand());
      const tries = Array.from({ length: 7 }, () => [[1, -1][Math.floor(rand() * 2)], [-2, -1, 1, 2][Math.floor(rand() * 4)]]).concat([[1, 0], [-1, 0], [0, 1], [0, -1], [0, 0]]);
      for (const [turn, side] of tries) {
        p.turn = turn;
        p.side = side;
        if (!clash(p, fallen.slice(-16))) break;
      }
      fallen.push(p);
    });
    const buf = new Float32Array(pieces.length * 4 * 14), cells = mesh([4, 4, 4, 2], { each: true, usage: gl.DYNAMIC_DRAW });
    return (t, sec, base) => {
      let n = 0;
      // the ones still in the air are drawn last, over the ones that have landed
      const count = [0, 0];
      for (const flying of [0, 1]) {
        for (const i of order) {
          const p = pieces[i], left = p.land - t, since = -left;
          if (left > FALL * 1.6 || (left > 0 ? 1 : 0) !== flying) continue;
          const up = left > 0 ? high(left) : 0, air = sat(left / 0.03);
          // the turn and the move are quick, a few frames each, and end square on the grid
          const turn = -p.turn * (Math.PI / 2) * ease((left - p.spun) / 0.012), x = p.side * s * ease((left - p.slid) / 0.018), c = Math.cos(turn), q = Math.sin(turn);
          const px = (p.pivot[0] + 0.5) * s, py = h - (p.pivot[1] + 0.5) * s;
          for (const [X, Y] of p.cells) {
            if (Y >= rows) continue;
            const hx = (X + 0.5) * s, hy = h - (Y + 0.5) * s, dx = hx - px, dy = hy - py;
            const wiped = sat((t - full_[Y] - 0.012) / 0.075);
            const edge = (ax, ay) => (p.cells.some(([a, b]) => a === X + ax && b === Y + ay) ? 0 : 1);
            buf.set([hx, hy, px + x + c * dx - q * dy, py - up + q * dx + c * dy, edge(1, 0), edge(-1, 0), edge(0, -1), edge(0, 1), p.hue, wiped, since > 0 ? Math.exp(-since * 40) : 0, air, turn, 0], n);
            n += 14;
            count[flying]++;
          }
        }
      }
      const u = { ...base, u_s: s + 0.5, u_a: hex(opts.a), u_b: hex(opts.b), u_c: hex(opts.c), u_d: hex(opts.d), u_shine: opts.shine, u_tint: opts.tint };
      tools.back(u);
      full.draw();
      // first what has landed, then what is in the air, each over its own soft shadow
      let from = 0;
      for (const many of count) {
        if (!many) continue;
        cells.fill(buf.subarray(from, from + many * 14));
        from += many * 14;
        gl.enable(gl.BLEND);
        gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
        for (let k = 1; k <= 6; k++) {
          tools.block({ ...u, u_s: s, u_cast: k });
          cells.draw();
        }
        gl.disable(gl.BLEND);
        tools.block({ ...u, u_cast: 0 });
        cells.draw();
      }
      if (!n) return {};
      return { bloom: 0.12 * sat((1 - t) * 12) };
    };
  },
});
