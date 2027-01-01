import { painted } from "../core/gl.js";
import { define } from "../core/show.js";

// a clean circle from the button. the rim is a thin lens, so the page bends a little as it goes by
const body = `uniform float u_r,u_bend,u_soft,u_live;
void main(){ vec2 p=start(),d=p-O; float r=length(d),s=r-u_r,w=.10*u_soft; vec2 n=d/max(r,1e-4);
  float k=exp(-s*s/(w*w*.5))*u_live; vec3 a=Was(p-n*k*.045*u_bend),b=Next(p+n*k*.045*u_bend);
  a*=1.-.16*exp(-max(s,0.)*9.)*u_live; float e=.0022+.10*w*.2; vec3 c=mix(a,b,ss(e,-e,s)); c+=vec3(1.)*k*.05*(D>.5?1.:.4); c+=vec3(1.)*exp(-abs(s)*260.)*.16*u_live; o=vec4(c,1.); }`;

export default define({
  id: "iris",
  name: "Iris",
  line: "A clean circle opens from the button. Quick enough to use every day.",
  seconds: 0.85,
  controls: {
    bend: { label: "Lens", min: 0, max: 3, step: 0.05, value: 1 },
    soft: { label: "Rim", min: 0.3, max: 3, step: 0.05, value: 1 },
  },
  make: (gl) => painted(gl, body),
  scene: ({ tools, full, opts, reach, h }) => (t, sec, base) => {
    // it leaves softly and is well past the corners when it stops
    const far = (reach / h) * 2 + 0.12 * opts.soft;
    tools({ ...base, u_r: far * (t * t * (3 - 2 * t) * 0.8 + t * 0.2) - 0.012, u_bend: opts.bend, u_soft: opts.soft, u_live: Math.min(1, t * 8) });
    full.draw();
  },
});
