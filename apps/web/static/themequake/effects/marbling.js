import { hex, painted } from "../core/gl.js";
import { define } from "../core/show.js";

// marbled paper. the two themes lie on the water as bands with paint between them, and every stroke of the comb drags all of them along
const body = `uniform vec3 u_one,u_two,u_three; uniform float u_comb,u_paint,u_pull,u_swirl,u_strands,u_vein,u_late,u_gloss;
// one stroke: everything near a tooth is dragged the way it goes, less the further off it is
// the drag dies away in a round curve on both sides. no two teeth are quite as wide, as strong or as straight as each other
float teeth(float x,float gap,float along){ float u=x/gap; u+=.62*(vn(vec2(u*.55+7.,along*.55))-.5); return exp((-cos(u*TAU)-1.)*1.9)*(.80+.34*vn(vec2(u*.8+3.,along*.4+9.))); }
vec2 pull(vec2 p,float k){ float g=.56*u_comb; k*=u_pull; p.y+=sin(p.x*1.7+1.)*.16*k*u_swirl; p.x-=.26*k*u_swirl*(teeth(p.y+.03,g*.9,p.x)-.35); p.y+=.40*k*(teeth(p.x+g*.25,g*.94,p.y)-.35); p.y-=.36*k*(teeth(p.x-g*.25,g*1.04,p.y+5.)-.35); p.x+=.07*k*u_swirl*sin(p.y*7.+p.x*2.); return p; }
float soft(float a,float b,float x){ x=sat((x-a)/(b-a)); return x*x*x*(x*(x*6.-15.)+10.); }
void main(){ vec2 p=start(); 
  // the comb is drawn across the bath from the button's side, so every place has its own clock. the teeth run ahead of the gaps between them
  float side=O.x>0.?-1.:1.,along=(p.x*side+asp)/(2.*asp); float tooth=teeth(p.y+.03,.45*u_comb,0.)-.35; float lag=.50*u_late,m=sat((t*(1.+lag)-(along-.075*tooth*ss(.0,.2,t)*ss(1.,.8,t))*lag)); 
  float k=soft(.0,.50,m)*soft(1.,.50,m); vec2 q=pull(p,k); vec3 a=Was(q),b=Next(q);
  // strands across the bath: each opens from its own middle until they touch
  float n=2.1*u_strands,u=q.y*n+(vn(q*1.5+3.)*.82+vn(q*3.1+8.)*.18-.5)*1.15+.2*q.x; float d=abs(fract(u)-.5)*2.; float grow=soft(.16,.84,m)*1.5-.25; float w=fwidth(u)*2.+.004; float s=grow-d; vec3 c=mix(a,b,ss(-w,w,s));
  float live=ss(.05,.28,m)*ss(.95,.72,m)*u_paint; float id=floor(u); float h=hash(id+3.); float fat=(.13+.13*hash(id+8.))*(.45+1.2*vn(q*vec2(1.5,1.)+id*3.1));
  float v1=ss(w,-w,abs(s)-fat*live),v2=ss(w,-w,abs(s-.015)-fat*.56*live),v3=ss(w,-w,abs(s+.01)-fat*.20*u_vein*live)*min(u_vein,1.);
  vec3 p1=h<.34?u_one:h<.67?u_two:u_three,p2=h<.34?u_three:h<.67?u_one:u_two,p3=mix(vec3(.97,.94,.88),vec3(.07,.07,.09),step(.5,hash(id+5.)));
  c=mix(c,p1,v1*step(.01,live)); c=mix(c,p2,v2*step(.01,live)); c=mix(c,p3,v3*step(.01,live)); 
  // hair veins of pigment, drawn out between the strands. they come and go
  float hv=abs(fract(u*3.+1.5*(vn(q*2.1+9.)-.5))-.5)/(fwidth(u)*3.+1e-4); float hk=ss(.48,.62,vn(q*2.2+20.))*ss(.10,.30,m)*ss(.90,.70,m)*u_paint; c=mix(c,mix(p2,p3,.35),ss(1.3,.5,hv)*hk*min(.85*u_vein,1.)); 
  // small print melts into the nearest paint while the bath is moving
  float melt=ss(.45,.95,k)*u_paint; vec2 uvq=clamp(toP(q)/u_size,.001,.999); vec3 blur=mix(textureLod(u_old,uvq,4.).rgb,textureLod(u_new,uvq,4.).rgb,ss(-w,w,s)),fine=mix(a,b,ss(-w,w,s)); float bare=(1.-max(v1,max(v2,v3))*step(.01,live))*(1.-ss(1.3,.5,hv)*hk); c+=(blur-fine)*bare*melt*ss(.06,.22,distance(blur,fine));
  float gloss=vn(p*vec2(1.2,2.2)+vec2(T*.5,0.)); c*=1.+(gloss-.5)*.10*u_gloss*k; o=vec4(c,1.); }`;

