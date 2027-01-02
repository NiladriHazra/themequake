import { hex, painted } from "../core/gl.js";
import { define } from "../core/show.js";

// a safe dial cut out of the page. rings turn against each other, and as each one goes round the other theme opens across it from its inside edge
const body = `uniform vec3 u_metal; uniform float u_rings,u_turns,u_far,u_click,u_in,u_late,u_deep,u_lip,u_marks,u_shine,u_glow;
// the steel of the lips and grooves, turned on a lathe
vec3 steel(float r,vec2 n){ float g=vn(vec2(r*260.,3.))*.5+vn(vec2(r*90.,7.))*.5; float a=atan(n.y,n.x); float s=pow(abs(cos(a-.95)),10.)+.55*pow(abs(cos(a+.55)),18.); return u_metal*(.16+.62*s)*(.78+.44*g); }
// turns, runs a hair past the mark and drops back into it
float dial(float k){ k=sat(k); float e=k*k*k*(k*(6.*k-15.)+10.); return e+.010*u_click*sin(ss(.72,1.,k)*PI)*ss(.72,.86,k); }
void main(){ vec2 p=start(); vec2 d=p; float r=length(d),px=2./u_size.y; float w=length(vec2(asp,1.))/u_rings; float i=floor(r/w),f=r/w-i; float way=mod(i,2.)<.5?1.:-1.;
  // one ring after another, the outermost first, two or three moving at a time
  float nth=u_in>.5?min(i,u_rings-1.):u_rings-1.-i; float lag=nth/max(u_rings-1.,1.)*.50*u_late,turn1=.34+.50*(1.-u_late); float k=sat((t-.02-lag)/turn1); float e=dial(k); 
  // once a ring has clicked home, its edges sink back into the page, one ring after another
  float home=.02+lag+turn1; float live=ss(lag*.55,lag*.55+.10,t)*ss(min(home+.14,1.),home-.01,t);
  float a=way*e*TAU*u_turns; vec2 q=turn(a,d); vec2 at=e<=0.||e==1.?d:q; float off=max(abs(at.x)-asp,abs(at.y)-1.);
  // the change is a circle too, and it widens across the ring while the ring turns
  float go=(ss(.16,.80,k)*1.04-.02-f)*w; float ch=k<=0.?0.:k>=1.?1.:ss(-px,px,go);
  vec3 c=mix(Was(at),Next(at),ch); vec3 st=steel(r,normalize(d+1e-5)); // past the edge of the page the ring is made of the page's own paper, with the faint marks of the lathe
  vec3 own=mix(textureLod(u_old,vec2(.004,.5),3.).rgb,textureLod(u_new,vec2(.004,.5),3.).rgb,ch); own=own*(.90+.07*vn(vec2(r*240.,3.)))+st*.10; c=mix(c,own,ss(-px,px,off)*ss(0.,.03,k)*ss(1.,.97,k)); float away=ss(0.,.12,k)*ss(1.,.90,k); float ring=max(away,0.);
  // bevels: lit from the top left, and a groove between rings
  float l=dot(normalize(d+1e-5),normalize(vec2(-.6,.8))); float in1=f*w,out1=(1.-f)*w; float b=.016; float bev=exp(-in1/b)*-l+exp(-out1/b)*l; c+=bev*.30*u_deep*live*mix(vec3(1.),u_metal,.5);
  float groove=ss(.0045,.001,min(in1,out1)); c*=1.-min(.80*u_deep,1.)*groove*live; c*=1.-.26*u_deep*exp(-in1*16.)*live*step(.5,i);
  // each ring has a steel lip, thick enough to catch the light
  float ol=out1/u_lip; float lp=ss(.0165,.0145,ol)*ss(.0035,.0055,ol)*step(r,u_rings*w-w*.02); c=mix(c,st*1.15+.06,lp*live*.95);
  // the scale engraved along the outside of each ring
  float om=out1-.0165*(u_lip-1.); float n=floor(60.*(i+1.)/2.); float u=(atan(q.x,q.y)/TAU+.5)*n; float m=abs(fract(u)-.5)/n*TAU*r; float big=step(.5,mod(floor(u),5.))<.5?1.:0.; float tick=ss(px*1.1,0.,m-.0011)*ss(.0,.003,om-.020)*ss(.003,0.,om-.034-.018*big);
  c=mix(c,mix(u_metal,vec3(.1),step(.5,dot(c,vec3(.33)))),min(tick*.55*u_marks,1.)*live);
  float sheen=pow(sat(cos((atan(d.y,d.x)-1.1)*2.)*.5+.5),14.)+.5*pow(sat(cos((atan(d.y,d.x)+.5)*2.)*.5+.5),22.); c+=u_metal*sheen*.10*u_shine*live*(.4+.6*away);
  float cut=exp(-abs(go)*150.)*away*step(.001,f)*ss(.0,.1,k); c+=u_metal*cut*.45*u_glow; o=vec4(c,1.); }`;

