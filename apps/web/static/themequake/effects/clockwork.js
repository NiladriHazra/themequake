import { hex, painted } from "../core/gl.js";
import { define } from "../core/show.js";

// gears on a grid, every one turning against its neighbours, which is the only way a whole wall of them can move at all
const body = `uniform vec3 u_brass; uniform float u_cell,u_turns,u_far; uniform vec2 u_mid;
float io(float k){ k=sat(k); return k*k*k*(k*(k*6.-15.)+10.); }
float gear(vec2 q,float R,float n,float a){ float r=length(q),an=atan(q.y,q.x)+a; float w=abs(fract(an*n/TAU)-.5)*2.; float tooth=ss(.36,.64,w); return r-R*(1.-.062+.124*tooth); }
void main(){ vec2 p=start(); float px=2./u_size.y; float N=20.; float g=u_cell; vec2 c0=(p-u_mid)/g; vec2 id=floor(c0+.5); float odd=mod(id.x+id.y,2.); vec2 m=id*g+u_mid; vec2 q=p-m; float R=g*.5; 
  float live=io(t/.16)*io((1.-t)/.16); float e=io((t-.10)/.80); float a=(odd<.5?1.:-1.)*e*TAU*u_turns; float ph=odd<.5?0.:PI/N; 
  float d=gear(q,R,N,-a+ph); float in1=ss(px,-px,d-(1.-live)*.32*g); vec2 at=turn(a,q)+m; float h=hash(id+2.); float ch=ss(.36,.64,t+.22*(.5-length(m-O)/u_far)); vec3 page=mix(Was(p),Next(p),ch); vec3 face=mix(Was(at),Next(at),ch); 
  // the plate behind: brushed brass with screws where four gears meet
  vec2 k4=floor(c0)+.5; vec2 s=p-(k4*g+u_mid); float sr=length(s); float br=vn(vec2(p.x*9.,p.y*260.))*.5+vn(vec2(p.x*22.,p.y*620.))*.5; vec3 plate=u_brass*(.15+.13*br+.05*(1.-length(p)/2.)); float scr=ss(px,-px,sr-g*.060); float l=dot(s/max(sr,1e-4),normalize(vec2(-.5,.85))); plate=mix(plate,u_brass*(.55+.35*l*ss(.02*g,.060*g,sr)),scr); plate*=1.-.8*scr*ss(px,-px,abs(dot(s,vec2(cos(h*6.),sin(h*6.))))-g*.008); 
  vec2 off=vec2(.022,-.034)*g*2.; vec2 cs=floor((p-off-u_mid)/g+.5); float od2=mod(cs.x+cs.y,2.); vec2 qs=p-off-(cs*g+u_mid); float a2=(od2<.5?1.:-1.)*e*TAU*u_turns; float sd=gear(qs,R,N,-a2+(od2<.5?0.:PI/N)); plate*=1.-.72*ss(g*.05,-g*.03,sd); 
  // the gear: a bevelled rim, an engraved ring, a hub with a jewel
  float r=length(q); vec2 nr=q/max(r,1e-4); float lt=dot(nr,normalize(vec2(-.5,.85))); vec3 gc=face; gc*=1.+.42*lt*exp(min(d,0.)*(70./g)*.5)*1.; gc+=u_brass*exp(-abs(d+.012*g)*260./g*.5)*.34*(.5+.5*lt); float ring=exp(-abs(r-R*.80)*240./g*.5); gc=mix(gc,gc*.62+u_brass*.10,ring*.7); float hub=ss(px,-px,r-R*.15); vec3 hb=u_brass*(.66+.40*lt*ss(R*.06,R*.15,r)+.16*pow(abs(cos(atan(q.y,q.x)-1.)),14.)); hb=mix(hb,mix(vec3(.55,.02,.10),vec3(1.,.35,.42),ss(.02,-.03,length(q-vec2(-.25,.3)*R*.06)/g)),ss(px,-px,r-R*.065)); gc=mix(gc,hb,hub); 
  float sh=pow(abs(cos(atan(q.y,q.x)*1.-.9)),26.)*ss(R*.15,R*.4,r); gc+=vec3(1.,.96,.88)*sh*.07; gc=mix(face,gc,live); vec3 c=mix(plate,gc,in1); o=vec4(mix(page,c,ss(0.,.03,live)),1.); }`;

export default define({
  id: "clockwork",
  name: "Clockwork",
  line: "Interlocking gears cut from the page turn until the other theme clicks into place.",
  seconds: 2.4,
  controls: {
    brass: { label: "Brass", type: "color", value: "#d9a558" },
    size: { label: "Gears", min: 0.6, max: 1.8, step: 0.05, value: 1 },
    turns: { label: "Turns", min: 1, max: 2, step: 1, value: 1 },
  },
  make: (gl) => painted(gl, body),
  scene: ({ tools, full, opts, reach, h }) => (t, sec, base) => {
    tools({ ...base, u_brass: hex(opts.brass), u_cell: 0.667 * opts.size, u_turns: opts.turns, u_mid: [0, 0], u_far: (reach / h) * 2 + 0.12 });
    full.draw();
  },
});
