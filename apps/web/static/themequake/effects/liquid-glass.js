import { hex, painted } from "../core/gl.js";
import { define } from "../core/show.js";

// a drop of clear glass. it bends the page it lies on, sheds beads and drinks them again, while the other page wells up inside
const body = `uniform vec3 u_tint; uniform float u_bend,u_thick,u_wobble,u_beads,u_split,u_size0,u_bead,u_reach,u_shadow,u_pool,u_shine,u_line,u_drift; vec2 C;
float drop(vec2 p){ float g=ss(0.,.24,t),R=.40*u_size0*g*(1.+.08*sin(t*30.)*exp(-t*7.))+pow(max(t-.30,0.)/.64,2.1)*3.9; vec2 d=p-C; float a=atan(d.y,d.x),j=.10*sin(t*26.)*exp(-t*5.); float s=length(d*vec2(1.+j,1.-j))-R*(1.+u_wobble*(.045*sin(a*2.+T*2.6)+.030*sin(a*3.-T*3.3)));
  for(int i=0;i<7;i++){ float f=float(i); if(f>=u_beads) break; vec3 h=hash3(f+3.); float an=f/u_beads*TAU+h.x*.9+T*(.35+.3*h.y),q=(t-.08-.05*h.z)/.42; if(q<=0.||q>=1.) continue; float away=(.40+.30*h.y)*u_reach*sin(q*PI)+.10; float r=(.07+.075*h.z)*u_bead*ss(0.,.2,q)*(1.-ss(.75,1.,q)); s=smin(s,length(d-vec2(cos(an),sin(an))*away)-r,.17); } return s; }
float env(vec3 r){ vec2 q=abs(r.xy-vec2(-.42,.62))-vec2(.26,.12); float a=ss(.05,-.05,max(q.x,q.y)); q=abs(r.xy-vec2(.66,-.42))-vec2(.05,.34); return a*1.5+ss(.05,-.05,max(q.x,q.y))*.7; }
void main(){ vec2 p=start(); C=O*(1.-.55*u_drift*ss(.02,.5,t)); float s=drop(p),E=.0025,px=2./u_size.y; float live=1.-ss(.86,.97,t),here=ss(0.,.06,t);
  // the page under it: a soft shadow on one side, and the light the drop has gathered on the other
  vec3 c=Was(p); float sh=ss(.20,-.05,drop(p-vec2(.03,-.07))); c*=1.-.26*u_shadow*sh*sh*live*here; c+=(u_tint*.5+.1)*exp(-pow((drop(p-vec2(.045,-.085))+.03)*17.,2.))*.20*u_pool*live*here*step(0.,s);
  if(s<px){ vec2 g=vec2(drop(p+vec2(E,0))-drop(p-vec2(E,0)),drop(p+vec2(0,E))-drop(p-vec2(0,E))); g/=max(length(g),1e-5); float th=.24*u_thick,k=sat(-s/th),z=sqrt(max(1.-(1.-k)*(1.-k),0.)); vec3 n=normalize(vec3(g*(1.-k),z+.05));
    // clear glass: it bends the page it lies on. the other page wells up in the middle and pushes that bent rim outwards
    float well=ss(0.,.055,-s-mix(.34,.03,ss(.06,.62,t))*u_thick+.05*(vn(p*3.+T*.6)-.5)); vec2 off=-n.xy*pow(1.-k,1.3)*.46*u_bend*live; float ab=.11*u_split*pow(1.-k,1.2)*live; vec3 a,b; vec2 m=C+(p-C)*mix(.84,1.,ss(.3,.9,t)); for(int i=0;i<3;i++){ vec2 at=m+off*(1.+(float(i)-1.)*ab); a[i]=Was(at)[i]; b[i]=Next(at)[i]; } b=mix(a,b,well); b+=u_tint*well*(1.-well)*.5*live; // the other page is a second drop inside the first
    vec3 r=reflect(vec3(0,0,-1),n); float f=.03+.97*pow(1.-n.z,4.),low=dot(normalize(n.xy+1e-4),normalize(vec2(.55,-.8))),rim=pow(1.-k,3.);
    b=mix(b,b*u_tint,.7*live*(1.-k*k)); // only the curved rim is thick enough to have a tint. the flat middle is as clear as air, so nothing is left to change when the glass has gone
    b*=1.-.34*rim*ss(-.2,.8,-low)*live; // the near wall is a little deeper in tone
    b+=(u_tint*pow(sat(low),3.)*pow(1.-k,1.6)*ss(0.,.05,-s)*.55+env(r)*(1.-k*k)*.85*u_shine+f*.30*(.3+.7*sat(-low)))*live; // light gathers at the far wall, a window on the near one
    b+=vec3(1.)*exp(-abs(s+.007)*210.)*(.22+.75*pow(sat(-low),2.)+.55*pow(sat(low),2.))*u_line*live; c=mix(c,b,ss(px*.7,-px*.7,s)); }
  o=vec4(c,1.); }`;

