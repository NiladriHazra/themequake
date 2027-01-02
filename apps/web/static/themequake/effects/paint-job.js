import { hex, painted } from "../core/gl.js";
import { define } from "../core/show.js";

// one roller, up and down, a strip at a time. the paint is the other page, wet at first
const body = `uniform vec3 u_wool,u_grip; uniform float u_n,u_go,u_rough,u_wet,u_live;
float bx(vec2 p,vec2 b,float r){ vec2 q=abs(p)-b+r; return length(max(q,0.))+min(max(q.x,q.y),0.)-r; }
float W;
void main(){ vec2 p=start(); float px=1.5/u_size.y; W=2.*asp/u_n; float all=u_n,s=u_go*all; float i=min(floor(s),u_n-1.),f=s-i; 
  // down, then up. it slides over to the next strip while it is off the page
  float e=min(f/.9,1.); e=e*e*(3.-2.*e)*.5+e*.5; float dir=mod(i,2.)<.5?-1.:1.; float top=(dir<0.?i<.5:i>u_n-1.5)?1.74:1.2; float y=dir<0.?mix(top,-1.2,e):mix(-1.2,top,e); float slide=ss(.84,1.,f)*step(i,u_n-1.5); float x=-asp+(i+.5+slide)*W;
  vec3 c=Was(p); float lane=clamp(floor((p.x+asp)/W),0.,u_n-1.); float wet=0.,on=0.,rim=0.; 
  for(int j=-1;j<=1;j++){ float q=lane+float(j); if(q<0.||q>u_n-1.||q>i) continue; float cx=-asp+(q+.5)*W; float dd=mod(q,2.)<.5?-1.:1.; 
    // the sides of a strip are never quite straight, and the paint runs thin in streaks
    float n=(vn(vec2(p.y*7.+q*13.,q))-.5)*.035+(vn(vec2(p.y*38.,q*3.+p.x*9.))-.5)*.016; float side=abs(p.x-cx)-W*.5-.030-n*u_rough; float ahead=q<i?-1.:(dd<0.?y-p.y:p.y-y); float k=max(side,ahead); float dry=(vn(vec2(p.x*64.,p.y*3.+q*7.))*.65+vn(vec2(p.x*150.,p.y*9.))*.35); float age=q<i?(s-q-1.)+.5+.5*abs(p.y-(dd<0.?-1.:1.)):max(-ahead,0.)*.5; float thin=(1.-ss(.8,.97,t))*u_rough*.5*ss(-.05,0.,side)*ss(.55,.75,dry)*(1.-ss(.6,1.5,age)); float a=ss(px,-px,k)*(1.-thin); on=max(on,a); float w_=exp(-age*2.1)*a*(1.-ss(.8,1.,t)); if(a>.5) { wet=w_; rim=exp(-abs(side+.012)*150.)*exp(-age*1.6)*(1.-ss(.8,1.,t)); } }
  vec3 b=Next(p); float st=vn(vec2(p.x*90.,p.y*2.5))-.5; b+=(st*.05+.045)*wet*u_wet; b+=vec3(1.)*pow(vn(vec2(p.x*46.,p.y*1.6+3.)),5.)*.34*wet*u_wet; b*=1.-.10*rim; c=mix(c,b,on);
  // the roller. it is drawn lying on the page with its arm towards you
  float live=u_live; vec2 R=vec2(W*.5+.012,.098); vec2 q=p-vec2(x,y); float G=.42; float up=1.; 
  float arm=min(bx(q-vec2(W*.5+.055,-.085),vec2(.010,.095),.010),min(bx(q-vec2(W*.5+.022,0.),vec2(.040,.011),.010),min(bx(q-vec2(W*.25+.028,-.172),vec2(W*.25+.037,.010),.010),bx(q-vec2(0.,-.235),vec2(.011,.07),.010)))); float hand=bx(q-vec2(0.,-G),vec2(.036-.006*sin((q.y+G)*22.),.150),.034); float wool=bx(q,R,.022);
  vec2 so=vec2(.03,-.05); float sh=min(min(bx(q-so,R,.03),bx(q-so*1.5-vec2(0.,-G),vec2(.036,.15),.03)),bx(q-so-vec2(W*.25+.028,-.172),vec2(W*.25+.037,.01),.01)); c*=1.-.30*ss(.045,-.03,sh)*live; 
  vec3 st_=vec3(.80,.82,.86)*(.72+.45*ss(.012,-.012,arm+.006)); c=mix(c,st_,ss(px,-px,arm)*live); vec3 gr=u_grip*(.74+.42*ss(.036,-.030,q.x)); gr+=.25*ss(.010,0.,abs(q.x+.016))*ss(.13,.10,abs(q.y+G)); gr=mix(gr,gr*.72,ss(.004,-.004,abs(q.y+G-.118)-.006)); c=mix(c,gr,ss(px,-px,hand)*live);
  float v=clamp(q.y/R.y,-1.,1.),z=sqrt(1.-v*v); float roll=asin(v)+dir*(-y)/.098; vec3 wl=mix(u_wool,Next(vec2(clamp(p.x,x-W*.5,x+W*.5),y+.3*v*0.)),.55); float nap=vn(vec2(q.x*85.,roll*9.))*.6+vn(vec2(q.x*190.,roll*22.))*.4; wl*=.50+.62*sat(z*.62+v*.45)+.22*(nap-.5); wl+=.10*ss(.55,.85,v*.6+z*.55); c=mix(c,wl,ss(px,-px,wool-.004*(nap-.5))*live); vec3 cap=u_grip*(.7+.4*z); c=mix(c,cap,ss(px,-px,bx(q-vec2(sign(q.x)*(R.x+.004),0.),vec2(.011,.074),.008))*live); o=vec4(c,1.); }`;

export default define({
  id: "paint-job",
  name: "Paint Job",
  line: "A roller goes over the page in fresh strokes, and the paint is the other theme.",
  seconds: 2.9,
  controls: {
    wool: { label: "Roller", type: "color", value: "#fff3dc" },
    grip: { label: "Handle", type: "color", value: "#ff5a36" },
    strips: { label: "Strokes", min: 2, max: 9, step: 1, value: 5 },
    rough: { label: "Rough edges", min: 0, max: 2, step: 0.05, value: 1 },
    wet: { label: "Wet shine", min: 0, max: 2, step: 0.05, value: 1 },
  },
  make: (gl) => painted(gl, body),
  scene: ({ tools, full, opts, w, h }) => (t, sec, base) => {
    // on a phone there is only room for a few
    const n = Math.max(2, Math.min(Math.round(opts.strips), Math.ceil((w / h) * 4)));
    tools({ ...base, u_n: n, u_go: t, u_live: 1, u_wool: hex(opts.wool), u_grip: hex(opts.grip), u_rough: opts.rough, u_wet: opts.wet });
    full.draw();
    return {};
  },
});
