import { hex, painted } from "../core/gl.js";
import { define } from "../core/show.js";

// a landscape cut from stacked card. each sheet grows a little behind the one below it and drops its shadow there
const body = `uniform vec3 u_low,u_high; uniform float u_wild,u_far;
float land(vec2 p){ vec2 w=vec2(vn(p*1.3+4.),vn(p*1.3+9.)); return fbm4(p*1.25+w*.7+2.); }
void main(){ vec2 p=start(); float px=2./u_size.y; float gap=.105; const int N=7; float e=.085+.70*mix(t,t*t*(3.-2.*t),.4); float A=1.15*u_wild; float top=float(N-1)*gap; float lo=-.62-A*.30; float run=e*(top+1.00+.62+A*.55+.08)+lo*.0-A*.28-.06; 
  vec2 so=vec2(-.022,.034); float f=run-length(p-O)/u_far*1.00+A*(land(p)-.5)-.0,f2=run-length(p+so-O)/u_far+A*(land(p+so)-.5); float gx=run-length(p+vec2(.004,0.)-O)/u_far+A*(land(p+vec2(.004,0.))-.5)-f,gy=run-length(p+vec2(0.,.004)-O)/u_far+A*(land(p+vec2(0.,.004))-.5)-f; vec2 g=vec2(gx,gy)/.004; float G=max(length(g),.25); vec2 N2=-g/G; float lit=dot(N2,normalize(vec2(-.5,.8))); vec3 c=Was(p); float grain=fbm(p*40.)-.5; 
  for(int j=0;j<N;j++){ float n=float(j); float h=f-n*gap,hs=f2-n*gap; c*=1.-.50*ss(-.004,.070,hs)*(1.-ss(.0,.09,h))*step(-.5,h); float m=ss(-.5,.5,h/G/px); vec3 card=j==N-1?Next(p):mix(u_low,u_high,pow(n/float(N-2),.9))*(1.+.10*grain); float edge=exp(-max(h,0.)/G/(px*1.8)); card+=(lit>0.?vec3(1.):vec3(0.)-card*.0)*edge*lit*.30*(j==N-1?ss(1.,.9,t):1.); card*=1.-.22*edge*sat(-lit); c=mix(c,card,m); }
  o=vec4(mix(c,Next(p),ss(.97,1.,t)),1.); if(t<=0.) o.rgb=Was(p); }`;

export default define({
  id: "contour",
  name: "Contour",
  line: "Sheets of cut paper rise like a map, and the top one is the other theme.",
  seconds: 2.3,
  controls: {
    low: { label: "Low", type: "color", value: "#123f5c" },
    high: { label: "High", type: "color", value: "#f4b26b" },
    wild: { label: "Terrain", min: 0.2, max: 1.8, step: 0.05, value: 1 },
  },
  make: (gl) => painted(gl, body),
  scene: ({ tools, full, opts, reach, h }) => (t, sec, base) => {
    tools({ ...base, u_low: hex(opts.low), u_high: hex(opts.high), u_wild: opts.wild, u_far: (reach / h) * 2 + 0.12 });
    full.draw();
  },
});
