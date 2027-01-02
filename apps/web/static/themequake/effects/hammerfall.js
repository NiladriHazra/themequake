import { BOLT, HEAD, aside, blend, hex, program, quad, sat, solid, ss } from "../core/gl.js";
import { sculpt } from "../core/clay.js";
import { define } from "../core/show.js";
import { SPARKS, seeds } from "../core/trail.js";
import hammer from "../models/hammer.js";

const HIT = 0.3;
const TAU = Math.PI * 2;

const air = `uniform vec3 u_tint; uniform vec2 u_hit,u_tip; uniform float u_k,u_bolts;
void main(){ vec2 p=toU(v_uv*u_size),tip=toU(u_tip); float A=u_size.x/u_size.y,b=0.,when=ss(.07,.2,u_t)*(1.-ss(.3,.345,u_t));
  if(when<=0.) discard;
  for(int i=0;i<12;i++){ float f=float(i); if(f>=u_bolts) break; float w=u_sec*12.+f*.37,s=floor(w)+f*13.,on=ss(0.,.18,fract(w))*(1.-ss(.35,1.,fract(w)))*1.35; if(u_k<0.&&hash(s)>.42) continue;
    vec2 sky=vec2((hash(s+f)-.5)*2.6*A,1.2),m=mix(sky,tip,.45); b+=on*bolt(p,sky,tip,s)*(.35+.5*hash(s+2.)); b+=on*.4*bolt(p,m,m+vec2(hash(s+4.)-.5,-.5)*.9,s+3.); }
  b=min(b*when,1.7)*(u_k<0.?1.:.30+.70*ss(.05,.22,length(p-tip))); vec3 c=mix(u_tint,vec3(1.),sat(b*.5))*(b*b*1.5+b*.22); o=vec4(c,0.); }`;

const cloud = `void main(){ o=vec4(fbm(toU(v_uv*u_size)*1.4+vec2(u_sec*.35,-u_sec*.1)),0.,0.,1.); }`;
// puts a smaller picture back as light
const glow = `uniform sampler2D u_a; void main(){ vec4 c=texture(u_a,vec2(v_uv.x,1.-v_uv.y)); o=vec4(c.rgb,0.); }`;

const back = `uniform vec3 u_tint; uniform vec2 u_hit; uniform float u_k,u_storm; uniform sampler2D u_cloud;
void main(){ vec2 p=v_uv*u_size; vec3 c;
  if(u_k<=0.){ float s=ss(0.,.26,u_t)*u_storm,cl=texture(u_cloud,vec2(v_uv.x,1.-v_uv.y)).r; c=was(p)*(1.-s*(.12+.42*cl)); c+=u_tint*ss(.5,.9,vn(vec2(u_sec*6.,2.)))*s*.3*(1.-cl); }
  else { vec2 d=p-u_hit; float r=length(d)/u_size.y,w=(r-u_k*2.6)*9.,ring=exp(-w*w)*exp(-u_k*4.);
    c=next(p-d/max(length(d),1.)*ring*34.*u_unit)*(1.-.5*exp(-u_k*4.)); c+=u_tint*ring*.55+u_tint*exp(-u_k*6.)*(.05/(r+.04)); }
  o=vec4(c,1.); }`;

