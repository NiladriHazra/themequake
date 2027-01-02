import { hex, painted } from "../core/gl.js";
import { define } from "../core/show.js";

// a rose window with the page in it. lead runs out from the button, every pane takes its colour, and then the glass clears
const body = `uniform vec3 u_one,u_two,u_three,u_pale,u_metal; uniform float u_far,u_cell,u_lead,u_disc,u_frost,u_streak,u_sun,u_flash,u_deep,u_edge;
// how far to the nearest lead, and which way
float e; vec2 en; void lead(float d,vec2 n){ if(abs(d)<e){ e=abs(d); en=n*sign(d); } }
void main(){ vec2 p=start(),q=(p-O)/u_cell; float r=max(length(q),1e-4),a=atan(q.x,q.y)+PI; vec2 er=q/r,et=vec2(er.y,-er.x); e=9.; en=vec2(0.,1.);
  // a hub, then rounds of kites cut by straight leads, with a narrow border of small panes between two rounds
  float kind=0.,row=0.,col=0.,rc=0.,ac=0.,N=12.,lo=.12,hi=.54,rows=2.; if(r>=.60){ N=24.; lo=.60; hi=1.26; rows=3.; } if(r>=1.32){ N=36.; lo=1.32; hi=99.; rows=0.; }
  bool rim=(r>=.54&&r<.60)||(r>=1.26&&r<1.32);
  if(r<.12){ float s=(a/TAU)*6.; col=mod(floor(s),6.); float f=(fract(s)-.5)*TAU/6.; lead((PI/6.-abs(f))*r,et*(f<0.?1.:-1.)); lead(.12-r,-er); ac=(floor(s)+.5)/6.*TAU; rc=.07; kind=3.; }
  else if(rim){ float b0=r<1.?.54:1.26,M=r<1.?36.:72.; float s=a/TAU*M; col=mod(floor(s),M); float f=(fract(s)-.5)*TAU/M; lead((PI/M-abs(f))*r,et*(f<0.?1.:-1.)); lead(r-b0,er); lead(b0+.06-r,-er); ac=(floor(s)+.5)/M*TAU; rc=b0+.03; kind=2.; row=r<1.?50.:51.; }
  else { float hr=rows>0.?(hi-lo)/rows:.34,U=a/TAU*N,V=(r-lo)/hr,s1=U+V,s2=U-V; float g=length(vec2(N/(TAU*r),1./hr)); vec2 n1=normalize(et*N/(TAU*r)+er/hr),n2=normalize(et*N/(TAU*r)-er/hr); float d1=fract(s1+.5)-.5,d2=fract(s2+.5)-.5; lead(d1/g,n1); lead(d2/g,n2); lead(r-lo,er); if(rows>0.) lead(hi-r,-er);
    float f1=floor(s1),f2=floor(s2); row=f1-f2; col=mod(f1+f2,2.*N); ac=(f1+f2+1.)*.5/N*TAU; rc=lo+(f1-f2)*.5*hr; if(rc<lo+.01) rc=lo+hr*.25; if(rows>0.&&rc>hi-.01) rc=hi-hr*.25; kind=1.; row+=N*3.;
    // a small round jewel in the heart of some of the kites
    if(u_disc>.01&&mod(row,2.)>.5&&r<1.32){ vec2 m=q+rc*vec2(sin(ac),cos(ac)); float R=min(hr,TAU*rc/N)*.20*u_disc,d=length(m)-R; lead(d,m/max(length(m),1e-4)); if(d<0.){ kind=4.; col+=200.; } } }
  e*=u_cell; vec2 id=vec2(row,col),mid=O-rc*u_cell*vec2(sin(ac),cos(ac)); float h=hash(id+2.),h3=hash(id+5.); float r1=length(p-O)/u_far; rc=length(mid-O)/u_far;
  float drawn=ss(0.,.04,t*1.95-.02-r1*.80),gone=ss(0.,.10,t-.67-r1*.235); float w=.0052*u_lead*drawn*(1.-gone); float px=2./u_size.y;
  // each pane does everything by itself, all of it at once: it takes its colour, the page turns behind it, and it clears
  float k=ss(0.,.10,t-.22-rc*.26-h3*.16); float cl=ss(0.,.085,t-.52-rc*.235-h*.10); float tint=ss(0.,.085,t-.10-rc*.26-h3*.12)*(1.-cl);
  // every pane was cut from another sheet: it leans a little, so the page jumps at the lead, and it has reams and seeds in it
  vec2 lean=(vec2(h,h3)-.5)*.022; vec2 wob=vec2(vn(p*vec2(7.,13.)+h*30.)-.5,vn(p*vec2(13.,7.)+h3*30.)-.5); vec2 at=p+(lean+wob*.016)*tint; float bl=1.1*u_frost*tint; vec2 uv=clamp(toP(at)/u_size,.001,.999); vec3 c=mix(textureLod(u_old,uv,bl).rgb,textureLod(u_new,uv,bl).rgb,k);
  float odd=mod(floor(row*.5+.5)+(kind==1.?floor(mod(col,8.)/4.):0.),2.); vec3 glass=kind>3.5?u_three:kind>2.5?mix(u_three,u_pale,mod(col,2.)):kind>1.5?mix(u_three,u_pale,mod(col,2.)):mod(row,2.)<.5?mix(u_two,mix(u_two,u_pale,.45),step(.78,h)):mix(u_one,u_two*vec3(.55,1.35,.80),odd);
  vec2 dir=vec2(cos(h*TAU),sin(h*TAU)); float ream=vn(vec2(dot(p,dir)*4.+h*9.,dot(p,vec2(-dir.y,dir.x))*34.))*.6+vn(vec2(dot(p,dir)*11.,dot(p,vec2(-dir.y,dir.x))*90.+h*7.))*.4; float body=(.74+.52*h3)*(1.+(ream-.5)*.50*u_streak)*(1.+.9*dot(p-mid,dir));
  vec2 sg=p*26.,si=floor(sg),sh=hash2(si+h); float seed=length(fract(sg)-.25-.5*sh); body+=u_streak*step(.80,hash(si+3.))*(ss(.07,.03,seed)*.35-ss(.02,.0,abs(seed-.075))*.22);
  // the light is behind it, not on it: the glass lets its own colour through and stops the rest
  float l=dot(c,vec3(.3,.59,.11)); float sky=(.80+.55*u_sun*exp(-dot(p-vec2(-.45*asp,.8),p-vec2(-.45*asp,.8))*.50))*mix(.86,1.,ss(.0,.8,l)); vec3 pure=glass/max(max(glass.r,glass.g),glass.b); vec3 lit=mix(glass,pure*pure,.35)*body*sky*(.74+.42*l); lit+=pure*.10*sat(body-1.)*sky;
  float flash=exp(-pow((t-.20-rc*.26-h3*.12)*16.,2.)); lit*=1.+.60*u_flash*flash+.9*ss(0.,.5,cl); lit*=1.-.30*u_edge*exp(-e*75.); c=mix(c,lit,tint*u_deep);
  // lead is thin and flat with a dull light on one side
  c*=1.-.35*exp(-max(e-w,0.)*260.)*drawn*(1.-gone); float in1=ss(px*.8,-px*.8,e-w)*step(.0006,w); float up=sat(e/max(w,1e-4)); float lt=dot(en,normalize(vec2(-.5,.8))); vec3 pb=u_metal*(.42+.30*(1.-up))+vec3(.15,.16,.175)*(1.-ss(.1,.5,l))*(1.-tint)+vec3(.42,.45,.50)*pow(sat(up*lt),2.)*.55; c=mix(c,pb,in1);
  o=vec4(c,1.); }`;

