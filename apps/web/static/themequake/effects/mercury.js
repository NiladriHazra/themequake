import { hex, painted } from "../core/gl.js";
import { define } from "../core/show.js";

// liquid metal. a pool runs out of the button in fat fingers, then opens from the middle and pulls itself off the page in beads
const body = `uniform vec3 u_metal; uniform float u_far,u_beads,u_thick,u_ripple,u_flow,u_mirror,u_lights,u_shade,u_fingers,u_goo,u_drop;
float ease(float k){ k=sat(k); return k*k*(3.-2.*k); }
float pool(vec2 p,float g,float seed,float big){ vec2 d=p-O; float s=length(d)-u_far*g*(.80+.20*g)-.004; 
  for(int i=0;i<18;i++){ if(float(i)>=u_fingers) break; vec3 h=hash3(float(i)*5.3+seed); float a=(float(i)+h.x*.8)/u_fingers*TAU; float r=u_far*g*(.86+.34*h.y)+big*.25*g; vec2 c=O+vec2(cos(a),sin(a))*r; float R=big*(.5+.9*h.z)*ss(0.,.12,g); s=smin(s,length(p-c)-R,u_goo); } return s; }
float metal(vec2 p){ float f=pool(p,pow(sat(t/.62),1.55),1.,.17)+.11*ss(.09,0.,t),b=pool(p,pow(sat((t-.24)/.66),1.5)*1.06,61.,.20)+.12*ss(.36,.24,t); 
  float m=-smin(-f,b,.07); 
  // what the metal leaves behind: beads that run after it and are gone
  for(int i=0;i<16;i++){ vec3 h=hash3(float(i)*9.1+33.); if(float(i)>=16.*u_beads) break; float a=h.x*TAU,at=.16+.78*h.y; float born=.24+.45*pow(at,.62); float k=(t-born)/.30; if(t<.2||k<=-.25||k>=1.) continue; 
    float run=max(k,0.); vec2 c=O+vec2(cos(a),sin(a))*u_far*(at+.24*run*run); float R=(.030+.062*h.z)*u_drop*ss(1.,.45,k); m=smin(m,length(p-c)-R,.05); } return m; }
float high(vec2 p){ float d=-metal(p),R=.115*u_thick; float k=sat(d/R); return R*sqrt(max(1.-(1.-k)*(1.-k),0.)); }
// a dark studio with two soft lights and a bright floor
vec3 room(vec3 r){ float y=r.y; vec3 c=mix(vec3(.05,.055,.07),vec3(.34,.37,.43),ss(-.9,.1,y)); c=mix(c,vec3(.80,.84,.90),ss(.05,.75,y)); c*=1.-.72*exp(-pow((y-.02)*6.,2.)); 
  c+=u_lights*vec3(2.1)*ss(.16,.05,abs(r.x+.42))*ss(.25,.5,y); c+=u_lights*vec3(.9,.95,1.05)*ss(.10,.03,abs(r.x-.58))*ss(.0,.3,y); return c; }
void main(){ vec2 p=start(); float m=metal(p),px=2./u_size.y; float shade=exp(-max(metal(p+vec2(-.018,.034)),0.)*26.); 
  vec2 d=p-O; float hole=pool(p,pow(sat((t-.24)/.66),1.5)*1.06,61.,.20)+.12*ss(.36,.24,t); vec3 a=Was(p),b=Next(p); float in2=t>.24?ss(px,-px,hole):0.; vec3 c=mix(a,b,in2); 
  if(t>.0&&t<1.) c*=1.-u_shade*shade*ss(0.,.05,t)*ss(1.,.9,t); 
  if(m<px){ float e=.006; float h0=high(p); vec2 g=vec2(high(p+vec2(e,0.))-high(p-vec2(e,0.)),high(p+vec2(0.,e))-high(p-vec2(0.,e)))/(2.*e); 
    vec2 w=p*2.1+vec2(0.,T*.35*u_flow); g+=u_ripple*.30*vec2(vn(w+vec2(.05,0.))-vn(w-vec2(.05,0.)),vn(w+vec2(0.,.05))-vn(w-vec2(0.,.05)))*10.*ss(.0,.10,h0); 
    vec3 n=normalize(vec3(-g,1.)),v=normalize(vec3(p*.28,-1.)),r=reflect(v,n); vec3 q=room(normalize(r+vec3(0.,.0,.0)));
    // the page is in the room too
    vec2 at=p+r.xy*.42; vec3 seen=mix(Was(at),b,in2); q=mix(q,q*.45+seen*.62,u_mirror*ss(.5,1.,n.z)); q*=mix(vec3(1.),u_metal,.85); float fr=pow(1.-sat(-dot(v,n)),4.); q=mix(q,vec3(1.05,1.08,1.14),fr*.45);
    c=mix(c,q,ss(px,-px,m)); } o=vec4(c,1.); }`;

