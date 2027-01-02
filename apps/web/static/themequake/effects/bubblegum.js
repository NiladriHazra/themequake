import { hex, painted, ss } from "../core/gl.js";
import { define } from "../core/show.js";

// one breath, a second breath, and pop. the gum snaps back to a ring that runs off the page
const body = `uniform vec3 u_gum; uniform float u_r,u_pop,u_wob,u_gloss,u_thin,u_strands,u_reach,u_shadow,u_lip,u_drops,u_drop,u_shade;
float pane(vec3 r,vec2 at,vec2 s,float w){ vec2 q=abs(r.xy-at)-s; return ss(w,-w,max(q.x,q.y)); }
// the bubble itself. thin gum: what is behind it shows, and it is already the other page
vec3 bubble(vec2 C,vec2 d,float R){ float k=sat(length(d)/max(R,1e-3)),z=sqrt(max(1.-k*k,0.)),f=pow(1.-z,1.7); vec3 n=vec3(d/max(R,1e-3),z),L=normalize(vec3(-.5,.65,.6)); vec3 b=Next(C+d*mix(.80,1.,max(k*k*k*k,ss(0.,.25,u_pop))));
  float op=mix(.97,mix(.30,.95,f),u_thin*ss(.1,.75,u_r)); vec3 g=u_gum*(.66+.44*max(dot(n,L),0.)+.20*f); g+=u_gum*.22*pow(1.-z,3.); g=mix(b*mix(vec3(1.),u_gum,.55),g,op); vec3 v=reflect(vec3(0.,0.,-1.),n);
  g+=(pane(v,vec2(-.52,.60),vec2(.20,.15),.05)*.72+pane(v,vec2(.72,-.45),vec2(.05,.26),.06)*.28)*u_gloss; return g*(1.-.20*u_shade*ss(.2,-1.,n.y)*(1.-f*.4)); }
void main(){ vec2 p=start(),C=O*(1.-ss(0.,.55,t)*.75),d=p-C; float px=1.5/u_size.y,r=length(d),a=atan(d.y,d.x); vec3 c=Was(p);
  float R=u_r*(1.+u_wob*(.022*sin(a*2.+T*9.)+.014*sin(a*3.-T*12.))*(1.-ss(0.,.3,u_pop)))*(1.+.10*ss(0.,.25,u_pop)),s=r-R; float sh=ss(.24,-.10,length(p-C-vec2(.03,-.09)*(.3+u_r))-R); c*=1.-.28*u_shadow*sh*ss(0.,.1,u_r)*(1.-ss(0.,.3,u_pop)); if(s<px) c=mix(c,bubble(C,d,R),ss(px,-px,s));
  if(u_pop>0.){ // it gives way near the window of light. the tear runs out through the skin, and the gum gathers in a fat wet lip round it
    vec2 q=d-vec2(-.34,.36)*u_r*(1.-ss(0.,.45,u_pop)); float qr=length(q); vec2 dir=q/max(qr,1e-3); float young=1.-u_pop,n1=vn(dir*2.3+7.)-.5,n2=vn(dir*6.+2.)-.5; float hole=(u_reach+.25)*u_pop*(1.+u_strands*(.34*n1+.16*n2)*young);
    float lob=sat(.35+1.3*n1+.9*n2),w=(.15*pow(young,1.1)+.022)*(.45+1.1*lob*u_strands)*u_lip*ss(0.,.05,u_pop); float in_=qr-hole,out_=in_-w; c*=1.-.24*u_shadow*exp(-max(out_,0.)*12.)*ss(-px,px,out_);
    vec3 b=Next(p); b*=1.-.22*exp(min(in_,0.)*11.)*young; // the lip: round, glossy, and a little see-through where it is thin
    float mid=sat(in_/max(w,1e-3)),x=mid*2.-1.,h=sqrt(max(1.-x*x,0.)); vec3 nn=normalize(vec3(dir*x+vec2(-dir.y,dir.x)*(vn(vec2(a*7.,1.))-.5)*.5,h+.12)),L=normalize(vec3(-.5,.65,.6)),v=reflect(vec3(0.,0.,-1.),nn); vec3 g=u_gum*(.60+.52*max(dot(nn,L),0.)+.22*pow(1.-nn.z,2.)); g=mix(b*mix(vec3(1.),u_gum,.6),g,mix(1.,.80,u_thin*h)); g+=(pane(v,vec2(-.50,.58),vec2(.26,.13),.07)*.75+ss(.93,.99,dot(v,L))*.5+.12*pow(1.-nn.z,3.))*u_gloss;
    c=mix(c,g,ss(px,-px,out_)); c=mix(c,b,ss(px,-px,in_));
    // drops of gum thrown ahead of it, round and wet
    for(int i=0;i<30;i++){ float f=float(i); if(f>=u_drops) break; vec3 e=hash3(f+9.); float an=f/u_drops*TAU+e.x*.5; vec2 u=vec2(cos(an),sin(an)); float go=u_r*.8+(1.-pow(1.-sat(u_pop*1.2),2.))*(.35+.8*e.y)*u_reach; float rr=(.012+.028*e.z*e.z)*u_drop*(1.-ss(.45,1.,u_pop))*ss(0.,.06,u_pop); vec2 m=d-u*go; m=vec2(dot(m,u)*.66,dot(m,vec2(-u.y,u.x))); float l=length(m)/max(rr,1e-4); if(l<1.2&&rr>.001){ vec2 y=(u*m.x+vec2(-u.y,u.x)*m.y)/rr; vec3 k=vec3(y,sqrt(max(1.-l*l,0.))); vec3 w3=u_gum*(.62+.5*max(dot(k,L),0.))+ss(.93,.98,dot(k,normalize(L+vec3(0.,0.,1.))))*.7*u_gloss; c=mix(c,w3,ss(1.,1.-px/rr,l)); } } }
  o=vec4(c,1.); }`;

