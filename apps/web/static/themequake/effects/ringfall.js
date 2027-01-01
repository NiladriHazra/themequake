import { hex, painted } from "../core/gl.js";
import { define } from "../core/show.js";

// the page lies down and becomes a disc of rings. every ring goes round at its own speed, and all of them are back in place at the end
const body = `uniform vec3 u_planet; uniform float u_tilt,u_gaps;
float io(float k){ k=sat(k); return k*k*k*(k*(k*6.-15.)+10.); }
vec3 sky(vec2 p){ vec3 c=vec3(.006,.007,.016)+vec3(.022,.018,.045)*fbm4(p*1.2+2.); for(int i=0;i<2;i++){ vec2 g=p*(14.+float(i)*12.); vec2 id=floor(g),h=hash2(id+float(i)*7.); c+=vec3(.9,.94,1.)*step(.78,hash(id+3.))*ss(.10,0.,length(fract(g)-.15-.7*h))*(.2+.9*h.x); } return c; }
vec2 mirror(vec2 q){ q.x=abs(mod(q.x+asp,4.*asp)-2.*asp)-asp; q.y=abs(mod(q.y+1.,4.)-2.)-1.; return -q; }
void main(){ vec2 p=start(); float px=2./u_size.y; float k=io(t/.36)*io((1.-t)/.34); float full=length(vec2(asp,1.)); float fit=min(asp,1.35); float S=mix(1.,fit*.80/full,k); float ang=1.22*u_tilt*k; float roll=-.30*k; vec3 L=normalize(vec3(-.75,.50,.55));
  // the line of sight meets the tilted disc here
  vec2 v=turn(-roll,p); float F=4.2; float ca=cos(ang),sa=sin(ang); vec3 o1=vec3(0.,0.,F),d=vec3(v,-F); vec3 n=vec3(0.,-sa,ca); float u=-dot(o1,n)/dot(d,n); vec3 P=o1+d*u; vec2 q=vec2(P.x,dot(P,vec3(0.,ca,sa)))/S; float zD=P.z; float r=length(q);
  float bands=11.; float w=full/bands; float i=floor(r/w),f=r/w-i; float h=hash(i+3.); float gap=(.06+.16*h*h+.30*step(.5,abs(i-7.)<.5?1.:0.))*k*u_gaps; float in1=ss(gap*.5-.004,gap*.5+.004+px/w/S,f)*ss(1.-gap*.5+.004,1.-gap*.5-.004-px/w/S,f); in1=mix(1.,in1,ss(0.,.04,k));
  float way=1.; float e=io((t-.05)/.90); float a=TAU*e*(i<4.5?2.:1.)*way+.0; vec2 at=turn(a,q); at=(abs(at.x)<asp&&abs(at.y)<1.)||e<=0.||e>=1.?at:mirror(at); 
  float ch=ss(.42,.58,t+.10*(h-.5)); vec3 c=mix(Was(at),Next(at),ch); float R=mix(.0,.345*fit*.80,ss(.25,1.,k)); 
  // the disc is ice and dust: it picks up the planet's light and wears thin in places
  float dust=.72+.40*vn(vec2(r*46.,3.))+.16*vn(vec2(r*150.,8.)); float lum=dot(c,vec3(.33)); vec3 ice=mix(c,c*.72+u_planet*.20,k*.75)*mix(1.,dust,k); ice+=u_planet*.05*k; float disc=in1*ss(full+.01,full-.01-px,r)*mix(1.,ss(.0,.06,r*S-R*1.16),ss(.3,.8,k)); 
  // the planet throws its shadow over the far side of the rings
  vec3 W=vec3(P.xy,P.z); float al=dot(W,L); float sh=length(W-L*al); float shadow=ss(R*1.05,R*.93,sh)*step(al,0.)*ss(.3,.9,k); ice*=1.-.88*shadow; float flat1=disc; if(k<=0.) flat1=1.; 
  vec3 bg=sky(p); vec3 col=mix(bg,ice,flat1); 
  // the planet
  float rr=length(v); if(R>.002){ float z=sqrt(max(R*R-rr*rr,0.)); float on=ss(px,-px,rr-R); vec3 N=vec3(v,z)/R; float lat=dot(N,vec3(0.,ca,sa)); lat=dot(N,normalize(vec3(0.,.94,.34))); float be=fbm4(vec2(lat*7.+.25*fbm4(N.xy*5.+T*.1),2.)); vec3 g=mix(u_planet*.62,u_planet*1.18+.06,ss(.30,.70,be)); g=mix(g,vec3(1.,.95,.86),ss(.62,.82,vn(vec2(lat*19.,5.)))*.38); float li=sat(dot(N,L)*1.15+.08); g*=.035+1.05*li; 
    float u2=dot(vec3(v,z),n)/max(dot(L,n),.05); vec3 hp=vec3(v,z)-L*u2; float hr=length(hp)/S; float hf=hr/w; float line=step(R*1.16/S,hr)*step(hr,full)*step(u2,0.)*(.5+.5*step(.14,fract(hf))); g*=1.-.55*line*li; g+=vec3(.55,.68,1.)*pow(1.-z/R,3.)*.45*li; 
    float front=step(zD,z*1.02); on*=max(front,1.-flat1)*ss(.25,.45,k); on=mix(on,0.,step(z,zD)*flat1); col=mix(col,g,on); col+=u_planet*exp(-max(rr-R,0.)*13.)*.10*k*(1.-on); }
  o=vec4(mix(c,col,ss(0.,.05,k)),1.); }`;

export default define({
  id: "ringfall",
  name: "Ringfall",
  line: "The page breaks into the rings of a planet, goes round once and closes up again.",
  seconds: 2.8,
  controls: {
    planet: { label: "Planet", type: "color", value: "#e0a872" },
    tilt: { label: "Tilt", min: 0.5, max: 1.2, step: 0.05, value: 1 },
    gaps: { label: "Gaps", min: 0.3, max: 2, step: 0.05, value: 1 },
  },
  make: (gl) => painted(gl, body),
  scene: ({ tools, full, opts }) => (t, sec, base) => {
    tools({ ...base, u_planet: hex(opts.planet), u_tilt: opts.tilt, u_gaps: opts.gaps });
    full.draw();
    return { bloom: 0.15 };
  },
});
