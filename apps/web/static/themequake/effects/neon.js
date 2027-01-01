import { hex, painted } from "../core/gl.js";
import { define } from "../core/show.js";

// the page as a sign. the small copies of the page that the graphics card keeps anyway are the glow, so it costs almost nothing
const body = `uniform vec3 u_tube,u_two; uniform float u_glow,u_far,u_flick;
float lum(vec3 c){ return dot(c,vec3(.34,.5,.16)); }
float oldL(vec2 uv,float l){ return lum(textureLod(u_old,uv,l).rgb); } float newL(vec2 uv,float l){ return lum(textureLod(u_new,uv,l).rgb); }
float line(vec2 uv,vec2 e,float l,float k){ vec2 x=vec2(e.x,0.),y=vec2(0.,e.y); float a=length(vec2(oldL(uv+x,l)-oldL(uv-x,l),oldL(uv+y,l)-oldL(uv-y,l))),b=length(vec2(newL(uv+x,l)-newL(uv-x,l),newL(uv+y,l)-newL(uv-y,l))); return mix(a,b,k); }
void main(){ vec2 p=start(); vec2 uv=clamp(v_uv,.002,.998); float r=length(p-O)/u_far; float k=ss(.46,.62,t);
  float off=ss(0.,.22,t-r*.10),back=ss(.64,.97,t-r*.03+.03*r); float dark=off*(1.-back); vec2 one=1./u_size;
  float core=sat(line(uv,one*1.1,0.,k)*1.9),near=line(uv,one*3.,2.2,k)*1.5,far=line(uv,one*10.,4.2,k)*1.25,room=line(uv,one*34.,6.,k);
  // the gas catches outwards from the button. it stutters once, all together
  float lit=ss(0.,.10,t-.04-r*.20); float tw=t-.16*vn(p*1.7+4.)+.05; float fl=1.-u_flick*(ss(0.,.016,tw-.44)*ss(.50,.475,tw)+.5*ss(0.,.014,tw-.52)*ss(.56,.54,tw)); float strike=exp(-abs(t-.04-r*.20-.03)*46.)*step(.02,t);
  float pw=lit*fl*ss(.99,.72,t); float which=ss(-.35,.35,sin(p.x*1.1-p.y*1.5+.6)); vec3 g=mix(u_tube,u_two,which);
  vec3 wall=mix(Was(p),Next(p),k); float w=lum(wall); wall=mix(vec3(w),wall,.4)*.085+.014; wall+=g*room*.16*pw*u_glow;
  vec3 sign=wall+g*(near*1.35+far*1.05)*pw*u_glow+(g*1.1+vec3(.95))*core*pw*1.5+g*core*strike*2.; sign+=vec3(.10)*core*(1.-pw);
  vec3 c=mix(Was(p),sign,off); c=mix(c,Next(p),back); c+=g*(near*.5+core*.5)*pw*back*(1.-back)*1.4; o=vec4(c,1.); }`;

export default define({
  id: "neon",
  name: "Neon",
  line: "The outlines of the page light up as neon tubes, flicker once and hold.",
  seconds: 2.2,
  controls: {
    tube: { label: "Tube", type: "color", value: "#ff3d81" },
    second: { label: "Second tube", type: "color", value: "#31d7ff" },
    glow: { label: "Glow", min: 0.2, max: 2, step: 0.05, value: 1 },
    flicker: { label: "Flicker", min: 0, max: 1, step: 0.05, value: 0.6 },
  },
  make: (gl) => painted(gl, body),
  scene: ({ tools, full, opts, reach, h }) => (t, sec, base) => {
    tools({ ...base, u_tube: hex(opts.tube), u_two: hex(opts.second), u_glow: opts.glow, u_flick: opts.flicker, u_far: (reach / h) * 2 + 0.12 });
    full.draw();
    return { bloom: 0.7 * opts.glow };
  },
});