export default define({
  id: "bubblegum",
  name: "Bubblegum",
  line: "A pink bubble swells out of the button, wobbles, and pops. Night was inside it.",
  seconds: 2.3,
  moments: [[0, "First breath"], [0.27, "Second breath"], [0.58, "Pop"], [0.8, "It snaps back"]],
  controls: {
    gum: { group: "Gum", label: "Gum colour", hint: "The colour of the gum.", at: 0.43, type: "color", value: "#ff6fae" },
    size: { group: "Gum", label: "Size", hint: "How big the bubble gets before it pops.", at: 0.52, ends: ["Small", "Huge"], min: 0.5, max: 1.4, step: 0.05, value: 1 },
    thin: { group: "Gum", label: "See-through", hint: "How well you see the new page through the gum when it is stretched thin.", at: 0.52, ends: ["Solid gum", "Thin skin"], min: 0, max: 1, step: 0.05, value: 1 },
    wobble: { group: "Breath", label: "Wobble", hint: "How much the bubble trembles, most of all just before the pop.", at: 0.55, move: [0.4, 0.57], ends: ["Steady", "Shaky"], min: 0, max: 2.5, step: 0.05, value: 1 },
    sip: { group: "Breath", label: "Between breaths", hint: "How much the bubble shrinks while it waits for the second breath.", at: 0.25, near: 1.5, eye: [0.8, 0.2], ends: ["Not at all", "A lot"], min: 0, max: 4, step: 0.05, value: 1 },
    pop: { group: "Breath", label: "Pops at", hint: "How long it holds before it gives way.", at: 0.7, ends: ["Early", "Late"], min: 0.42, max: 0.72, step: 0.01, value: 0.58 },
    strands: { group: "Pop", label: "Stretch", hint: "How uneven the torn edge is.", at: 0.77, ends: ["A clean ring", "Stringy"], min: 0, max: 2, step: 0.05, value: 1 },
    lip: { group: "Pop", label: "Edge", hint: "How fat the rolled up edge of gum is.", at: 0.78, ends: ["Thin", "Fat"], min: 0.3, max: 2.2, step: 0.05, value: 1 },
    drops: { group: "Pop", label: "Drops", hint: "How many drops of gum fly off.", at: 0.68, near: 1.6, eye: [0.38, 0.55], unit: "drops", ends: ["None", "30 drops"], min: 0, max: 30, step: 1, value: 14 },
    drop: { group: "Pop", label: "Drop size", hint: "How big those drops are.", at: 0.68, needs: { drops: 1 }, ends: ["Specks", "Blobs"], min: 0.4, max: 3, step: 0.05, value: 1 },
    gloss: { group: "Light", label: "Gloss", hint: "The light from the window on the gum.", at: 0.5, ends: ["Matt", "Wet"], min: 0, max: 2, step: 0.05, value: 1 },
    shade: { group: "Light", label: "Shading", hint: "How dark the gum gets on its lower side.", at: 0.57, near: 1.4, eye: [0.64, 0.7], ends: ["Flat", "Round"], min: 0, max: 3, step: 0.05, value: 1 },
    shadow: { group: "Light", label: "Shadow", hint: "The shadow of the bubble on your page.", at: 0.5, ends: ["None", "Dark"], min: 0, max: 2.5, step: 0.05, value: 1 },
  },
  make: (gl) => painted(gl, body),
  scene: ({ tools, full, opts, w, h, ox, oy }) => (t, sec, base) => {
    const POP = opts.pop; // the skin gives way slowly, then all at once
    // two breaths, with a little less air between them
    const r = (0.34 * ss(0, 0.2, t) - 0.045 * opts.sip * Math.sin(ss(0.2, 0.3, t) * Math.PI) + 0.7 * ss(0.26, POP - 0.02, t) + 0.05 * ss(POP - 0.08, POP, t)) * opts.size;
    const k = Math.max(0, (t - POP) / (1 - POP));
    tools({ ...base, u_gum: hex(opts.gum), u_r: r, u_pop: k > 0 ? 0.0001 + 0.35 * k + 0.65 * k ** 2.2 : 0, u_wob: opts.wobble * (0.5 + 2 * ss(POP - 0.08, POP, t)), u_thin: opts.thin, u_strands: opts.strands, u_gloss: opts.gloss, u_shadow: opts.shadow, u_lip: opts.lip, u_drops: Math.round(opts.drops), u_drop: opts.drop, u_shade: opts.shade, u_reach: (Math.hypot(w / 2 + Math.abs(ox - w / 2) * 0.25, h / 2 + Math.abs(oy - h / 2) * 0.25) / h) * 2 * 1.06 + 0.05 });
    full.draw();
    return { bloom: 0.14 };
  },
});
