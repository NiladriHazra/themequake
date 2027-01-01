import { hex, painted } from "../core/gl.js";
import { define } from "../core/show.js";

// a church window with the page in it. lead runs out from the button, every pane takes its colour, and then the glass clears
const body = `uniform vec3 u_one,u_two,u_three; uniform float u_far,u_cell,u_lead;
vec2 seed(vec2 g){ return g+.5+(hash2(g+11.)-.5)*.82; }
void main(){ vec2 p=start(); float S=1.75/u_cell; vec2 q=p*S; vec2 g=floor(q); vec2 n1=vec2(0.),id=vec2(0.); float b=9.; for(int y=-1;y<=1;y++) for(int x=-1;x<=1;x++){ vec2 c=g+vec2(x,y),s=seed(c)-q; float d=dot(s,s); if(d<b){ b=d; n1=s; id=c; } }
  float e=9.; vec2 en=vec2(1.,0.); for(int y=-2;y<=2;y++) for(int x=-2;x<=2;x++){ vec2 c=floor(q+n1)+vec2(x,y),s=seed(c)-q; vec2 v=s-n1; if(dot(v,v)>.0001){ float d=dot(.5*(s+n1),normalize(v)); if(d<e){ e=d; en=normalize(v); } } } e/=S;
  vec2 mid=(q+n1)/S; float h=hash(id+2.),h3=hash(id+5.); float r=length(p-O)/u_far,rc=length(mid-O)/u_far;
  float drawn=ss(0.,.05,t*1.95-.02-r*.80-.05*h),gone=ss(.80,.97,t-.03*rc); float w=.0125*u_lead*drawn*(1.-gone); float px=2./u_size.y;
  float k=ss(0.,.12,t-.20-rc*.26-h3*.16); float clear=ss(.68,.92,t-.05*h); float tint=ss(0.,.10,t-.10-rc*.26-h3*.12)*(1.-clear);
  // old glass is never flat: it bends what is behind it and has seeds and streaks in it
  vec2 wob=vec2(vn(p*9.+h*30.)-.5,vn(p*9.+h*30.+7.)-.5); vec2 at=p+wob*.030*tint; float bl=2.6*tint; vec2 uv=clamp(toP(at)/u_size,.001,.999); vec3 a=textureLod(u_old,uv,bl).rgb,n=textureLod(u_new,uv,bl).rgb; vec3 c=mix(a,n,k);
  vec3 glass=h<.30?u_one:h<.60?u_two:h<.84?u_three:mix(u_two,u_three,.5); glass=mix(glass,vec3(.95,.92,.82),step(.93,h)); float streak=.72+.56*vn(vec2(dot(p,vec2(.8,.6))*5.+h*9.,dot(p,vec2(-.6,.8))*22.)); float sun=.66+.62*exp(-dot(p-vec2(-.5*asp,.7),p-vec2(-.5*asp,.7))*.55);
  float l=dot(c,vec3(.3,.59,.11)); vec3 lit=glass*(.30+.95*l)*streak*sun; lit+=glass*glass*.34*sun*streak; float flash=exp(-pow((t-.25-rc*.26-h3*.16)*13.,2.)); lit*=1.+.75*flash; lit*=.60+.40*ss(0.,.09,e); c=mix(c,lit,tint*.93);
  // lead is a round bar: bright on the side of the light, and it shades the glass beside it
  c*=1.-.45*exp(-max(e-w,0.)*60.)*drawn*(1.-gone); float in1=ss(px,-px,e-w)*step(.0008,w); float up=sat(e/max(w,1e-4)); float lt=dot(en,normalize(vec2(-.5,.8))); vec3 pb=vec3(.17,.175,.19)*(.62+.55*sqrt(1.-up*up))+vec3(.55,.58,.64)*pow(sat(up*lt),3.)*.75; c=mix(c,pb,in1);
  o=vec4(c,1.); }`;

export default define({
  id: "stained-glass",
  name: "Stained Glass",
  line: "Lead lines draw themselves over the page, and the panes light up one by one.",
  seconds: 2.6,
  controls: {
    one: { label: "First glass", type: "color", value: "#d7263d" },
    two: { label: "Second glass", type: "color", value: "#1b6ca8" },
    three: { label: "Third glass", type: "color", value: "#f2a71b" },
    size: { label: "Panes", min: 0.5, max: 2, step: 0.05, value: 1 },
    lead: { label: "Lead", min: 0.5, max: 2, step: 0.05, value: 1 },
  },
  make: (gl) => painted(gl, body),
  scene: ({ tools, full, opts, reach, h }) => (t, sec, base) => {
    tools({ ...base, u_one: hex(opts.one), u_two: hex(opts.two), u_three: hex(opts.three), u_cell: opts.size, u_lead: opts.lead, u_far: (reach / h) * 2 + 0.12 });
    full.draw();
    return { bloom: 0.25 };
  },
});
