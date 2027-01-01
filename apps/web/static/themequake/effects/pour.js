import { hex, painted } from "../core/gl.js";
import { define } from "../core/show.js";

// a tank seen from just above the surface. you see the near edge of the liquid and the far one, and the other page is in it
const body = `uniform vec3 u_tint; uniform float u_slosh,u_bub;
float level(float x,float ph){ float k=sat(t/.94); float y=mix(-1.22,1.34,pow(k,1.12)*.55+.45*ss(0.,1.,k)); float a=u_slosh*ss(0.,.10,t)*mix(1.,.55,t); return y+a*(.105*sin(x*1.15+T*4.6+ph)*cos(T*1.3)+.050*sin(x*2.7-T*6.2+ph*1.7)+.016*sin(x*7.1+T*9.5+ph*3.)); }
void main(){ vec2 p=start(); float px=2./u_size.y; float f=level(p.x,0.),b=level(p.x,.55)+.060; float e=.01; float sl=(level(p.x+e,0.)-level(p.x-e,0.))/(2.*e); float d=f-p.y; float in1=ss(-px,px,d),top=ss(-px,px,b-p.y)*(1.-in1)*step(.0001,t); 
  // near the surface the picture bends, deep down it is still
  float near=exp(-max(d,0.)*5.); vec2 w=vec2(sin(p.y*17.+T*5.+p.x*3.),cos(p.x*13.-T*4.))*.0045+vec2(-sl*.10*near,.050*near*near); float calm=ss(1.,.80,t); vec3 n=Next(p+w*calm*(.35+near)); vec3 a=Was(p);
  float l=dot(n,vec3(.3,.59,.11)); vec3 liq=n; liq=mix(liq,liq*mix(vec3(1.),u_tint,.55)+u_tint*.10,(.34+.50*near)*calm); liq+=u_tint*exp(-max(d,0.)*34.)*.55*calm; liq+=vec3(1.,.98,.94)*exp(-pow((d-.012)*190.,2.))*.65*calm; 
  // light through the surface falls in slow shafts
  float sh=pow(vn(vec2(p.x*3.2+p.y*.9+T*.4,T*.5)),3.)*exp(-max(d,0.)*1.3); liq+=u_tint*sh*.42*calm;
  for(int k=0;k<3;k++){ float z=float(k); vec2 g=vec2(p.x*(7.+z*5.)+z*3.,(p.y-T*(.55+.28*z))*(7.+z*5.)); vec2 id=floor(g),h=hash2(id+z*9.); vec2 c=g-id-.5-(h-.5)*.5-vec2(.12*sin(T*5.+h.x*9.),0.); float R=.06+.13*h.y*h.y; float q=length(c)-R; float on=step(hash(id+4.),.10*u_bub)*ss(.0,.08,d)*calm; float aa=px*(7.+z*5.); float ring=ss(aa*1.6,0.,abs(q)-.012); float gl=ss(.05,.0,length(c-vec2(-.35,.35)*R)-R*.12); liq+=(vec3(1.)*ring*.42+gl*.8+u_tint*.10*ss(aa,-aa,q))*on; }
  // looking at the top of it, from the near edge to the far edge
  float u=sat((p.y-f)/max(b-f,.004)); vec3 sky=mix(a,vec3(1.),.35); vec3 topc=mix(u_tint*(.55+.5*l),sky,.25+.45*u)*(.82+.30*u); topc+=vec3(1.)*pow(sat(.5+.5*sin(p.x*9.+T*7.+u*3.)),6.)*.16; 
  vec3 c=a; float shd=exp(-max(p.y-b,0.)*13.)*step(.001,t); c*=1.-.16*shd*ss(0.,.08,t); c=mix(c,topc,top*.92); c=mix(c,liq,in1); c=mix(c,Next(p),ss(.94,1.,t)); o=vec4(c,1.); }`;

export default define({
  id: "pour",
  name: "Pour",
  line: "The new theme fills the page from below, with a surface that sloshes and settles.",
  seconds: 2.4,
  controls: {
    tint: { label: "Tint", type: "color", value: "#ffb35c" },
    slosh: { label: "Slosh", min: 0, max: 2, step: 0.05, value: 1 },
    bubbles: { label: "Bubbles", min: 0, max: 2, step: 0.05, value: 1 },
  },
  make: (gl) => painted(gl, body),
  scene: ({ tools, full, opts }) => (t, sec, base) => {
    tools({ ...base, u_tint: hex(opts.tint), u_slosh: opts.slosh, u_bub: opts.bubbles });
    full.draw();
    return { bloom: 0.15 };
  },
});
