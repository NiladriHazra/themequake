import { HEAD, blend, hex, painted, program, sat, ss } from "../core/gl.js";
import { define } from "../core/show.js";
import { seeds } from "../core/trail.js";

// how wide the ring is at a moment, in halves of the page's height. it draws itself, and is already growing as the last spark closes it
const WIDE = `float wide(float x){ float a=ss(0.,.36,x),b=max(x-.30,0.)/.70; return (.60*a*(1.+.10*sin(x*30.)*exp(-x*7.))+.22*b+b*b*(3.-1.2*b)*2.75)*u_ring; }`;
const back = `uniform vec3 u_fire; uniform float u_ring,u_glyph,u_spin,u_rough,u_heat,u_bend,u_light,u_deep; ${WIDE}
float ln(float d,float w){ return exp(-abs(d)*w); }
float ngon(vec2 p,float n,float r){ float a=atan(p.y,p.x),s=TAU/n; a=mod(a+s*.5,s)-s*.5; return length(p)*cos(a)-r*cos(s*.5); }
float seal(vec2 q,float w){ float r=length(q),a=atan(q.y,q.x); float s=ln(r-.93,w)+ln(r-.86,w)*.8+ln(r-.52,w)*.8+ln(r-.2,w)+ln(r-.155,w)*.6; vec2 u=rot(T*u_spin*.8)*q,v=rot(-T*u_spin*1.1)*q;
  s+=ln(ngon(u,4.,.86),w)+ln(ngon(rot(PI/4.)*u,4.,.86),w)+ln(ngon(v,3.,.52),w)+ln(ngon(rot(PI)*v,3.,.52),w); float b=atan(u.y,u.x); s+=ss(.35,.5,abs(fract(b/TAU*48.)-.5))*ss(.012,.0,abs(r-.895)-.022)*1.1; float g=floor((a+T*u_spin*.5)/TAU*24.),f=fract((a+T*u_spin*.5)/TAU*24.)-.5; float y=(r-.69)/.07; if(abs(y)<1.&&r<.8){ vec2 c=vec2(f*2.6,y); float k=hash(vec2(g,3.)); float d=min(abs(length(c*vec2(1.,.8))-.55),abs(c.x*(k-.5)*2.+c.y*k)); d=k>.5?min(d,abs(c.x)):max(d,-c.y*k); s+=ss(.12,.03,d)*ss(1.,.8,abs(c.x))*.8; } return s; }
void main(){ vec2 p=start(),d=p-O; float r=length(d),a=atan(d.y,d.x),R=wide(t); float made=ss(0.,.26,t); 
  float n=fbm(vec2(a*2.2-T*7.,r*3.+1.)*1.)+.0; float seam=ss(.0,.35,PI-abs(a)); n=mix(.5,n,seam); float e=R+(n-.5)*.05*u_rough*(1.+R)-r; float on=ss(-.004,.004,e)*ss(-.03,.0,R*1.1*ss(.07,.25,t)-r);
  vec3 c=Was(p+d/max(r,.01)*.05*u_bend*exp(-max(-e,0.)*7.)*made); c*=1.-.20*made*(1.-ss(.75,1.,t)); c*=1.-D*.55*exp(-max(-e,0.)*4.)*ss(0.,.05,t)*(1.-ss(.3,.6,t)); c+=c*u_fire*exp(-max(-e,0.)*3.6)*.6*made*u_light;
  float zoom=1.-.16*u_deep*(1.-ss(.30,.58,t))*exp(-max(e,0.)*2.); vec3 b=Next(O+d*zoom); if(D>.5) b=mix(b*.7+u_fire*.02,b,ss(.0,.6,e+.0)*.6+.4); // a dark page is deeper by the rim. a bright one is lit from the first moment
  float S=seal(d/max(R,.05),R*150.)*(1.-ss(.46,.62,t))*ss(.1,.3,t)*.8*u_glyph; float draw=ss(0.,.12,ss(.08,.34,t)*1.15-fract(-a/TAU+.25)); if(D>.5) b+=mix(u_fire,vec3(1.,.8,.4),.35)*S*draw*1.25;
  // on a bright page the seal is drawn by the same sparks: a white hot wire, an orange skin, and a warm breath on the page round it. the heat runs along it
  else { float run=.45+.75*vn(vec2(a*5.-T*9.,r/max(R,.05)*6.+T*2.)),W=S*draw,air=seal(d/max(R,.05),R*26.)*(1.-ss(.46,.62,t))*ss(.1,.3,t)*u_glyph*draw; b*=mix(vec3(1.),mix(vec3(1.),u_fire,.75),sat(air*.13*run)); b=mix(b,u_fire*vec3(1.,.70,.40),sat(W*1.7*run)*.95); b=mix(b,vec3(1.,.95,.74)*1.25,ss(.42,.85,W*run)); }
  c=mix(c,b,on); float arc=ss(0.,.05,ss(0.,.22,t)*1.06-fract(-a/TAU+.25)); float str=pow(mix(.5,vn(vec2(a*26.-T*22.,(r-R)*9.)),seam),2.)*2.2; float band=exp(-abs(e)*(e>0.?46.:26.)); c+=u_heat*arc*(D<.5&&e>0.?.45:1.)*(u_fire*(band*(.7+2.6*str)+exp(-abs(e)*7.)*(D<.5&&e>0.?.0:.10))+vec3(1.,.82,.45)*exp(-abs(e)*150.)*3.); o=vec4(c,1.); }`;
