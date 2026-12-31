import { hex, painted } from "../core/gl.js";
import { define } from "../core/show.js";

// everything runs away from one point. first the page smears, then only light is left, then the other page arrives the same way
const body = `uniform vec3 u_blue; uniform float u_stars,u_long,u_twist;
vec3 smear(vec2 d,float s,float side,float j){ vec3 c=vec3(0.); float w=0.; for(int i=0;i<18;i++){ float k=(float(i)+j)/18.; vec2 q=O+rot(k*s*u_twist*.5)*d*exp(-k*s); vec3 v=side<.5?Was(q):Next(q); float g=1.-.55*k; c+=v*g; w+=g; } return c/w; }
float stars(vec2 d,float go,float len,float lane){ float r=max(length(d),.002),a=atan(d.y,d.x)+go*u_twist*.12,s=0.; for(int l=0;l<6;l++){ float n=(58.+34.*float(l))*lane; float c=floor((a/TAU+.5)*n),f=(fract((a/TAU+.5)*n)-.5)*TAU/n*r; float h=hash(vec2(c,float(l)*7.+1.)),h2=hash(vec2(c,float(l)*13.+5.)); float z=fract(h-go*(.5+h2*.7)); float R=.05/(z+.018),T0=.05/(z+.018+len*(.05+.1*h2)); float x=ss(T0,mix(T0,R,.8),r)*ss(R*1.03,R,r); float wd=.0011+.0034*r*h2*h2; s+=x*exp(-abs(f)/wd)*step(h2,.75)*(1.4-z)*ss(.02,.12,r); } return s; }
void main(){ vec2 p=start(),d=p-O*(1.-ss(0.,.5,t)); O*=1.-ss(0.,.5,t); float r=length(d),j=hash(p*311.+T);
  float in1=t/.42,out1=(1.-t)/.5; float s=t<.46?pow(sat(in1),3.)*2.6*u_long:pow(sat(out1),3.2)*2.4*u_long; float mid=ss(.24,.42,t)*(1.-ss(.54,.72,t));
  vec2 e=d; if(t<.46) e*=1.-.10*sin(sat(in1*1.7)*PI)*(1.-r*.3); vec3 c=smear(e*(t<.46?1.:mix(1.,.55,pow(sat(out1),2.))),s,step(.46,t),j);
  float go=pow(t*1.3,3.)*2.6+t*.5; float len=.02+3.2*mid*u_long; vec3 deep=mix(vec3(.004,.008,.03),u_blue*.32,exp(-r*2.2))+u_blue*.10*vn(vec2(atan(d.y,d.x)*9.,r*2.-go*6.)); 
  c=mix(c,deep,mid*.97); vec3 L=vec3(1.)*stars(d,go,len,1.); L*=.7+.6*cos(TAU*(hash(floor(atan(d.y,d.x)*30.))*.3+vec3(.05,.0,-.08))); c+=mix(u_blue*1.4,vec3(1.),.55)*L*(ss(.12,.4,t)*(1.-ss(.6,.82,t)))*u_stars*1.9; 
  float core=mid*ss(.3,.5,t); c+=(u_blue*.8+.5)*exp(-r*(15.-6.*core))*core*1.5; float pop=exp(-pow((t-.56)*17.,2.)); c+=mix(u_blue,vec3(1.),.7)*pop*(.35+1.6*exp(-r*1.4)); o=vec4(c,1.); }`;

export default define({
  id: "hyperjump",
  name: "Hyperjump",
  line: "Punch it. The page stretches into starlight and comes out the other side.",
  seconds: 2.4,
  ends: 0.97,
  controls: {
    blue: { label: "Light", type: "color", value: "#4d86ff" },
    stars: { label: "Stars", min: 0, max: 2.5, step: 0.05, value: 1 },
    long: { label: "Stretch", min: 0.2, max: 2, step: 0.05, value: 1 },
    twist: { label: "Twist", min: -3, max: 3, step: 0.1, value: 0.5 },
    shake: { label: "Shake", min: 0, max: 2, step: 0.05, value: 1 },
  },
  make: (gl) => painted(gl, body),
  scene({ tools, full, opts }) {
    return (t, sec, base) => {
      tools({ ...base, u_blue: hex(opts.blue), u_stars: opts.stars, u_long: opts.long, u_twist: opts.twist });
      full.draw();
      const s = Math.exp(-(((t - 0.42) * 7) ** 2)) * 0.004 * opts.shake, i = Math.floor(sec * 60);
      return { bloom: 0.55, split: 0.012 * Math.exp(-(((t - 0.5) * 6) ** 2)), shake: [Math.sin(i * 12.9) * s, Math.cos(i * 7.7) * s] };
    };
  },
});
