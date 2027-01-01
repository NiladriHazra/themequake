import { hex, painted } from "../core/gl.js";
import { define } from "../core/show.js";

// a lens set down on the page. it opens, and the other theme is what it sees. every blade lies over the next one and under the last, all the way round, so there is no top blade
const body = `uniform vec3 u_metal; uniform float u_far,u_n,u_turn,u_shine,u_wide;
void main(){ vec2 p=start(); float px=2./u_size.y; float come=sat(t/.30); come=come*(2.-come); float go=sat((t-.015)/.985); go=pow(go,1.75); float shut=1.-go; float wide=(.16+.50*ss(0.,.45,go))*u_wide;
  vec3 c=Next(p); vec2 q=p-O; float r=u_far*1.04*go-.012*shut,R=u_far*3.;
  float spin=u_turn*(go*1.5-come*.35); float last=-1.; vec2 n0=vec2(1.,0.); float d0=1.;
  { float a=(u_n-1.)/u_n*TAU+spin; n0=vec2(cos(a),sin(a)); d0=length(q+n0*(R-r))-R; }
  float open=1e3; vec3 steel=vec3(0.); float hit=0.;
  for(int i=0;i<12;i++){ if(float(i)>=u_n) break; float a=float(i)/u_n*TAU+spin; vec2 n=vec2(cos(a),sin(a)); float d=length(q+n*(R-r))-R; open=min(open,-d);
    // this is the blade you see here if it covers the spot and the one on top of it does not
    float on=ss(-px,px,d)*ss(px,-px,d0); if(on>0.){ vec2 e=vec2(-n.y,n.x); float along=dot(q,e),in2=max(d,0.);
      float grain=vn(vec2(dot(q,n)*260.,along*5.+a*9.))*.6+vn(vec2(dot(q,n)*700.,along*9.))*.4;
      float l=dot(n,normalize(vec2(-.5,.85))); vec3 m=u_metal*(.62+.38*l)*(.90+.20*grain);
      float glint=pow(sat(1.-abs(along*.55+.25*l-.12+in2*.25)),7.); m+=vec3(.9,.95,1.)*glint*.26*u_shine*(.7+.5*grain);
      m+=vec3(1.)*exp(-in2*210.)*.34*u_shine; m*=1.-.25*exp(-in2*14.);
      m*=1.-.62*exp(-max(-d0,0.)*16.)-.22*exp(-max(-d0,0.)*90.);
      steel+=m*on; hit+=on; }
    d0=d; }
  // the page sits a little below the blades and falls into shade as they close
  float s=max(open,0.); c*=1.-.50*exp(-s*9.)*ss(0.,.12,shut);
  float cover=ss(px,-px,open); c=mix(c,steel/max(hit,.001),cover);
  // the barrel round the blades, and its shade on the page it lies on
  float l0=length(q),out_=r+wide*come,ring=.055*u_wide*come*(.6+.8*go),d1=l0-out_; vec3 old=Was(p); float sh=length(q-vec2(.02,-.05)*come*(.5+1.5*go))-out_-ring; old*=1.-.46*exp(-max(sh,0.)*9./(.45+1.5*go))*ss(0.,.1,t); c=mix(c,old,ss(-px,px,d1)); float b=abs(d1-ring*.5)-ring*.5; float k=sat(d1/max(ring,1e-4)); vec2 dir=q/max(l0,1e-4); float li=dot(dir*(k*2.-1.),normalize(vec2(-.5,.85))); float turned=.9+.1*sin(k*40.); vec3 m=u_metal*(.55+.75*max(li,0.))*turned+vec3(.9,.95,1.)*pow(max(li,0.),7.)*.55*u_shine+vec3(.5)*pow(sat(abs(dot(dir,normalize(vec2(-.35,.94))))),40.)*.5*u_shine*(1.-abs(k*2.-1.)); c=mix(c,m,ss(px,-px,b)*step(.002,ring)); o=vec4(c,1.); }`;

export default define({
  id: "aperture",
  name: "Aperture",
  line: "A lens lands on the page and its blades open. What it sees is the other theme.",
  seconds: 1.9,
  controls: {
    metal: { label: "Blades", type: "color", value: "#3a3d44" },
    blades: { label: "Number of blades", min: 5, max: 12, step: 1, value: 9 },
    turn: { label: "Turn", min: 0, max: 2, step: 0.05, value: 1 },
    wide: { label: "Lens", min: 0.5, max: 1.5, step: 0.05, value: 1 },
    shine: { label: "Shine", min: 0, max: 2, step: 0.05, value: 1 },
  },
  make: (gl) => painted(gl, body),
  scene: ({ tools, full, opts, reach, h }) => (t, sec, base) => {
    tools({ ...base, u_metal: hex(opts.metal), u_n: opts.blades, u_turn: opts.turn, u_shine: opts.shine, u_wide: opts.wide, u_far: (reach / h) * 2 + 0.12 });
    full.draw();
  },
});
