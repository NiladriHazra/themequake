import { hex, painted, ss } from "../core/gl.js";
import { define } from "../core/show.js";

// one breath, a second breath, and pop. the gum snaps back to a ring that runs off the page
const body = `uniform vec3 u_gum; uniform float u_r,u_pop,u_wob,u_gloss,u_thin,u_strands,u_reach;
float pane(vec3 r,vec2 at,vec2 s,float w){ vec2 q=abs(r.xy-at)-s; return ss(w,-w,max(q.x,q.y)); }
void main(){ vec2 p=start(),C=O*(1.-ss(0.,.55,t)*.75),d=p-C; float px=1.5/u_size.y,r=length(d),a=atan(d.y,d.x); vec3 c=Was(p);
  if(u_pop<=0.){ float R=u_r*(1.+u_wob*(.022*sin(a*2.+T*9.)+.014*sin(a*3.-T*12.))); float s=r-R; float sh=ss(.24,-.10,length(p-C-vec2(.03,-.09)*(.3+u_r))-R); c*=1.-.28*sh*ss(0.,.1,u_r); float k=sat(r/max(R,1e-3)),z=sqrt(max(1.-k*k,0.)); vec3 n=vec3(d/max(R,1e-3),z); 
    // thin gum: what is behind it shows, and it is already the other page
    vec3 b=Next(C+d*mix(.80,1.,k*k*k*k)); float f=pow(1.-z,1.7); float op=mix(.97,mix(.34,.95,f),u_thin*ss(.1,.75,u_r)); vec3 L=normalize(vec3(-.5,.65,.6)); vec3 g=u_gum*(.66+.44*max(dot(n,L),0.)+.20*f); g+=u_gum*.22*pow(1.-z,3.); g=mix(b*mix(vec3(1.),u_gum,.55),g,op); vec3 v=reflect(vec3(0.,0.,-1.),n); 
    g+=(pane(v,vec2(-.52,.60),vec2(.20,.15),.05)*.72+pane(v,vec2(.72,-.45),vec2(.05,.26),.06)*.28)*u_gloss; g*=1.-.20*ss(.2,-1.,n.y)*(1.-f*.4); c=mix(c,g,ss(px,-px,s)); }
  else { // the hole runs out from where it gave way, and the gum is a fat rim round it
    float n=vn(vec2(a*2.5+3.,1.))*ss(0.,.5,PI-abs(a))+.5*(1.-ss(0.,.5,PI-abs(a))); float lob=sat(.15+1.1*pow(vn(vec2(cos(a),sin(a))*3.1+7.),1.6)+.35*(vn(vec2(cos(a),sin(a))*7.+2.)-.5)); float hole=u_reach*u_pop*(1.+.07*(n-.5))+.02; float w=(.13*pow(1.-u_pop,1.2)+.028)*(.45+1.5*lob*u_strands); float was_=u_r*(1.-.0*u_pop); float outer=max(hole+w,0.); 
    float in_=r-hole-.030*lob*u_strands*(1.-u_pop),out_=r-outer; float mid=(r-hole)/max(w,1e-3); 
    // the skin that has not snapped back yet
    float film=ss(px,-px,r-was_)*step(0.,in_)*(1.-ss(0.,.24,u_pop)); vec3 skin=u_gum*(.9+.2*(1.-r)); c*=1.-.26*exp(-max(out_,0.)*13.)*ss(-px,px,out_); c=mix(c,skin,film*.9);
    vec3 b=Next(p); b*=1.-.24*exp(min(in_,0.)*11.)*(1.-u_pop); float h=sat(1.-pow(abs(mid*2.-1.),2.)); vec2 dir=d/max(r,1e-3); vec3 nn=normalize(vec3(dir*(mid*2.-1.)*1.1,sqrt(h)+.25)); vec3 L=normalize(vec3(-.45,.7,.6)); vec3 g=u_gum*(.62+.50*max(dot(nn,L),0.)); vec3 v=reflect(vec3(0.,0.,-1.),nn); g+=(ss(.80,.97,dot(v,L))*.55+.10*pow(1.-nn.z,2.))*u_gloss; 
    c=mix(c,g,ss(px,-px,out_)); c=mix(c,b,ss(px,-px,in_)); 
    // flecks, ahead of the rim
    for(int i=0;i<14;i++){ float f=float(i); vec3 q=hash3(f+9.); float an=f/14.*TAU+q.x*.5; float go=(1.-pow(1.-sat(u_pop*1.25),2.))*(.45+.9*q.y)*u_reach*1.05+u_r*.7; float rr=(.012+.030*q.z*q.z)*(1.-ss(.45,1.,u_pop)); vec2 m=d-vec2(cos(an),sin(an))*go; m=vec2(dot(m,vec2(cos(an),sin(an))),dot(m,vec2(-sin(an),cos(an)))); float e=length(m*vec2(.62,1.))-rr; vec3 dot_=u_gum*(.85+.3*ss(-rr,rr,m.y)); c=mix(c,dot_,ss(px,-px,e)*step(.001,rr)*step(go,outer+.9)); } }
  o=vec4(c,1.); }`;

export default define({
  id: "bubblegum",
  name: "Bubblegum",
  line: "A pink bubble swells out of the button, wobbles, and pops. Night was inside it.",
  seconds: 2.3,
  controls: {
    gum: { label: "Gum", type: "color", value: "#ff6fae" },
    size: { label: "Size", min: 0.5, max: 1.4, step: 0.05, value: 1 },
    wobble: { label: "Wobble", min: 0, max: 2.5, step: 0.05, value: 1 },
    thin: { label: "See-through", min: 0, max: 1, step: 0.05, value: 1 },
    strands: { label: "Stretch", min: 0, max: 2, step: 0.05, value: 1 },
    gloss: { label: "Gloss", min: 0, max: 2, step: 0.05, value: 1 },
  },
  make: (gl) => painted(gl, body),
  scene: ({ tools, full, opts, w, h, ox, oy }) => (t, sec, base) => {
    const POP = 0.62;
    // two breaths, with a little less air between them
    const r = (0.34 * ss(0, 0.2, t) - 0.045 * Math.sin(ss(0.2, 0.3, t) * Math.PI) + 0.46 * ss(0.26, 0.56, t) + 0.05 * ss(0.54, POP, t)) * opts.size;
    const k = Math.max(0, (t - POP) / (1 - POP));
    tools({ ...base, u_gum: hex(opts.gum), u_r: r, u_pop: k > 0 ? 0.0001 + 1 - (1 - k) ** 1.5 : 0, u_wob: opts.wobble * (0.5 + 2 * ss(0.5, POP, t)), u_thin: opts.thin, u_strands: opts.strands, u_gloss: opts.gloss, u_reach: (Math.hypot(w / 2 + Math.abs(ox - w / 2) * 0.25, h / 2 + Math.abs(oy - h / 2) * 0.25) / h) * 2 * 1.06 + 0.05 });
    full.draw();
    return { bloom: 0.14 };
  },
});
