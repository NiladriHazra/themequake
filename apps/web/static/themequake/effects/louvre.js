import { painted } from "../core/gl.js";
import { define } from "../core/show.js";

// tall slats, each on its own pin. they turn together in a quick wave, and the other page is on their backs
const body = `uniform float u_n,u_wave,u_way,u_shade;
void main(){ vec2 p=start(); float w=2.*asp/u_n,g=(p.x+asp)/w,i=min(floor(g),u_n-1.); float c0=-asp+(i+.5)*w,u=(p.x-c0)/(w*.5); float far=u_n>1.?i/(u_n-1.):0.; if(u_way<0.) far=1.-far; 
  float k=sat((t*(1.+u_wave)-far*u_wave)); k=k*k*k*(k*(6.*k-15.)+10.); float a=k*PI,ca=cos(a),sa=sin(a)*u_way; 
  // straight on, with a touch of depth: the near edge is a little bigger
  float F=7.,x=u*F/(F*ca+u*sa+(abs(F*ca+u*sa)<1e-4?1e-4:0.)); float s=(F-x*sa)/F; float yy=p.y*mix(1.,s,ss(0.,.2,abs(sa))); bool back=ca<0.; float in1=ss(1.,1.-4./(w*u_size.y*.5)*step(.001,abs(sa)),abs(x)); if(abs(sa)<.001) in1=1.; 
  vec2 q=vec2(c0+(back?-x:x)*w*.5,yy); if(abs(sa)<.001) q=p; vec3 f=back?Next(q):Was(q); float li=1.-u_shade*.55*abs(sa)*(.6+.4*sign(back?-sa:sa)); f*=li; vec3 gap=mix(Was(p),Next(p),k)*.10; o=vec4(mix(gap,f,in1),1.); }`;

export default define({
  id: "louvre",
  name: "Louvre",
  line: "Tall slats turn together in a quick wave, with the other theme on their backs.",
  seconds: 1.2,
  controls: {
    slats: { label: "Slats", min: 0.4, max: 2.5, step: 0.05, value: 1 },
    wave: { label: "Wave", min: 0, max: 2, step: 0.05, value: 0.7 },
    shade: { label: "Shade", min: 0, max: 1.6, step: 0.05, value: 1 },
  },
  make: (gl) => painted(gl, body),
  scene: ({ tools, full, opts, w, h, ox }) => (t, sec, base) => {
    tools({ ...base, u_n: Math.max(5, Math.round((w / h) * 4.6 * opts.slats)), u_wave: opts.wave, u_shade: opts.shade, u_way: ox > w / 2 ? -1 : 1 });
    full.draw();
  },
});
