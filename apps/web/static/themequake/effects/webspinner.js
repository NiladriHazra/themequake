import { blend, mix, painted, sat, ss } from "../core/gl.js";
import { sculpt } from "../core/clay.js";
import { define } from "../core/show.js";
import { ease, inout } from "../core/trail.js";
import spider from "../models/spider.js";

const RAYS = 15;
// silk goes out to the edges, the spiral is spun, then the whole page is reeled in like a fly
const body = `uniform float u_shot,u_spun,u_reel,u_rings,u_silk,u_sag; uniform vec2 u_hub;
float rayAt(float i){ return (i+.5+(hash(i+3.)-.5)*.5)/${RAYS}.*TAU; }
// distance to the nearest silk, how far along it is, in page halves
float silk(vec2 d,out float hot){ float r=length(d),a=mod(atan(d.y,d.x)+TAU,TAU),n=${RAYS}.; float best=1e3; hot=0.; float lo=0.,hi=0.; float c=floor(a/TAU*n); for(int k=-1;k<=1;k++){ float i=mod(c+float(k)+n,n),q=rayAt(i); float da=a-q; da-=TAU*floor(da/TAU+.5); float len=u_shot*(2.6+.9*hash(i+9.)); float y=abs(sin(da))*r; if(cos(da)<0.) y=9.; y+=max(r-len,0.)*4.; y+=.004*sin(r*60.+i)*(1.-ss(.0,.6,len-r)); best=min(best,y); hot=max(hot,exp(-abs(r-len)*14.)*exp(-y*60.)); if(da>=0.) lo=max(lo,q-(q>a?TAU:0.)); }
  // which two rays it is between
  float i0=c; if(a<rayAt(c)) i0=c-1.; float q0=rayAt(mod(i0+n,n)),q1=rayAt(mod(i0+1.,n)); if(q0>a) q0-=TAU; if(q1<a) q1+=TAU; float f=(a-q0)/max(q1-q0,.01); float dip=1.-u_sag*.34*f*(1.-f)*4.*.5; float turns=u_rings; float R=r/dip; float g=.115*18./turns; float m=R/g-a/TAU; float ring=floor(m+.5); float rr=(ring+a/TAU)*g; if(ring>=1.&&ring+a/TAU<turns){ float order=(ring+a/TAU)/turns; if(order<u_spun) best=min(best,abs(R-rr)*dip*.96); } return best; }
void main(){ vec2 p=start(),h=toU(u_hub),d=p-h; float r=length(d),a=mod(atan(d.y,d.x)+TAU,TAU); float n=${RAYS}.,px=2./u_size.y;
  // reeling: where the silk holds, the page goes first
  float c=floor(a/TAU*n),near=9.; for(int k=-1;k<=1;k++){ float da=a-rayAt(mod(c+float(k)+n,n)); da-=TAU*floor(da/TAU+.5); near=min(near,abs(da)); } float tug=near/(TAU/n)*2.; tug=sat(tug); float far=2.6;
  float k=u_reel; float shrink=mix(1.,.045,k*k*(3.-2.*k)); float bag=1.+.35*tug*tug*k*(1.-k)*2.8; float pull=shrink*bag; float curl=k*k*2.2*(1.-.35*ss(0.,1.,r)); vec2 q=rot(curl)*d/pull; float qr=length(q); 
  vec2 P=h+q; vec2 lim=vec2(asp,1.)-abs(P); float inside=ss(-px*2.,px*2.,min(lim.x,lim.y)*pull); if(k<=0.) inside=1.;
  float warp=u_shot*(1.-k)*.012; float hot; float s=silk(q,hot)*pull; vec2 e=vec2(.004,0.); float hs; float push=exp(-s*42.); vec3 A=Was(P-normalize(q+1e-4)*push*warp);
  float fold=vn(vec2(atan(q.y,q.x)*9.,qr*1.2))*.6+vn(vec2(atan(q.y,q.x)*23.,qr*2.4+4.))*.4; float cr=ss(0.,.35,k); A*=mix(1.,.62+.62*fold,cr)*(1.-.25*cr*exp(-tug*4.)); A*=1.-.16*u_shot*(1.-k*.5);
  float hs2; float shade=silk((rot(curl)*(d-vec2(.012,-.02)*-1.*-1.))/pull,hs2)*pull; A*=1.-.42*exp(-shade*150./u_silk)*(1.-.4*k); vec3 sheen=mix(vec3(.92,.95,1.),.6+.4*cos(TAU*(qr*1.7+a*.6+vec3(0.,.33,.67))),.28); float w=px*.62*u_silk; float line=ss(w+px*.7,max(w-px*.4,0.),s); A=mix(A,sheen*1.08,line*.96); A+=vec3(.9,.95,1.)*hot*1.6;
  float dew=ss(.018,.0,s)*pow(vn(q*46.),7.)*3.; A+=dew*vec3(.8,.9,1.)*(1.-k);
  vec3 B=Next(p); vec2 Ls=(rot(curl)*(d+vec2(-.03,.06)))/pull; vec2 l2=vec2(asp,1.)-abs(h+Ls); float sh=ss(-.12/pull,.10/pull,min(l2.x,l2.y))*step(.001,k)*(1.-ss(.9,1.,k)); B*=1.-.5*sh; float gone=1.-ss(.985,1.,k); o=vec4(mix(B,A,inside*gone),1.); }`;
