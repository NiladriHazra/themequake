import { hex, painted } from "../core/gl.js";
import { define } from "../core/show.js";

// a front of it crosses the page, so there is always page on both sides. every point is carried along a slow swirl, the colours glow as they thin out, and then it all runs back
const body = `uniform vec3 u_one,u_two; uniform float u_drift,u_stars,u_far,u_band;
float io(float k){ k=sat(k); return k*k*k*(k*(k*6.-15.)+10.); }
vec2 swirl(vec2 p,float k){ float s=1.25; for(int i=0;i<5;i++){ vec2 q=p*s+vec2(float(i)*5.1,T*.16); float e=.05; vec2 g=vec2(vn(q+vec2(0.,e))-vn(q-vec2(0.,e)),vn(q-vec2(e,0.))-vn(q+vec2(e,0.)))/(2.*e); p+=g*k*.30/s; s*=1.85; } return p; }
void main(){ vec2 p=start(); float r=length(p-O)/u_far; float x=(mix(-.66*u_band,1.+.66*u_band,t)-r+.10*(vn(p*2.2+3.)-.5)*ss(0.,.1,t)*ss(1.,.9,t))/u_band; float k=io(1.-abs(x))*.97*ss(0.,.05,t)*ss(1.,.95,t); float ch=ss(-.12,.12,x);
  vec2 q=swirl(p,k*u_drift); float lod=6.2*pow(k,1.3); vec2 uv=clamp(toP(q)/u_size,.002,.998); vec3 a=textureLod(u_old,uv,lod).rgb,b=textureLod(u_new,uv,lod).rgb; vec3 page=mix(a,b,ch);
  float d1=fbm4(q*2.1+3.),d2=fbm4(q*4.3+vec2(9.,T*.05)),fil=pow(1.-abs(2.*fbm4(q*3.1+20.)-1.),5.); float gas=ss(.30,.85,d1); vec3 col=mix(u_two,u_one,ss(.34,.66,d2+.18*(p.x/asp)));
  float l=dot(page,vec3(.3,.59,.11)); vec3 space=vec3(.006,.007,.018); vec3 neb=space+col*gas*(.20+.85*gas*d2*1.5)+mix(col,vec3(1.,.86,.72),.55)*fil*gas*.75; neb*=.72+.55*l; neb*=1.-.42*ss(.52,.78,fbm4(q*2.7+40.));
  // a star lights inside it, half way
  float born=exp(-pow((t-.52)/.085,2.)); vec2 sd=p-mix(O,vec2(0.),.9); float sl=length(sd); neb+=(col*1.5+vec3(.35,.28,.24))*(.25+gas)*born*exp(-sl*2.1)+vec3(1.,.94,.86)*born*(.0022/(sl*sl+.0016)+.010/(sl+.05)*(pow(abs(sd.x)/(sl+1e-3),60.)+pow(abs(sd.y)/(sl+1e-3),60.))*exp(-sl*5.));
  for(int i=0;i<2;i++){ vec2 g=p*(15.+float(i)*13.)+float(i)*4.; vec2 id=floor(g),h=hash2(id+3.); float tw=.6+.4*sin(T*5.+h.x*40.); float s=step(.80,hash(id+8.)); float dd=length(fract(g)-.2-.6*h); neb+=vec3(.95,.97,1.)*s*(ss(.07,0.,dd)*1.5+.05*ss(.5,0.,dd))*tw*u_stars*(.35+h.y); }
  // dust: the last of the page goes as grains
  float grain=hash(floor((q+5.)*u_size.y*.42)); float gone=ss(grain*.55,grain*.55+.42,k); vec3 c=mix(page,neb,gone); float ed=gone*(1.-gone)*4.; c+=col*ed*(.16+.34*step(.55,grain))*k; o=vec4(c,1.); }`;

export default define({
  id: "nebula",
  name: "Nebula",
  line: "A front of glowing gas crosses the page. It loosens into dust on one side and gathers as the other theme on the far side.",
  seconds: 2.6,
  controls: {
    one: { label: "Gas", type: "color", value: "#ff4f8b" },
    two: { label: "Second gas", type: "color", value: "#3f7bff" },
    drift: { label: "Drift", min: 0.3, max: 2, step: 0.05, value: 1 },
    band: { label: "Width", min: 0.25, max: 0.9, step: 0.05, value: 0.5 },
    stars: { label: "Stars", min: 0, max: 2, step: 0.05, value: 1 },
  },
  make: (gl) => painted(gl, body),
  scene: ({ tools, full, opts, reach, h }) => (t, sec, base) => {
    tools({ ...base, u_one: hex(opts.one), u_two: hex(opts.two), u_drift: opts.drift, u_stars: opts.stars, u_band: opts.band, u_far: (reach / h) * 2 + 0.12 });
    full.draw();
    return { bloom: 0.35 };
  },
});