export default define({
  id: "stained-glass",
  name: "Stained Glass",
  line: "A rose window leads itself over the page, its panes light up one by one, and then clear one by one.",
  seconds: 2.6,
  moments: [[0, "Draws itself"], [0.22, "Lights up"], [0.62, "Clears"]],
  controls: {
    one: { group: "Colours", label: "First glass", hint: "The colour of one part of the panes.", at: 0.45, type: "color", value: "#c2183c" },
    two: { group: "Colours", label: "Second glass", hint: "The colour of the panes beside those.", at: 0.45, type: "color", value: "#1450b8" },
    three: { group: "Colours", label: "Third glass", hint: "The colour of the jewels and the middle.", at: 0.45, type: "color", value: "#ffb52e" },
    pale: { group: "Colours", label: "Pale glass", hint: "The colour of the lightest panes.", at: 0.45, type: "color", value: "#f5e6c7" },
    deep: { group: "Colours", label: "Strength", hint: "How strongly the glass colours your page.", at: 0.5, ends: ["A tint", "Full colour"], unit: "%", min: 0.2, max: 1, step: 0.05, value: 1 },
    size: { group: "Window", label: "Pane size", hint: "How big the panes are.", at: 0.45, ends: ["Many small ones", "A few big ones"], min: 0.5, max: 2, step: 0.05, value: 1, unit: "×" },
    disc: { group: "Window", label: "Round panes", hint: "How big the circles inside the panes are.", at: 0.48, near: 1.4, ends: ["None", "Large"], min: 0, max: 1.3, step: 0.05, value: 1, unit: "×" },
    lead: { group: "Window", label: "Lead width", hint: "How thick the metal between the panes is.", at: 0.45, near: 1.6, ends: ["Thin", "Heavy"], min: 0.5, max: 2, step: 0.05, value: 1, unit: "×" },
    metal: { group: "Window", label: "Lead colour", hint: "The colour of that metal.", at: 0.45, near: 2.4, type: "color", value: "#2b2d30" },
    frost: { group: "Old glass", label: "Frosted", hint: "How blurred your page is behind the glass.", at: 0.52, near: 1.4, ends: ["Clear", "Milky"], min: 0, max: 2.2, step: 0.05, value: 1 },
    streak: { group: "Old glass", label: "Streaks", hint: "The lighter and darker lines in the glass.", at: 0.48, near: 1.8, ends: ["None", "Strong"], min: 0, max: 3, step: 0.05, value: 1 },
    edge: { group: "Old glass", label: "Dark edges", hint: "How much each pane darkens towards the lead.", at: 0.48, near: 1.6, ends: ["Even", "Dark"], min: 0, max: 2, step: 0.05, value: 1 },
    sun: { group: "Light", label: "Sunlight", hint: "How strongly the sun shines through one side.", at: 0.5, ends: ["Overcast", "Bright sun"], min: 0, max: 2.5, step: 0.05, value: 1 },
    flash: { group: "Light", label: "Lighting up", hint: "How brightly each pane flares when it gets its colour.", at: 0.44, ends: ["Quietly", "A flash"], min: 0, max: 3, step: 0.05, value: 1 },
  },
  make: (gl) => painted(gl, body),
  scene: ({ tools, full, opts, reach, h }) => (t, sec, base) => {
    tools({ ...base, u_one: hex(opts.one), u_two: hex(opts.two), u_three: hex(opts.three), u_cell: opts.size, u_lead: opts.lead, u_pale: hex(opts.pale), u_metal: hex(opts.metal), u_disc: opts.disc, u_frost: opts.frost, u_streak: opts.streak, u_sun: opts.sun, u_flash: opts.flash, u_deep: opts.deep, u_edge: opts.edge, u_far: (reach / h) * 2 + 0.12 });
    full.draw();
    return { bloom: 0.25 };
  },
});