export default define({
  id: "combination",
  name: "Combination",
  line: "The page turns in rings like a safe dial until every ring lines up.",
  seconds: 2.9,
  moments: [[0, "Starts to turn"], [0.3, "Every ring turns"], [0.74, "Lines up"]],
  controls: {
    rings: { group: "Dial", label: "Rings", hint: "How many rings the page is cut into.", at: 0.5, ends: ["3 rings", "9 rings"], unit: "rings", min: 3, max: 9, step: 1, value: 5 },
    turns: { group: "Dial", label: "Turns", hint: "How many times each ring goes round before it stops.", at: 0.5, move: [0.2, 0.7], ends: ["Once", "Three times"], unit: "turns", min: 1, max: 3, step: 1, value: 1 },
    order: { group: "Dial", label: "Starts with", hint: "Which ring moves first.", at: 0.3, type: "choice", choices: ["outside", "inside"], value: "outside" },
    late: { group: "Dial", label: "One by one", hint: "Whether the rings turn together or one after another.", at: 0.45, ends: ["All together", "One by one"], min: 0, max: 1.3, step: 0.05, value: 1 },
    click: { group: "Dial", label: "Click", hint: "How far a ring runs past its place before it drops back.", at: 0.7, near: 2.6, eye: [0.5, 0.5], move: [0.66, 0.78], ends: ["Stops dead", "Springs back"], min: 0, max: 4, step: 0.05, value: 1 },
    metal: { group: "Metal", label: "Colour", hint: "The colour of the metal edges and the light on them.", at: 0.5, near: 3.2, eye: [0.62, 0.4], type: "color", value: "#c9cdd6" },
    lip: { group: "Metal", label: "Edge width", hint: "How thick the metal edge of each ring is.", at: 0.5, near: 2, eye: [0.6, 0.35], ends: ["A wire", "A band"], min: 0.4, max: 3.5, step: 0.05, value: 1 },
    shine: { group: "Metal", label: "Shine", hint: "The light that lies across the rings while they turn.", at: 0.5, ends: ["Matt", "Polished"], min: 0, max: 5, step: 0.1, value: 1 },
    marks: { group: "Metal", label: "Scale", hint: "How clearly you see the little lines along each ring.", at: 0.5, near: 3.6, eye: [0.62, 0.38], ends: ["None", "Engraved"], min: 0, max: 1.8, step: 0.05, value: 1 },
    deep: { group: "Metal", label: "Depth", hint: "How deeply the rings are cut into the page.", at: 0.5, near: 1.8, eye: [0.6, 0.35], ends: ["Flat", "Deep"], min: 0, max: 3, step: 0.05, value: 1 },
    glow: { group: "Metal", label: "Bright circle", hint: "The circle of light where each ring changes to your new page.", at: 0.4, near: 2.2, eye: [0.72, 0.3], ends: ["None", "Glowing"], min: 0, max: 6, step: 0.1, value: 1 },
  },
  make: (gl) => painted(gl, body),
  scene: ({ tools, full, opts, reach, h }) => (t, sec, base) => {
    tools({ ...base, u_metal: hex(opts.metal), u_rings: opts.rings, u_turns: opts.turns, u_click: opts.click, u_in: opts.order === "inside" ? 1 : 0, u_late: opts.late, u_deep: opts.deep, u_lip: opts.lip, u_marks: opts.marks, u_shine: opts.shine, u_glow: opts.glow, u_far: (reach / h) * 2 + 0.12 });
    full.draw();
  },
});