export default define({
  id: "marbling",
  name: "Marbling",
  line: "A comb crosses the page, pulls it into marbled paper, and leaves the other theme behind it.",
  seconds: 2.8,
  moments: [[0, "Comb goes in"], [0.3, "Marbled"], [0.72, "Runs back"]],
  controls: {
    one: { group: "Paint", label: "First colour", hint: "One of the three paints on the water.", at: 0.5, type: "color", value: "#e4572e" },
    two: { group: "Paint", label: "Second colour", hint: "One of the three paints on the water.", at: 0.5, type: "color", value: "#1f4e79" },
    three: { group: "Paint", label: "Third colour", hint: "One of the three paints on the water.", at: 0.5, type: "color", value: "#e9c46a" },
    paint: { group: "Paint", label: "How much paint", hint: "How thick the paint lies between your two pages.", at: 0.5, ends: ["Only your page", "Full colour"], unit: "%", min: 0, max: 1, step: 0.05, value: 1 },
    strands: { group: "Paint", label: "Strands", hint: "How many bands of paint cross the page.", at: 0.5, ends: ["A few wide ones", "Many"], min: 0.4, max: 2.5, step: 0.05, value: 1, needs: { paint: 0.05 } },
    vein: { group: "Paint", label: "Fine veins", hint: "The thin light and dark lines inside the paint.", at: 0.5, near: 2.2, eye: [0.3, 0.5], ends: ["None", "Bold"], min: 0, max: 3, step: 0.05, value: 1, needs: { paint: 0.05 } },
    gloss: { group: "Paint", label: "Wet sheen", hint: "How much the wet surface shines.", at: 0.5, ends: ["Matt", "Wet"], min: 0, max: 6, step: 0.1, value: 1 },
    comb: { group: "Comb", label: "Gap between teeth", hint: "How far apart the teeth of the comb are.", at: 0.5, ends: ["Fine comb", "Wide rake"], min: 0.4, max: 2, step: 0.05, value: 1 },
    pull: { group: "Comb", label: "Length of strokes", hint: "How far the comb drags the paint and your page.", at: 0.5, ends: ["A nudge", "Long strokes"], min: 0.2, max: 2, step: 0.05, value: 1 },
    swirl: { group: "Comb", label: "Sway", hint: "How much the strokes wander from side to side.", at: 0.5, ends: ["Straight", "Swirling"], min: 0, max: 2.5, step: 0.05, value: 1 },
    late: { group: "Comb", label: "Crosses the page", hint: "Whether the comb moves across, or stirs everywhere at once.", at: 0.35, ends: ["All at once", "Side to side"], min: 0, max: 2.5, step: 0.05, value: 1 },
  },
  make: (gl) => painted(gl, body),
  scene: ({ tools, full, opts }) => (t, sec, base) => {
    tools({ ...base, u_one: hex(opts.one), u_two: hex(opts.two), u_three: hex(opts.three), u_comb: opts.comb, u_paint: opts.paint, u_pull: opts.pull, u_swirl: opts.swirl, u_strands: opts.strands, u_vein: opts.vein, u_late: opts.late, u_gloss: opts.gloss });
    full.draw();
  },
});
