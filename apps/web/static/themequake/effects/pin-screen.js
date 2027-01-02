import { hex, solid } from "../core/gl.js";
import { define } from "../core/show.js";

// a bed of polished pins pushes up through the page, the words standing highest, and goes down again under the other one
const WAVE = `uniform float u_far,u_wave; float clock(vec2 q){ return sat((u_t*(1.+u_wave)-length(q-u_o)/u_far*u_wave)/.96); } float ease(float k){ k=sat(k); return k*k*k*(k*(6.*k-15.)+10.); } float lift(float k){ return ease(k/.44)*(1.-ease((k-.54)/.42)); }`;
const V = `layout(location=0) in vec2 a_c; layout(location=1) in vec3 a_at; uniform float u_r,u_tall; out vec3 v_n; out float v_d; out vec2 v_e; flat out vec3 v_a,v_b; flat out float v_k,v_shade,v_up; flat out vec2 v_tip; ${WAVE}
float lum(vec3 c){ return dot(c,vec3(.3,.59,.11)); }
// how far a pin stands out, in pin radii. the ink on the page pushes its own pins further, so the words stand up
float high(vec2 at){ float k=clock(at),up=lift(k+.05*(hash(at.x*.137+at.y*.071)-.5)*sin(k*PI)); vec2 q=at/u_size.y,uv=clamp(at/u_size,.002,.998); float l=log2(u_r*u_px*1.3); float s=ss(.40,.58,k); float ink=abs(mix(lum(textureLod(u_old,uv,l).rgb),lum(textureLod(u_new,uv,l).rgb),s)-mix(lum(textureLod(u_old,uv,l+4.).rgb),lum(textureLod(u_new,uv,l+4.).rgb),s)); float hill=vn(q*2.6+vec2(u_sec*.35,4.)); return -1.+(1.+(1.8+8.5*hill*hill+4.2*sat(ink*2.6))*u_tall)*up; }
void main(){ float kind=a_c.y,a=a_c.x/6.*TAU; vec2 e=vec2(cos(a),sin(a)); float k=clock(a_at.xy); v_k=k; v_tip=vec2(hash(a_at.x*.311+a_at.y*.173),hash(a_at.x*.127-a_at.y*.419))-.5; if(k<=0.||k>=.97){ gl_Position=vec4(9.,9.,9.,1.); return; } float z=high(a_at.xy)*u_r; 
  // the neighbours on the side of the lamp throw their shadow on this one
  float n1=high(a_at.xy+vec2(-1.,-1.732)*u_r); v_up=ss(-.2,1.1,z/u_r); v_shade=sat((n1-z/u_r-.4)*.22);
  // a domed cap, a small bevel, and a long shaft
  float rad=kind<.5?0.:kind<1.5?.62:.90; float dz=kind<.5?.30:kind<1.5?.24:kind<2.5?0.:-20.; v_n=kind<.5?vec3(0.,0.,1.):kind<1.5?normalize(vec3(e*.35,1.)):kind<2.5?normalize(vec3(e,.55)):vec3(e,0.); v_e=kind>1.5?e:vec2(0.); v_d=kind>2.5?20.:0.;
  float l=log2(u_r*u_px*1.1); vec2 uv=clamp(a_at.xy/u_size,.002,.998); v_a=textureLod(u_old,uv,l).rgb; v_b=textureLod(u_new,uv,l).rgb; vec3 fa=textureLod(u_old,uv,l+3.).rgb,fb=textureLod(u_new,uv,l+3.).rgb; v_a=clamp(fa+(v_a-fa)*2.1,0.,1.); v_b=clamp(fb+(v_b-fb)*2.1,0.,1.); 
  // seen a little from below, so a tall pin shows its side
  float zz=z+dz*u_r; vec2 at=a_at.xy+e*rad*u_r+vec2(-.10,-.46)*max(zz,-u_r); place(vec3(at,zz)); if(z<=-.99*u_r) gl_Position=vec4(9.,9.,9.,1.); }`;
