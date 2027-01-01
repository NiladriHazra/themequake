import { hex, solid } from "../core/gl.js";
import { define } from "../core/show.js";

// six-sided columns, packed like a sea cliff. a swell lifts them, drops them into the dark, and they come back up as the other page
const V = `layout(location=0) in vec2 a_c; layout(location=1) in vec3 a_at; uniform float u_r,u_far,u_wave,u_tall; out vec3 v_p; out vec2 v_pg; flat out vec3 v_n; flat out float v_k,v_s,v_top,v_z; out float v_rim;
float ease(float k){ k=sat(k); return k*k*k*(k*(6.*k-15.)+10.); }
void main(){ float kind=mod(a_c.y,10.),face=floor(a_c.y/10.); float a=(a_c.x+.5)*PI/3.; vec2 rim=kind>.5?vec2(cos(a),sin(a)):vec2(0.); 
  float d=length(a_at.xy-u_o)/u_far; float k=sat((u_t*(1.+u_wave)-d*u_wave-.05*a_at.z)/.92); 
  // up, a long way down, and back with a little too much
  float up=sin(sat(k/.30)*PI)*.55*(.5+.5*a_at.z),down=-ease((k-.20)/.30)*(1.-ease((k-.52)/.34)),over=sin(sat((k-.80)/.20)*PI)*.10; float z=(up+down*(2.1+.7*a_at.z)+over)*u_r*1.5*u_tall; 
  v_k=k; v_s=a_at.z; v_top=kind<1.5?1.:0.; v_rim=kind>.5?1.:0.; v_z=z; vec2 q=a_at.xy+rim*(kind<1.5?u_r+.7:u_r*.985); v_pg=q; float fa=(face+1.)*PI/3.; v_n=kind<1.5?vec3(0.,0.,1.):vec3(cos(fa),sin(fa),0.); 
  v_p=vec3(q,kind>2.5?z-u_r*7.:kind>1.5?z-.4:z); place(v_p); 
  // a side that faces away, or is seen dead edge on, isn't drawn
  if(kind>1.5&&(k>=1.||u_t<=0.||dot(v_n.xy,u_size*.5-q)*u_r*7./(u_size.y*1.5)<3.)) gl_Position=vec4(9.,9.,9.,1.); }`;
const F = `in vec3 v_p; in vec2 v_pg; in float v_rim; flat in vec3 v_n; flat in float v_k,v_s,v_top,v_z; uniform vec3 u_stone; uniform float u_r,u_tall;
void main(){ float live=ss(0.,.06,v_k)*ss(1.,.93,v_k); vec3 L=normalize(vec3(-.45,-.62,.64)); float deep=exp(min(v_p.z,0.)/(u_r*1.9*u_tall)); 
  if(v_top>.5){ vec3 pg=v_k<.5?was(v_pg):next(v_pg); float e=ss(.90,1.,v_rim); vec3 st=u_stone*(.62+.5*vn(v_pg/u_r*3.+v_s*40.)); vec3 c=mix(pg,st*mix(.5,1.5,dot(pg,vec3(.33))),.16*live); c*=mix(1.,.30+.70*deep,live); c+=vec3(1.)*e*.10*live*deep; c*=1.+.10*(v_s-.5)*live; o=vec4(c,1.); return; }
  float u=dot(v_p.xy,vec2(-v_n.y,v_n.x))/u_r; float g=.55+.35*vn(vec2(u*9.+v_s*50.,v_p.z/u_r*1.1))+.25*vn(vec2(u*24.,v_p.z/u_r*7.+v_s*9.)); float crack=ss(.05,.0,abs(fract(v_p.z/u_r*.55+v_s*7.+.06*vn(vec2(u*4.,v_s*30.)))-.5)); 
  float li=.30+.85*max(dot(v_n,L),0.); vec3 c=u_stone*g*li*(1.-.45*crack); c*=deep*exp(-max(v_z-v_p.z,0.)/(u_r*2.6)); c+=u_stone*.5*exp(-(v_z-v_p.z)/(u_r*.05))*deep; vec3 pg=v_k<.5?was(v_pg):next(v_pg); c=mix(c,pg*mix(1.,deep,live),exp(-max(v_z-v_p.z,0.)/(u_r*.10))*(1.-.6*live)); o=vec4(c,1.); }`;
const corner = [];
for (let f = 0; f < 6; f++) {
  corner.push(0, 0, f, 1, f + 1, 1);
  const s = f * 10;
  corner.push(f, 2 + s, f + 1, 2 + s, f, 3 + s, f + 1, 2 + s, f + 1, 3 + s, f, 3 + s);
}

export default define({
  id: "basalt",
  name: "Basalt",
  line: "The page rises and falls as six-sided stone columns, in one long wave.",
  seconds: 2.4,
  solid: true,
  controls: {
    stone: { label: "Stone", type: "color", value: "#8b8f9c" },
    size: { label: "Column size", min: 0.5, max: 2, step: 0.05, value: 1 },
    tall: { label: "Depth", min: 0.3, max: 2, step: 0.05, value: 1 },
    wave: { label: "Wave", min: 0.2, max: 2.5, step: 0.05, value: 1.1 },
  },
  make: (gl) => solid(gl, V, F),
  scene({ gl, tools, mesh, w, h, reach, opts }) {
    const r = Math.min(h * 0.062, w * 0.085) * opts.size;
    const dx = r * Math.sqrt(3), dy = r * 1.5;
    const at = [];
    let n = 7;
    for (let y = -1; y * dy < h + r * 2; y++) for (let x = -1; x * dx < w + dx; x++) at.push((x + (y & 1) * 0.5) * dx, y * dy, ((n = (n * 16807) % 2147483647) / 2147483647));
    const all = mesh([3], { each: true, corner }).fill(new Float32Array(at));
    return (t, sec, base) => {
      tools({ ...base, u_r: r, u_far: reach, u_wave: opts.wave, u_tall: opts.tall, u_stone: hex(opts.stone) });
      all.draw(gl.TRIANGLES);
    };
  },
});
