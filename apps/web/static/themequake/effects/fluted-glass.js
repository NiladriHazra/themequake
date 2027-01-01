import { hex, painted } from "../core/gl.js";
import { define } from "../core/show.js";

// a heavy pane of reeded glass slides over the page. the change happens under it, where every rib bends it into stripes
const body = `uniform vec3 u_tint; uniform float u_mid,u_half,u_way,u_rib,u_bend,u_live,u_tone,u_frost,u_groove,u_shine,u_edge,u_shade,u_lean;
vec3 under(vec2 p,float k){ return mix(Was(p),Next(p),k); }
void main(){ vec2 p=start(); float slide=p.y*u_lean,x=p.x*u_way+slide,px=2./u_size.y; float s=abs(x-u_mid)-u_half; float here=ss(px,-px,s); 
  float k=step(x,u_mid); vec3 c=under(p,k); 
  // its shadow falls on the page ahead of it and behind it
  c*=1.-.34*u_shade*exp(-max(s-.0,0.)*7.)*u_live*(1.-here); c*=1.-.20*u_shade*exp(-max(s,0.)*40.)*u_live*(1.-here);
  if(here>0.){ float u=x/u_rib,i=floor(u),f=fract(u)*2.-1.; float slope=f*(.55+.45*f*f),dome=sqrt(max(1.-f*f*.96,0.)); float off=-slope*u_rib*2.6*u_bend; 
    // how far the change has got under this rib
    vec3 q=vec3(0.); for(int j=0;j<5;j++){ float w=(float(j)-2.)/2.; vec2 at=vec2((x-slide+off*(1.+w*.10*u_frost))*u_way+w*.010*(u_frost-1.),p.y+w*.010*u_bend*u_frost); float g=ss(.34,-.34,(x+off*2.2-u_mid)/u_half+w*.06); q+=mix(Was(at),Next(at),g); } q/=5.; 
    float l=dot(q,vec3(.3,.6,.1)); q=mix(q,q*u_tint,.55*u_tone); q*=1.+(.24*dome-.20)*u_groove; q*=1.-.38*u_groove*ss(.80,1.,abs(f)); 
    // one window in the room, seen once in every rib
    float win=ss(.15,.0,abs(f+.46+.10*sin(p.y*.8+x)))*(.55+.45*sin(p.y*1.3+x*1.6+1.)); q+=vec3(1.)*win*(.16+.12*l)*u_shine; q+=vec3(1.)*ss(.06,0.,abs(f-.72))*.10*u_shine; 
    float rim=exp(-abs(s)*130.); q+=mix(u_tint,vec3(1.),.6)*rim*.75*u_edge; q=mix(q,q*.72,exp(-abs(s+.018)*90.)*.7); c=mix(c,q,here); } o=vec4(c,1.); }`;

export default define({
  id: "fluted-glass",
  name: "Fluted Glass",
  line: "A heavy pane of ribbed glass slides across and bends one theme into the other.",
  seconds: 1.7,
  moments: [[0, "Slides in"], [0.34, "Changes underneath"], [0.68, "Slides off"]],
  controls: {
    tint: { group: "Glass", label: "Colour", hint: "The colour of the glass.", at: 0.5, type: "color", value: "#dff3ee" },
    tone: { group: "Glass", label: "Strength of colour", hint: "How much the glass colours what is behind it. Pick a strong colour to see more of it.", at: 0.5, ends: ["Clear", "Tinted"], unit: "%", min: 0, max: 1.8, step: 0.05, value: 1 },
    frost: { group: "Glass", label: "Frost", hint: "How blurred your page looks through the glass.", at: 0.5, near: 1.8, eye: [0.5, 0.5], ends: ["Clear", "Frosted"], min: 0, max: 6, step: 0.1, value: 1 },
    shine: { group: "Glass", label: "Shine", hint: "The window that reflects in every rib.", at: 0.5, near: 3, eye: [0.62, 0.45], ends: ["Dull", "Polished"], min: 0, max: 5, step: 0.05, value: 1 },
    ribs: { group: "Ribs", label: "Width", hint: "How wide each rib of the glass is.", at: 0.5, ends: ["Fine", "Broad"], min: 0.5, max: 2.5, step: 0.05, value: 1 },
    bend: { group: "Ribs", label: "Bends the page", hint: "How far each rib pulls your page out of shape.", at: 0.5, near: 1.5, eye: [0.5, 0.5], ends: ["A little", "Into stripes"], min: 0.2, max: 2, step: 0.05, value: 1 },
    groove: { group: "Ribs", label: "Depth", hint: "How dark the grooves between the ribs are.", at: 0.5, near: 2.6, eye: [0.45, 0.5], ends: ["Flat", "Deep"], min: 0, max: 2.4, step: 0.05, value: 1 },
    wide: { group: "Pane", label: "Width", hint: "How much of your page the glass covers at once.", at: 0.5, ends: ["A strip", "Wider than the page"], min: 0.3, max: 1.6, step: 0.05, value: 1 },
    lean: { group: "Pane", label: "Lean", hint: "Tilts the glass and its ribs.", at: 0.5, ends: ["One way", "The other way"], min: -0.6, max: 0.6, step: 0.02, value: 0 },
    edge: { group: "Pane", label: "Bright edge", hint: "The light along the cut edge of the glass.", at: 0.5, near: 4, eye: [0.27, 0.4], ends: ["None", "Bright"], min: 0, max: 2.5, step: 0.05, value: 1 },
    shade: { group: "Pane", label: "Shadow", hint: "The shadow the glass drops on your page.", at: 0.56, near: 1.5, eye: [0.25, 0.5], ends: ["None", "Heavy"], min: 0, max: 2, step: 0.05, value: 1 },
  },
  make: (gl) => painted(gl, body),
  scene: ({ tools, full, opts, ox, w, h }) => (t, sec, base) => {
    const asp = w / h;
    const half = Math.max(0.34, asp * 0.52) * opts.wide;
    const far = asp + half + 0.24 + Math.abs(opts.lean);
    const k = t * t * (3 - 2 * t) * 0.55 + t * 0.45;
    tools({ ...base, u_tint: hex(opts.tint), u_way: ox > w / 2 ? -1 : 1, u_half: half, u_rib: 0.075 * opts.ribs, u_bend: opts.bend, u_tone: opts.tone, u_frost: opts.frost, u_groove: opts.groove, u_shine: opts.shine, u_edge: opts.edge, u_shade: opts.shade, u_lean: opts.lean, u_mid: far * (2 * k - 1), u_live: Math.min(1, t * 12, (1 - t) * 12) });
    full.draw();
  },
});
