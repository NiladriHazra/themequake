import { hex, painted } from "../core/gl.js";
import { define } from "../core/show.js";

// a sheet of clear water runs out from the button. its edge stands up, bends what is under it and brings the other theme with it. the light plays in the shallows and comes to rest
const body = `uniform vec3 u_water; uniform float u_light,u_deep,u_far,u_size2,u_fast,u_reach,u_edge,u_rag,u_glint,u_shade;
// the bright net that sunlight draws through moving water
float net(vec2 q,float s){ vec2 w=mod(q,TAU)-250.,i=w; float a=1.; for(int n=0;n<5;n++){ float k=(s*.55+23.)*(1.-3.5/float(n+1)); i=w+vec2(cos(k-i.x)+sin(k+i.y),sin(k-i.y)+cos(k+i.x)); a+=1./length(vec2(w.x/(sin(i.x+k)/.005),w.y/(cos(i.y+k)/.005))); } a=abs(1.17-pow(a/5.,1.4)); return min(pow(a,8.),1.); }
float rim(vec2 d,float R){ float an=atan(d.y,d.x); vec2 n=d/max(length(d),1e-4); float l=.56*(vn(n*1.6+vec2(3.,T*.35))-.5)+.16*(vn(n*3.6+vec2(T*.5,9.))-.5)+.02*(vn(n*9.+T*.9)-.5); return length(d)-R*(1.+l*.62*u_rag)-l*.05*u_rag; }
void main(){ vec2 p=start(),d=p-O; float k=sat(t/.94); k=k*k*(3.-2.*k)*.45+k*.55; float R=(u_far*1.42*(1.+.4*max(u_rag-1.,0.))+.1)*k-.03; float s=rim(d,R); vec2 e=vec2(.006,0.); vec2 n=vec2(rim(d+e.xy,R)-s,rim(d+e.yx,R)-s)/e.x; n/=max(length(n),1e-4); float in1=-s; 
  float live=ss(0.,.04,t)*ss(1.,.93,t); 
  // how deep it stands: a raised lip, then shallows that run away to nothing
  float shal=exp(-max(in1,0.)*mix(.95,2.1,ss(.55,.97,t))/u_reach)*ss(0.,.05,in1)*live; float lw=.017*(.6+.4*u_deep)*(.5+.5*u_edge); float lip=in1>0.?exp(-pow((in1-lw*.55)/(lw*.62),2.)):0.; float slope=in1>0.?clamp((lw*.55-in1)/(lw*.62),-1.5,1.5)*lip:0.; 
  float sc=4.4/u_size2,S=T*1.5*u_fast; vec2 q=p*sc; float a=net(q,S); float ax=net(q+vec2(.16,0.),S)-a,ay=net(q+vec2(0.,.16),S)-a; 
  vec2 at=p+n*slope*.022*u_deep*u_edge*live-vec2(ax,ay)*.0042*shal*u_deep; float wet=ss(-.0016,.0016,in1)*step(.0001,t); vec3 a0=Was(p); a0*=1.-.17*u_shade*exp(-max(s,0.)*34.)*live*step(0.,s); vec3 b=Next(at); 
  float lu=dot(b,vec3(.3,.59,.11)); vec3 tint=mix(vec3(1.),mix(u_water,vec3(1.),.45),sat(shal*mix(.20,.10,lu)*u_deep+lip*.34*live)); b*=tint; float bright=ss(.3,.9,lu); b+=mix(u_water,vec3(1.,.99,.92),mix(.22,.75,sat(a)))*a*shal*u_light*mix(.95,.25,bright); b+=u_water*.055*shal*u_light*(1.-bright); b*=1.-(vec3(1.)-u_water)*.15*shal*(1.-sat(a*1.25))*bright*u_light; 
  // a wet edge: dark where it curves away, with the sky in it where it faces up
  vec2 L=normalize(vec2(-.55,.83)); float face=dot(n,L); b*=1.-.16*live*lip*sat(-face*.7+.25); b+=u_water*.16*lip*live*(1.-bright); b+=vec3(.95,.99,1.)*u_glint*live*(pow(sat(face),3.)*exp(-pow((in1-lw*.34)/(lw*.20),2.))*.85+.22*exp(-pow((in1-lw*1.15)/(lw*.26),2.))*sat(-face+.2)); 
  vec3 c=mix(a0,b,wet); o=vec4(t>=.999?Next(p):c,1.); }`;

export default define({
  id: "caustics",
  name: "Caustics",
  line: "A sheet of clear water runs out from the button with the other theme under it, and the light plays in it until it settles.",
  seconds: 2.8,
  moments: [[0, "Runs out"], [0.35, "Light plays"], [0.75, "Settles"]],
  controls: {
    light: { group: "Light", label: "Brightness", hint: "How bright the net of sunlight in the water is.", at: 0.5, ends: ["None", "Dazzling"], min: 0, max: 2, step: 0.05, value: 1 },
    size: { group: "Light", label: "Size of the net", hint: "How big the loops of light are.", at: 0.5, ends: ["Fine", "Wide"], min: 0.4, max: 2.5, step: 0.05, value: 1 },
    fast: { group: "Light", label: "Dancing", hint: "How fast the light moves.", at: 0.5, move: [0.35, 0.65], ends: ["Still", "Restless"], min: 0, max: 3, step: 0.1, value: 1 },
    reach: { group: "Light", label: "How long it stays", hint: "How far behind the edge the light keeps playing.", at: 0.6, ends: ["Only at the edge", "Everywhere"], min: 0.2, max: 4, step: 0.1, value: 1 },
    water: { group: "Water", label: "Colour", hint: "The colour of the water.", at: 0.5, type: "color", value: "#3fc7e6" },
    depth: { group: "Water", label: "Depth", hint: "How much the water colours and bends your page.", at: 0.4, near: 2, eye: [0.66, 0.6], ends: ["A film", "Deep"], min: 0.3, max: 2, step: 0.05, value: 1 },
    edge: { group: "Edge", label: "Raised edge", hint: "How high the front of the water stands up.", at: 0.4, near: 3, eye: [0.6, 0.72], ends: ["Flat", "Thick"], min: 0, max: 3, step: 0.05, value: 1 },
    ragged: { group: "Edge", label: "Uneven edge", hint: "How much the water runs ahead in some places.", at: 0.35, ends: ["A circle", "Runs wild"], min: 0, max: 1.8, step: 0.05, value: 1 },
    glint: { group: "Edge", label: "Glint", hint: "The sky that shines on the front of the water.", at: 0.4, near: 3, eye: [0.6, 0.72], ends: ["None", "Bright"], min: 0, max: 2.5, step: 0.05, value: 1 },
    shade: { group: "Edge", label: "Shadow", hint: "The shade just ahead of the water.", at: 0.4, near: 3, eye: [0.6, 0.72], ends: ["None", "Deep"], min: 0, max: 4, step: 0.05, value: 1 },
  },
  make: (gl) => painted(gl, body),
  scene: ({ tools, full, opts, reach, h }) => (t, sec, base) => {
    tools({ ...base, u_water: hex(opts.water), u_light: opts.light, u_deep: opts.depth, u_size2: opts.size, u_fast: opts.fast, u_reach: opts.reach, u_edge: opts.edge, u_rag: opts.ragged, u_glint: opts.glint, u_shade: opts.shade, u_far: (reach / h) * 2 + 0.12 });
    full.draw();
  },
});
