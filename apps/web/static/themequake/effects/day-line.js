import { hex, painted } from "../core/gl.js";
import { define } from "../core/show.js";

// the flat page is a ball of endless size. it shrinks to a planet, goes round exactly once, and opens out flat again
const body = `uniform vec3 u_air; uniform float u_ball,u_turns;
float io(float k){ k=sat(k); return k*k*k*(k*(k*6.-15.)+10.); }
vec2 wrap(vec2 q){ q.x=mod(q.x+asp,2.*asp)-asp; q.y=abs(mod(q.y+1.,4.)-2.)-1.; return vec2(q.x,-q.y); }
vec3 sky(vec2 p){ vec3 c=vec3(.006,.008,.018)+vec3(.02,.03,.07)*fbm4(p*1.3+4.); for(int i=0;i<2;i++){ vec2 g=p*(13.+float(i)*11.); vec2 id=floor(g),h=hash2(id+float(i)*7.); float s=step(.72,hash(id+3.)); c+=vec3(.8,.9,1.)*s*ss(.10,.0,length(fract(g)-.15-.7*h))*(.25+.9*h.x); } return c; }
void main(){ vec2 p=start(); float k=io(t/.42)*io((1.-t)/.42); float px=2./u_size.y;
  // k runs from a flat page to the whole ball. R is its radius on the screen
  float full=length(vec2(asp,1.)); float R=u_ball/max(pow(k,1.7),1e-4); R=min(R,400.); float r=length(p); float s=min(r/R,1.);
  float th=asin(s); float far=R*th/max(r,1e-5); vec2 q=p*(r<1e-4?1.:far); q.x+=u_turns*2.*asp*io((t-.06)/.88);
  vec3 n=vec3(p/R,sqrt(max(1.-s*s,0.))); float on=ss(px,-px,r-R);
  // the day line goes round with the ball, and is a soft slanted edge while the page is flat
  
  float edge=mix(-full-.5,full+.5,ss(.20,.80,t)); float side=(edge-(p.x*.94+p.y*.34)*mix(1.,.9,k)/mix(1.,u_ball/full*1.25,k)); float soft=mix(.24,.30,k); float turned=ss(-soft,soft,side);
  vec2 at=wrap(q); vec3 c=mix(Was(at),Next(at),turned);
  // going dark the night follows the line, going light the day does
  float day=mix(turned,1.-turned,D); float lit=mix(.42,1.10,day); float shade=mix(1.,lit*(.55+.5*n.z),k); c*=shade; 
  float dusk=exp(-pow(side/soft,2.)*2.2)*k; c+=vec3(1.,.42,.16)*dusk*.20*(.3+c);
  float rim=pow(1.-n.z,2.6); c=mix(c,u_air*(.25+1.0*day),rim*.80*k); c+=u_air*.05*k*day;
  float d=max(r-R,0.); vec3 out1=sky(p); float halo=exp(-d*9.)*.55+exp(-d*38.)*.75; out1+=u_air*halo*(.10+1.05*day)*k; c=mix(out1,c,on); o=vec4(c,1.); }`;

export default define({
  id: "day-line",
  name: "Day Line",
  line: "The page curves into a planet, and the line between day and night rolls across it.",
  seconds: 2.6,
  controls: {
    air: { label: "Air", type: "color", value: "#6fb4ff" },
    size: { label: "Planet", min: 0.5, max: 0.95, step: 0.01, value: 0.72 },
    spin: { label: "Turns", min: 0, max: 2, step: 1, value: 1 },
  },
  make: (gl) => painted(gl, body),
  scene: ({ tools, full, opts, w, h }) => (t, sec, base) => {
    tools({ ...base, u_air: hex(opts.air), u_ball: opts.size * Math.min(1, (w / h) * 1.2), u_turns: opts.spin });
    full.draw();
    return { bloom: 0.2 };
  },
});