const V = `
layout(location=0) in vec2 a_p; layout(location=1) in vec2 a_m; layout(location=2) in vec3 a_k; layout(location=3) in vec2 a_n;
uniform vec2 u_hit; uniform float u_k,u_force,u_spin,u_thick,u_cast,u_drop;
#ifdef WAY
uniform float u_was; out vec2 v_way;
#else
out vec2 v_p,v_s; out vec3 v_n,v_w; out vec3 v_e; flat out vec3 v_c;
#endif
vec3 w,nn; float qq;
void fly(float k){ vec2 d=a_m-u_hit; float H=u_size.y,R=length(d)/H,r1=a_k.z,r2=fract(r1*57.),r3=fract(r1*311.),r4=fract(r1*1733.);
  // the cracks run first, the glass hangs for a blink, and then it all lets go
  float q=max(k-.13-.075*R-.05*r1,0.); q*=1.7*q/(q+.06); vec2 dir=d/max(length(d),1.); float push=(1.-exp(-q*4.2))*.36*u_force/(.42+R);
  // it opens at once and then everything is pulled down
  vec3 at=vec3(a_m+dir*(.26+.3*r2)*push*H+vec2(0.,2.7*u_drop*q*q*H),(.32+1.1*r3*r3+.05)*push*H*1.1);
  vec3 ax=normalize(vec3(-dir.y,dir.x,(r4-.5)*1.5)+1e-3); float an=q*(.9+3.4*r2)*u_force*u_spin*(r3>.25?1.:-1.); mat3 M=spin(ax,an);
  float z=a_k.x>.5?0.:a_k.x<-.5?-u_thick:(a_k.y>0.?0.:-u_thick); vec3 l=vec3((a_p-a_m)*(1.-.004*ss(0.,.05,q)),z*ss(0.,.03,q));
  nn=M*(a_k.x>.5?vec3(0,0,1):a_k.x<-.5?vec3(0,0,-1):vec3(a_n,0.)); w=at+M*l; qq=q; }
vec2 flat_(vec3 p){ float F=u_size.y*1.5; return u_size*.5+(p.xy-u_size*.5)*F/max(F-p.z,F*.02); }
void main(){
#ifdef WAY
  // the same piece at two moments. it is stretched along its way, so the smear reaches as far as the piece did
  fly(u_was); vec2 a=flat_(w); fly(u_k); vec2 b=flat_(w),m=b-a; float L=length(m),most=u_size.y*.09; m*=min(1.,most/max(L,1e-3)); v_way=m;
  vec2 out_=(a_p-a_m); gl_Position=cam(w); if(qq<=0.) v_way=vec2(0.); gl_Position.xy+=(dot(out_,m)>0.?.5:-.5)*m/(u_size*.5)*vec2(1.,-1.)*gl_Position.w;
#else
  fly(u_k); v_c=vec3(a_n,a_k.z); v_n=nn; v_p=a_p; v_w=w; v_s=flat_(w); v_e=vec3(a_k.x,a_k.x==0.?0.:a_k.y,qq); if(u_cast>.5) w=vec3(a_m+(w.xy-a_m)*(1.+.045*(u_cast-3.))+(vec2(.10,.30)*(.7+.15*u_cast))*max(w.z,0.),0.); gl_Position=cam(w);
#endif
}`;
const F = `uniform float u_dark; flat in vec3 v_c; in vec2 v_p,v_s; in vec3 v_n,v_w; in vec3 v_e; uniform vec3 u_tint,u_glass; uniform float u_k,u_cast,u_storm,u_clear; uniform vec2 u_hit;
// what you see through a piece: the page behind it, bent and split a little by the glass
vec3 thru(vec3 n){ vec2 b=n.xy*u_size.y*.05,p=v_s-b,s=b*.03; return vec3(texture(u_new,(p-s)/u_size).r,texture(u_new,p/u_size).g,texture(u_new,(p+s)/u_size).b); }
vec3 sky(vec3 r){ float a=ss(.15,.4,-r.y)*(1.-ss(.55,.75,-r.y)),b=ss(.55,.7,r.x)*(1.-ss(.8,.9,r.x))*ss(-.6,.4,-r.y); return vec3(.8,.9,1.)*a*.9+vec3(1.)*b*.7; }
void main(){ if(u_cast>.5){ if(v_e.z<=0.) discard; float a=.042/(1.+7.*max(v_w.z,0.)/u_size.y)*ss(.02,.12,v_e.z)*ss(0.,.03,abs(v_e.y)/u_size.y+.012); o=vec4(vec3(.02,.05,.05)*a,a); return; } if(v_e.z<=(v_e.x<-.5?.014:0.)&&v_e.x<.5) discard; // the back is not there until the piece has some depth, or the two would fight
  float q=v_e.z,on=ss(0.,.05,q); vec3 V=normalize(vec3(u_size*.5,u_size.y*1.5)-v_w),n=normalize(v_n); if(dot(n,V)<0.) n=-n; vec3 r=reflect(-V,n),c;
  float fr=.04+.96*pow(1.-max(dot(n,V),0.),5.); vec3 past=thru(n);
  if(abs(v_e.x)<.5){ c=mix(past*u_glass*.55,mix(u_glass*vec3(.34,.62,.66),mix(u_glass,vec3(1.),.5),sat(.5+.5*n.y))*(.25+.85*abs(n.y)),.3+.5*sat(.5-.8*n.y))+u_tint*.9*exp(-u_k*5.)+pow(max(r.z,0.),12.)*.8; if(u_dark<.5){ float up=.5-.5*n.y; c=mix(vec3(.15,.28,.26),vec3(.66,.82,.79),up*up)*(.55+.6*past)+pow(max(r.z,0.),10.)*.55*up; } c=mix(texture(u_old,v_p/u_size).rgb,c,on); }
  else { // the long cracks run out from the blow first. the short ones between them come later, fainter, and not all along their way
    vec2 from=v_p-u_hit; float R=length(from)/u_size.y,across=abs(dot(v_c.xy,from/max(length(from),1.))); float grain=vn(v_p/(34.*u_unit)+7.),wide_=vn(v_p/(150.*u_unit));
    float run=u_k*5.2-R-.16*wide_-ss(.35,.9,across)*(.10+.42*grain),in_=ss(0.,.05,run),much=mix(1.,.50,ss(.35,.9,across))*(.25+.75*ss(.2,.75,grain))*mix(1.,.55,sat(R));
    // a cracked pane is no longer one pane: each part shows the page a hair to the side
    vec2 slip=(vec2(hash(v_c.z*91.),hash(v_c.z*37.+5.))-.5)*3.2*u_unit*in_;
    vec3 page=texture(u_old,(v_p+slip)/u_size).rgb*(1.-.42*min(u_storm,1.5)*exp(-u_k*3.)); float side=v_e.x>0.?1.:0.;
    c=side>.5?page*mix(1.,.5+.55*max(dot(n,V),0.),on):page*.6;
    // the print thins out as a piece comes loose, and you look through it
    float open_=u_clear*ss(.01,.17,q); vec3 body=past*mix(vec3(1.),u_glass,.35)*.94; c=mix(c,body+page*.07,min(open_*1.08,1.));
    c+=(sky(r)*(.05+fr)*.8+pow(max(dot(r,normalize(vec3(-.35,-.6,.72))),0.),90.)*.9)*on; c+=(sky(r)*.22+vec3(.75,.88,1.)*pow(1.-max(dot(n,V),0.),2.)*.30)*open_;
    // on a light page glass is not light. it is a grey green body, darker where it turns away, with a window in it
    if(u_dark<.5){ float turned=1.-max(dot(n,V),0.); vec3 body2=past*mix(vec3(1.),vec3(.87,.915,.90)*(.9+.1*u_glass),u_clear)*(1.-.28*turned); float lay=dot(v_s,vec2(.62,.78))/u_size.y*2.2+r.x*1.6+r.y*1.1; body2=mix(body2,vec3(.20,.30,.29),.30*ss(.45,.95,sin(lay*3.1))+.22*ss(.3,.9,turned)); body2+=.16*ss(.55,.75,sin(lay*3.1+2.6));
      vec3 print=mix(page,min(page,vec3(.16,.20,.19)),u_clear*ss(.02,.10,q)); vec3 pane=mix(print*.9+vec3(.03,.05,.05),body2,min(u_clear*ss(.03,.22,q)*1.1,1.)); float win=ss(.10,.16,r.x+r.y*.5)*(1.-ss(.34,.40,r.x+r.y*.5)); pane=mix(pane,vec3(.97,.99,1.),win*.55*on); pane+=pow(max(dot(r,normalize(vec3(-.35,-.6,.72))),0.),140.)*.8*on; c=mix(c,pane,on); }
    float e=v_e.y,px=1.2/u_px; float rim=1.-ss(px*.6,px*2.2,e);
    if(u_dark>.5){ c+=u_glass*vec3(.75,.885,.95)*(1.-ss(0.,9.*u_unit,e))*.08*on; c=mix(c,u_glass*vec3(.74,.86,.82)*(.55+.5*abs(n.y)),rim*.85*on); c+=u_glass*vec3(.55,.80,.76)*exp(-e/(5.*u_unit))*.13*open_; }
    else { c=mix(c,c*vec3(.50,.70,.66),exp(-e/(4.*u_unit))*.55*on); c=mix(c,mix(vec3(.12,.27,.25),vec3(.94,1.,.99),ss(.1,.6,-n.y+.35*n.x)),rim*.8*on); } 
    // the crack itself: a hairline of cut glass, dark on one lip and lit on the other, with a spark only at its running tip
    float hair=1.-ss(px*.25,px*(.7+1.1*much),e),lip=(1.-ss(px*1.2,px*3.6,e))*(1.-hair),lit=ss(-.2,.7,dot(v_c.xy,vec2(-.5,-.85))),still=in_*(1.-on)*much;
    c=mix(c,u_dark>.5?vec3(.20,.30,.28):vec3(.50,.62,.59)*(.45+.55*lit),hair*still*.85); c=mix(c,u_dark>.5?vec3(1.):vec3(.40,.50,.48),lip*lit*still*(u_dark>.5?.7:.28)); c+=mix(u_tint,vec3(1.),.6)*hair*in_*much*.55*exp(-max(run,0.)*16.); }
  o=vec4(c,1.); }`;

