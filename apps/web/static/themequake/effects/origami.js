import { hex, solid } from "../core/gl.js";
import { define } from "../core/show.js";

// every square is four triangles. each one turns over on its own middle line, so what was the back lands exactly where the front was
const V = `layout(location=0) in vec2 a_p; layout(location=1) in vec4 a_ax; layout(location=2) in float a_s; uniform float u_cast,u_far,u_wave,u_lift,u_side; out vec2 v_f,v_b; out vec3 v_n; out float v_k; flat out float v_s;
void main(){ vec2 c=a_ax.xy,ax=a_ax.zw; float d=length(c-u_o)/u_far; float k=sat((u_t*(1.+u_wave)-d*u_wave)/.95); k=k*k*k*(k*(6.*k-15.)+10.); v_k=k; v_s=a_s; float a=k*PI; vec2 q=a_p-c,pr=vec2(-ax.y,ax.x); float u=dot(q,ax),v=dot(q,pr); 
  v_f=a_p; v_b=c+ax*u-pr*v; float s=sin(a); float big=1.-.06*s; vec3 p=vec3(c+(ax*u+pr*v*cos(a))*big,v*sin(a)*.35+s*u_side*u_lift); v_n=vec3(-pr*sin(a),cos(a)); if(u_cast>.5) p=vec3(p.xy+vec2(.16,.34)*(p.z+u_side*.1*s),-1.); place(p); }`;
const F = `in vec2 v_f,v_b; in vec3 v_n; in float v_k; flat in float v_s; uniform float u_cast,u_tone; uniform vec3 u_paper;
void main(){ if(u_cast>.5){ float a=.16*sin(v_k*PI); o=vec4(0.,0.,0.,a); return; } bool back=v_k>.5; vec3 c=back?next(v_b):was(v_f); vec3 n=normalize(v_n); if(back) n=-n; float s=sin(v_k*PI); vec3 L=normalize(vec3(-.45,-.6,.66)); float li=mix(1.,clamp(.80+.42*dot(n.xy,normalize(vec2(-.5,-.8)))+.10*v_s,.55,1.25),s); 
  // in the air it is coloured paper, flat down it is the page
  c=mix(c,mix(u_paper,vec3(1.,.97,.9),.22*v_s),ss(.05,.75,s)*u_tone)*li; o=vec4(c,1.); }`;
const UNDER = `in vec2 v_p; uniform vec3 u_paper; void main(){ o=vec4(mix(next(v_p),u_paper*.35,.30*(1.-ss(.7,1.,u_t))),1.); }`;

export default define({
  id: "origami",
  name: "Origami",
  line: "The page is a sheet of folded paper, and every fold turns over in one long wave.",
  seconds: 1.9,
  solid: true,
  controls: {
    paper: { label: "Paper", type: "color", value: "#ff7a59" },
    size: { label: "Fold size", min: 0.5, max: 2, step: 0.05, value: 1 },
    wave: { label: "Wave", min: 0.2, max: 3, step: 0.05, value: 1.6 },
    lift: { label: "Lift", min: 0, max: 2, step: 0.05, value: 0.15 },
    tone: { label: "Colour", min: 0, max: 1, step: 0.05, value: 0.85 },
  },
  make: (gl) => ({ tri: solid(gl, V, F), under: solid(gl, "layout(location=0) in vec2 a_p; out vec2 v_p; void main(){ v_p=vec2(a_p.x*.5+.5,.5-a_p.y*.5)*u_size; gl_Position=vec4(a_p,.999,1.); }", UNDER) }),
  scene({ gl, tools, full, mesh, w, h, reach, opts }) {
    const n = Math.max(2, Math.round(w / (Math.min(h * 0.24, w * 0.3) * opts.size)));
    const s = w / n;
    const data = [];
    for (let y = 0; y < Math.ceil(h / s); y++)
      for (let x = 0; x < n; x++) {
        const [l, t, r, b] = [x * s, y * s, (x + 1) * s, (y + 1) * s];
        const c = [l + s / 2, t + s / 2];
        const shade = (x + y) % 2;
        // the two corners, which way the middle line runs, and where it starts
        for (const [A, B, ax, k] of [[[l, t], [r, t], [0, 1], 0], [[r, t], [r, b], [1, 0], 1], [[r, b], [l, b], [0, 1], 0.3], [[l, b], [l, t], [1, 0], 0.7]]) {
          const mid = [(A[0] + B[0] + c[0]) / 3, (A[1] + B[1] + c[1]) / 3];
          const at = ax[0] ? [mid[0], c[1]] : [c[0], mid[1]];
          for (const p of [A, B, c]) data.push(...p, ...at, ...ax, (k + shade) % 1.01);
        }
      }
    const paper = mesh([2, 4, 1]).fill(new Float32Array(data));
    return (t, sec, base) => {
      const u = { ...base, u_far: reach, u_wave: opts.wave, u_lift: opts.lift, u_side: s, u_paper: hex(opts.paper), u_tone: opts.tone };
      gl.disable(gl.DEPTH_TEST);
      tools.under(u);
      full.draw();
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      tools.tri({ ...u, u_cast: 1 });
      paper.draw();
      gl.disable(gl.BLEND);
      gl.enable(gl.DEPTH_TEST);
      tools.tri({ ...u, u_cast: 0 });
      paper.draw();
    };
  },
});
