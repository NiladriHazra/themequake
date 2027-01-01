import { hex, painted, ss } from "../core/gl.js";
import { define } from "../core/show.js";

// a comic panel: a burst with a thick line round it, rays, and dots that grow until they are the page
const body = `uniform vec3 u_a,u_b,u_line; uniform float u_burst,u_wave,u_dot,u_spikes,u_rays,u_fade;
float spike(vec2 d,float n,float seed,float turn){ float a=(atan(d.y,d.x)+turn)/TAU*n,i=floor(a),f=0.; float h0=hash(vec2(mod(i,n),seed)); float tip=.86+.22*h0,dip=.60,A=PI/n,x=(1.-abs(fract(a)*2.-1.))*A; x=A-x; return tip*dip*sin(A)/(tip*sin(x)+dip*sin(A-x)); }
// dots on a slanted grid. s is how far past the front this dot's own middle is, so each dot is round
float dots_(vec2 p,float g,float off,float soft,out float ang){ vec2 q=rot(.42)*(p-O)/g; vec2 i=floor(q)+.5; float best=1e3; ang=0.; for(int y=-1;y<=1;y++) for(int x=-1;x<=1;x++){ vec2 j=i+vec2(x,y); float R=length(j)*g; float k=sat((off-R)/soft); k=k*k*(3.-2.*k); best=min(best,length(q-j)-k*.86+.08); } return best*g; }
void main(){ vec2 p=start(),d=p-O; float px=1.5/u_size.y,r=length(d),x; vec3 c=Was(p); float g=.082*u_dot,W=u_wave;
  // rays first, thin and quick
  float ra=(atan(d.y,d.x)+.1)/TAU*26.; float ray=ss(.10,.06,abs(fract(ra)-.5)*(1.+.7*hash(vec2(floor(ra),4.)))); 
  float s1=dots_(p,g,W,.55,x),s2=dots_(p+rot(-.42)*vec2(g*.5)*1.,g,W-.42,.50,x),s3=dots_(p,g,W-.86,.55,x); 
  c=mix(c,u_a,ss(px,-px,s1)); c=mix(c,u_b,ss(px,-px,s2)); 
  vec3 b=Next(p); c=mix(c,b,ss(px,-px,s3)); 
  float B=u_burst; if(B>.001&&u_fade>0.){ float k1=spike(d,u_spikes,2.,.1+.06*sin(T*3.)),k2=spike(d,u_spikes+3.,7.,-.2-.05*sin(T*3.)); float o1=r/k1-B,o2=r/k2-B*.70,line=.016+.012*B; float gone=r-(1.-u_fade)*B*1.25; float keep=ss(-px,px,gone); float rr=ray*ss(B*.95,B*1.02,r)*ss(B*1.85,B*1.3,r)*u_rays; c=mix(c,u_line,rr*keep*u_fade); c=mix(c,u_line,ss(px,-px,o1-line)*keep); c=mix(c,u_b,ss(px,-px,o1)*keep); float h=dots_(p,g*.62,B*1.5,B*1.1+.01,x); c=mix(c,mix(u_b,u_a,.55),ss(px,-px,h)*ss(px,-px,o1)*keep); c=mix(c,u_line,ss(px,-px,o2-line*.7)*keep); c=mix(c,vec3(1.,.99,.95),ss(px,-px,o2)*keep); }
  o=vec4(c,1.); }`;

export default define({
  id: "pop-art",
  name: "Pop Art",
  line: "Pow. A comic book burst, then printed dots that grow until they are the other page.",
  seconds: 1.9,
  controls: {
    a: { label: "First ink", type: "color", value: "#ff3d5a" },
    b: { label: "Second ink", type: "color", value: "#ffd22e" },
    line: { label: "Outline", type: "color", value: "#17141c" },
    dot: { label: "Dot size", min: 0.5, max: 2.5, step: 0.05, value: 1 },
    spikes: { label: "Spikes", min: 7, max: 24, step: 1, value: 13 },
    burst: { label: "Burst", min: 0, max: 2, step: 0.05, value: 1 },
    rays: { label: "Rays", min: 0, max: 1, step: 0.05, value: 1 },
  },
  make: (gl) => painted(gl, body),
  scene: ({ tools, full, opts, reach, h }) => (t, sec, base) => {
    const far = (reach / h) * 2 + 1.65;
    // it jumps out past its size, settles, and opens from the middle
    const b = Math.min(1, t / 0.13);
    const size = b < 1 ? 1.12 * (1 - (1 - b) ** 3) : 1 + 0.12 * Math.exp(-(t - 0.13) * 26) * Math.cos((t - 0.13) * 46);
    tools({ ...base, u_a: hex(opts.a), u_b: hex(opts.b), u_line: hex(opts.line), u_dot: opts.dot, u_spikes: Math.round(opts.spikes), u_rays: opts.rays, u_burst: 0.5 * opts.burst * size * ss(0, 0.02, t), u_wave: far * (0.4 * t * t * (3 - 2 * t) + 0.6 * t), u_fade: 1 - ss(0.19, 0.4, t) });
    full.draw();
    return {};
  },
});