const F = `in vec3 v_n; in float v_d; in vec2 v_e; flat in vec3 v_a,v_b; flat in float v_k,v_shade,v_up; flat in vec2 v_tip; uniform vec3 u_metal; uniform float u_tone;
void main(){ vec3 n=normalize(v_n+vec3(v_tip*.34,0.)); vec3 L=normalize(vec3(-.45,-.62,.65)); vec3 r=reflect(vec3(0.,.34,-.94),n); vec3 pg=mix(v_a,v_b,ss(.44,.54,v_k)); float side=ss(.5,.1,n.z);
  // steel: a dark floor, a pale sky, one lamp and a cool light from the other side
  vec3 m=mix(vec3(.09,.10,.12),vec3(.66,.69,.74),ss(-.7,.6,-r.y)); m+=vec3(1.)*pow(sat(dot(r,L)),22.); m+=vec3(.20,.25,.36)*ss(.55,.95,dot(r,normalize(vec3(.8,.1,.3)))); m*=u_metal;
  float lit=.62+.46*sat(dot(n,L)); vec3 cap=pg*lit*1.02*mix(vec3(1.),vec3(.955,.975,1.),ss(.5,1.,dot(pg,vec3(.33))))+m*.18+vec3(1.)*pow(sat(dot(r,L)),60.)*.95; vec3 head=mix(m,cap,u_tone); vec3 shaft=m*mix(vec3(1.),pg*.8+.2,u_tone*.6)*exp(-v_d*.16);
  vec3 c=mix(head,shaft,side); c*=1.-.68*v_shade; c=mix(pg,c,v_up); o=vec4(c,1.); }`;
const PV = `layout(location=0) in vec2 a_p; out vec2 v_p; void main(){ v_p=vec2(a_p.x*.5+.5,.5-a_p.y*.5)*u_size; place(vec3(v_p,0.)); }`;
const PF = `in vec2 v_p; ${WAVE} void main(){ float k=clock(v_p); vec3 c=k<.49?was(v_p):next(v_p); c*=1.-.82*ss(.02,.45,lift(k)); o=vec4(c,1.); }`;
const corner = [];
for (let f = 0; f < 6; f++) {
  corner.push(0, 0, f, 1, f + 1, 1);
  // the far side of a shaft is never seen
  for (const k of f < 4 ? [1, 2] : [1]) corner.push(f, k, f + 1, k, f, k + 1, f + 1, k, f + 1, k + 1, f, k + 1);
}

export default define({
  id: "pin-screen",
  name: "Pin Screen",
  line: "Thousands of metal pins push through the page, catch the light, and sink under the other one.",
  seconds: 2.8,
  solid: true,
  controls: {
    metal: { label: "Metal", type: "color", value: "#ffffff" },
    size: { label: "Pin size", min: 0.6, max: 2.5, step: 0.05, value: 1 },
    tall: { label: "Height", min: 0, max: 2, step: 0.05, value: 1 },
    wave: { label: "Wave", min: 0.2, max: 2.5, step: 0.05, value: 1 },
    tone: { label: "Page colour", min: 0, max: 1, step: 0.05, value: 0.8 },
  },
  make: (gl) => ({ pin: solid(gl, V, F), page: solid(gl, PV, PF) }),
  scene({ gl, tools, full, mesh, w, h, reach, opts }) {
    const r = Math.max(5, Math.sqrt(w * h) * 0.0051) * opts.size;
    const dx = r * 2, dy = r * Math.sqrt(3);
    const at = [];
    for (let y = -1; y * dy < h + r * 12; y++) for (let x = -1; x * dx < w + r * 2; x++) at.push((x + (y & 1) * 0.5) * dx, y * dy, 0);
    const pins = mesh([3], { each: true, corner }).fill(new Float32Array(at));
    return (t, sec, base) => {
      const u = { ...base, u_r: r, u_far: reach, u_wave: opts.wave, u_tall: opts.tall, u_metal: hex(opts.metal), u_tone: opts.tone };
      tools.page(u);
      full.draw();
      tools.pin(u);
      pins.draw(gl.TRIANGLES);
      return { bloom: 0.1 };
    };
  },
});