export default define({
  id: "liquid-glass",
  name: "Liquid Glass",
  line: "A drop of clear glass lands on your page and bends it. The other theme wells up inside, and it takes the page.",
  seconds: 2.6,
  beats: [[0, 0], [0.3, 0.3], [1, 0.97]],
  moments: [[0, "A drop lands"], [0.18, "It sheds beads"], [0.45, "It drinks them"], [0.6, "It takes the page"]],
  controls: {
    tint: { group: "Glass", label: "Tint", hint: "The colour of the glass. You see it in the curved rim.", at: 0.44, near: 1.8, eye: [0.72, 0.35], type: "color", value: "#e9f3ff" },
    size: { group: "Glass", label: "Size", hint: "How big the drop is before it grows.", at: 0.4, ends: ["A small drop", "A big one"], min: 0.5, max: 1.6, step: 0.05, value: 1 },
    thick: { group: "Glass", label: "Thickness", hint: "How wide the curved rim of the glass is.", at: 0.56, near: 1.3, eye: [0.7, 0.45], ends: ["Flat", "Thick"], min: 0.3, max: 2.5, step: 0.05, value: 1 },
    bend: { group: "Glass", label: "Bend", hint: "How strongly the glass bends the page under it.", at: 0.58, near: 1.4, eye: [0.7, 0.45], ends: ["Not at all", "Strongly"], min: 0, max: 2.5, step: 0.05, value: 1 },
    split: { group: "Glass", label: "Rainbow", hint: "How far the colours come apart in the rim.", at: 0.6, near: 4, eye: [0.45, 0.55], ends: ["None", "Wide"], min: 0, max: 3, step: 0.05, value: 1 },
    wobble: { group: "Glass", label: "Wobble", hint: "How much the drop trembles.", at: 0.5, move: [0.4, 0.62], ends: ["Round", "Wobbly"], min: 0, max: 3, step: 0.05, value: 1 },
    beads: { group: "Beads", label: "Beads", hint: "How many small drops it sheds.", at: 0.36, near: 1.3, eye: [0.7, 0.27], unit: "beads", ends: ["None", "7 beads"], min: 0, max: 7, step: 1, value: 5 },
    bead: { group: "Beads", label: "Bead size", hint: "How big the small drops are.", at: 0.36, near: 1.6, eye: [0.74, 0.27], needs: { beads: 1 }, ends: ["Tiny", "Big"], min: 0.4, max: 1.8, step: 0.05, value: 1 },
    reach: { group: "Beads", label: "Reach", hint: "How far the small drops run before they come back.", at: 0.3, needs: { beads: 1 }, ends: ["Close by", "Far"], min: 0.4, max: 2, step: 0.05, value: 1 },
    shine: { group: "Light", label: "Reflections", hint: "The window you see mirrored in the glass.", at: 0.44, near: 2, eye: [0.7, 0.25], ends: ["None", "Bright"], min: 0, max: 2.5, step: 0.05, value: 1 },
    line: { group: "Light", label: "Bright rim", hint: "The thin line of light round the edge.", at: 0.38, near: 2.2, eye: [0.71, 0.32], ends: ["None", "Bright"], min: 0, max: 3, step: 0.05, value: 1 },
    pool: { group: "Light", label: "Light on the page", hint: "The light the drop gathers and throws on your page.", at: 0.36, near: 2.2, eye: [0.75, 0.4], ends: ["None", "Bright"], min: 0, max: 4, step: 0.05, value: 1 },
    shadow: { group: "Light", label: "Shadow", hint: "The soft shadow under the drop.", at: 0.36, near: 1.6, eye: [0.75, 0.35], ends: ["None", "Dark"], min: 0, max: 2.5, step: 0.05, value: 1 },
    drift: { group: "Path", label: "Moves in", hint: "How far the drop slides towards the middle before it takes the page.", at: 0.5, ends: ["Stays put", "To the middle"], min: 0, max: 1.8, step: 0.05, value: 1 },
  },
  make: (gl) => painted(gl, body),
  scene({ tools, full, opts }) {
    return (t, sec, base) => {
      tools({ ...base, u_tint: hex(opts.tint), u_bend: opts.bend, u_thick: opts.thick, u_wobble: opts.wobble, u_beads: Math.round(opts.beads), u_split: opts.split, u_size0: opts.size, u_bead: opts.bead, u_reach: opts.reach, u_shadow: opts.shadow, u_pool: opts.pool, u_shine: opts.shine, u_line: opts.line, u_drift: opts.drift });
      full.draw();
      return { bloom: 0.18 };
    };
  },
});
