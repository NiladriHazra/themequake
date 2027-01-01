import { aside, hex, mix, quad, sat, solid } from "../core/gl.js";
import { define } from "../core/show.js";

const V = `layout(location=0) in vec3 a_p; layout(location=1) in vec3 a_n; layout(location=2) in vec2 a_uv; layout(location=3) in vec2 a_c; uniform float u_cast; out vec2 v_q,v_c; out vec3 v_n,v_w;
void main(){ vec3 p=a_p; v_n=a_n; v_q=a_uv; v_c=a_c; v_w=p; if(u_cast>.5) p=vec3(p.xy+vec2(.22,.46)*p.z,0.); place(p); }`;
const F = `in vec2 v_q,v_c; in vec3 v_n,v_w; uniform float u_cast,u_up,u_fold,u_soft;
void main(){ if(u_cast>.5){ o=vec4(1.,0.,0.,1.); return; }
  vec3 V=normalize(vec3(u_size*.5,u_size.y*1.5)-v_w),n=normalize(v_n); bool bk=dot(n,V)<0.; if(bk) n=-n;
  // printed on both sides: the page you had, and behind it the one you get
  vec3 c=bk?next(vec2(u_size.x-v_q.x,v_q.y)):was(v_q); float lum=dot(c,vec3(.33));
  vec3 L=normalize(vec3(-.55,-.50,.67)); float df=max(dot(n,L),0.)/L.z,sky=(.55+.45*n.z); float li=.62*df+.38*sky;
  // creases: light catches the ridge, the fold keeps a little shade
  vec2 e=min(v_c,1.-v_c); vec2 fw=fwidth(v_c)+1e-5; float near=min(e.x,e.y); float ao=1.-.20*u_fold*exp(-near*9.); vec2 l=1.-smoothstep(vec2(0.),fw*1.6,e); float ridge=max(l.x,l.y)*sat(u_fold*6.);
  float fib=(vn(v_q*.8)-.5)*.02+(vn(v_q*vec2(.04,.3))-.5)*.016; vec3 h=normalize(L+V); float sh=pow(max(dot(n,h),0.),26.)*.12*u_soft;
  vec3 lit=c*clamp(li,.30,1.22)*mix(vec3(.84,.88,1.),vec3(1.02,1.,.97),sat(li))*ao*(1.+fib); lit+=(sh+ridge*.07)*mix(1.,.5,lum)+max(li-.55,0.)*.045*(1.-lum); o=vec4(mix(c,lit,u_up),1.); }`;
const B = `uniform sampler2D u_a; uniform vec2 u_d; uniform vec3 u_table; uniform float u_deep; void main(){ vec2 uv=vec2(v_uv.x,1.-v_uv.y),p=v_uv*u_size; float s=0.; for(int i=0;i<28;i++){ float f=float(i)+.5,r=sqrt(f/28.),a=f*2.399; s+=textureLod(u_a,uv+vec2(cos(a),sin(a))*r*u_d,0.).r; } s/=28.;
  vec2 q=v_uv-vec2(.34,.26); float pool=exp(-dot(q,q)*1.5); vec3 c=u_table*(.70+.42*pool)+(vn(p*.7)-.5)*.018; o=vec4(c*mix(vec3(1.),vec3(.30,.26,.34),s*u_deep),1.); }`;

const ease = (x) => ((x = sat(x)), x * x * x * (x * (x * 6 - 15) + 10));
// keep the part of a piece on the near side of a straight edge
const keep = (poly, a, b, c) =>
  poly.flatMap((p, i) => {
    const q = poly[(i + 1) % poly.length], d = a * p[2] + b * p[3] - c, e = a * q[2] + b * q[3] - c;
    const out = d <= 0 ? [p] : [];
    if (d <= 0 !== e <= 0) out.push(p.map((v, n) => v + ((q[n] - v) * d) / (d - e)));
    return out;
  });

