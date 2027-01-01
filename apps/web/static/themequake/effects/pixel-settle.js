import { painted } from "../core/gl.js";
import { define } from "../core/show.js";

// the page drops to large soft squares and sharpens again. every step is exactly half of the one before, so nothing slides
const body = `uniform float u_level,u_grid,u_cross;
vec3 tile(vec2 q,float n,bool b){ if(n<=1.5) return b?next(q):was(q); vec2 m=u_size*.5,c=(floor((q-m)/n)+.5)*n+m; c=clamp(c,vec2(0.),u_size); float l=log2(n*u_px)-1.; return b?textureLod(u_new,c/u_size,l).rgb:textureLod(u_old,c/u_size,l).rgb; }
vec3 look(vec2 q,float l){ float n=exp2(l); return mix(tile(q,n,false),tile(q,n,true),u_cross); }
void main(){ start(); vec2 q=v_uv*u_size; float l=floor(u_level),f=ss(0.,1.,u_level-l); vec3 c=f>0.?mix(look(q,l),look(q,l+1.),f):look(q,l); 
  float n=exp2(l+1.); vec2 e=abs(fract((q-u_size*.5)/n)-.5); c*=1.-.05*u_grid*ss(.44,.5,max(e.x,e.y))*ss(3.,5.,u_level); o=vec4(c,1.); }`;

export default define({
  id: "pixel-settle",
  name: "Pixel Settle",
  line: "The page drops to large soft squares and sharpens again.",
  seconds: 0.85,
  controls: {
    size: { label: "Largest square", min: 3, max: 8, step: 1, value: 6 },
    grid: { label: "Grid", min: 0, max: 3, step: 0.1, value: 1 },
  },
  make: (gl) => painted(gl, body),
  scene: ({ tools, full, opts }) => (t, sec, base) => {
    const k = Math.sin(Math.PI * t);
    const c = Math.min(1, Math.max(0, (t - 0.32) / 0.36));
    tools({ ...base, u_level: opts.size * Math.pow(k, 1.25), u_grid: opts.grid, u_cross: c * c * (3 - 2 * c) });
    full.draw();
  },
});
