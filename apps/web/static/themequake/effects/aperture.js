import { hex, painted } from "../core/gl.js";
import { define } from "../core/show.js";

// the blades of a lens. every blade lies over the next one and under the last, all the way round, so there is no top blade
const body = `uniform vec3 u_metal; uniform float u_far,u_n,u_turn,u_shine;
void main(){ vec2 p=start(); float px=2./u_size.y; float shut=1.-pow(1.-sat(t<.5?t/.47:(1.-t)/.47),2.3);
  vec3 c=t<.5?Was(p):Next(p); vec2 q=p-O; float r=u_far*1.04*(1.-shut)-.012*shut,R=u_far*3.;
  float spin=u_turn*(t<.5?shut:2.-shut)*.85; float last=-1.; vec2 n0=vec2(1.,0.); float d0=1.;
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
  float s=max(open,0.); c*=1.-.46*exp(-s*9.)*ss(0.,.12,shut); c*=1.-.35*shut*shut;
  float cover=ss(px,-px,open); c=mix(c,steel/max(hit,.001),cover); o=vec4(c,1.); }`;

export default define({
  id: "aperture",
  name: "Aperture",
  line: "Camera blades close over the page and open on the other one.",
  seconds: 1.6,
  controls: {
    metal: { label: "Blades", type: "color", value: "#3a3d44" },
    blades: { label: "Number of blades", min: 5, max: 12, step: 1, value: 9 },
    turn: { label: "Turn", min: 0, max: 2, step: 0.05, value: 1 },
    shine: { label: "Shine", min: 0, max: 2, step: 0.05, value: 1 },
  },
  make: (gl) => painted(gl, body),
  scene: ({ tools, full, opts, reach, h }) => (t, sec, base) => {
    tools({ ...base, u_metal: hex(opts.metal), u_n: opts.blades, u_turn: opts.turn, u_shine: opts.shine, u_far: (reach / h) * 2 + 0.12 });
    full.draw();
  },
});
