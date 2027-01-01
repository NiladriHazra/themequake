import { hex, painted } from "../core/gl.js";
import { define } from "../core/show.js";

// the page itself and up to two plain sheets behind it. each one rolls over a cylinder that crosses the page
const body = `uniform vec3 u_one,u_two; uniform float u_go[3],u_curl,u_lean,u_pattern,u_sheets,u_grain,u_through,u_side,u_shade,u_gloss;
// it can be picked up from the left too: then everything is done in a mirror, and only the print is read the right way round
vec3 was_(vec2 q){ return Was(vec2(q.x*u_side,q.y)); }
float out_(vec2 q){ vec2 k=abs(q)-vec2(asp,1.); return length(max(k,0.))+min(max(k.x,k.y),0.); }
// fine rag paper: a soft tooth, a few long fibres and the faint lines of the mould
float tooth(vec2 q){ q/=u_grain; float f=(vn(q*vec2(260.,300.))-.5)*.030+(vn(q*vec2(38.,120.)+vn(q*9.)*6.)-.5)*.028+(vn(q*2.3)-.5)*.022; return 1.+f+.007*sin(q.y*330.); }
vec3 leaf(int i,vec2 q){ if(i==0) return was_(q); q.x*=u_side; vec3 a=i==1?u_one:u_two,b=i==1?u_two:u_one; q/=u_grain; vec2 g=q*5.; vec2 f=fract(g+vec2(.5*mod(floor(g.y),2.),0.))-.5; float s=i==1?ss(.03,-.03,length(f)-.17):ss(.06,-.06,abs(fract((q.x+q.y)*3.5)-.5)-.17); return mix(a,mix(a,b,.55),s*u_pattern)*tooth(q*u_grain); }
void main(){ vec2 p=start(); float px=1.6/u_size.y; vec3 c=Next(p); p.x*=u_side;
  for(int i=2;i>=0;i--){ if(float(i)>u_sheets) continue; float g=u_go[i]; if(g>=1.) continue; if(g<=0.){ c=leaf(i,p); continue; }
    // the corner leads at first, then the fold stands up straight
    vec2 m=normalize(vec2(1.,-mix(.75,.10,g)*u_lean)); float r=(.10+.20*sin(g*PI))*u_curl; float C=dot(vec2(asp,-1.),m),E=-dot(vec2(asp,1.),abs(m))-r-.12; float a=mix(C+.01,E,g),s=dot(p,m);
    if(s>=a+r){ float d=s-a-r; vec2 near=p+m*(-d); float on=ss(.25,-.1,out_(near)); c*=1.-min(.30*u_shade,.9)*exp(-d*3.2/(.4+r*3.))*on; c*=1.-min(.30*u_shade,.9)*exp(-d*26.)*on; continue; }
    float x=s-a; bool roll=x>0.; float th=roll?asin(clamp(x/r,0.,1.)):0.; 
    vec2 up=roll?p+m*(r*(PI-th)-x):p+m*(PI*r-2.*x); vec2 low=roll?p+m*(r*th-x):p; float du=out_(up),dl=out_(low);
    vec3 k=leaf(i,low); if(roll) k*=mix(1.,.55,pow(x/r,2.)); k*=1.-min(.38*u_shade,.9)*exp(-max(du,0.)*9.)*ss(0.,.03,g); c=mix(c,k,ss(px,-px,dl));
    // the back of the leaf: plain paper, dark card behind a dark page, the print just showing through
    vec3 b=i==0?mix(vec3(.30,.285,.265),vec3(.958,.945,.915),D)*tooth(up)*mix(vec3(1.),mix(.85+2.2*was_(up),.35+.65*was_(up),D),u_through):mix(leaf(i,up),vec3(1.),.22); float n=roll?cos(th):1.; float li=roll?mix(.50,1.05,pow(ss(-.05,1.,n),.8)):mix(.985,1.05,exp(x*4.)); li-=.07*exp(-pow((x+r*.9)/(r*1.1),2.)); li+=.07*u_gloss*exp(-pow((th-.50)/.34,2.))*(roll?1.:0.); li*=1.-.10*ss(-.0,-1.4,x); vec3 lit=mix(vec3(.86,.89,1.),vec3(1.,.995,.98),ss(.55,1.,li)); b*=li*lit; b+=vec3(.05,.035,.015)*ss(.9,.2,n)*ss(1.,.8,x/r)*(roll?1.:0.);
    // the cut edge of the sheet catches the light
    b*=1.+.10*ss(-px*2.5,-px*.5,du); c=mix(c,b,ss(px,-px,du)); }
  o=vec4(c,1.); }`;

