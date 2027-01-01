import { painted } from "../core/gl.js";
import { define } from "../core/show.js";

// the page parts down the middle like two sliding doors. the other one is standing just behind it
const body = `uniform float u_open,u_far,u_deep;
void main(){ vec2 p=start(); float px=2./u_size.y; float side=p.x<0.?-1.:1.; float e=abs(p.x)-u_open*u_far; float s=1.+.05*u_deep*(1.-u_open); vec3 b=Next(p/s)*mix(1.-.35*u_deep,1.,u_open); 
  b*=1.-.38*exp(-max(-e,0.)*9.)*(1.-u_open)*ss(0.,.02,u_open); vec3 a=Was(vec2(p.x-side*u_open*u_far,p.y)); a+=vec3(1.)*exp(-abs(e)*260.)*.10*ss(0.,.05,u_open)*(1.-u_open); o=vec4(u_open<=0.?Was(p):mix(b,a,ss(-px*.5,px*.5,e)),1.); }`;

export default define({
  id: "split",
  name: "Split",
  line: "The page parts down the middle, and the other one is already there.",
  seconds: 0.8,
  controls: { deep: { label: "Depth", min: 0, max: 2, step: 0.05, value: 1 } },
  make: (gl) => painted(gl, body),
  scene: ({ tools, full, opts, w, h }) => (t, sec, base) => {
    const k = t * t * t * (t * (6 * t - 15) + 10);
    tools({ ...base, u_open: k * 0.85 + 0.15 * (1 - Math.pow(1 - t, 2)) * t, u_far: w / h + 0.02, u_deep: opts.deep });
    full.draw();
  },
});
