import { hex, painted } from "../core/gl.js";
import { define } from "../core/show.js";

// a drop of clear glass with the other page inside it. it swells, sheds beads, drinks them again, and covers everything
const body = `uniform vec3 u_tint; uniform float u_bend,u_thick,u_wobble,u_beads,u_split;
float drop(vec2 p){ float g=ss(0.,.26,t),R=.36*g*(1.+.10*sin(t*34.)*exp(-t*7.))+pow(max(t-.44,0.)/.5,2.4)*3.9; vec2 d=p-O; float a=atan(d.y,d.x); float s=length(d*vec2(1.+.10*sin(t*26.)*exp(-t*5.),1.-.10*sin(t*26.)*exp(-t*5.)))-R*(1.+u_wobble*(.05*sin(a*3.+T*3.1)+.032*sin(a*5.-T*4.3)));
  for(int i=0;i<7;i++){ float f=float(i); if(f>=u_beads) break; vec3 h=hash3(f+3.); float an=f/u_beads*TAU+h.x*.9+T*(.35+.3*h.y),q=(t-.12-.05*h.z)/.5; float away=sin(sat(q)*PI)*(.62+.42*h.y)*mix(1.,.9,h.x); float r=(.055+.085*h.z)*ss(0.,.15,q)*(1.-ss(.9,1.,q))+pow(max(t-.5,0.)*2.,2.)*.9; s=smin(s,length(d-vec2(cos(an),sin(an))*away)-r,.17); } return s; }
float env(vec3 r){ vec2 q=abs(r.xy-vec2(-.42,.62))-vec2(.26,.12); float a=ss(.05,-.05,max(q.x,q.y)); q=abs(r.xy-vec2(.66,-.42))-vec2(.05,.34); return a*1.5+ss(.05,-.05,max(q.x,q.y))*.7; }
void main(){ vec2 p=start(); float s=drop(p),E=.0025; vec2 g=vec2(drop(p+vec2(E,0))-drop(p-vec2(E,0)),drop(p+vec2(0,E))-drop(p-vec2(0,E)))/(2.*E); g/=max(length(g),.001); float th=.17*u_thick,k=sat(-s/th),z=sqrt(max(1.-(1.-k)*(1.-k),0.)); vec3 n=normalize(vec3(g*(1.-k),z+.05));
  float live=1.-ss(.88,.97,t); float px=2./u_size.y; vec3 c=Was(p); float sh=ss(.20,-.05,drop(p-vec2(-.03,-.07)*-1.*-1.)); c*=1.-.30*sh*sh*live*ss(0.,.1,t); c+=vec3(1.)*exp(-max(s,0.)*26.)*.12*live*step(0.,s)*ss(0.,.1,t);
  vec2 off=-n.xy*pow(1.-k,1.6)*.40*u_bend*live; float ab=.16*u_split*pow(1.-k,1.2); vec3 b; for(int i=0;i<3;i++){ float q=1.+(float(i)-1.)*ab; b[i]=Next(O+(p-O)*mix(.86,1.,ss(.5,.95,t))*1.+off*q)[i]; } 
  float f=.03+.97*pow(1.-n.z,4.); vec3 r=reflect(vec3(0,0,-1),n); b=mix(b,b*u_tint,.6*(1.-k*.5)*live); b*=1.-.38*pow(1.-k,4.)*ss(-.3,.7,-n.y+.2)*live; b+=(env(r)*(1.-k*k)*.95+f*.55*(.4+.6*sat(n.y*.7-n.x*.5+.4)))*live; b+=pow(sat(dot(normalize(n.xy+1e-4),normalize(vec2(.55,-.8)))),6.)*pow(1.-k,2.2)*ss(0.,.04,-s)*.5*live*u_tint; b+=vec3(1.)*exp(-abs(s+.007)*230.)*(.35+.6*sat(dot(n.xy,vec2(-.5,.8))))*live;
  c=mix(c,b,ss(px*.7,-px*.7,s)); o=vec4(c,1.); }`;

export default define({
  id: "liquid-glass",
  name: "Liquid Glass",
  line: "A drop of clear glass with the other theme inside. It swells, beads up, and takes the page.",
  seconds: 2.6,
  beats: [[0, 0], [0.16, 0.14], [0.42, 0.44], [1, 0.97]],
  controls: {
    tint: { label: "Tint", type: "color", value: "#e9f3ff" },
    bend: { label: "Bend", min: 0, max: 2.5, step: 0.05, value: 1 },
    thick: { label: "Thickness", min: 0.3, max: 2.5, step: 0.05, value: 1 },
    wobble: { label: "Wobble", min: 0, max: 3, step: 0.05, value: 1 },
    beads: { label: "Beads", min: 0, max: 7, step: 1, value: 5 },
    split: { label: "Rainbow", min: 0, max: 3, step: 0.05, value: 1 },
  },
  make: (gl) => painted(gl, body),
  scene({ tools, full, opts }) {
    return (t, sec, base) => {
      tools({ ...base, u_tint: hex(opts.tint), u_bend: opts.bend, u_thick: opts.thick, u_wobble: opts.wobble, u_beads: Math.round(opts.beads), u_split: opts.split });
      full.draw();
      return { bloom: 0.18 };
    };
  },
});
