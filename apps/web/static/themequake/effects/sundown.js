import { hex, painted } from "../core/gl.js";
import { define } from "../core/show.js";

// the sun goes down the page with rings of colour round it, and the sky it leaves behind is the other theme
const body = `uniform vec3 u_sun,u_near,u_far_; uniform float u_go,u_size_,u_bands,u_wave,u_glow;
void main(){ vec2 p=start(); float px=1.6/u_size.y; float R=.20*u_size_; float X=clamp(O.x,-asp*.5,asp*.5)*mix(1.,-.2,u_go); vec2 S=vec2(X,mix(2.48,-1.78-R,u_go)); vec2 d=p-S; float r=length(d);
  // ahead of it the colours come in rings. behind it the sky closes in a wide curve
  float wob=u_wave*(.030*sin(p.x*2.6+T*1.3)+.018*sin(p.x*5.1-T*1.7)); float bow=S.y+.10-.24*(d.x/asp)*(d.x/asp); float u=smin(r-R,(bow-p.y)*.62+.18+wob,.42); 
  vec3 c=Was(p); float n=floor(u_bands+.5),W=.66/n; float front=u-n*W; c*=1.-.16*exp(-max(front,0.)*12.)*ss(-px,px,front);
  for(float i=n-1.;i>=0.;i--){ float e=u-(i+1.)*W; float f=i/max(n-1.,1.); vec3 k=mix(u_near,u_far_,pow(f,.8)); k=mix(k,k*1.10,ss(0.,-W,e)); c=mix(c,k,ss(px,-px,e)); c*=1.-.07*ss(-.03,0.,e)*ss(px,-px,e)*0.; }
  // night, in steps of its own
  float lim=(p.y-bow)*.62+wob; float keep=r-R*1.32; float v=-smin(lim-.10,keep,.22)*-1.; for(int j=0;j<3;j++){ float e=.14-float(j)*.07-v; vec3 k=j==2?Next(p):mix(Next(p),u_near*.45+u_far_*.35,.62-.30*float(j)); c=mix(c,k,ss(px,-px,e)); }
  float s=r-R; c=mix(c,u_sun,ss(px,-px,s)); c+=u_sun*(exp(-max(s,0.)*9.)*.20+ss(px,-px,s)*.35)*u_glow; o=vec4(c,1.); }`;

export default define({
  id: "sundown",
  name: "Sundown",
  line: "The sun sinks through the page in rings of colour and pulls the night down after it.",
  seconds: 2.4,
  mirror: true,
  controls: {
    sun: { label: "Sun", type: "color", value: "#ffe9b0" },
    near: { label: "Near the sun", type: "color", value: "#ff9a4a" },
    far: { label: "Far from it", type: "color", value: "#7a2a86" },
    size: { label: "Size", min: 0.5, max: 2, step: 0.05, value: 1 },
    bands: { label: "Rings", min: 2, max: 9, step: 1, value: 5 },
    wave: { label: "Wave", min: 0, max: 2.5, step: 0.05, value: 1 },
    glow: { label: "Glow", min: 0, max: 2, step: 0.05, value: 1 },
  },
  make: (gl) => painted(gl, body),
  scene: ({ tools, full, opts }) => (t, sec, base) => {
    const go = t * 0.45 + t * t * (3 - 2 * t) * 0.55;
    tools({ ...base, u_go: go, u_sun: hex(opts.sun), u_near: hex(opts.near), u_far_: hex(opts.far), u_size_: opts.size, u_bands: opts.bands, u_wave: opts.wave, u_glow: opts.glow });
    full.draw();
    return { bloom: 0.25 * opts.glow };
  },
});
