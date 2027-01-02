import { hex, painted, sat, ss } from "../core/gl.js";
import { define } from "../core/show.js";

// a lens set down on the page. it opens, and the other theme is what it sees. every blade lies over the next one and under the last, all the way round, so there is no top blade
const body = `uniform vec3 u_metal; uniform float u_far,u_big,u_n,u_turn,u_shine,u_wide,u_edge,u_grain,u_barrel,u_shade;
void main(){ vec2 p=start(); float px=2./u_size.y; float come=sat(t/.26); come=come*(2.-come); float go=sat((t-.43)/.54); go=go*go*(1.6-.6*go);
  // first the closed lens lands, then the blades turn open inside a barrel that stands still, and only then do you go through it
  vec3 c=Next(p); vec2 q=p-O; float L=u_big*come*(1.+.06*sin(come*PI))*exp(log(max(u_far*1.22/u_big,1.))*go),turnk=ss(.24,.62,t); turnk=mix(turnk,turnk*turnk,.35); float r=L*(.86*turnk-.02*(1.-turnk)),R=L*1.55; float shut=1.-go;
  float spin=-u_turn*(turnk*1.9+come*.25); float last=-1.; vec2 n0=vec2(1.,0.); float d0=1.;
  { float a=(u_n-1.)/u_n*TAU+spin; n0=vec2(cos(a),sin(a)); d0=length(q+n0*(R-r))-R; }
  float open=1e3; vec3 steel=vec3(0.); float hit=0.;
  for(int i=0;i<12;i++){ if(float(i)>=u_n) break; float a=float(i)/u_n*TAU+spin; vec2 n=vec2(cos(a),sin(a)); float d=length(q+n*(R-r))-R; open=min(open,-d);
    // this is the blade you see here if it covers the spot and the one on top of it does not
    float on=ss(-px,px,d)*ss(px,-px,d0); if(on>0.){ vec2 e=vec2(-n.y,n.x); float along=dot(q,e),in2=max(d,0.);
      float grain=.5+u_grain*(vn(vec2(dot(q,n)*170./L,along*3./L+a*9.))*.6+vn(vec2(dot(q,n)*420./L,along*6./L))*.4-.5);
      float l=dot(n,normalize(vec2(-.5,.85))); vec3 m=u_metal*(.62+.38*l)*(.90+.20*grain);
      float glint=pow(sat(1.-abs((along*.50+in2*.25)/L+.25*l-.12)),7.); m+=vec3(.9,.95,1.)*glint*.26*u_shine*(.7+.5*grain);
      m+=vec3(1.)*exp(-in2*190./max(L,.6))*.50*u_shine*u_edge; m*=1.-.18*exp(-in2*9./L);
      m*=1.-.60*exp(-max(-d0,0.)*11./L)-.25*exp(-max(-d0,0.)*60./L);
      steel+=m*on; hit+=on; }
    d0=d; }
  // the page sits a little below the blades and falls into shade as they close
  float s=max(open,0.); c*=1.-.50*u_shade*exp(-s*9./L)*ss(0.,.12,shut);
  float cover=ss(px,-px,open); c=mix(c,steel/max(hit,.001),cover);
  // the barrel round the blades, and its shade on the page it lies on
  float l0=length(q),out_=L,ring=.13*u_barrel*L,d1=l0-out_; vec3 old=Was(p); float sh=length(q-vec2(.03,-.08)*L)-out_-ring; old*=1.-.46*u_shade*exp(-max(sh,0.)*6./max(L,.05))*ss(0.,.1,t); c=mix(c,old,ss(-px,px,d1)); float b=abs(d1-ring*.5)-ring*.5; float k=sat(d1/max(ring,1e-4)); vec2 dir=q/max(l0,1e-4); float li=dot(dir*(k*2.-1.),normalize(vec2(-.5,.85))); float turned=.9+.1*sin(k*40.); turned*=1.-.35*ss(.30,.36,k)*ss(.72,.66,k)*ss(-.1,.5,sin(atan(q.y,q.x)*60.)); vec3 m=u_metal*(.55+.75*max(li,0.))*turned+vec3(.9,.95,1.)*pow(max(li,0.),7.)*.55*u_shine+vec3(.5)*pow(sat(abs(dot(dir,normalize(vec2(-.35,.94))))),40.)*.5*u_shine*(1.-abs(k*2.-1.)); c=mix(c,m,ss(px,-px,b)*step(.002,ring)); o=vec4(c,1.); }`;