export default define({
  id: "origami",
  name: "Origami",
  line: "Your page creases into a Miura fold, closes like a fan, turns over, and opens as the other one.",
  seconds: 2.9,
  solid: true,
  controls: {
    table: { label: "Table", type: "color", value: "#e4532f" },
    folds: { label: "Folds", min: 4, max: 16, step: 1, value: 10 },
    tight: { label: "How tight", min: 0.4, max: 0.95, step: 0.05, value: 0.8 },
    slant: { label: "Zigzag", min: 50, max: 80, step: 1, value: 64 },
    shadow: { label: "Shadow", min: 0, max: 2, step: 0.05, value: 1 },
  },
  make: (gl) => ({ sheet: solid(gl, V, F), under: quad(gl, B) }),
  scene({ k, gl, tools, full, mesh, w, h, opts }) {
    const g = (opts.slant * Math.PI) / 180, nx = Math.max(4, Math.round(w >= h ? opts.folds : opts.folds * 0.6)), sx = w / nx, b = sx / Math.sin(g), lean = b * Math.cos(g);
    const ny = Math.max(2, Math.round(h / (b * 1.05))), a = h / ny;
    // every facet of the sheet, trimmed to the page. s and t run along its two sides
    const facets = [];
    for (let i = 0; i < nx; i++)
      for (let j = -1; j < ny; j++) {
        const at = (s, t) => [s, t, (i + s) * sx, (j + t) * a + lean * (i % 2 ? 1 - s : s)];
        let poly = [at(0, 0), at(1, 0), at(1, 1), at(0, 1)];
        for (const edge of [[1, 0, w], [-1, 0, 0], [0, 1, h], [0, -1, 0]]) poly = keep(poly, ...edge);
        if (poly.length > 2) facets.push({ i, j, poly });
      }
    const count = facets.reduce((n, f) => n + (f.poly.length - 2) * 3, 0), data = new Float32Array(count * 10), paper = mesh([3, 3, 2, 2], { usage: gl.DYNAMIC_DRAW });
    const shape = (fold, turn, lift, bow) => {
      // the one way this pattern can move: a single angle closes every fold at once
      const th = fold * 1.5, tan = Math.tan(g), d = Math.sqrt(1 + (Math.cos(th) * tan) ** 2);
      const H = a * Math.sin(th) * Math.sin(g), S = (b * Math.cos(th) * tan) / d, L = a * Math.sqrt(1 - (Math.sin(th) * Math.sin(g)) ** 2), D = b / d;
      const wide = (S * nx) / 2, tall = (L * ny) / 2 + (D - lean) * 0.5, c = Math.cos(turn), s = Math.sin(turn), tip = Math.sin(turn) * 0.16, ct = Math.cos(tip), st = Math.sin(tip);
      let o = 0, high = 0;
      const put = (i, j) => {
        const x = i * S - wide, y = j * L + (i % 2 ? D : 0) - tall, z = (j & 1 ? H : 0) - H / 2;
        // it bows a little as it is turned, the way a held fan does
        const bend = bow * (x / (w / 2)) ** 2 * h, X = x * c + (z - bend) * s, Z = -x * s + (z - bend) * c;
        return [w / 2 + X * ct - y * st, h / 2 + X * st + y * ct, Z + lift];
      };
      for (const f of facets) {
        const p = put(f.i, f.j), q = put(f.i + 1, f.j), r = put(f.i, f.j + 1), e = q.map((v, n) => v - p[n]), t = r.map((v, n) => v - p[n]);
        let n = [e[1] * t[2] - e[2] * t[1], e[2] * t[0] - e[0] * t[2], e[0] * t[1] - e[1] * t[0]];
        const l = Math.hypot(...n) || 1;
        n = n.map((v) => v / l);
        for (let m = 1; m < f.poly.length - 1; m++)
          for (const v of [f.poly[0], f.poly[m], f.poly[m + 1]]) {
            const P = p.map((x, k) => x + e[k] * v[0] + t[k] * v[1]);
            high = Math.max(high, P[2]);
            data.set([...P, ...n, v[2], v[3], v[0], v[1]], o);
            o += 10;
          }
      }
      return high;
    };
    return (t, sec, base) => {
      const shut = ease(t / 0.5), open = ease((t - 0.5) / 0.5), fold = opts.tight * (t < 0.5 ? shut : 1 - open);
      const turn = Math.PI * ease((t - 0.25) / 0.5), up = Math.sin(Math.PI * ease(t));
      const high = shape(fold, turn, up * h * 0.1, Math.sin(turn) * 0.05) / h;
      paper.fill(data);
      const edge = sat(Math.min(t, 1 - t) / 0.05), u = { ...base, u_table: hex(opts.table), u_up: edge, u_fold: sat(fold * 1.4), u_soft: 1 };
      const a = aside(k, 2, () => {
        tools.sheet({ ...u, u_cast: 1 });
        paper.draw();
      });
      const soft = mix(0.006, 0.075, sat(high * 2));
      gl.disable(gl.DEPTH_TEST);
      tools.under({ ...u, u_a: a, u_d: [(soft * h) / w, soft], u_deep: 0.75 * opts.shadow });
      full.draw();
      gl.enable(gl.DEPTH_TEST);
      tools.sheet({ ...u, u_cast: 0 });
      paper.draw();
    };
  },
});
