import { painted } from "../core/gl.js";
import { define } from "../core/show.js";

// for a moment there is no ink at all, only the shape of the page pressed into the paper and a low light across it
const body = `uniform float u_depth,u_grain,u_far;
float lum(bool nw,vec2 p,float l){ vec2 uv=clamp(toP(p)/u_size,.001,.999); vec3 c=nw?textureLod(u_new,uv,l).rgb:textureLod(u_old,uv,l).rgb; return dot(c,vec3(.3,.59,.11)); }
float rel(bool nw,vec2 p){ vec2 l=normalize(vec2(-.6,.8)); float e=2.6/u_size.y*2.; float a=lum(nw,p+l*e*.5,0.)-lum(nw,p-l*e*.5,0.); float b=lum(nw,p+l*e*1.6,1.5)-lum(nw,p-l*e*1.6,1.5); return a*.55+b*.75; }
void main(){ vec2 p=start(); float k=ss(0.,.14,t)*ss(1.,.80,t); float hit=sat((t-.34)/.12); float press=sin(PI*hit)*step(.34,t)*step(t,.46); float sc=1.+.014*press; vec2 q=p*sc; 
  float fib=vn(q*vec2(220.,70.))*.5+vn(turn(1.1,q)*vec2(260.,60.))*.5; float tooth=fbm(q*26.); 
  vec3 pa=textureLod(u_old,vec2(.5,.12),7.).rgb,pb=textureLod(u_new,vec2(.5,.12),7.).rgb; float far=length(p-O)/u_far; float soak=ss(-.13,.13,(t-.23)*2.1-far*.50-(vn(p*3.)-.5)*.10); vec3 paper=mix(pa,pb,soak); float L=dot(paper,vec3(.33)); paper=mix(paper,vec3(L),.15)+.035*(1.-L); paper*=1.+(.10*(fib-.5)+.14*(tooth-.5))*u_grain; paper*=1.06-.16*length(p-vec2(-asp*.5,.7))/2.2; 
  float n=fbm(p*5.+3.)*.5; float d=length(p-O)/u_far; float gone=ss(-.10,.16,t*2.9-d*.45-n*.55+.06); float ink=ss(-.07,.12,(t-.50)*2.6-d*.42-n*.42); ink=max(ink,ss(.88,.97,t)); 
  float ra=rel(false,q)*(1.-soak),rb=rel(true,q)*soak; float bump=(ra+rb)*u_depth*(.85+.9*(1.-L)); vec3 card=paper*(1.-bump*.85)+max(-bump,0.)*.10; card*=1.-.16*press-.10*ss(.22,.34,t)*ss(.50,.40,t)*ss(.3,1.5,length(p)); 
  vec3 a=mix(Was(q),card,gone*ss(0.,.05,t)); vec3 wet=Next(q); float edge=ink*(1.-ink)*4.; vec3 b=wet*(1.-rb*.45*k*u_depth)*(1.-.06*(tooth-.5)*k); vec3 c=mix(a,b,ink); c*=1.-.10*edge*k; o=vec4(c,1.); }`;

export default define({
  id: "letterpress",
  name: "Letterpress",
  line: "The ink lifts off, the next page is pressed into thick paper, and fresh ink comes up.",
  seconds: 2.1,
  controls: {
    depth: { label: "Depth", min: 0.3, max: 2, step: 0.05, value: 1 },
    grain: { label: "Paper grain", min: 0, max: 2, step: 0.05, value: 1 },
  },
  make: (gl) => painted(gl, body),
  scene: ({ tools, full, opts, reach, h }) => (t, sec, base) => {
    tools({ ...base, u_depth: opts.depth, u_grain: opts.grain, u_far: (reach / h) * 2 + 0.12 });
    full.draw();
  },
});
