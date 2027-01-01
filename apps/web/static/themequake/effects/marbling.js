import { hex, painted } from "../core/gl.js";
import { define } from "../core/show.js";

// marbled paper. the two themes lie on the water as bands with paint between them, and every stroke of the comb drags all of them along
const body = `uniform vec3 u_one,u_two,u_three; uniform float u_comb,u_paint;
// one stroke: everything near a tooth is dragged the way it goes, less the further off it is
float teeth(float x,float gap){ float d=abs(fract(x/gap)-.5)*gap; return exp(-d/(gap*.17)); }
vec2 pull(vec2 p,float k){ float g=.56*u_comb; p.y+=sin(p.x*1.7+1.)*.16*k; p.x-=.26*k*(teeth(p.y+.03,g*.9)-.35); p.y+=.40*k*(teeth(p.x+g*.25,g)-.35); p.y-=.36*k*(teeth(p.x-g*.25,g)-.35); p.x+=.07*k*sin(p.y*7.+p.x*2.); return p; }
float soft(float a,float b,float x){ x=sat((x-a)/(b-a)); return x*x*x*(x*(x*6.-15.)+10.); }
void main(){ vec2 p=start(); 
  // the comb is drawn across the bath from the button's side, so every place has its own clock. the teeth run ahead of the gaps between them
  float side=O.x>0.?-1.:1.,along=(p.x*side+asp)/(2.*asp); float tooth=teeth(p.y+.03,.50*u_comb)-.35; float lag=.50,m=sat((t*(1.+lag)-(along-.075*tooth*ss(.0,.2,t)*ss(1.,.8,t))*lag)); 
  float k=soft(.0,.50,m)*soft(1.,.50,m); vec2 q=pull(p,k); vec3 a=Was(q),b=Next(q);
  // strands across the bath: each opens from its own middle until they touch
  float n=1.7,u=q.y*n+(fbm(q*1.6+3.)-.5)*1.1+.2*q.x; float d=abs(fract(u)-.5)*2.; float grow=soft(.16,.84,m)*1.5-.25; float w=fwidth(u)*2.+.004; float s=grow-d; vec3 c=mix(a,b,ss(-w,w,s));
  float live=ss(.05,.28,m)*ss(.95,.72,m)*u_paint; float id=floor(u); float h=hash(id+3.); float fat=.17+.12*hash(id+8.);
  float v1=ss(w,-w,abs(s)-fat*live),v2=ss(w,-w,abs(s-.015)-fat*.56*live),v3=ss(w,-w,abs(s+.01)-fat*.20*live);
  vec3 p1=h<.34?u_one:h<.67?u_two:u_three,p2=h<.34?u_three:h<.67?u_one:u_two,p3=mix(vec3(.97,.94,.88),vec3(.07,.07,.09),step(.5,hash(id+5.)));
  c=mix(c,p1,v1*step(.01,live)); c=mix(c,p2,v2*step(.01,live)); c=mix(c,p3,v3*step(.01,live));
  float gloss=vn(p*vec2(1.2,2.2)+vec2(T*.5,0.)); c*=1.+(gloss-.5)*.10*k; o=vec4(c,1.); }`;

export default define({
  id: "marbling",
  name: "Marbling",
  line: "A comb crosses the page, pulls it into marbled paper, and leaves the other theme behind it.",
  seconds: 2.8,
  controls: {
    one: { label: "First paint", type: "color", value: "#e4572e" },
    two: { label: "Second paint", type: "color", value: "#1f4e79" },
    three: { label: "Third paint", type: "color", value: "#e9c46a" },
    comb: { label: "Comb", min: 0.4, max: 2, step: 0.05, value: 1 },
    paint: { label: "Paint", min: 0, max: 1, step: 0.05, value: 1 },
  },
  make: (gl) => painted(gl, body),
  scene: ({ tools, full, opts }) => (t, sec, base) => {
    tools({ ...base, u_one: hex(opts.one), u_two: hex(opts.two), u_three: hex(opts.three), u_comb: opts.comb, u_paint: opts.paint });
    full.draw();
  },
});
