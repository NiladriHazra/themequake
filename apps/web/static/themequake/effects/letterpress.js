import { painted } from "../core/gl.js";
import { define } from "../core/show.js";

// a cylinder press. a steel roller carries the type of the other page, rolls once down the paper, and leaves it printed deep
const body = `uniform float u_depth,u_grain;
float lum(vec2 p,float l){ return dot(textureLod(u_new,clamp(toP(p)/u_size,.001,.999),l).rgb,vec3(.3,.59,.11)); }
void main(){ vec2 p=start(); float px=2./u_size.y,way=O.y>0.?-1.:1.; float y=p.y*way; float R=.25; 
  // the cylinder rolls down the bed. y0 is the line where it touches the paper
  float go=mix(sat(t/.95),ss(0.,.95,t),.35); float y0=mix(-1.-R*1.5,1.+R*1.35,go); float d=y-y0; 
  float tooth=(fbm(p*26.)-.5)*.6+(vn(p*vec2(210.,80.))-.5)*.4;
  // in front lies the old page, and behind it the other one, pushed into the paper. the paper slowly comes back up
  float back=sat(-d/1.15),deep=(1.-back*back*(3.-2.*back))*step(d,0.)*ss(1.,.84,t)*ss(0.,.06,t); vec3 c;
  if(d>0.){ c=Was(p); float near=ss(.55,.0,d)*ss(0.,.06,t); c*=1.+.10*tooth*u_grain*near; }
  else { c=Next(p); vec2 l=normalize(vec2(-.5,.85)); float e=px*1.6*(.6+.8*u_depth); float mid=lum(p,0.); float r1=lum(p+l*e,0.)-mid,r2=lum(p-l*e,0.)-mid,w=lum(p+l*e*3.,2.)-lum(p-l*e*3.,2.); float bed=lum(p,7.); 
    // ink sits at the bottom of a groove: the wall by the lamp is in shadow, the far wall catches it
    float pol=bed>.5?1.:-1.; float wall=(r1-r2)*pol+.5*w*pol; c*=1.-sat(wall)*.55*deep*u_depth; c+=sat(-wall)*(.22+.20*(1.-bed))*deep*u_depth; c*=1.+.20*tooth*u_grain*deep; 
    // fresh ink is wet for a moment
    float wet=exp(d*5.)*deep; c+=wet*.10*ss(.45,.75,vn(p*vec2(3.,34.)+T)); }
  // its shadow on the bed, tight where it touches
  float over=abs(d)-R; float sh=ss(1.,.9,t)*ss(0.,.06,t)*exp(-max(over,0.)*(d*way>0.?6.5:11.))*.55; c*=1.-sh;
  if(over<px){ float a=clamp(d/R,-1.,1.),nz=sqrt(max(1.-a*a,0.)); 
    // it rolls and never slips, so the type on it is exactly what it is about to print, and back to front as type is
    float ahead=y0+R*(PI-asin(a)); vec2 q=vec2(p.x,ahead*way); float in1=step(abs(ahead),1.); vec3 plate=in1>.5?textureLod(u_new,toP(q)/u_size,0.).rgb:textureLod(u_new,vec2(.5,.1),7.).rgb; float pl=in1*(lum(q+vec2(0.,px*2.),0.)-lum(q-vec2(0.,px*2.),0.));
    float ny=a*way; vec3 n=normalize(vec3(0.,ny+pl*.5*u_depth,nz+.02)); float up=n.y; 
    vec3 steel=mix(vec3(.07,.075,.085),vec3(.50,.52,.56),ss(-.75,.55,up)); steel+=vec3(1.,.97,.92)*(pow(sat(dot(n,normalize(vec3(0.,.50,.86)))),90.)*.95+pow(sat(dot(n,normalize(vec3(0.,.80,.60)))),30.)*.25); steel+=vec3(.20,.24,.32)*pow(sat(dot(n,normalize(vec3(0.,-.86,.5)))),14.); steel*=.97+.06*vn(vec2(p.x*3.,ahead*240.)); 
    vec3 inked=plate*(.12+.60*pow(sat(dot(n,normalize(vec3(0.,.55,.83)))),2.2))+steel*(.50-.24*dot(plate,vec3(.33))); vec3 cyl=mix(steel,inked,.82); cyl*=.35+.65*ss(1.,.90,abs(a)); c=mix(c,cyl,ss(px,-px,over)); }
  o=vec4(c,1.); }`;

export default define({
  id: "letterpress",
  name: "Letterpress",
  line: "A steel cylinder rolls down the page and prints the other theme deep into the paper.",
  seconds: 2.2,
  controls: {
    depth: { label: "Depth", min: 0.3, max: 2, step: 0.05, value: 1 },
    grain: { label: "Paper grain", min: 0, max: 2, step: 0.05, value: 1 },
  },
  make: (gl) => painted(gl, body),
  scene: ({ tools, full, opts }) => (t, sec, base) => {
    tools({ ...base, u_depth: opts.depth, u_grain: opts.grain });
    full.draw();
  },
});
