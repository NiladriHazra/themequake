import { blend, hex, mix, painted, sat, ss } from "../core/gl.js";
import { sculpt } from "../core/clay.js";
import { define } from "../core/show.js";
import { ease, glide, inout } from "../core/trail.js";
import spider from "../models/spider.js";

// u_laps: how many times the spider runs round. it lays several rings at a time, and they appear exactly where it is
// silk is shot to the edges one line after the other, the spiral is spun, then the whole page is reeled in like a fly and carried off
const body = `uniform float u_shot,u_spun,u_reel,u_rings,u_silk,u_sag,u_rays,u_laps,u_dew,u_rainbow,u_twist,u_ball,u_wrap,u_shade; uniform vec3 u_thread; uniform vec2 u_hub,u_lift;
float rayAt(float i){ return (i+.5+(hash(i+3.)-.5)*.5)/u_rays*TAU; }
// distance to the nearest silk, how far along it is, in page halves
float silk(vec2 d,out float hot){ float r=length(d),a=mod(atan(d.y,d.x)+TAU,TAU),n=u_rays; float best=1e3; hot=0.; float lo=0.,hi=0.; float c=floor(a/TAU*n); for(int k=-1;k<=1;k++){ float i=mod(c+float(k)+n,n),q=rayAt(i); float da=a-q; da-=TAU*floor(da/TAU+.5); float turn_=mod(i*4.,n)/n,sh=sat(u_shot*2.6-1.6*turn_),len=sh*sh*(3.-2.*sh)*(2.6+.9*hash(i+9.)); if(sh<=0.) continue; float y=abs(sin(da))*r; if(cos(da)<0.) y=9.; y+=max(r-len,0.)*4.; y+=.004*sin(r*60.+i)*(1.-ss(.0,.6,len-r)); best=min(best,y); hot=max(hot,exp(-abs(r-len)*14.)*exp(-y*60.)); if(da>=0.) lo=max(lo,q-(q>a?TAU:0.)); }
  // which two rays it is between
  float i0=c; if(a<rayAt(c)) i0=c-1.; float q0=rayAt(mod(i0+n,n)),q1=rayAt(mod(i0+1.,n)); if(q0>a) q0-=TAU; if(q1<a) q1+=TAU; float f=(a-q0)/max(q1-q0,.01); float dip=1.-u_sag*.34*f*(1.-f)*4.*.5; float turns=u_rings; float R=r/dip; float g=.115*18./turns; float m=R/g-a/TAU; float ring=floor(m+.5); float rr=(ring+a/TAU)*g; if(ring>=1.&&ring+a/TAU<turns){ float lap=floor((ring-.5)*u_laps/turns),order=(lap+a/TAU)/u_laps; if(order<=u_spun) best=min(best,abs(R-rr)*dip*.96); } return best; }
void main(){ vec2 p=start(),h=toU(u_hub),d=p-h-u_lift; float r=length(d),a=mod(atan(d.y,d.x)+TAU,TAU); float n=u_rays,px=2./u_size.y;
  // reeling: where the silk holds, the page goes first
  float c=floor(a/TAU*n),near=9.; for(int k=-1;k<=1;k++){ float da=a-rayAt(mod(c+float(k)+n,n)); da-=TAU*floor(da/TAU+.5); near=min(near,abs(da)); } float tug=near/(TAU/n)*2.; tug=sat(tug); float far=2.6;
  float k=u_reel; float shrink=mix(1.,.23*u_ball,k*k*(3.-2.*k)); float bag=1.+.62*tug*tug*ss(0.,.3,k)*(1.-k)*(.35+.65*ss(0.,1.2,r)); float pull=shrink*bag; float curl=k*k*2.2*u_twist*(1.-.35*ss(0.,1.,r)); vec2 q=rot(curl)*d/pull; float qr=length(q); 
  vec2 P=h+q; vec2 lim=vec2(asp,1.)-abs(P); // square to begin with, a wound up cocoon at the end
  float ball=ss(.45,.95,k),coc=1.-length(q*vec2(1.,.82)); float edge=mix(min(lim.x,lim.y),coc,ball); float inside=ss(-px*2.,px*2.,edge*pull); if(k<=0.) inside=1.;
  float warp=u_shot*(1.-k)*.012; float hot; float s=silk(q,hot)*pull; vec2 e=vec2(.004,0.); float hs; float push=exp(-s*42.); vec3 A=Was(P-normalize(q+1e-4)*push*warp);
  float fold=vn(vec2(atan(q.y,q.x)*9.,qr*1.2))*.6+vn(vec2(atan(q.y,q.x)*23.,qr*2.4+4.))*.4; float cr=ss(0.,.35,k); A*=mix(1.,.86+.28*fold,cr)*mix(1.,.70+.42*ss(0.,.75,tug),cr*(1.-.5*ball)*ss(0.,.25,qr));
  float hs2; float shade=silk((rot(curl)*(d-vec2(.012,-.02)*-1.*-1.))/pull,hs2)*pull; A*=1.-min(.42*u_shade,1.)*exp(-shade*150./u_silk)*(1.-.4*k); vec3 sheen=u_thread*mix(vec3(.92,.95,1.),.6+.4*cos(TAU*(qr*1.7+a*.6+vec3(0.,.33,.67))),.28*u_rainbow); float w=px*.62*u_silk,aa=px*max(1.,1./u_px); float line=ss(w+aa*.7,max(w-aa*.4,0.),s)*min(1.,.35+.65*px/aa); A=mix(A,sheen*1.08,line*.96); A+=vec3(.9,.95,1.)*hot*1.6;
  A*=mix(1.,.45+.75*sqrt(sat(coc*1.6))+.25*dot(normalize(q+1e-4),vec2(-.5,.7))*(1.-sat(coc)),ball); float wrap=abs(fract(q.y*5.+q.x*1.3*sin(floor(q.y*2.)+1.)+.2*sin(q.x*4.))-.5); A=mix(A,u_thread*vec3(.90,.93,.98)*(.5+.5*sqrt(sat(coc*1.6))),ball*ss(.17,.05,wrap)*.85*u_wrap);
  float dew=u_dew*ss(.010,.0,s)*ss(.80,.93,vn(q*52.))*.55; A+=dew*vec3(.8,.9,1.)*(1.-k);
  vec3 B=Next(p); vec2 Ls=(rot(curl)*(d+vec2(-.03,.06)))/pull; vec2 l2=vec2(asp,1.)-abs(h+Ls); float sh=ss(-.12/pull,.10/pull,mix(min(l2.x,l2.y),1.-length(Ls*vec2(1.,.82)),ball))*step(.001,k)*(1.-.4*ball); B*=1.-.5*sh; o=vec4(mix(B,A,inside),1.); }`;