// sparks leave the ring the way it spins
const V = `layout(location=0) in vec2 a_c; layout(location=1) in vec4 a_r; uniform float u_ring,u_long,u_fall,u_dot; uniform float u_all; out vec2 v_c; out float v_q; ${WIDE}
void main(){ v_c=a_c; float life=.10+.16*a_r.z,b=a_r.x*1.05-.03,k=(u_t-b)/life; v_q=k; if(k<0.||k>1.||b<.01||b>.86){ gl_Position=vec4(2.); return; } float sec=k*life*u_all; float s0=ss(0.,.22,b)*TAU; float an=a_r.y*TAU; if(b<.2) an=PI*.5-s0-a_r.y*.5; float H=u_size.y*.5; vec2 dir=vec2(cos(an),-sin(an)),tg=vec2(-dir.y,dir.x)*-1.; float R=wide(b)*H; vec2 v=(tg*(.9+1.6*a_r.w)+dir*(.15+.7*fract(a_r.w*7.)))*H; float dr=(1.-exp(-sec*3.))/3.; vec2 q=u_o+dir*R+v*dr+vec2(0.,1.3*H*sec*sec*u_fall),vel=v*exp(-sec*3.)+vec2(0.,2.6*H*sec*u_fall); float L=length(vel); vec2 u=vel/max(L,1.),n=vec2(-u.y,u.x); float s=(1.1+1.5*a_r.w)*u_unit*u_dot; q+=u*a_c.x*(s+L*.018*u_long)+n*a_c.y*s; gl_Position=vec4((q/u_size*2.-1.)*vec2(1.,-1.),0.,1.); }`;
const F = `in vec2 v_c; in float v_q; out vec4 o; uniform vec3 u_fire; void main(){ float d=dot(v_c,v_c); if(d>1.) discard; float a=(1.-d)*(1.-d)*(1.-v_q); o=vec4(mix(vec3(1.,.85,.5),u_fire*vec3(1.,.6,.4),v_q)*a*4.5,a*.4); }`;

