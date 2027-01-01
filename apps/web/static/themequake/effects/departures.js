import { hex, painted } from "../core/gl.js";
import { define } from "../core/show.js";

const F = `uniform float u_rows,u_flaps,u_wave,u_wrong,u_gap,u_reach; uniform vec3 u_accent;
vec2 cell; vec2 N;
// what is printed on card number n of this cell: the old page, bits of page that belong somewhere else, then the new one
vec3 card(vec2 id,vec2 uv,float n,float total){ vec2 at=(id+uv)*cell; if(n<.5) return was(at); if(n>total-.5) return next(at); float h=hash(id+n*7.7);
  vec2 other=floor(vec2(hash(id+n*3.1),hash(id*1.3+n*5.3))*N); if(h<.07) return u_accent*(.85+.15*hash(id+n)); if(h<u_wrong*.7+.07){ vec2 q=(other+uv)*cell; return n<total*.5?was(q):next(q); } return n<total*.5?was(at):next(at); }
void main(){ t=u_t; T=u_sec; vec2 px=v_uv*u_size; float rows=floor(u_rows); float hgt=u_size.y/rows; float cols=max(1.,floor(u_size.x/(hgt*.72)+.5)); cell=vec2(u_size.x/cols,hgt); N=vec2(cols,rows);
  vec2 id=floor(px/cell),uv=fract(px/cell); vec2 mid=(id+.5)*cell; float far=u_reach; float dist=length(mid-u_o)/far; float h=hash(id+31.);
  float total=max(1.,floor(u_flaps*(.55+.7*h)+.5)); float begin=dist*.46*u_wave+h*.07+.03; float span=.40-.0*h; float k=sat((t-begin)/span); k=1.-pow(1.-k,1.7); float f=k*total; float n=min(floor(f),total); float a=fract(f); if(n>=total) a=0.;
  float lively=step(.0001,k)*step(k,.9999); a=a*a*(1.+.0*a); a=sat(a); float y=uv.y; // 0 top, 1 bottom
  float up=step(y,.5); vec3 c; float ang=a*PI; float ca=cos(ang); float z=sin(ang);
  // still cards: the next one on top already, this one below until it is covered
  c=up>.5?card(id,uv,min(n+(a>0.?1.:0.),total),total):card(id,uv,n,total);
  if(a>0.){ if(up>.5) c*=1.-.55*(1.-a)*ss(.5,0.,.5-y); else c*=1.-.45*z*ss(1.,.5,y);
    // the falling card, with a little perspective
    float grow=1.+.16*z; float ux=(uv.x-.5)/grow+.5;
    if(ca>0.&&up>.5){ float yy=(.5-y)/max(ca*grow,.001); if(yy<.5&&ux>0.&&ux<1.){ c=card(id,vec2(ux,.5-yy),n,total)*(1.-.50*z)+.05*z; c+=.10*ss(.03,.0,.5-yy)*z; } }
    if(ca<=0.&&up<.5){ float yy=(y-.5)/max(-ca*grow,.001); if(yy<.5&&ux>0.&&ux<1.){ c=card(id,vec2(ux,.5+yy),n+1.,total)*(1.-.34*z)+.12*z; } } }
  // the machine: a hinge line, side gaps and pins, gone from each cell as its last card lands
  float on=ss(begin-.045,begin,t)*(1.-ss(begin+span*.86,begin+span+.04,t)); vec2 e=min(uv,1.-uv)*cell; float gp=u_gap*u_unit*1.7; float edge=min(e.x,e.y); vec3 rail=mix(vec3(.05),vec3(.10,.10,.11),v_uv.y);
  c=mix(c,rail,ss(gp+.6,gp-.4,edge)*on); float hinge=abs(uv.y-.5)*cell.y; c*=1.-.72*ss(1.1*u_unit+.5,.3,hinge)*on; c*=1.-.10*on*ss(.5,1.,uv.y); c+=.045*on*ss(.5,.46,uv.y)*ss(.30,.5,uv.y);
  vec2 pin=vec2(e.x-gp*1.2,hinge); float pd=length(pin*vec2(.8,.45))-2.0*u_unit; c=mix(c,vec3(.30,.30,.31)+.3*ss(1.,-1.,uv.y*4.-2.),ss(.7,-.7,pd)*on);
  o=vec4(c,1.); }`;

export default define({
  id: "departures",
  name: "Departures",
  line: "An old airport board clatters through every wrong page to find the right one.",
  seconds: 2.7,
  beats: [[0, 0.02], [0.5, 0.45], [1, 0.9]],
  controls: {
    rows: { label: "Rows", min: 5, max: 32, step: 1, value: 14 },
    flaps: { label: "Flaps", min: 1, max: 14, step: 1, value: 7 },
    wave: { label: "Spread", min: 0, max: 1, step: 0.05, value: 1 },
    wrong: { label: "Confusion", min: 0, max: 1, step: 0.05, value: 0.7 },
    gap: { label: "Gap", min: 0, max: 2.5, step: 0.05, value: 0.8 },
    accent: { label: "Odd card", type: "color", value: "#ffc400" },
  },
  make: (gl) => ({ paint: painted(gl, F) }),
  scene: ({ tools, full, opts, reach }) => (t, sec, base) => {
    tools.paint({ ...base, u_rows: opts.rows, u_flaps: opts.flaps, u_wave: opts.wave, u_wrong: opts.wrong, u_gap: opts.gap, u_reach: reach, u_accent: hex(opts.accent) });
    full.draw();
  },
});
