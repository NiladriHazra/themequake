import { painted } from "../core/gl.js";
import { define } from "../core/show.js";

// a focus pull. the soft part travels out from the button, and the theme changes where it is softest. the blur is a disc, like a lens
const body = `uniform float u_blur,u_breath,u_far,u_band;
vec3 lens(vec2 p,float m,float R){ vec3 s=vec3(0.); float w=0.,a=hash(v_uv*u_size)*TAU,l=log2(max(R*u_size.y*.5*u_px*.24,1.)); for(int i=0;i<32;i++){ float f=float(i)+.5,r=sqrt(f/32.),g=f*2.39996+a; vec2 q=p+vec2(cos(g),sin(g))*r*R; vec2 uv=clamp(toP(q)/u_size,.001,.999); vec3 c=mix(textureLod(u_old,uv,l).rgb,textureLod(u_new,uv,l).rgb,m); float k=1.+2.2*pow(dot(c,vec3(.33)),3.); s+=c*k; w+=k; } return s/w; }
void main(){ vec2 p=start(),d=p-O; float r=length(d); float front=-u_band+t*(u_far+2.*u_band); float x=(front-r)/u_band; float soft=ss(-1.,0.,x)*ss(1.,0.,x); vec2 q=O+d*(1.-.05*u_breath*soft); float R=soft*soft*u_blur*.085,m=ss(-.34,.34,x); vec3 c=R<.0008?mix(Was(q),Next(q),m):lens(q,m,R); o=vec4(c,1.); }`;

export default define({
  id: "soft-focus",
  name: "Soft Focus",
  line: "A focus pull runs out from the button, and the page behind it is sharp again in the other theme.",
  seconds: 1.15,
  controls: {
    blur: { label: "Blur", min: 0.2, max: 2.5, step: 0.05, value: 1 },
    breath: { label: "Breath", min: 0, max: 3, step: 0.05, value: 1 },
    band: { label: "Depth", min: 0.3, max: 1.5, step: 0.05, value: 0.7 },
  },
  make: (gl) => painted(gl, body),
  scene: ({ tools, full, opts, reach, h }) => (t, sec, base) => {
    tools({ ...base, u_blur: opts.blur, u_breath: opts.breath, u_band: opts.band, u_far: (reach / h) * 2 });
    full.draw();
  },
});
