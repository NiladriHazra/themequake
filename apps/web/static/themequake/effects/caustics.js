import { hex, painted } from "../core/gl.js";
import { define } from "../core/show.js";

// the page lies at the bottom of a pool. the bright net is where the ripples bring the light together
const body = `uniform vec3 u_water; uniform float u_light,u_deep,u_far;
float cell(vec2 q,float s){ vec2 i=floor(q),f=fract(q); float a=9.,b=9.; for(int y=-1;y<=1;y++) for(int x=-1;x<=1;x++){ vec2 g=vec2(float(x),float(y)); vec2 h=hash2(i+g+s); vec2 c=g+.5+.42*sin(T*(1.3+h)+TAU*h)-f; float d=dot(c,c); if(d<a){ b=a; a=d; } else if(d<b) b=d; } return sqrt(b)-sqrt(a); }
float net(vec2 p){ vec2 w=vec2(vn(p*1.7+T*.35),vn(p*1.7+vec2(7.,-T*.3)))-.5; float a=cell(p*2.5+w*1.5,1.),b=cell(turn(.9,p)*3.6-w*1.6+4.,9.); float n=exp(-a*7.)*.65+exp(-b*8.)*.5; return n*n*1.05; }
float wave(vec2 p){ return fbm4(p*2.1+vec2(T*.45,-T*.3))+.5*vn(p*5.-T*.8); }
void main(){ vec2 p=start(); float n=fbm4(p*2.4); float d=length(p-O)/u_far; float come=ss(-.08,.10,t*3.1-d*.85-.12*(n-.5)-.06),go=ss(-.10,.14,(t-.64)*3.3-d*.90+.16*(n-.5)); float k=come*(1.-go); float e=.03; vec2 g=vec2(wave(p+vec2(e,0.))-wave(p-vec2(e,0.)),wave(p+vec2(0.,e))-wave(p-vec2(0.,e)))/(2.*e); vec2 off=g*.020*k*u_deep; float lip=come*(1.-come)*4.*step(t,.5)+go*(1.-go)*4.; off+=normalize(p-O+1e-4)*lip*.030; 
  vec2 q=p+off; float ch=ss(.34,.62,t+.10*(.5-d)); vec3 page=mix(Was(q),Next(q),ch); float L=dot(page,vec3(.33)); float c=net(q+g*.02),c2=net(q+g*.02+vec2(.010,.006)); vec3 cau=vec3(c,mix(c,c2,.5),c2); vec3 tint=mix(vec3(1.),u_water*1.12+.12,.62); vec3 wet=page*tint*(.70+.0*L)+u_water*.055; wet*=1.+cau*1.25*u_light; wet+=cau*mix(vec3(.5),u_water,.55)*.34*u_light; float sp=pow(sat(dot(normalize(vec3(-g*.5,1.)),normalize(vec3(-.35,.5,.8)))),90.); wet+=sp*.30; 
  vec3 col=mix(page,wet,k); col+=vec3(.9,1.,1.)*lip*(.10+.20*ss(.0,.6,g.y*.6+.3)); o=vec4(mix(t<.5?Was(p):Next(p),col,ss(0.,.03,t)*ss(1.,.97,t)),1.); }`;

export default define({
  id: "caustics",
  name: "Caustics",
  line: "Clear water covers the page, light ripples across it, and it drains to the other theme.",
  seconds: 2.6,
  controls: {
    water: { label: "Water", type: "color", value: "#3fc7e6" },
    light: { label: "Light", min: 0, max: 2, step: 0.05, value: 1 },
    depth: { label: "Depth", min: 0.3, max: 2, step: 0.05, value: 1 },
  },
  make: (gl) => painted(gl, body),
  scene: ({ tools, full, opts, reach, h }) => (t, sec, base) => {
    tools({ ...base, u_water: hex(opts.water), u_light: opts.light, u_deep: opts.depth, u_far: (reach / h) * 2 + 0.12 });
    full.draw();
  },
});
