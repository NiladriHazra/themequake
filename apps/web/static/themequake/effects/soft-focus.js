import { painted } from "../core/gl.js";
import { define } from "../core/show.js";

// out of focus, change, back into focus. the blur is a disc, like a lens, not a smear
const body = `uniform float u_blur,u_mix,u_breath; 
vec3 lens(vec2 p,bool b,float R){ vec3 s=vec3(0.); float w=0.,a=hash(v_uv*u_size)*TAU,l=log2(max(R*u_size.y*.5*u_px*.28,1.)); for(int i=0;i<28;i++){ float f=float(i)+.5,r=sqrt(f/28.),g=f*2.39996+a; vec2 q=p+vec2(cos(g),sin(g))*r*R; vec2 uv=clamp(toP(q)/u_size,.001,.999); vec3 c=b?textureLod(u_new,uv,l).rgb:textureLod(u_old,uv,l).rgb; float k=1.+1.5*dot(c,vec3(.33)); s+=c*k; w+=k; } return s/w; }
void main(){ vec2 p=start(); vec2 q=O+(p-O)*(1.-u_breath); float R=u_blur*.11; vec3 a=R<.0008?Was(q):lens(q,false,R),b=R<.0008?Next(q):lens(q,true,R); o=vec4(mix(a,b,u_mix),1.); }`;

export default define({
  id: "soft-focus",
  name: "Soft Focus",
  line: "The page drifts out of focus and comes back sharp in the other theme.",
  seconds: 0.95,
  controls: {
    blur: { label: "Blur", min: 0.2, max: 2.5, step: 0.05, value: 1 },
    breath: { label: "Breath", min: 0, max: 3, step: 0.05, value: 1 },
  },
  make: (gl) => painted(gl, body),
  scene: ({ tools, full, opts }) => (t, sec, base) => {
    const k = Math.sin(Math.PI * t) ** 2;
    const m = Math.min(1, Math.max(0, (t - 0.22) / 0.56));
    tools({ ...base, u_blur: k * opts.blur, u_mix: m * m * (3 - 2 * m), u_breath: 0.03 * k * opts.breath });
    full.draw();
  },
});
