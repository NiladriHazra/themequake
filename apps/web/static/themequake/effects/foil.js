import { painted } from "../core/gl.js";
import { define } from "../core/show.js";

// a foil card picked up and turned in the light. it leans one way and then the other, and the theme turns over where the light crosses it
const body = `uniform float u_tilt,u_col,u_pat,u_way;
float io(float k){ k=sat(k); return k*k*k*(k*(k*6.-15.)+10.); }
vec3 hue(float h){ return .5+.5*cos(TAU*(h+vec3(0.,.33,.67))); }
// where the line of sight through p lands on the card
vec2 card(vec2 p,float ax,float ay,float s,out vec3 n){ float F=3.2; float ca=cos(ax),sa=sin(ax),cb=cos(ay),sb=sin(ay); vec3 ex=vec3(cb,0.,-sb),ey=vec3(sb*sa,ca,cb*sa); n=vec3(sb*ca,-sa,cb*ca); vec3 o1=vec3(0.,0.,F),d=vec3(p,-F); float k=-dot(o1,n)/dot(d,n); vec3 P=o1+d*k; return vec2(dot(P,ex),dot(P,ey))/s; }
float slab(vec2 q,float r){ vec2 d=abs(q)-vec2(asp,1.)+r; return length(max(d,0.))+min(max(d.x,d.y),0.)-r; }
void main(){ vec2 p=start(); float up=io(t/.28)*io((1.-t)/.28); float px=2./u_size.y; float sw=io((t-.10)/.80); 
  float ay=u_way*sin(sw*TAU)*.44*u_tilt*up,ax=-sin(sw*PI*1.0+.35)*.24*u_tilt*up; vec3 n; vec2 q=card(p,ax,ay,1.-.20*up,n); float r=.045*up; float e=slab(q,r); float on=ss(px*1.5,-px*.5,e); on=mix(1.,on,step(.0005,up));
  float line=dot(q,normalize(vec2(u_way,.45))); float L=length(vec2(asp,1.)); float at=mix(-L-.5,L+.5,io((t-.16)/.68)); float s=at-line; float turned=ss(-.05,.05,s); vec3 c=mix(Was(q),Next(q),turned);
  // the foil is pressed with small triangles that each catch the light at their own angle
  vec2 g=q*13./u_pat; g=vec2(g.x+g.y*.577,g.y*1.155); vec2 id=floor(g),f=fract(g); float tri=step(1.,f.x+f.y); float h=hash(id+tri*17.3); float ang=line*1.1+ay*3.2-ax*2.+h*.34;
  float band=exp(-s*s*5.5); float wide=exp(-s*s*.9); float l=dot(c,vec3(.3,.59,.11)); vec3 holo=hue(ang*1.25+t*1.2); float spark=pow(.5+.5*sin(ang*17.+h*40.+t*34.),10.); 
  vec3 add=holo*(band*.62+wide*.16)*(.62+.55*h); c=mix(c,c*(.55+.9*holo)+add*.55,sat(u_col*(band*.85+wide*.35))*up); c+=(holo*.6+.55)*spark*band*.55*u_col*up; c+=vec3(1.)*exp(-pow(s*9.,2.))*.30*up;
  c*=1.+(n.y*-.5+n.x*.3*u_way)*.35*up; c+=vec3(1.)*ss(.012,.0,abs(e+.006))*.22*up*on;
  // what the card was lifted from: the same page, far out of focus
  vec2 uv=clamp(v_uv,.002,.998); vec3 b=mix(textureLod(u_old,uv,6.).rgb,textureLod(u_new,uv,6.).rgb,ss(.34,.66,t))*.42; vec2 sq=q+vec2(-.04,.12)*up; b*=1.-.62*exp(-max(slab(sq,.1),0.)*5.); o=vec4(mix(b,c,on),1.); }`;

export default define({
  id: "foil",
  name: "Foil",
  line: "The page tilts like holographic foil, and the sheen carries the change across.",
  seconds: 2.0,
  controls: {
    tilt: { label: "Tilt", min: 0.3, max: 2, step: 0.05, value: 1 },
    colour: { label: "Colour", min: 0, max: 2, step: 0.05, value: 1 },
    size: { label: "Pattern", min: 0.4, max: 2.5, step: 0.05, value: 1 },
  },
  make: (gl) => painted(gl, body),
  scene: ({ tools, full, opts, ox, w }) => (t, sec, base) => {
    tools({ ...base, u_tilt: opts.tilt, u_col: opts.colour, u_pat: opts.size, u_way: ox > w / 2 ? -1 : 1 });
    full.draw();
    return { bloom: 0.25 };
  },
});