// crumbs of glass: each one turns and catches the light for a moment
const crumb = `in vec2 v_c; in float v_heat; flat in vec4 v_r; out vec4 o; uniform vec3 u_tint; void main(){ float d=abs(v_c.x)+abs(v_c.y)*(.7+.6*v_r.y); if(d>1.) discard; float g=pow(abs(sin(u_sec*(9.+14.*v_r.x)+v_r.w*40.)),9.); vec3 c=mix(vec3(.55,.72,.78),u_tint,.3)*.55+vec3(1.)*g*2.2; float a=ss(0.,.25,v_heat)*(.45+.55*g); o=vec4(c*a,a); }`;

export default define({
  id: "hammerfall",
  name: "Hammerfall",
  line: "A storm hammer hits the glass and your page comes down in pieces.",
  seconds: 2.7,
  // it comes down fast, the cracks take their time, and the last thing to move is gone by the end
  beats: [[0, 0.01], [0.245, 0.301], [0.3, 0.308], [0.38, 0.345], [1, 0.6]],
  rust: true,
  solid: true,
  moments: [[0.03, "Storm"], [0.262, "Hit"], [0.4, "Shatter"], [0.66, "Fall"]],
  controls: {
    size: { group: "Hammer", label: "Size", hint: "How big the hammer is next to your page.", at: 0.285, ends: ["Half as big", "Almost twice as big"], min: 0.5, max: 1.8, step: 0.05, value: 1 },
    spin: { group: "Hammer", label: "Spins", hint: "How many times the hammer turns over in the air before it lands.", at: 0.225, move: [0.175, 0.245], near: 1.5, eye: [0.8, 0.25], ends: ["Flies straight", "Two and a half turns"], unit: "turns", min: 0, max: 2.5, step: 0.05, value: 1 },
    side: { group: "Hammer", label: "Comes from", hint: "The side the hammer is thrown from.", at: 0.22, type: "choice", choices: ["left", "right"], value: "right" },
    pieces: { group: "Glass", label: "Pieces", hint: "How many pieces the page breaks into.", at: 0.56, ends: ["60 big slabs", "600 small bits"], unit: "pcs", min: 60, max: 600, step: 10, value: 360 },
    force: { group: "Glass", label: "Scatter", hint: "How far the hit throws the pieces apart.", at: 0.52, ends: ["Drop where they are", "Fly everywhere"], min: 0.4, max: 2, step: 0.05, value: 1 },
    gravity: { group: "Glass", label: "Gravity", hint: "How fast the pieces fall off the page.", at: 0.62, ends: ["They float", "Gone at once"], min: 0.2, max: 2.5, step: 0.05, value: 1 },
    thick: { group: "Glass", label: "Thickness", hint: "How thick the glass is. You see it on the broken sides.", at: 0.56, eye: [0.3, 0.6], near: 2.6, ends: ["Thin as a window", "Thick as ice"], min: 0.2, max: 4, step: 0.1, value: 1 },
    clear: { group: "Glass", label: "See-through", hint: "How far you can look through a piece once it has come loose.", unit: "%", at: 0.6, eye: [0.3, 0.6], near: 2, ends: ["Solid print", "Clear glass"], min: 0, max: 1, step: 0.05, value: 0 },
    dust: { group: "Glass", label: "Glitter", hint: "Tiny crumbs of glass that sparkle around the hit.", at: 0.62, eye: [0.72, 0.62], near: 1.8, ends: ["None", "A cloud of it"], unit: "bits", min: 0, max: 900, step: 20, value: 260 },
    glass: { group: "Glass", label: "Edge colour", hint: "The colour of the light inside the broken edges.", at: 0.5, type: "color", value: "#ccf5ff" },
    pattern: { group: "Glass", label: "Crack layout", hint: "Where the cracks run. Shuffle until you like how it breaks.", at: 0.44, type: "seed", min: 1, max: 99, step: 1, value: 7 },
    lightning: { group: "Storm", label: "Lightning colour", hint: "The colour of the lightning, the hit and the signs on the hammer.", at: 0.2, type: "color", value: "#7cc4ff" },
    bolts: { group: "Storm", label: "Bolts", hint: "How many bolts strike the hammer on its way in.", at: 0.28, eye: [0.51, 0.16], near: 1.2, move: [0.14, 0.3], ends: ["No lightning", "12 bolts"], unit: "bolts", min: 0, max: 12, step: 1, value: 2 },
    storm: { group: "Storm", label: "Darkness", hint: "How dark the page gets before the hit.", at: 0.24, ends: ["Stays bright", "Deep shadow"], min: 0, max: 1.4, step: 0.05, value: 1 },
    glow: { group: "Storm", label: "Glow", hint: "How far bright light spreads.", at: 0.31, near: 1.4, ends: ["Sharp", "Soaked in light"], min: 0, max: 2.5, step: 0.05, value: 1 },
    shake: { group: "Camera", label: "Shake", hint: "How much the whole page jolts when it is hit.", at: 0.29, near: 1.9, eye: [0.26, 0.5], move: [0.275, 0.35], ends: ["Stands still", "Jumps"], min: 0, max: 3, step: 0.05, value: 1 },
    flash: { group: "Camera", label: "Flash", hint: "How white the page goes at the moment of the hit.", at: 0.268, ends: ["No flash", "All white"], min: 0, max: 2, step: 0.05, value: 1 },
    blur: { group: "Camera", label: "Motion blur", hint: "How much fast pieces smear as they fly.", at: 0.6, eye: [0.3, 0.55], near: 2.2, ends: ["Every piece sharp", "Long smears"], min: 0, max: 4, step: 0.1, value: 1 },
    fringe: { group: "Camera", label: "Colour split", hint: "Red and blue come apart around the hit, like a cheap lens.", at: 0.42, near: 2.4, ends: ["Clean", "Torn apart"], min: 0, max: 4, step: 0.1, value: 0 },
  },
  make: (gl) => ({ back: quad(gl, back), air: quad(gl, BOLT + air), glass: solid(gl, V, F), way: solid(gl, `\n#define WAY${V}`, "in vec2 v_way; void main(){ o=vec4(v_way,0.,1.); }"), cloud: quad(gl, cloud), glow: quad(gl, glow), crumb: program(gl, HEAD + SPARKS, HEAD + crumb), hammer: sculpt(gl, hammer) }),
  busy: 0.55,
  scene({ k: kit, gl, tools, full, core, mesh, w, h, ox, oy, unit, opts }) {
    const mx = Math.min(w * 0.3, h * 0.34);
    const hit = [sat(ox, mx, w - mx), sat(oy, h * 0.34, h * 0.66)];
    const glass = mesh([2, 2, 3, 2]).fill(core().shatter(Math.round(opts.pattern), hit[0], hit[1], w, h, Math.round(opts.pieces), 0.95));
    const crumbs = mesh([4], { each: true }).fill(seeds(Math.round(opts.dust), 9));
    const asp = w / h;
    const H = [((hit[0] - w / 2) / h) * 2, -((hit[1] - h / 2) / h) * 2];
    const small = Math.min(1, asp / 1.1);
    const size = Math.min(h * 0.34, w * 0.46) * opts.size;
    const way = opts.side === "left" ? -1 : 1;
    const tint = hex(opts.lightning);
    const glassy = hex(opts.glass);
    // where the hammer is at any moment, and how it is turned
    const swing = (t) => {
      const k = (t - HIT) * 2.7;
      const a = sat((t - 0.03) / (HIT - 0.03));
      const back = sat((t - 0.338) / 0.19);
      // most of the way is covered in the last moment, so it arrives with everything it has
      const e = a ** 3 * (1.5 - 0.5 * a), cock = ss(0.25, 0.7, a) * (1 - ss(0.8, 1, a) ** 2);
      const at = [way * (asp * 1.1 + 0.5), 1.5, 1.3].map((v, i) => v + ([H[0], H[1], 0.4][i] - v) * e);
      // it is called back: it lifts off the glass, turns its handle to the hand that threw it, and goes
      const go = back * back * (1.35 - 0.35 * back), lift = Math.sin(Math.min(back * 1.5, 1) * Math.PI);
      [way * (asp * 1.15 + 0.9), 2.1, 1.7].forEach((v, i) => (at[i] += (v - at[i]) * go));
      at[0] -= way * 0.1 * lift;
      at[1] += 0.1 * lift;
      at[2] += 0.42 * lift;
      const turn = ss(0.02, 0.62, back);
      // the weight goes on into the glass before it comes back
      if (k > 0) at[2] += -0.2 * (1 - Math.exp(-k * 60)) * Math.exp(-k * 5) + 0.05 * Math.exp(-k * 7) * Math.sin(k * 34);
      const [yaw, pitch, roll] = [-1.12 + turn * 0.5, 0.34 - turn * 0.3 + cock * 0.75, 0.72 - (1 - a) * opts.spin * TAU + turn * 1.75 - (k > 0 ? 0.13 * Math.exp(-k * 5) * Math.sin(k * 15) : 0)].map((v, i) => (i === 1 ? v : v * way));
      // it turns about its head, not the middle of the handle
      const arm = 0.55 * size;
      const near = 5 / (5 - at[2]);
      return {
        k,
        tip: k < 0 ? [w / 2 + (at[0] * near * h) / 2, h / 2 - (at[1] * near * h) / 2] : hit,
        pose: { x: w / 2 + (at[0] * h) / 2 + Math.sin(roll) * Math.cos(pitch) * arm, y: h / 2 - (at[1] * h) / 2 + Math.cos(roll) * Math.cos(pitch) * arm, z: at[2] - Math.sin(pitch) * ((arm * 2) / h), size, yaw, pitch, roll },
      };
    };
    let put = null, cloud = null, bolts = null, move = null, u = null, now = null;
    return {
      // everything soft or small is worked out first, at the size it needs
      before(t, sec, base) {
        now = swing(t);
        const { k, tip, pose } = now;
        const ago = t - (t - base.ago) * opts.blur;
        const moving = ago !== t;
        u = { ...base, u_tint: tint, u_hit: hit, u_tip: tip, u_k: k, u_storm: opts.storm, u_bolts: opts.bolts, u_force: opts.force, u_spin: 1, u_thick: 7.5 * unit * opts.thick, u_drop: opts.gravity, u_glass: glassy, u_clear: opts.clear, u_cast: 0 };
        cloud = k <= 0 ? aside(kit, 3, () => (tools.cloud(u), full.draw()), "cloud") : null;
        bolts = t > 0.07 && t < 0.345 && opts.bolts > 0 ? aside(kit, base.u_px > 1.2 ? 1 : 0, () => (tools.air(u), full.draw()), "bolts") : null;
        put = null;
        if (t > 0.03 && t < 0.72) {
          const charge = ss(0.1, HIT, t) * (k > 0 ? 0.34 + 0.2 * Math.exp(-k * 3) : 1 - 0.46 * ss(0.24, HIT, t)) * (1 - 0.5 * ss(0.5, 0.72, t));
          put = tools.hammer.ahead(base, { ...pose, j: [charge], rim: tint.map((v) => v * (0.12 + 0.46 * charge)), was: moving ? swing(ago).pose : null, points: 9e5 * base.scale ** 2 });
        }
        // the glass is smeared along its way, but not where the hammer is in front of it
        move = moving && k > 0.1 && t < 0.97 ? aside(kit, 2, () => (tools.way({ ...u, u_was: (ago - HIT) * 2.7 }), glass.draw(), put?.(true)), "move") : null;
      },
      draw(t) {
        const { k } = now;
        gl.disable(gl.DEPTH_TEST);
        tools.back({ ...u, u_cloud: cloud || undefined });
        full.draw();
        if (k > 0 && t < 0.97) {
          if (!u.u_dark) {
            // soft shadows on the light page, each pass a little wider
            blend(gl, "over");
            for (let i = 1; i <= 6; i++) {
              gl.clear(gl.DEPTH_BUFFER_BIT);
              gl.enable(gl.DEPTH_TEST);
              tools.glass({ ...u, u_cast: i });
              glass.draw();
            }
            gl.clear(gl.DEPTH_BUFFER_BIT);
            blend(gl, "off");
          }
          gl.enable(gl.DEPTH_TEST);
          tools.glass(u);
          glass.draw();
          gl.disable(gl.DEPTH_TEST);
          blend(gl, "over");
          for (const [at, late] of [[hit, 0], [hit, 0.13]]) {
            tools.crumb({ ...u, u_at: at, u_k: (k - late) * 1.2, u_throw: late ? 2.6 : 1.1, u_fall: 3 * opts.gravity, u_big: late ? 4.5 : 3, u_life: 0.95, u_push: [0, -0.25] });
            crumbs.draw();
          }
          blend(gl, "off");
        }
        put?.();
        if (bolts) {
          blend(gl, "add");
          tools.glow({ ...u, u_a: bolts });
          full.draw();
        }
        // the blow lands over two frames, not in none
        const up = k > 0 ? 1 - Math.exp(-k * 150) : 0;
        const s = k > 0 ? up * Math.exp(-k * 5) * 0.022 * opts.shake * small : 0;
        const f = up * Math.exp(-Math.max(k, 0) * 45) * 0.3 * opts.flash;
        return { move, bloom: (k > 0 ? (u.u_dark ? 0.3 : 0.16 + 0.1 * Math.exp(-k * 9)) : 0.75 - 0.29 * ss(0.24, HIT, t)) * opts.glow, shake: [Math.sin(k * 71) * s * 0.42, Math.cos(k * 57) * s * 0.34], split: up * 0.008 * opts.fringe * Math.exp(-Math.max(k, 0) * 5), from: [hit[0] / w, hit[1] / h], flash: [f, f, f] };
      },
    };
  },
});
