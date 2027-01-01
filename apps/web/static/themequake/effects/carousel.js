import { hex, painted } from "../core/gl.js";
import { define } from "../core/show.js";

// an old projector. the slide is pulled up out of the light, the empty gate glows, and the next one drops in a little out of focus
const body = `uniform vec3 u_bulb; uniform float u_focus,u_dust;
vec3 soft(bool nw,vec2 q,float b){ vec2 uv=clamp(toP(q)/u_size,.001,.999); float l=log2(1.+b*22.); vec3 s=vec3(0.); for(int i=0;i<8;i++){ float a=float(i)*.785+.4; vec2 o1=vec2(cos(a),sin(a))*b*.011*vec2(u_size.y/u_size.x,1.)*(i%2==0?1.:.55); vec2 w=clamp(uv+o1,.001,.999); s+=nw?textureLod(u_new,w,l).rgb:textureLod(u_old,w,l).rgb; } return s/8.; }
float card(vec2 q,float r){ vec2 d=abs(q)-vec2(asp,1.)+r; return length(max(d,0.))+min(max(d.x,d.y),0.)-r; }
void main(){ vec2 p=start(); float px=2./u_size.y; float live=ss(0.,.10,t)*ss(1.,.82,t); vec2 jog=vec2(0.,.012*exp(-max(t-.60,0.)*26.)*sin((t-.60)*95.)*step(.60,t)+.006*sin(t*210.)*ss(0.,.03,t)*ss(.12,.06,t)); 
  float up=pow(sat((t-.07)/.28),2.2)*2.5; float k=sat((t-.37)/.235); float down=2.5*(1.-k*k)+.030*sin(PI*sat((t-.605)/.10))*(1.-sat((t-.605)/.10)); bool nw=t>.36; vec2 q=p-jog; q.y-=nw?down:up; q.x+=nw?0.:0.; float tilt=(nw?.030*(1.-k):-.020*up*.4); q=turn(tilt,q);
  float blur=u_focus*(nw?1.4*ss(.96,.66,t)+.0:.9*ss(.03,.16,t)); float motion=nw?k*(1.-step(.605,t))*.16:sat(up)*.10; vec3 c=vec3(0.); if(motion>.004){ for(int i=0;i<7;i++) c+=soft(nw,q+vec2(0.,(float(i)-3.)/6.*motion),blur+.25); c/=7.; } else c=blur>.002?soft(nw,q,blur):(nw?Next(q):Was(q)); 
  float r=.06*live; float edge=card(q,r); float fz=.004+.018*blur; float in1=ss(fz,-fz,edge+fz*live); in1=mix(1.,in1,ss(0.,.02,live)); 
  // the cardboard mount round each slide, then the empty gate
  float mount=ss(fz,-fz,card(q*.0+q/vec2(1.16,1.24),.08)); vec3 wall=vec3(.020,.017,.015); float gate=ss(.05,-.02,card(p,.12)); float flick=.93+.07*sin(T*71.)*sin(T*47.); vec3 lamp=u_bulb*(.95*exp(-dot(p,p)*.42)+.10)*flick; vec3 empty=mix(wall,lamp,gate); vec3 col=mix(empty,vec3(.030,.026,.024)+.03*vn(q*60.),mount); col=mix(col,c*mix(vec3(1.),u_bulb*1.06,.42*live)*mix(1.,(.66+.42*exp(-dot(p,p)*.5))*flick,live),in1);
  // dust in the beam, and a hair in the gate
  float mote=0.; for(int i=0;i<3;i++){ float z=float(i); vec2 g=turn(.5+z*1.1,p)*(3.+z*2.3)+vec2(T*.3,T*(.2+.1*z)); g.y+=hash(vec2(floor(g.x),z))*9.; vec2 id=floor(g),h=hash2(id+z*5.); mote+=step(.66,hash(id+5.+z))*ss(.05*h.y+.02,0.,length(fract(g)-.12-.76*h))*(.3+.7*h.x); } col+=u_bulb*mote*.34*u_dust*live*(.3+gate); float hr=ss(.0035,.001,abs(p.y+.62+.05*sin(p.x*9.)+.3*(p.x-.5)*(p.x-.5)))*ss(.15,.0,abs(p.x-.52)-.12); col*=1.-.55*hr*u_dust*live; o=vec4(col,1.); }`;

export default define({
  id: "carousel",
  name: "Carousel",
  line: "A slide projector clicks, goes dark for a beat, and drops the next slide in.",
  seconds: 1.6,
  controls: {
    bulb: { label: "Bulb", type: "color", value: "#ffd9a0" },
    focus: { label: "Focus", min: 0, max: 2, step: 0.05, value: 1 },
    dust: { label: "Dust", min: 0, max: 2, step: 0.05, value: 1 },
  },
  make: (gl) => painted(gl, body),
  scene: ({ tools, full, opts }) => (t, sec, base) => {
    tools({ ...base, u_bulb: hex(opts.bulb), u_focus: opts.focus, u_dust: opts.dust });
    full.draw();
    return { bloom: 0.2 };
  },
});
