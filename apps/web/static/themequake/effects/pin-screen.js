import { hex, solid } from "../core/gl.js";
import { define } from "../core/show.js";

// a bed of polished pins pushes up through the page, takes its colours, and goes down again under the other one
const WAVE = `uniform float u_far,u_wave; float clock(vec2 q){ return sat((u_t*(1.+u_wave)-length(q-u_o)/u_far*u_wave)/.96); } float ease(float k){ k=sat(k); return k*k*k*(k*(6.*k-15.)+10.); }`;
const V = `layout(location=0) in vec2 a_c; layout(location=1) in vec3 a_at; uniform float u_r,u_tall; out vec3 v_n; out float v_h; flat out vec3 v_a,v_b; flat out float v_k,v_top; ${WAVE}
void main(){ float kind=a_c.y,a=a_c.x/8.*TAU; vec2 e=vec2(cos(a),sin(a)); float k=clock(a_at.xy); v_k=k; float up=ease(k/.42)*(1.-ease((k-.56)/.40)); 
  // the heads make a slow relief while they are up
  vec2 q=a_at.xy/u_size.y; float hill=vn(q*3.1+vec2(u_sec*.35,4.))*.9+vn(q*7.3-vec2(0.,u_sec*.5))*.35; float z=(-1.2+(1.2+2.6+7.5*hill*u_tall)*up)*u_r; 
  // a cone cap, a small bevel, and a shaft
  float rad=kind<.5?0.:kind<1.5?.66:.93; float dz=kind<.5?.34:kind<1.5?.30:kind<2.5?0.:-14.; v_n=kind<.5?vec3(0.,0.,1.):kind<1.5?normalize(vec3(e*.35,1.)):kind<2.5?normalize(vec3(e,.45)):vec3(e,0.); v_h=kind>2.5?14.:0.; v_top=z/u_r;
  v_a=textureLod(u_old,a_at.xy/u_size,log2(u_r*u_px*1.6)).rgb; v_b=textureLod(u_new,a_at.xy/u_size,log2(u_r*u_px*1.6)).rgb; place(vec3(a_at.xy+e*rad*u_r,z+dz*u_r)); if(up<=0.) gl_Position=vec4(9.,9.,9.,1.); }`;
const F = `in vec3 v_n; in float v_h; flat in vec3 v_a,v_b; flat in float v_k,v_top; uniform vec3 u_metal; uniform float u_tone;
void main(){ vec3 n=normalize(v_n); vec3 r=reflect(vec3(0.,0.,-1.),n); float y=-r.y; vec3 m=mix(vec3(.10,.11,.13),vec3(.62,.66,.72),ss(-.8,.5,y)); m+=vec3(1.5)*ss(.30,.75,dot(r,normalize(vec3(-.42,-.60,.68))))*.62; m+=vec3(.5,.56,.7)*ss(.75,.95,dot(r,normalize(vec3(.7,.35,.3)))); m*=u_metal; 
  vec3 pg=mix(v_a,v_b,ss(.34,.62,v_k)); vec3 c=m*mix(vec3(1.),pg*1.15+.05,u_tone); c=mix(c,pg,.24*u_tone); c*=exp(-v_h*.30)*(.62+.38*ss(0.,9.,v_top)); o=vec4(c,1.); }`;
const PV = `layout(location=0) in vec2 a_p; out vec2 v_p; void main(){ v_p=vec2(a_p.x*.5+.5,.5-a_p.y*.5)*u_size; place(vec3(v_p,0.)); }`;
const PF = `in vec2 v_p; ${WAVE} void main(){ float k=clock(v_p); vec3 c=k<.48?was(v_p):next(v_p); float up=ease(k/.30)*(1.-ease((k-.74)/.24)); c*=1.-.80*up; o=vec4(c,1.); }`;
const corner = [];
for (let f = 0; f < 8; f++) {
  corner.push(0, 0, f, 1, f + 1, 1);
  for (const k of [1, 2]) corner.push(f, k, f + 1, k, f, k + 1, f + 1, k, f + 1, k + 1, f, k + 1);
}

export default define({
  id: "pin-screen",
  name: "Pin Screen",
  line: "Thousands of metal pins push through the page, catch the light, and sink under the other one.",
  seconds: 2.6,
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
    const r = Math.max(5, Math.sqrt(w * h) * 0.0078) * opts.size;
    const dx = r * 2, dy = r * Math.sqrt(3);
    const at = [];
    for (let y = -1; y * dy < h + r * 2; y++) for (let x = -1; x * dx < w + r * 2; x++) at.push((x + (y & 1) * 0.5) * dx, y * dy, 0);
    const pins = mesh([3], { each: true, corner }).fill(new Float32Array(at));
    return (t, sec, base) => {
      const u = { ...base, u_r: r, u_far: reach, u_wave: opts.wave, u_tall: opts.tall, u_metal: hex(opts.metal), u_tone: opts.tone };
      tools.page(u);
      full.draw();
      tools.pin(u);
      pins.draw(gl.TRIANGLES);
      return { bloom: 0.15 };
    };
  },
});