const thread = `uniform vec2 u_a,u_b; uniform float u_silk; uniform vec3 u_thread; void main(){ vec2 p=v_uv*u_size,d=u_b-u_a; float h=sat(dot(p-u_a,d)/max(dot(d,d),1.)); float D=length(p-u_a-d*h)/u_unit; o=vec4(vec3(.93,.96,1.)*u_thread,1.)*ss(1.3*u_silk+.5,.4*u_silk,D); }`;

export default define({
  id: "webspinner",
  name: "Webspinner",
  line: "A jumping spider shoots its lines, runs the web round and round, wraps your page up like a fly, and leaves with it.",
  seconds: 3.9,
  ends: 0.985,
  moments: [[0, "Drops in"], [0.1, "Shoots its lines"], [0.24, "Spins the web"], [0.59, "Wraps your page"], [0.85, "Carries it off"]],
  controls: {
    size: { group: "Spider", label: "Size", hint: "How big the spider is.", at: 0.36, ends: ["Small", "Big"], min: 0.5, max: 2, step: 0.05, value: 1 },
    laps: { group: "Spider", label: "Laps", hint: "How many times it runs round to spin the web.", at: 0.43, move: [0.24, 0.56], ends: ["1 lap", "6 laps"], min: 1, max: 6, step: 1, value: 3 },
    lines: { group: "Web", label: "Straight lines", hint: "How many lines it shoots to the edges.", at: 0.5, ends: ["8 lines", "24 lines"], min: 8, max: 24, step: 1, value: 15 },
    rings: { group: "Web", label: "Rings", hint: "How many rings the web has.", at: 0.5, ends: ["6 rings", "30 rings"], min: 6, max: 30, step: 1, value: 15 },
    sag: { group: "Web", label: "Slack", hint: "How much the rings hang between the lines.", at: 0.5, ends: ["Tight", "Loose"], min: 0, max: 2, step: 0.05, value: 1 },
    shade: { group: "Web", label: "Shadow", hint: "The shadow of the web on your page.", at: 0.5, near: 3, eye: [0.3, 0.4], ends: ["None", "Dark"], min: 0, max: 2.4, step: 0.05, value: 1 },
    silk: { group: "Silk", label: "Thickness", hint: "How thick the thread is.", at: 0.5, near: 2, eye: [0.4, 0.45], ends: ["Fine", "Thick"], min: 0.5, max: 3, step: 0.1, value: 1 },
    colour: { group: "Silk", label: "Colour", hint: "The colour of the thread.", at: 0.5, near: 5, eye: [0.64, 0.45], type: "color", value: "#ffffff" },
    rainbow: { group: "Silk", label: "Rainbow", hint: "How much colour the light makes in the thread.", at: 0.5, near: 3, eye: [0.64, 0.45], ends: ["White", "Rainbow"], min: 0, max: 3, step: 0.05, value: 1 },
    dew: { group: "Silk", label: "Dew", hint: "The small drops of water on the thread.", at: 0.5, near: 4, eye: [0.64, 0.45], ends: ["Dry", "Dewy"], min: 0, max: 3, step: 0.05, value: 1 },
    twist: { group: "Parcel", label: "Twist", hint: "How far your page turns as it is wrapped.", at: 0.72, ends: ["Straight in", "Wound up"], min: 0, max: 2.5, step: 0.05, value: 1 },
    bundle: { group: "Parcel", label: "Size of the parcel", hint: "How small your page is in the end.", at: 0.84, ends: ["Tiny", "Big"], min: 0.5, max: 1.8, step: 0.05, value: 1 },
    wrap: { group: "Parcel", label: "Wrapping", hint: "The white threads round the parcel.", at: 0.84, near: 3, eye: [0.56, 0.5], ends: ["None", "Thick"], min: 0, max: 1.15, step: 0.05, value: 1 },
  },
  make: (gl) => ({ back: painted(gl, body), thread: painted(gl, thread.replace("void main(){", "void main(){ start();")), spider: sculpt(gl, spider) }),
  scene({ gl, tools, full, w, h, ox, oy, opts }) {
    const hub = [mix(ox, w / 2, 0.85), mix(oy, h / 2, 0.85)];
    const size = Math.min(h * 0.16, w * 0.2) * opts.size;
    const turns = Math.round(opts.rings), gap = (0.115 * 18) / turns;
    const LAPS = Math.round(opts.laps), RAYS = Math.round(opts.lines), thread = hex(opts.colour);
    const TAU = Math.PI * 2, stay = [Math.min(hub[0], w - hub[0]) - size * 0.5, Math.min(hub[1], h - hub[1]) - size * 0.35];
    let now;
    // all there is to know about one moment. the spider is worked out first, on its own, and put down last
    const moment = (t, sec, base) => {
      const land = ease(t / 0.11), shot = sat((t - 0.1) / 0.17), spun = glide((t - 0.235) / 0.325, 0.14), reel = sat((t - 0.585) / 0.25);
      // it hangs on for a moment, then goes up like a lift with its dinner
      const up = sat((t - 0.84) / 0.14), rise = (up * up * 1.35 - Math.sin(Math.min(up * 3, 1) * Math.PI) ** 2 * 0.035) * (h * 0.75 + size * 2);
      const sway = Math.sin(up * 7) * up * size * 0.3;
      const u = { u_hub: hub, u_lift: [(sway * 2) / h, (rise * 2) / h], u_shot: shot, u_spun: spun, u_reel: reel ** 1.2, u_rings: turns, u_silk: opts.silk, u_rays: RAYS, u_laps: LAPS, u_dew: opts.dew, u_rainbow: opts.rainbow, u_twist: opts.twist, u_ball: opts.bundle, u_wrap: opts.wrap, u_shade: opts.shade, u_thread: thread, u_sag: opts.sag * (1 + 0.5 * Math.sin(sec * 26) * ss(0.25, 0.3, t)) };
      // it sits exactly where the thread is being laid, or as near as the page lets it
      const a = spun * LAPS * TAU, R = spun * turns * gap * h * 0.5, walk = ss(0.225, 0.26, t) * (1 - ss(0.53, 0.6, t));
      const hold = (r, most) => r / (1 + (r / Math.max(most, 1)) ** 4) ** 0.25;
      let x = hub[0] + Math.cos(a) * hold(R, stay[0]) * walk + sway, y = hub[1] - Math.sin(a) * hold(R, stay[1]) * walk;
      const ride = ss(0.72, 0.84, t) * size * 0.62;
      y += -(1 - land) * (hub[1] + size * 1.4) - rise - ride;
      const line = t < 0.27 || t > 0.72;
      const grown = t < 0.27 ? 1 : ease((t - 0.72) / 0.07), cut = t < 0.27 ? 1 - ss(0.235, 0.265, t) : 1;
      const from = t < 0.27 ? mix(y, -20, cut) : mix(y, -20, grown);
      // every line it shoots kicks it round a little
      const kick = Math.sin(shot * 7 * Math.PI) * ss(0, 0.1, shot) * (1 - ss(0.9, 1, shot));
      const roll = t < 0.45 ? mix(kick * 0.35, a + Math.PI, walk) : mix((LAPS + 1) * TAU, a + Math.PI, walk);
      // its feet only move while it does, and they stop where they are
      const feet = 0.001 + 10 * Math.PI * glide((t - 0.23) / 0.35, 0.14) + 6 * Math.PI * glide(reel, 0.2), busy = Math.sin(reel * Math.PI) ** 2;
      const put = tools.spider.ahead(base, { x, y, z: 0.12 + 0.25 * (1 - land) + 0.25 * up, size: size * (1 + 0.03 * Math.sin(t * 90) * busy), yaw: 0, pitch: mix(1.05, 1.42, walk), roll, j: [feet, (1 - land) * 0.8 + kick * kick * 0.6 * (1 - walk) + 0.3 * up, 0.3 * (1 - land) + 0.25 * up, Math.max(0, t - 0.57) * 19.5], shadow: 1 - up });
      return { u, put, line: line && { u_a: [x, from], u_b: [x, y], u_silk: opts.silk * 1.2 } };
    };
    return {
      before(t, sec, base) {
        now = moment(t, sec, base);
      },
      draw(t, sec, base) {
        const u = { ...base, ...now.u };
        tools.back(u);
        full.draw();
        if (now.line) {
          blend(gl, "over");
          tools.thread({ ...u, ...now.line });
          full.draw();
          blend(gl, "off");
        }
        now.put();
        return { bloom: 0.25 };
      },
    };
  },
});