export default define({
  id: "aperture",
  name: "Aperture",
  line: "A lens lands on the page and its blades open. What it sees is the other theme.",
  seconds: 2.2,
  moments: [[0, "Lands"], [0.28, "Opens"], [0.6, "Fills the page"]],
  controls: {
    metal: { group: "Blades", label: "Metal", hint: "The colour of the blades and the ring.", at: 0.42, type: "color", value: "#3a3d44" },
    blades: { group: "Blades", label: "Number of blades", hint: "How many blades close the hole.", at: 0.34, near: 1.6, eye: [0.8, 0.36], ends: ["5 blades", "12 blades"], unit: "blades", min: 5, max: 12, step: 1, value: 9 },
    turn: { group: "Blades", label: "Turn", hint: "How far the blades turn as they open.", at: 0.42, move: [0.25, 0.65], ends: ["They only slide", "They spin"], min: 0, max: 2, step: 0.05, value: 1 },
    shine: { group: "Metal", label: "Shine", hint: "How bright the light on the metal is.", at: 0.42, ends: ["Matt", "Polished"], min: 0, max: 2, step: 0.05, value: 1 },
    edge: { group: "Metal", label: "Bright edges", hint: "The thin line of light along each blade.", at: 0.42, near: 2.4, eye: [0.76, 0.38], ends: ["None", "Razor sharp"], min: 0, max: 3, step: 0.05, value: 1 },
    grain: { group: "Metal", label: "Brushed metal", hint: "The fine scratches in the blades.", at: 0.42, near: 3.4, eye: [0.66, 0.5], ends: ["Smooth", "Brushed"], min: 0, max: 5, step: 0.1, value: 1 },
    wide: { group: "Lens", label: "Lens size", hint: "How big the lens is when it lands.", at: 0.42, ends: ["Small", "Huge"], min: 0.5, max: 1.5, step: 0.05, value: 1 },
    barrel: { group: "Lens", label: "Outer ring", hint: "How thick the ring around the blades is.", at: 0.42, ends: ["None", "Thick"], min: 0, max: 3, step: 0.05, value: 1 },
    shade: { group: "Lens", label: "Shadow", hint: "The shadow the lens throws on your page.", at: 0.42, ends: ["None", "Deep"], min: 0, max: 1.8, step: 0.05, value: 1 },
  },
  make: (gl) => painted(gl, body),
  scene: ({ tools, full, opts, w, h, ox, oy }) => (t, sec, base) => {
    // it lands where you pressed and slides in until all of it is on the page
    const big = Math.min(0.66 * opts.wide, (w / h) * 0.8);
    const room = Math.min((big * 1.16 * h) / 2, w / 2, h / 2);
    const to = [sat(ox, room, w - room), sat(oy, room, h - room)];
    const e = ss(0, 0.36, t);
    const at = [ox + (to[0] - ox) * e, oy + (to[1] - oy) * e];
    const far = Math.hypot(Math.max(to[0], w - to[0]), Math.max(to[1], h - to[1]));
    tools({ ...base, u_o: at, u_big: big, u_metal: hex(opts.metal), u_n: opts.blades, u_turn: opts.turn, u_shine: opts.shine, u_wide: opts.wide, u_edge: opts.edge, u_grain: opts.grain, u_barrel: opts.barrel, u_shade: opts.shade, u_far: (far / h) * 2 });
    full.draw();
  },
});
