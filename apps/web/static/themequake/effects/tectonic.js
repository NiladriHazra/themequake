import { hex, painted } from "../core/gl.js";
import { define } from "../core/show.js";

// a dozen plates. each one knows its own outline, so it can slide and turn on its own, and the light comes up through the gaps
const body = `uniform vec3 u_heat; uniform float u_drift,u_glow,u_far; uniform vec2 u_grid;
float io(float k){ k=sat(k); return k*k*k*(k*(k*6.-15.)+10.); }
vec2 seed(int i){ vec2 g=vec2(mod(float(i),u_grid.x),floor(float(i)/u_grid.x)); return ((g+.5+(hash2(g+3.7)-.5)*.72)/u_grid*2.-1.)*vec2(asp,1.); }
void main(){ vec2 p=start(); float px=2./u_size.y; float gap=io(t/.50)*io((1.-t)/.46); vec2 mid=mix(vec2(0.),O,.5); float n=u_grid.x*u_grid.y; 
  float best=-9.,near=9.; vec2 at=p; float who=0.; vec2 en=vec2(0.,1.); vec2 rough=vec2(vn(p*7.)-.5,vn(p*7.+9.)-.5)*.075+vec2(vn(p*23.)-.5,vn(p*23.+5.)-.5)*.022;
  for(int i=0;i<12;i++){ if(float(i)>=n) break; vec2 s=seed(i); float h=hash(float(i)+2.); vec2 out1=(s-mid); float r=length(out1); float k=sat(gap*1.15-.0); vec2 off=(out1*.20+(hash2(vec2(float(i),4.))-.5)*.10)*k*u_drift; float a=(h-.5)*.16*k*u_drift; vec2 q=turn(a,p-off-s)+s; vec2 w=q+rough; float e=9.; vec2 nn=vec2(0.);
    for(int j=0;j<12;j++){ if(float(j)>=n) break; if(j==i) continue; vec2 v=seed(j)-s; float L=length(v); float d=dot(s+.5*v-w,v/L); if(d<e){ e=d; nn=v/L; } } 
    near=min(near,-e); if(e>best){ best=e; at=q; who=h; en=nn; } }
  // cracks open from the button before anything moves
  float crack=.0045*ss(0.,.05,t-.02-length(p-O)/u_far*.15)*ss(1.,.95,t+.03*length(p-O)/u_far); float e=best-crack; float on=ss(-px,px,e)*step(.0001,t); if(t<=0.||crack<=0.) on=mix(1.,on,step(.02,gap));
  float heat=ss(.02,.34,t)*ss(1.,.80,t); float turned=ss(.40,.58,t+.10*(who-.5)); vec3 c=mix(Was(at),Next(at),turned); 
  // the edge of a plate is broken rock: lit from under, and from the top left
  float lt=dot(en,normalize(vec2(-.5,.8))); float thick=.020*ss(0.,.25,gap); float rim=exp(-max(e,0.)/max(thick,.0008)); c*=1.+lt*rim*.45*ss(0.,.2,gap); c=mix(c,u_heat*1.25,exp(-max(e,0.)*(60.-34.*gap))*heat*.62*u_glow*step(.001,crack)); float wash=exp(-pow((t-.49-.10*(who-.5))*9.,2.)); c+=u_heat*wash*.22*u_glow*(.6+.5*exp(-max(e,0.)*7.));
  float d=max(-best,0.); float m=fbm(p*3.6+vec2(0.,T*.25)),v=fbm(p*9.-vec2(T*.3,0.)); vec3 lava=u_heat*(.55+1.9*m*m*2.)+vec3(1.,.72,.28)*pow(sat(m*.9+v*.45),4.)*2.2; lava*=.30+.70*ss(0.,.11,d); lava=mix(vec3(.03,.012,.01),lava,heat*u_glow/(.4+.6*u_glow)); 
  c=mix(lava,c,on); o=vec4(c,1.); }`;

export default define({
  id: "tectonic",
  name: "Tectonic",
  line: "The page cracks into plates that drift apart over the light underneath.",
  seconds: 2.5,
  controls: {
    heat: { label: "Light", type: "color", value: "#ff6a1a" },
    drift: { label: "Drift", min: 0.3, max: 2, step: 0.05, value: 1 },
    glow: { label: "Glow", min: 0.2, max: 2, step: 0.05, value: 1 },
  },
  make: (gl) => painted(gl, body),
  scene: ({ tools, full, opts, reach, w, h }) => (t, sec, base) => {
    tools({ ...base, u_heat: hex(opts.heat), u_drift: opts.drift, u_glow: opts.glow, u_grid: w > h ? [4, 3] : [3, 4], u_far: (reach / h) * 2 + 0.12 });
    full.draw();
    return { bloom: 0.45 * opts.glow };
  },
});
