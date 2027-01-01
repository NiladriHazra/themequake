import { hex, program, quad, HEAD, rng } from "../core/gl.js";
import { define } from "../core/show.js";

// a bar strikes through every line of your own text. the bars close up into one dark page, then slide off the new one
const V = `layout(location=0) in vec2 a_c; layout(location=1) in vec4 a_bar; layout(location=2) in vec4 a_row; uniform float u_way; out vec2 v_p; flat out vec3 v_k;
float ease(float k){ k=sat(k); return k*k*k*(k*(6.*k-15.)+10.); } float quick(float k){ k=sat(k); return 1.-pow(1.-k,3.); }
void main(){ float at=a_row.z,n=a_row.w; float a=quick((u_t-at*.34-n*.05)/.17),b=ease((u_t-.30-at*.20)/.26),c=ease((u_t-.53-at*.16)/.31); 
  float l=a_bar.x,r=mix(a_bar.x,a_bar.y,a); l=mix(l,0.,b); r=mix(r,u_size.x,b); float y=a_bar.z,z=a_bar.w; y=mix(y,a_row.x,b); z=mix(z,a_row.y,b); 
  v_p=vec2(mix(l,r,a_c.x*.5+.5),mix(y,z,a_c.y*.5+.5)); v_k=vec3(a,b,c); if(a<=0.) v_p=vec2(-9.); gl_Position=vec4((v_p/u_size*2.-1.)*vec2(1.,-1.),0.,1.); }`;
const F = `in vec2 v_p; flat in vec3 v_k; out vec4 o; uniform vec3 u_bar; uniform float u_edge;
void main(){ float x=v_k.z*(u_size.x+8.)-4.; vec3 c=u_bar; if(v_k.z>0.){ float s=v_p.x-x; vec3 n=next(v_p); c=mix(u_bar,n,ss(.7,-.7,s)); c*=1.-.25*exp(-max(-s,0.)*.06)*step(s,0.)*(1.-v_k.z); c+=u_edge*.5*exp(-abs(s)*.5)*(1.-v_k.z); } o=vec4(c,1.); }`;

export default define({
  id: "redaction",
  name: "Redaction",
  line: "A bar strikes through line after line until the page is gone. Then the bars slide off the new one.",
  seconds: 1.9,
  controls: {
    match: { label: "Match the page", min: 0, max: 1, step: 0.05, value: 1 },
    bar: { label: "Bar", type: "color", value: "#0b0b0c" },
    edge: { label: "Edge light", min: 0, max: 1, step: 0.05, value: 0.3 },
  },
  make: (gl) => ({ back: quad(gl, "void main(){ o=vec4(was(v_uv*u_size),1.); }"), bar: program(gl, HEAD + V, HEAD + F) }),
  scene({ tools, full, mesh, words, w, h, opts }) {
    const rand = rng(5);
    let ink = (words || []).filter((b) => b.ink);
    if (ink.length < 6) ink = Array.from({ length: 13 }, (_, i) => ({ x: w * (0.1 + 0.18 + 0.2 * rand()), hx: w * 0.26 * (0.5 + 0.5 * rand()), y: h * ((i + 0.5) / 13), hy: h * 0.026 })).map((b) => ({ ...b, x: w * 0.1 + b.hx }));
    // words on one line, close together, share a bar
    const bars = [];
    for (const b of [...ink].sort((p, q) => p.x - q.x)) {
      const on = bars.find((r) => Math.abs((r.y + r.z) / 2 - b.y) < Math.min(b.hy, (r.z - r.y) / 2) * 0.7 && b.x - b.hx - r.r < Math.max(b.hy, 8) * 1.6);
      if (on) Object.assign(on, { r: Math.max(on.r, b.x + b.hx), y: Math.min(on.y, b.y - b.hy), z: Math.max(on.z, b.y + b.hy) });
      else bars.push({ l: b.x - b.hx, r: b.x + b.hx, y: b.y - b.hy, z: b.y + b.hy });
    }
    // and the page is cut into rows, one for every height that has text
    const rows = [];
    for (const b of bars.sort((p, q) => p.y + p.z - q.y - q.z)) {
      const m = (b.y + b.z) / 2;
      const last = rows.at(-1);
      if (last && m - last.m < Math.max(14, h * 0.03)) last.bars.push(b);
      else rows.push({ m, bars: [b] });
    }
    const data = rows.flatMap((r, i) => {
      const top = i ? Math.round((rows[i - 1].m + r.m) / 2) : 0;
      const low = i < rows.length - 1 ? Math.round((r.m + rows[i + 1].m) / 2) : h;
      const at = rows.length > 1 ? i / (rows.length - 1) : 0;
      return r.bars.sort((p, q) => p.l - q.l).flatMap((b, j) => [Math.round(b.l - 5), Math.round(b.r + 5), Math.round(b.y - 1), Math.round(b.z + 1), top, low, at, Math.min(j, 3)]);
    });
    const all = mesh([4, 4], { each: true }).fill(new Float32Array(data));
    return (t, sec, base) => {
      const own = hex(opts.bar);
      const u = { ...base, u_bar: base.u_ground.map((g, i) => own[i] + (g - own[i]) * opts.match), u_edge: opts.edge };
      tools.back(u);
      full.draw();
      tools.bar(u);
      all.draw();
    };
  },
});