export default define({
  id: "portal",
  name: "Portal",
  line: "Draw a circle in the air with sparks. Step through to the other side.",
  seconds: 2.3,
  beats: [[0, 0], [0.3, 0.31], [0.55, 0.56], [1, 0.87]],
  moments: [[0, "Draws a circle"], [0.34, "Opens"], [0.6, "Steps through"]],
  controls: {
    fire: { group: "Ring", label: "Fire", hint: "The colour of the ring, the sparks and the seal.", at: 0.36, type: "color", value: "#ff8a1f" },
    ring: { group: "Ring", label: "Size", hint: "How big the circle is before you step through.", at: 0.5, ends: ["Small", "Fills the page"], min: 0.5, max: 1.6, step: 0.05, value: 1 },
    heat: { group: "Ring", label: "Brightness", hint: "How brightly the ring burns.", at: 0.38, ends: ["Embers", "White hot"], min: 0.1, max: 2.5, step: 0.05, value: 1 },
    rough: { group: "Ring", label: "Ragged edge", hint: "How much the edge of the ring flickers and tears.", at: 0.5, ends: ["A clean circle", "Torn by fire"], min: 0, max: 5, step: 0.1, value: 1 },
    many: { group: "Sparks", label: "Sparks", hint: "How many sparks fly off the ring.", at: 0.26, near: 1.6, eye: [0.75, 0.42], ends: ["None", "3000 sparks"], min: 0, max: 3000, step: 50, value: 1500 },
    dot: { group: "Sparks", label: "Spark size", hint: "How big each spark is.", at: 0.26, near: 2.2, eye: [0.75, 0.45], ends: ["Fine dust", "Fat sparks"], min: 0.4, max: 3, step: 0.05, value: 1 },
    long: { group: "Sparks", label: "Streaks", hint: "How long a trail each spark leaves.", at: 0.26, near: 2.2, eye: [0.75, 0.45], ends: ["Dots", "Long trails"], min: 0.2, max: 3, step: 0.1, value: 1 },
    fall: { group: "Sparks", label: "Gravity", hint: "How fast the sparks drop.", at: 0.28, near: 1.6, eye: [0.75, 0.5], move: [0.16, 0.42], ends: ["They float off", "They rain down"], min: 0, max: 3, step: 0.05, value: 1 },
    glyph: { group: "Seal", label: "Seal", hint: "How clearly you see the magic drawing inside the circle.", at: 0.5, ends: ["No drawing", "Blazing"], min: 0, max: 2, step: 0.05, value: 1 },
    spin: { group: "Seal", label: "Spin", hint: "How fast the drawing turns.", at: 0.5, move: [0.35, 0.56], ends: ["Still", "Racing"], min: 0, max: 3, step: 0.1, value: 1 },
    light: { group: "Your page", label: "Firelight", hint: "How much the fire lights up the page around it.", at: 0.36, ends: ["None", "Glowing"], min: 0, max: 3, step: 0.05, value: 1 },
    bend: { group: "Your page", label: "Bends the page", hint: "How much your page is pulled in around the ring.", at: 0.42, near: 1.5, eye: [0.62, 0.6], ends: ["Flat", "Warped"], min: 0, max: 8, step: 0.1, value: 1 },
    deep: { group: "Your page", label: "Depth", hint: "How far away the other side looks through the ring.", at: 0.54, ends: ["Right here", "Far off"], min: 0, max: 3, step: 0.05, value: 1 },
  },
  make: (gl) => ({ back: painted(gl, back), spark: program(gl, HEAD + V, HEAD + F) }),
  scene({ gl, tools, full, mesh, opts, w, h, ox, oy }) {
    // the first spark is struck where you pressed. as the ring grows it drifts in, so all of it is on the page before it opens
    const snug = Math.min(1, w / h / 0.8);
    const room = Math.min(h * 0.37 * opts.ring * snug, w / 2, h / 2);
    const to = [sat(ox, room, w - room), sat(oy, room, h - room)];
    const bits = mesh([4], { each: true }).fill(seeds(Math.round(opts.many) || 1, 9));
    return (t, sec, base) => {
      const e = ss(0, 0.34, t);
      const u = { ...base, u_o: [ox + (to[0] - ox) * e, oy + (to[1] - oy) * e], u_fire: hex(opts.fire), u_ring: opts.ring * snug, u_glyph: opts.glyph, u_spin: opts.spin, u_long: opts.long, u_all: 2.8, u_rough: opts.rough, u_heat: opts.heat, u_bend: opts.bend, u_light: opts.light, u_deep: opts.deep, u_fall: opts.fall, u_dot: opts.dot };
      tools.back(u);
      full.draw();
      if (opts.many) {
        blend(gl, base.u_dark ? "over" : "add");
        tools.spark(u);
        bits.draw();
      }
      return { bloom: (base.u_dark ? 0.42 : 0.14) * sat((1 - t) * 8) };
    };
  },
});