const thread = `uniform vec2 u_a,u_b; uniform float u_silk; void main(){ vec2 p=v_uv*u_size,d=u_b-u_a; float h=sat(dot(p-u_a,d)/max(dot(d,d),1.)); float D=length(p-u_a-d*h)/u_unit; o=vec4(vec3(.93,.96,1.),1.)*ss(1.3*u_silk+.5,.4*u_silk,D); }`;

export default define({
  id: "webspinner",
  name: "Webspinner",
  line: "A jumping spider webs your page, wraps it up like a fly, and leaves with it.",
  seconds: 3.4,
  ends: 0.98,
  controls: {
    size: { label: "Spider", min: 0.5, max: 2, step: 0.05, value: 1 },
    rings: { label: "Web", min: 6, max: 30, step: 1, value: 15 },
    silk: { label: "Silk", min: 0.5, max: 3, step: 0.1, value: 1 },
    sag: { label: "Slack", min: 0, max: 2, step: 0.05, value: 1 },
  },
  make: (gl) => ({ back: painted(gl, body), thread: painted(gl, thread.replace("void main(){", "void main(){ start();")), spider: sculpt(gl, spider) }),
  scene({ gl, tools, full, w, h, ox, oy, opts }) {
    const hub = [mix(ox, w / 2, 0.55), mix(oy, h / 2, 0.55)];
    const size = Math.min(h * 0.16, w * 0.2) * opts.size;
    const turns = Math.round(opts.rings), gap = (0.115 * 18) / turns;
    return (t, sec, base) => {
      const land = ease(t / 0.12), shot = ease((t - 0.11) / 0.16), spun = sat((t - 0.2) / 0.34) ** 0.8, reel = sat((t - 0.57) / 0.29);
      const u = { ...base, u_hub: hub, u_shot: shot, u_spun: spun, u_reel: reel ** 1.25, u_rings: turns, u_silk: opts.silk, u_sag: opts.sag };
      tools.back(u);
      full.draw();
      // drops in on a thread, runs the spiral, then stands on the bundle and goes back up with it
      const on = spun * turns, a = on * 6.283;
      const R = Math.min(on * gap, 0.62) * h * 0.5;
      const walk = ss(0.2, 0.24, t) * (1 - ss(0.5, 0.58, t));
      let x = hub[0] + Math.cos(a * 0.34) * R * walk, y = hub[1] - Math.sin(a * 0.34) * R * walk;
      const up = sat((t - 0.84) / 0.13), rise = up * up * (h + size * 4);
      y += -(1 - land) * (h * 0.7 + size) - rise;
      if (t < 0.2 || t > 0.8) {
        blend(gl, "over");
        tools.thread({ ...u, u_a: [x, -20], u_b: [x, y] });
        full.draw();
        blend(gl, "off");
      }
      const heading = Math.atan2(-Math.cos(a * 0.34), -Math.sin(a * 0.34));
      const roll = -(heading - Math.PI / 2) * walk;
      const chew = t > 0.55 && t < 0.86 ? sec * 5 : 0;
      tools.spider(base, { x, y, z: 0.12 + 0.2 * (1 - land) + 0.3 * up, size: size * (1 + 0.05 * Math.sin(sec * 30) * (reel > 0 && reel < 1 ? 1 : 0)), yaw: 0, pitch: mix(1.05, 1.42, walk), roll, j: [walk > 0.05 ? sec * 26 : reel > 0 && reel < 1 ? sec * 30 : 0.001, (1 - land) * 0.8 + 0.5 * up + 0.15 * (1 - walk), 0.3 * (1 - land) + 0.3 * up, chew], shadow: 1 - up });
      return { bloom: 0.25 };
    };
  },
});
