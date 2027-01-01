import { hex, painted } from "../core/gl.js";
import { define } from "../core/show.js";

// liquid metal. a pool runs out of the button in fat fingers, then opens from the middle and pulls itself off the page in beads
const body = `uniform vec3 u_metal; uniform float u_far,u_beads,u_thick,u_ripple;
float ease(float k){ k=sat(k); return k*k*(3.-2.*k); }
float pool(vec2 p,float g,float seed,float big){ vec2 d=p-O; float s=length(d)-u_far*g*(.80+.20*g)-.004; 
  for(int i=0;i<11;i++){ vec3 h=hash3(float(i)*5.3+seed); float a=(float(i)+h.x*.8)/11.*TAU; float r=u_far*g*(.86+.34*h.y)+big*.25*g; vec2 c=O+vec2(cos(a),sin(a))*r; float R=big*(.5+.9*h.z)*ss(0.,.12,g); s=smin(s,length(p-c)-R,.16); } return s; }
float metal(vec2 p){ float f=pool(p,pow(sat(t/.62),1.55),1.,.17)+.11*ss(.09,0.,t),b=pool(p,pow(sat((t-.24)/.66),1.5)*1.06,61.,.20)+.12*ss(.36,.24,t); 
  float m=-smin(-f,b,.07); 
  // what the metal leaves behind: beads that run after it and are gone
  for(int i=0;i<16;i++){ vec3 h=hash3(float(i)*9.1+33.); if(float(i)>=16.*u_beads) break; float a=h.x*TAU,at=.16+.78*h.y; float born=.24+.45*pow(at,.62); float k=(t-born)/.30; if(t<.2||k<=-.25||k>=1.) continue; 
    float run=max(k,0.); vec2 c=O+vec2(cos(a),sin(a))*u_far*(at+.24*run*run); float R=(.030+.062*h.z)*ss(1.,.45,k); m=smin(m,length(p-c)-R,.05); } return m; }
float high(vec2 p){ float d=-metal(p),R=.115*u_thick; float k=sat(d/R); return R*sqrt(max(1.-(1.-k)*(1.-k),0.)); }
// a dark studio with two soft lights and a bright floor
vec3 room(vec3 r){ float y=r.y; vec3 c=mix(vec3(.05,.055,.07),vec3(.34,.37,.43),ss(-.9,.1,y)); c=mix(c,vec3(.80,.84,.90),ss(.05,.75,y)); c*=1.-.72*exp(-pow((y-.02)*6.,2.)); 
  c+=vec3(2.1)*ss(.16,.05,abs(r.x+.42))*ss(.25,.5,y); c+=vec3(.9,.95,1.05)*ss(.10,.03,abs(r.x-.58))*ss(.0,.3,y); return c; }
void main(){ vec2 p=start(); float m=metal(p),px=2./u_size.y; float shade=exp(-max(metal(p+vec2(-.018,.034)),0.)*26.); 
  vec2 d=p-O; float hole=pool(p,pow(sat((t-.24)/.66),1.5)*1.06,61.,.20)+.12*ss(.36,.24,t); vec3 a=Was(p),b=Next(p); float in2=t>.24?ss(px,-px,hole):0.; vec3 c=mix(a,b,in2); 
  if(t>.0&&t<1.) c*=1.-.42*shade*ss(0.,.05,t)*ss(1.,.9,t); 
  if(m<px){ float e=.006; float h0=high(p); vec2 g=vec2(high(p+vec2(e,0.))-high(p-vec2(e,0.)),high(p+vec2(0.,e))-high(p-vec2(0.,e)))/(2.*e); 
    vec2 w=p*2.1+vec2(0.,T*.35); g+=u_ripple*.30*vec2(vn(w+vec2(.05,0.))-vn(w-vec2(.05,0.)),vn(w+vec2(0.,.05))-vn(w-vec2(0.,.05)))*10.*ss(.0,.10,h0); 
    vec3 n=normalize(vec3(-g,1.)),v=normalize(vec3(p*.28,-1.)),r=reflect(v,n); vec3 q=room(normalize(r+vec3(0.,.0,.0)));
    // the page is in the room too
    vec2 at=p+r.xy*.42; vec3 seen=mix(Was(at),b,in2); q=mix(q,q*.45+seen*.62,.34*ss(.5,1.,n.z)); q*=mix(vec3(1.),u_metal,.85); float fr=pow(1.-sat(-dot(v,n)),4.); q=mix(q,vec3(1.05,1.08,1.14),fr*.45);
    c=mix(c,q,ss(px,-px,m)); } o=vec4(c,1.); }`;

export default define({
  id: "mercury",
  name: "Mercury",
  line: "Liquid metal runs over the page, opens up and drains away in beads.",
  seconds: 2.3,
  controls: {
    metal: { label: "Metal", type: "color", value: "#f2f4f8" },
    beads: { label: "Beads", min: 0, max: 1, step: 0.05, value: 1 },
    thick: { label: "Thickness", min: 0.4, max: 2, step: 0.05, value: 1 },
    ripple: { label: "Ripple", min: 0, max: 2, step: 0.05, value: 1 },
  },
  make: (gl) => painted(gl, body),
  scene: ({ tools, full, opts, reach, h }) => (t, sec, base) => {
    tools({ ...base, u_metal: hex(opts.metal), u_beads: opts.beads, u_thick: opts.thick, u_ripple: opts.ripple, u_far: (reach / h) * 2 + 0.12 });
    full.draw();
    return { bloom: 0.25 };
  },
});
