import { hex, painted } from "../core/gl.js";
import { define } from "../core/show.js";

// a rose window with the page in it. lead runs out from the button, every pane takes its colour, and then the glass clears
const body = `uniform vec3 u_one,u_two,u_three,u_pale,u_metal; uniform float u_far,u_cell,u_lead,u_disc,u_frost,u_streak,u_sun,u_flash,u_deep,u_edge;
// how far to the nearest lead, and which way
float e; vec2 en; void lead(float d,vec2 n){ if(abs(d)<e){ e=abs(d); en=n*sign(d); } }
// one round of the window: n panes between two rows of pointed arches
float arch(float a,float n){ float k=abs(fract(a/TAU*n)-.5)*2.; return 1.-k*k; }
void main(){ vec2 p=start(),q=p*1.0/u_cell; float r0=length(q),a=atan(q.x,q.y)+PI; vec2 er=q/max(r0,1e-4),et=vec2(er.y,-er.x); e=9.; en=vec2(0.,1.);
  float c0=0.,c1=.15,lo=0.,hi=0.,n=1.,ring=0.,b0=0.,b1=.15; 
  for(int i=0;i<9;i++){ float N=i==0?12.:i<3?12.:24.,L=i==0?.15:i==1?.46:i==2?.84:.84+float(i-2)*.40,H=i==0?.46:i==1?.84:.84+float(i-1)*.40,tw=mod(float(i),2.)*.5*TAU/N; float pn=i==0?0.:(i-1<1?12.:i-1<3?12.:24.); 
    float A=i==0?L:L*(1.+.17*arch(a+mod(float(i-1),2.)*.5*TAU/pn,pn)*(.46/L+.25)),B=H*(1.+.17*arch(a+tw,N)*(.46/H+.25)); lead((r0-B)*.93,er); if(i==0) lead(r0-L,er); if(r0>A&&r0<=B){ ring=float(i)+1.; n=N; b0=A; b1=B; float f=(fract((a+tw)/TAU*N)-.5)*TAU/N; float side=(PI/N-abs(f))*r0; lead(f<0.?side:-side,et); hi=mod(floor((a+tw)/TAU*N),N); c0=L; c1=H*(1.+.17*(.46/H+.25)); lo=f; } }
  vec2 id=vec2(ring,ring<.5?0.:hi); float ca=ring<.5?0.:a-lo,cr=ring<.5?0.:(c0+c1)*.5; vec2 mid0=-vec2(sin(ca),cos(ca))*cr; float round_=ring<.5?0.:u_disc*min((c1-c0)*.27,cr*PI/n*.62); 
  // every other pane holds a roundel
  float inner=0.; if(mod(ring+id.y,2.)<.5&&ring>.5&&u_disc>.01){ vec2 m=q-mid0; float d=length(m)-round_; lead(d,m/max(length(m),1e-4)); if(d<0.){ inner=1.; id.y+=100.; } }
  e*=u_cell;
  vec2 mid=mid0*u_cell; float h=hash(id+2.),h3=hash(id+5.); float r=length(p-O)/u_far,rc=length(mid-O)/u_far;
  float drawn=ss(0.,.05,t*1.95-.02-r*.80-.05*h),gone=ss(0.,.10,t-.65-r*.235); float w=.0105*u_lead*drawn*(1.-gone); float px=2./u_size.y;
  float k=ss(0.,.12,t-.20-rc*.26-h3*.16); float cl=ss(0.,.13,t-.55-rc*.235-h*.07); float clear=ss(0.,.35,cl*1.35-(1.-sat(e/.11))); float tint=ss(0.,.10,t-.10-rc*.26-h3*.12)*(1.-clear);
  // old glass is never flat: it bends what is behind it and has seeds and streaks in it
  vec2 wob=vec2(vn(p*9.+h*30.)-.5,vn(p*9.+h*30.+7.)-.5); vec2 at=p+wob*.030*tint; float bl=2.6*u_frost*tint; vec2 uv=clamp(toP(at)/u_size,.001,.999); vec3 c=mix(textureLod(u_old,uv,bl).rgb,textureLod(u_new,uv,bl).rgb,k);
  float turn=mod(ring+mod(id.y,100.),2.); vec3 glass=ring<.5?u_three:inner>.5?(mod(ring,2.)<.5?u_three:u_pale):mod(ring,3.)<.5?mix(u_one,u_two,turn):mod(ring,3.)<1.5?mix(u_two,u_one,turn):mix(u_two*vec3(.7,1.25,.95),u_two,turn); glass*=.82+.36*h; float streak=1.+(.56*vn(vec2(dot(p,vec2(.8,.6))*5.+h*9.,dot(p,vec2(-.6,.8))*22.))-.28)*u_streak; float sun=.66+.62*u_sun*exp(-dot(p-vec2(-.5*asp,.7),p-vec2(-.5*asp,.7))*.55);
  float l=dot(c,vec3(.3,.59,.11)); vec3 lit=glass*(.30+.95*l)*streak*sun; lit+=glass*glass*.34*sun*streak; float flash=exp(-pow((t-.25-rc*.26-h3*.16)*13.,2.)); lit*=1.+.75*u_flash*flash+1.1*cl*(1.-clear); lit*=1.-.40*u_edge*(1.-ss(0.,.09,e)); c=mix(c,lit,tint*.93*u_deep);
  // lead is a round bar: bright on the side of the light, and it shades the glass beside it
  c*=1.-.45*exp(-max(e-w,0.)*60.)*drawn*(1.-gone); float in1=ss(px,-px,e-w)*step(.0008,w); float up=sat(e/max(w,1e-4)); float lt=dot(en,normalize(vec2(-.5,.8))); vec3 pb=u_metal*(.62+.55*sqrt(1.-up*up))+vec3(.55,.58,.64)*pow(sat(up*lt),3.)*.75; c=mix(c,pb,in1);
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
    three: { group: "Colours", label: "Third glass", hint: "The colour of the middle and half of the round panes.", at: 0.45, type: "color", value: "#ffb52e" },
    pale: { group: "Colours", label: "Pale glass", hint: "The colour of the other round panes.", at: 0.45, type: "color", value: "#f5e6c7" },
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
