import { hex, painted } from "../core/gl.js";
import { define } from "../core/show.js";

// a beam that goes round once. what it has just passed is still glowing green, and the colour comes back as the glow dies down
const body = `uniform vec3 u_ph; uniform float u_trail,u_rings,u_far;
void main(){ vec2 p=start(); float px=2./u_size.y; float k=ss(0.,.10,t)*ss(1.,.84,t); vec2 v=p-O*.22; float r=length(v); float u=fract(.25-atan(v.y,v.x)/TAU); float s=-.02+1.06*(t<.5?.5*pow(2.*t/1.,1.25):.0); s=-.01+1.03*ss(.03,.80,t)*.55+1.03*.45*sat((t-.03)/.77); float ago=s-u; float done=step(0.,ago); float past=ago/.34/u_trail; float fresh=done*exp(-past*2.6)*ss(1.,.80,t); vec3 a=Was(p),b=Next(p); float la=dot(a,vec3(.33)),lb=dot(b,vec3(.33)); 
  vec2 uv=toP(p)/u_size; float e=2./u_size.y; float ed=abs(dot(Next(p+vec2(e,0.))-Next(p-vec2(e,0.)),vec3(.33)))+abs(dot(Next(p+vec2(0.,e))-Next(p-vec2(0.,e)),vec3(.33))); 
  vec3 tube=u_ph*.030; vec3 wait=mix(a,tube+u_ph*la*.13,k*.95); vec3 scr=tube+u_ph*(lb*.55+ed*1.6); vec3 lit=mix(b,scr*(1.+1.2*fresh),ss(0.,.55,fresh*1.25)); vec3 c=mix(wait,lit,done); 
  float line=exp(-abs(ago)*TAU*r/(px*1.6))*ss(0.,.02,r); float wedge=done*exp(-ago*26.); c+=(u_ph*wedge*.34+mix(u_ph,vec3(1.),.6)*line)*k; 
  float gr=0.; if(u_rings>.5){ float w=u_far/u_rings; float f=abs(fract(r/w-.5)-.5)*w; gr+=ss(px*1.1,0.,f)*.55; gr+=ss(px*.9,0.,min(abs(v.x),abs(v.y)))*.5; float an=abs(fract(u*72.)-.5)/72.*TAU*r; gr+=ss(px*.8,0.,(.5/72.*TAU*r-an))*ss(.030,.026,f)*.5; } c+=u_ph*gr*.38*k*mix(1.,.25+fresh,done); c*=1.-.10*k*(.5+.5*sin(p.y*u_size.y*.5*PI*.66))*max(1.-done,fresh); o=vec4(c,1.); }`;

export default define({
  id: "radar",
  name: "Radar",
  line: "One sweep of a radar beam, and everything it passes glows and turns.",
  seconds: 2.1,
  controls: {
    phosphor: { label: "Screen", type: "color", value: "#4dffa0" },
    trail: { label: "Trail", min: 0.3, max: 2, step: 0.05, value: 1 },
    rings: { label: "Rings", min: 0, max: 10, step: 1, value: 5 },
  },
  make: (gl) => painted(gl, body),
  scene: ({ tools, full, opts, reach, h }) => (t, sec, base) => {
    tools({ ...base, u_ph: hex(opts.phosphor), u_trail: opts.trail, u_rings: opts.rings, u_far: (reach / h) * 2 + 0.12 });
    full.draw();
    return { bloom: 0.25 };
  },
});