// slow to lift, slow to lay down, and never quite still in between
const roll = (x) => ((x = Math.min(1, Math.max(0, x))), x * x * (3 - 2 * x) * 0.7 + x * 0.3);

export default define({
  id: "page-turner",
  name: "Page Turner",
  line: "The page curls over like the page of a book. Night is the next chapter.",
  seconds: 1.8,
  moments: [[0, "Lift"], [0.3, "Roll"], [0.72, "Lay down"]],
  controls: {
    sheets: { group: "Paper", label: "Spare sheets", hint: "How many plain sheets lie between your two pages.", at: 0.5, ends: ["None", "Two"], unit: "sheets", min: 0, max: 2, step: 1, value: 0 },
    one: { group: "Paper", label: "First sheet", needs: { sheets: 1 }, hint: "The colour of the sheet right behind your page.", at: 0.5, type: "color", value: "#d9cfbd" },
    two: { group: "Paper", label: "Second sheet", needs: { sheets: 2 }, hint: "The colour of the sheet behind that one.", at: 0.5, type: "color", value: "#a89c88" },
    pattern: { group: "Paper", label: "Print", needs: { sheets: 1 }, hint: "Prints dots and stripes on the spare sheets.", at: 0.5, near: 1.8, eye: [0.6, 0.6], ends: ["Plain paper", "Bold print"], unit: "%", min: 0, max: 1, step: 0.05, value: 0 },
    grain: { group: "Paper", label: "Grain", needs: { sheets: 1 }, hint: "How coarse the paper is, and how big any print on it is.", at: 0.5, near: 1.8, eye: [0.6, 0.6], ends: ["Fine", "Coarse"], min: 0.4, max: 2.5, step: 0.05, value: 1 },
    through: { group: "Paper", label: "See-through", hint: "How much of your page shows through from the back of the paper.", at: 0.45, ends: ["Thick card", "Thin paper"], unit: "%", min: 0, max: 0.6, step: 0.02, value: 0.16 },
    side: { group: "Fold", label: "Turns from", hint: "The side the page is picked up from.", at: 0.4, type: "choice", choices: ["left", "right"], value: "right" },
    curl: { group: "Fold", label: "Curl", hint: "How wide the paper rolls as it turns.", at: 0.45, ends: ["Tight fold", "Big soft roll"], min: 0.4, max: 2, step: 0.05, value: 1 },
    lean: { group: "Fold", label: "Corner first", hint: "How far the bottom corner runs ahead of the rest.", at: 0.3, ends: ["Straight edge", "Corner leads"], min: 0, max: 1.6, step: 0.05, value: 1 },
    gap: { group: "Fold", label: "One by one", needs: { sheets: 1 }, hint: "Whether the sheets turn together or follow each other.", at: 0.5, ends: ["All together", "One after another"], unit: "%", min: 0, max: 1, step: 0.05, value: 1 },
    shade: { group: "Light", label: "Shadow", hint: "How dark the shadow under the paper is.", at: 0.45, ends: ["None", "Deep"], min: 0, max: 2, step: 0.05, value: 1 },
    gloss: { group: "Light", label: "Shine", hint: "The bright line along the top of the roll.", at: 0.45, eye: [0.35, 0.4], near: 1.8, ends: ["Matt", "Glossy"], min: 0, max: 4, step: 0.1, value: 1 },
  },
  make: (gl) => painted(gl, body),
  scene: ({ tools, full, opts }) => (t, sec, base) => {
    const last = 0.2 * opts.gap * opts.sheets * 0.75;
    const go = [0, 1, 2].map((i) => roll((t - i * 0.15 * opts.gap) / (0.95 - last)));
    tools({ ...base, u_go: go, u_one: hex(opts.one), u_two: hex(opts.two), u_curl: opts.curl, u_lean: opts.lean, u_pattern: opts.pattern, u_sheets: opts.sheets, u_grain: opts.grain, u_through: opts.through, u_side: opts.side === "left" ? -1 : 1, u_shade: opts.shade, u_gloss: opts.gloss });
    full.draw();
  },
});
