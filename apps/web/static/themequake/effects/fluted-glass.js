import { hex, painted } from "../core/gl.js";
import { define } from "../core/show.js";

// a heavy pane of reeded glass slides over the page. the change happens under it, where every rib bends it into stripes
const body = `uniform vec3 u_tint; uniform float u_mid,u_half,u_way,u_rib,u_bend,u_live;
vec3 under(vec2 p,float k){ return mix(Was(p),Next(p),k); }
void main(){ vec2 p=start(); float x=p.x*u_way,px=2./u_size.y; float s=abs(x-u_mid)-u_half; float here=ss(px,-px,s); 
  float k=step(x,u_mid); vec3 c=under(p,k); 
  // its shadow falls on the page ahead of it and behind it
  c*=1.-.34*exp(-max(s-.0,0.)*7.)*u_live*(1.-here); c*=1.-.20*exp(-max(s,0.)*40.)*u_live*(1.-here);
  if(here>0.){ float u=x/u_rib,i=floor(u),f=fract(u)*2.-1.; float slope=f*(.55+.45*f*f),dome=sqrt(max(1.-f*f*.96,0.)); float off=-slope*u_rib*2.6*u_bend; 
    // how far the change has got under this rib
    vec3 q=vec3(0.); for(int j=0;j<5;j++){ float w=(float(j)-2.)/2.; vec2 at=vec2((x+off*(1.+w*.10))*u_way,p.y+w*.010*u_bend); float g=ss(.34,-.34,(x+off*2.2-u_mid)/u_half+w*.06); q+=mix(Was(at),Next(at),g); } q/=5.; 
    float l=dot(q,vec3(.3,.6,.1)); q=mix(q,q*u_tint,.55); q*=.80+.24*dome; q*=1.-.38*ss(.80,1.,abs(f)); 
    // one window in the room, seen once in every rib
    float win=ss(.15,.0,abs(f+.46+.10*sin(p.y*.8+x)))*(.55+.45*sin(p.y*1.3+x*1.6+1.)); q+=vec3(1.)*win*(.16+.12*l); q+=vec3(1.)*ss(.06,0.,abs(f-.72))*.10; 
    float rim=exp(-abs(s)*130.); q+=mix(u_tint,vec3(1.),.6)*rim*.75; q=mix(q,q*.72,exp(-abs(s+.018)*90.)*.7); c=mix(c,q,here); } o=vec4(c,1.); }`;

export default define({
  id: "fluted-glass",
  name: "Fluted Glass",
  line: "A heavy pane of ribbed glass slides across and bends one theme into the other.",
  seconds: 1.7,
  controls: {
    tint: { label: "Glass", type: "color", value: "#dff3ee" },
    ribs: { label: "Rib width", min: 0.5, max: 2.5, step: 0.05, value: 1 },
    bend: { label: "Bend", min: 0.2, max: 2, step: 0.05, value: 1 },
    wide: { label: "Pane", min: 0.3, max: 1.6, step: 0.05, value: 1 },
  },
  make: (gl) => painted(gl, body),
  scene: ({ tools, full, opts, ox, w, h }) => (t, sec, base) => {
    const asp = w / h;
    const half = Math.max(0.34, asp * 0.52) * opts.wide;
    const far = asp + half + 0.24;
    const k = t * t * (3 - 2 * t) * 0.55 + t * 0.45;
    tools({ ...base, u_tint: hex(opts.tint), u_way: ox > w / 2 ? -1 : 1, u_half: half, u_rib: 0.075 * opts.ribs, u_bend: opts.bend, u_mid: far * (2 * k - 1), u_live: Math.min(1, t * 12, (1 - t) * 12) });
    full.draw();
  },
});
