import { hex, painted } from "../core/gl.js";
import { define } from "../core/show.js";

// the change as a code review. each line of the page is struck out and its replacement is pushed in from the other side
const body = `uniform vec3 u_gone,u_add; uniform float u_rows;
float outk(float k){ k=sat(k); return 1.-pow(1.-k,3.6); } float ink(float k){ k=sat(k); return k*k*k; }
float sign1(vec2 f,bool plus){ vec2 a=abs(f); float h=ss(.11,.07,a.y)*ss(.36,.32,a.x); return plus?max(h,ss(.11,.07,a.x)*ss(.36,.32,a.y)):h; }
void main(){ vec2 p=start(); float n=u_rows; float y=(1.-p.y)*.5*n; float i=floor(y),f=fract(y); float oy=(1.-O.y)*.5; float lag=abs((i+.5)/n-oy)*.34; float h=hash(i+4.); float s=t-lag-.05*h; float mark=outk(s/.14),leave=ink((s-.13)/.17),come=outk((s-.24)/.24),calm=ss(.44,.60,s); float w=2.*asp; 
  float hg=2./n; float x=(p.x+asp)/w; vec3 c=Was(p); float gut=hg*1.05; 
  // the old line: a red wash from the left, one stroke through it, then off it goes
  vec2 q=p+vec2(leave*w*1.02,0.); vec3 a=q.x<asp?Was(q):vec3(0.); float wash=ss(0.,.05,mark*1.06-x-leave*0.); vec3 ra=mix(a,mix(a*.55+u_gone*.34,u_gone,.16),wash); float st=ss(.055,.030,abs(f-.5))*step(x+leave,mark)*wash; ra=mix(ra,u_gone,st*.55); float bx=p.x+leave*w+asp; ra=mix(ra,u_gone*.92,step(bx,gut)*wash); ra=mix(ra,vec3(1.),sign1(vec2((bx-gut*.5)/gut,f-.5),false)*wash*step(bx,gut)); 
  vec3 bed=mix(Was(vec2(-asp+.01,p.y)),Next(vec2(-asp+.01,p.y)),ss(.15,.32,s))*.80; c=p.x+leave*w*1.02<asp?ra:bed; 
  // the new line
  float off=(1.-come)*w*1.02; vec2 r=p-vec2(off,0.); if(r.x>-asp&&s>.24){ vec3 b=Next(r); float g=1.-calm; vec3 rb=mix(b,mix(b*.60+u_add*.30,u_add,.14),g); float cx=r.x+asp; rb=mix(rb,u_add*.90,step(cx,gut)*g); rb=mix(rb,vec3(1.),sign1(vec2((cx-gut*.5)/gut,f-.5),true)*g*step(cx,gut)); c=rb; } else if(s>.24) c*=1.-.35*exp(-(-asp-r.x)*14.); 
  float live=ss(0.,.06,s)*(1.-calm); c*=1.-.10*live*ss(.06,.0,min(f,1.-f)); o=vec4(c,1.); }`;

export default define({
  id: "diff",
  name: "Diff",
  line: "Old lines go red and slide out, and new lines come in green.",
  seconds: 1.5,
  controls: {
    gone: { label: "Removed", type: "color", value: "#ff4d5e" },
    added: { label: "Added", type: "color", value: "#2fd07a" },
    rows: { label: "Lines", min: 8, max: 36, step: 1, value: 20 },
  },
  make: (gl) => painted(gl, body),
  scene: ({ tools, full, opts }) => (t, sec, base) => {
    tools({ ...base, u_gone: hex(opts.gone), u_add: hex(opts.added), u_rows: opts.rows });
    full.draw();
  },
});