export default define({
  id: "mercury",
  name: "Mercury",
  line: "Liquid metal runs over the page, opens up and drains away in beads.",
  seconds: 2.3,
  moments: [[0, "Pour"], [0.3, "Cover"], [0.5, "Open"], [0.75, "Drain"]],
  controls: {
    metal: { group: "Metal", label: "Colour", hint: "Silver, gold, or any metal you like.", at: 0.45, type: "color", value: "#f2f4f8" },
    thick: { group: "Metal", label: "Thickness", hint: "How high the metal stands on the page.", at: 0.3, near: 2, eye: [0.8, 0.3], ends: ["A thin film", "A fat bead"], min: 0.4, max: 2, step: 0.05, value: 1 },
    ripple: { group: "Metal", label: "Ripples", hint: "How uneven the surface is.", at: 0.42, ends: ["Smooth mirror", "Choppy"], min: 0, max: 2, step: 0.05, value: 1 },
    flow: { group: "Metal", label: "Ripple speed", hint: "How fast the ripples move. Press play to see it.", at: 0.42, move: [0.35, 0.55], near: 1.6, ends: ["Frozen", "Restless"], min: 0, max: 6, step: 0.1, value: 1 },
    mirror: { group: "Metal", label: "Reflection", hint: "How clearly your page is mirrored in the metal.", at: 0.45, ends: ["Studio only", "Your page"], unit: "%", min: 0, max: 1, step: 0.02, value: 0.34 },
    lights: { group: "Light", label: "Studio lights", hint: "The two bright lamps you see in the metal.", at: 0.6, eye: [0.45, 0.4], near: 2, ends: ["Lamps off", "Bright lamps"], min: 0, max: 2, step: 0.05, value: 1 },
    glow: { group: "Light", label: "Glow", hint: "How far the brightest spots spread.", at: 0.6, eye: [0.46, 0.45], near: 2, ends: ["Crisp", "Dreamy"], unit: "%", min: 0, max: 1.5, step: 0.05, value: 0.25 },
    shade: { group: "Light", label: "Shadow", hint: "The shadow the metal throws on your page.", at: 0.4, near: 1.4, eye: [0.62, 0.5], ends: ["None", "Heavy"], unit: "%", min: 0, max: 1, step: 0.02, value: 0.42 },
    fingers: { group: "Edge", label: "Fingers", hint: "How many fingers the metal runs out in.", at: 0.5, ends: ["3 wide ones", "18 small ones"], min: 3, max: 18, step: 1, value: 11 },
    goo: { group: "Edge", label: "Stickiness", hint: "How much the metal clings to itself.", at: 0.26, ends: ["Separate drops", "One thick mass"], unit: "%", min: 0.04, max: 0.34, step: 0.01, value: 0.16 },
  },
  make: (gl) => painted(gl, body),
  scene: ({ tools, full, opts, reach, h }) => (t, sec, base) => {
    tools({ ...base, u_metal: hex(opts.metal), u_beads: 1, u_thick: opts.thick, u_ripple: opts.ripple, u_flow: opts.flow, u_mirror: opts.mirror, u_lights: opts.lights, u_shade: opts.shade, u_fingers: opts.fingers, u_goo: opts.goo, u_drop: 1, u_far: (reach / h) * 2 + 0.12 });
    full.draw();
    return { bloom: opts.glow };
  },
});
