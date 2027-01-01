import { hex, painted } from "../core/gl.js";
import { define } from "../core/show.js";

// a garden on a loose grid. each flower opens in three layers, and the last layer is the other page
const body = `uniform vec3 u_a,u_b,u_c; uniform float u_s,u_far,u_petals,u_turn,u_shade;
float grow(float k){ k=sat(k); float e=1.-pow(1.-k,3.); return e+.10*sin(k*PI)*(1.-k); }
// how far outside a flower of size R. the petals are round, with a notch between them
float flower(vec2 d,float R,float n,float a0){ float r=length(d); float a=atan(d.y,d.x)+a0,s=TAU/n; a=mod(a+s*.5,s)-s*.5; vec2 q=vec2(cos(a),sin(a))*r; float w=sin(s*.5); float c=R/(1.+w); return min(length(q-vec2(c,0.))-c*w*1.04,r-c*.96); }
void main(){ vec2 p=start(); float px=1.5/u_size.y; vec3 c=Was(p); vec2 g=floor(p/u_s); float live=1.-ss(.72,.95,t),heart=1e3,big=u_s*1.36; vec4 near[25];
  for(int k=0;k<25;k++){ vec2 i=g+vec2(k%5-2,k/5-2),h=hash2(i+41.),q=(i+.5+(h-.5)*.55)*u_s; near[k]=vec4(q,length(q-O)/u_far*.58+h.x*.05,h.y); if(t<near[k].z||length(p-q)>big*grow((t-near[k].z)/.30)*1.05+.16) near[k].z=9.; }
  // the nearer to where it began, the sooner it opened, so the later ones lie on top
  for(int z=0;z<13;z++){ int at=-1; float first=8.; for(int k=0;k<25;k++) if(near[k].z<first){ first=near[k].z; at=k; } if(at<0) break; vec4 f=near[at]; near[at].z=9.;
    float age=t-f.z,h=fract(f.w*17.31); vec2 d=p-f.xy; float n=floor(u_petals+f.w*2.99),a0=h*TAU+u_turn*(1.-grow(age/.5))*1.6*(h>.5?1.:-1.);
    float R=big*grow(age/.30),s=flower(d,R,n,a0); c*=1.-.26*u_shade*live*exp(-max(flower(d-vec2(.010,-.022),R,n,a0),0.)*34.)*ss(-px,px,s);
    for(int l=0;l<2;l++){ float R2=big*grow((age-float(l)*.07)/.30)*(l==0?1.:.80); if(age<float(l)*.07) break; if(l==1){ s=flower(d,R2,n,a0+PI/n); c*=1.-.22*u_shade*live*exp(-max(s,0.)*30.)*ss(-px,px,s); }
      float pick=mod(floor(h*3.)+float(l),3.); vec3 k0=pick<.5?u_a:pick<1.5?u_b:u_c; float r=length(d)/max(R2,.001); k0*=mix(.84,1.05,ss(.1,1.,r)); k0=mix(k0,vec3(1.),.10*ss(.84,1.,r)); c=mix(c,k0,ss(px,-px,s)); }
    // the heart of every flower is the same night, so they run together
    if(age>.15) heart=smin(heart,flower(d,big*1.12*grow((age-.15)/.34),n,a0+.4),.03); }
  c*=1.-.30*u_shade*live*exp(-max(heart,0.)*26.)*ss(-px,px,heart); c=mix(c,Next(p),ss(px,-px,heart)); c=mix(c,Next(p),ss(.94,1.,t)); o=vec4(c,1.); }`;

export default define({
  id: "first-bloom",
  name: "First Bloom",
  line: "Flowers open all over the page, one after another, and night is at the heart of each.",
  seconds: 2.3,
  controls: {
    a: { label: "First petal", type: "color", value: "#ff6f91" },
    b: { label: "Second petal", type: "color", value: "#ffb84d" },
    c: { label: "Third petal", type: "color", value: "#7d6bff" },
    size: { label: "Flower size", min: 0.6, max: 1.8, step: 0.05, value: 1 },
    petals: { label: "Petals", min: 4, max: 10, step: 1, value: 5 },
    turn: { label: "Twirl", min: 0, max: 2.5, step: 0.05, value: 1 },
    shade: { label: "Depth", min: 0, max: 2, step: 0.05, value: 1 },
  },
  make: (gl) => painted(gl, body),
  scene: ({ tools, full, opts, reach, h }) => (t, sec, base) => {
    tools({ ...base, u_a: hex(opts.a), u_b: hex(opts.b), u_c: hex(opts.c), u_s: 0.44 * opts.size, u_far: (reach / h) * 2, u_petals: opts.petals, u_turn: opts.turn, u_shade: opts.shade });
    full.draw();
    return {};
  },
});
