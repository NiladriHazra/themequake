// real models: scanned or built by artists, credited in cast/CREDITS.md. this reads one, moves its bones, and lights it with a photograph of a studio
import { HEAD, manifold, program, samples, shared, target } from "./gl.js";

const files = new Map();
/** Fetches a model once. Everything it needs comes in one file. */
export function fetchCast(name) {
  if (!files.has(name)) {
    const p = load(name);
    files.set(name, { p });
    p.then((d) => (files.get(name).d = d), () => files.delete(name));
  }
  return files.get(name).p;
}
const picture = async (bytes, type = "image/webp") => createImageBitmap(new Blob([bytes], { type }), { premultiplyAlpha: "none", colorSpaceConversion: "none" });
let sky = null;
const studio = () => (sky ||= fetch(new URL("../cast/studio.webp", import.meta.url)).then((r) => r.arrayBuffer()).then((b) => picture(b)));
async function load(name) {
  const [r, room] = await Promise.all([fetch(new URL(`../cast/${name}.tq`, import.meta.url)), studio()]);
  if (!r.ok) throw new Error(`${name}: ${r.status}`);
  const b = await r.arrayBuffer();
  const n = new DataView(b).getUint32(4, true);
  const h = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 8, n)));
  const at = ([o, len], T = Uint8Array) => new T(b, 8 + n + o, len / T.BYTES_PER_ELEMENT);
  const pics = new Map();
  for (const m of h.mats) for (const k of ["map", "mr", "nor"]) if (m[k] && !pics.has(m[k][0])) pics.set(m[k][0], picture(at(m[k])));
  const done = new Map(await Promise.all([...pics].map(async ([k, p]) => [k, await p])));
  for (const c of Object.values(h.clips)) (c.q = at(c.q, Int16Array)), (c.t = at(c.t, Float32Array));
  return { ...h, at, inv: at(h.inv, Float32Array), room, pics: done };
}

// ---- bones. 3x4 matrices, twelve numbers each
const mul = (o, a, b) => {
  for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) o[r * 4 + c] = a[r * 4] * b[c] + a[r * 4 + 1] * b[4 + c] + a[r * 4 + 2] * b[8 + c] + (c === 3 ? a[r * 4 + 3] : 0);
  return o;
};
const about = (axis, a, p, o = new Float64Array(12)) => {
  const l = Math.hypot(...axis) || 1, [x, y, z] = axis.map((v) => v / l), c = Math.cos(a), s = Math.sin(a), t = 1 - c;
  const m = [t * x * x + c, t * x * y - s * z, t * x * z + s * y, t * x * y + s * z, t * y * y + c, t * y * z - s * x, t * x * z - s * y, t * y * z + s * x, t * z * z + c];
  for (let r = 0; r < 3; r++) (o[r * 4] = m[r * 3]), (o[r * 4 + 1] = m[r * 3 + 1]), (o[r * 4 + 2] = m[r * 3 + 2]), (o[r * 4 + 3] = p[r] - m[r * 3] * p[0] - m[r * 3 + 1] * p[1] - m[r * 3 + 2] * p[2]);
  return o;
};
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const len = (a) => Math.hypot(a[0], a[1], a[2]) || 1e-9;
const clamp = (x) => Math.min(1, Math.max(-1, x));

/** The skeleton of a model. `at` works out where every bone is for a pose:
 * clip: [name, 0 to 1] or a list of [name, 0 to 1, weight]; bend: { bone: [[x, y, z], angle] }; move: { bone: [x, y, z] }; reach: [[upper, lower, end, [x, y, z], pole]]. */
export function skeleton(d) {
  const n = d.bones.length;
  const W = Array.from({ length: n }, () => new Float64Array(12));
  const L = new Float64Array(12), Q = new Float64Array(12), X = new Float64Array(12);
  const names = new Map(d.bones.map((b, i) => [b.n, i]));
  const find = (k) => {
    if (typeof k === "number") return k;
    if (!names.has(k)) names.set(k, d.bones.findIndex((b) => b.n.startsWith(k)));
    return names.get(k);
  };
  const root = Float64Array.from([0, 4, 8, 12, 1, 5, 9, 13, 2, 6, 10, 14].map((i) => d.root[i]));
  const out = new Float32Array(n * 12);
  const local = (i, clips) => {
    const b = d.bones[i];
    let [x, y, z, w] = b.r, t = b.t;
    if (clips) {
      let q = [0, 0, 0, 0], tt = [0, 0, 0], sum = 0;
      for (const [name, u, k = 1] of clips) {
        const c = d.clips[name];
        if (!c || !k) continue;
        const f = (u - Math.floor(u)) * (c.n - 1), a = Math.min(Math.floor(f), c.n - 2), g = f - a;
        const v = [0, 0, 0, 0];
        for (let e = 0; e < 4; e++) v[e] = c.q[((a * n + i) * 4) + e] * (1 - g) + c.q[(((a + 1) * n + i) * 4) + e] * g;
        const s = v[0] * q[0] + v[1] * q[1] + v[2] * q[2] + v[3] * q[3] < 0 ? -k : k, l = Math.hypot(...v) || 1;
        for (let e = 0; e < 4; e++) q[e] += (v[e] / l) * s;
        for (let e = 0; e < 3; e++) tt[e] += (c.t[((a * n + i) * 3) + e] * (1 - g) + c.t[(((a + 1) * n + i) * 3) + e] * g) * k;
        sum += k;
      }
      if (sum) {
        const l = Math.hypot(...q) || 1;
        [x, y, z, w] = q.map((v) => v / l);
        t = tt.map((v) => v / sum);
      }
    }
    const [a, e, f] = b.s;
    L[0] = (1 - 2 * (y * y + z * z)) * a, L[1] = 2 * (x * y - z * w) * e, L[2] = 2 * (x * z + y * w) * f, L[3] = t[0];
    L[4] = 2 * (x * y + z * w) * a, L[5] = (1 - 2 * (x * x + z * z)) * e, L[6] = 2 * (y * z - x * w) * f, L[7] = t[1];
    L[8] = 2 * (x * z - y * w) * a, L[9] = 2 * (y * z + x * w) * e, L[10] = (1 - 2 * (x * x + y * y)) * f, L[11] = t[2];
    return L;
  };
  const pos = (m) => [m[3], m[7], m[11]];
  return {
    find, W, out, n,
    where: (k) => pos(W[find(k)]),
    at({ clip, bend, move, reach } = {}) {
      const clips = clip && (Array.isArray(clip[0]) ? clip : [clip]);
      const turns = new Map();
      for (const k in bend || {}) turns.set(find(k), Array.isArray(bend[k][0][0]) ? bend[k] : [bend[k]]);
      const go = (from, to) => {
        for (let i = from; i < to; i++) {
          const p = d.bones[i].p;
          mul(W[i], p < 0 ? root : W[p], local(i, clips));
          for (const [axis, a] of turns.get(i) || []) mul(X, about(axis, a, pos(W[i]), Q), W[i]), W[i].set(X);
          const m = move && move[d.bones[i].n];
          if (m) (W[i][3] += m[0]), (W[i][7] += m[1]), (W[i][11] += m[2]);
        }
      };
      go(0, n);
      for (const [A, B, E, goal, pole, weight = 1] of reach || []) {
        const [a, b, e] = [find(A), find(B), find(E)];
        const pa = pos(W[a]), pb = pos(W[b]), pe = pos(W[e]);
        const g = goal.map((v, i) => pe[i] + (v - pe[i]) * weight);
        const l1 = len(sub(pb, pa)), l2 = len(sub(pe, pb)), to = sub(g, pa), D = Math.min(len(to), (l1 + l2) * 0.999);
        const u = to.map((v) => v / len(to));
        const hint = pole || sub(pb, pa), hh = dot(hint, u);
        let side = sub(hint, u.map((v) => v * hh));
        const ls = len(side);
        side = side.map((v) => v / ls);
        const ca = clamp((l1 * l1 + D * D - l2 * l2) / (2 * l1 * D)), sa = Math.sqrt(1 - ca * ca);
        const nb = pa.map((v, i) => v + (u[i] * ca + side[i] * sa) * l1), ne = pa.map((v, i) => v + u[i] * D);
        const swing = (o, from, into, kids) => {
          const f = from.map((v) => v / len(from)), t = into.map((v) => v / len(into)), ax = cross(f, t), an = Math.atan2(len(ax), dot(f, t));
          if (an > 1e-5) (turns.has(o) ? turns.get(o) : turns.set(o, []).get(o)).push([ax, an]);
          go(kids, n);
        };
        swing(a, sub(pb, pa), sub(nb, pa), a);
        swing(b, sub(pos(W[e]), pos(W[b])), sub(ne, pos(W[b])), b);
      }
      const o = new Float64Array(12);
      for (let i = 0; i < n; i++) mul(o, W[i], d.inv.subarray(i * 12, i * 12 + 12)), out.set(o, i * 12);
      return out;
    },
  };
}

// ---- drawing
// a coat is three questions: how long here (0 to 1), which way does it lie, what colour is it
const PLAIN = `float grow(vec3 r,vec2 u){ return 1.; } vec3 lie(vec3 r){ return vec3(0.,-1.,0.); } vec3 dye(vec3 c,vec3 r,vec2 u,float f){ return c; }`;
const BODY = `layout(location=0) in vec4 a_p; layout(location=1) in vec3 a_n; layout(location=2) in vec2 a_uv; layout(location=3) in vec4 a_j; layout(location=4) in vec4 a_w;
uniform sampler2D u_bones; uniform vec3 u_m0,u_m1,u_m2,u_at,u_sun; uniform float u_k,u_span,u_shell,u_shag; uniform vec4 u_uv0,u_crop;
out vec3 v_p,v_n,v_rest,v_nr,v_lie; out vec2 v_uv; out float v_fur;
COAT
vec3 bones(vec3 p,float w){ vec4 q=vec4(p,w); vec3 s=vec3(0); for(int i=0;i<4;i++){ if(a_w[i]<.002) continue; int b=int(a_j[i]+.5)*3; s+=a_w[i]*vec3(dot(texelFetch(u_bones,ivec2(b,0),0),q),dot(texelFetch(u_bones,ivec2(b+1,0),0),q),dot(texelFetch(u_bones,ivec2(b+2,0),0),q)); } return s; }
void body(){ vec3 r=a_p.xyz*u_span; v_rest=r; v_uv=a_uv*u_uv0.zw+u_uv0.xy; v_fur=a_p.w*grow(r,v_uv); v_nr=a_n; vec3 p=bones(r,1.),n=normalize(bones(a_n,0.)); mat3 M=mat3(u_m0,u_m1,u_m2);
  vec3 c=vec3(0); if(u_shag>0.){ c=normalize(bones(lie(r),0.)); c-=n*dot(c,n); float h=u_shell*u_shag*v_fur; p+=n*h*(.75-.35*u_shell)+c*h*(.35+.65*u_shell); } v_n=M*n; v_lie=M*normalize(n*(.9-.6*u_shell)+c*1.2); v_p=M*p*u_k; }
vec4 see(vec3 p){ p+=u_at; float w=5.-p.z,n=5.-u_at.z-u_k*1.9,f=5.-u_at.z+u_k*1.9; n=max(n,.05); vec2 q=p.xy*5.; q.x*=u_size.y/u_size.x; return vec4(q*u_crop.xy+w*u_crop.zw,((f+n)*w-2.*f*n)/(f-n),w); }`;
const INK = `${HEAD}
in vec3 v_p,v_n,v_rest,v_nr,v_lie; in vec2 v_uv; in float v_fur; out vec4 o;
uniform sampler2D u_map,u_mr,u_nor,u_room,u_shade; uniform vec4 u_c; uniform vec3 u_has,u_at,u_sun,u_sunc,u_rim,u_glow,u_tint; uniform mat4 u_unused; uniform vec3 u_hot; uniform float u_m,u_r,u_coat,u_shell,u_strand,u_k,u_alpha,u_expo,u_bump,u_turn,u_soft,u_sheen,u_env,u_thick; uniform vec3 u_l0,u_l1,u_l2;
COAT
vec3 lin(vec3 c){ return c*c*(c*.305306+.682171)+c*.012523; }
vec3 room(vec3 r,float k){ r=vec3(r.x*cos(u_turn)+r.z*sin(u_turn),r.y,r.z*cos(u_turn)-r.x*sin(u_turn)); vec2 u=vec2(atan(r.x,r.z)/TAU,acos(clamp(r.y,-1.,1.))/PI); u.x=fract(u.x); vec2 z=vec2(512.,384.);
  float l=clamp(k,0.,1.)*5.; float a=floor(l),f=l-a; vec3 s[2]; for(int i=0;i<2;i++){ float L=min(a+float(i),5.); vec2 q; if(L<.5) q=clamp(u*vec2(512.,256.),vec2(.5),vec2(511.5,255.5)); else { float n=L-1.; q=clamp(u*vec2(128.,64.),vec2(.5),vec2(127.5,63.5))+vec2(mod(n,4.)*128.,256.+64.*floor(n/4.)); } vec3 c=textureLod(u_room,q/z,0.).rgb; s[i]=c*c*16.; } return mix(s[0],s[1],f)*u_env; }
float shade(vec3 p,float nl){ vec3 q=vec3(dot(p,u_l0),dot(p,u_l1),dot(p,u_l2))/(u_k*1.75); vec2 u=q.xy*.5+.5; float z=q.z*.5+.5,b=.0035+.010*(1.-nl),s=0.; float a=hash(gl_FragCoord.xy)*TAU; int many=u_shell>0.?5:12; float of=float(many); for(int i=0;i<many;i++){ float r=sqrt((float(i)+.5)/of)*.0085*u_soft; float th=float(i)*2.39996+a; float d=textureLod(u_shade,u+r*vec2(cos(th),sin(th)),0.).r; s+=step(z-b,d); } return s/of; }
float n3(vec3 p){ vec3 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); vec4 h=vec4(dot(i.xy,vec2(127.1,311.7))+i.z*74.7); 
  #define H(a) fract(sin(dot(i+a,vec3(127.1,311.7,74.7)))*43758.5453)
  return mix(mix(mix(H(vec3(0)),H(vec3(1,0,0)),f.x),mix(H(vec3(0,1,0)),H(vec3(1,1,0)),f.x),f.y),mix(mix(H(vec3(0,0,1)),H(vec3(1,0,1)),f.x),mix(H(vec3(0,1,1)),H(vec3(1)),f.x),f.y),f.z); }
vec3 tone(vec3 x){ x*=.6*u_expo; x=clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.); return mix(12.92*x,1.055*pow(max(x,1e-5),vec3(1./2.4))-.055,step(.0031308,x)); }
void main(){
  vec3 own=vec3(0.); float fur=0.,hr=0.; float edge=1.; if(u_shell>0.){ if(v_fur<.04) discard; vec3 l=lie(v_rest),q=v_rest*u_strand; q-=l*dot(q,l)*.82; float a=n3(q),k=n3(q*.27+9.); hr=a*.74+k*.36; float need=u_shell*.92-.04; edge=ss(need-.10,need+.12,hr)*sat(v_fur*5.); if(edge<.04) discard; fur=1.; }
  vec4 b=u_c; b.rgb*=u_tint; if(u_has.x>.5){ vec4 t=texture(u_map,v_uv); t.rgb=lin(t.rgb); b*=t; } float r=u_r,m=u_m; if(u_has.y>.5){ vec3 t=texture(u_mr,v_uv).rgb; r*=t.g; m*=t.b; } r=clamp(r,.045,1.);
  vec3 n=normalize(v_n); vec3 V=normalize(vec3(0,0,5.)-(v_p+u_at)); if(!gl_FrontFacing) n=-n;
  if(u_has.z>.5&&fur<.5){ vec3 dx=dFdx(v_p),dy=dFdy(v_p); vec2 ux=dFdx(v_uv),uy=dFdy(v_uv); vec3 px=cross(dy,n),py=cross(n,dx),T=px*ux.x+py*uy.x,B=px*ux.y+py*uy.y; float q=inversesqrt(max(max(dot(T,T),dot(B,B)),1e-12)); vec3 s=texture(u_nor,v_uv).xyz*2.-1.; s.xy*=u_bump; n=normalize(T*q*s.x-B*q*s.y+n*s.z); }
  if(u_strand>0.) b.rgb=dye(b.rgb,v_rest,v_uv,v_fur);
  ${"SURFACE"}
  float nv=clamp(dot(n,V),.02,1.),nl=dot(n,u_sun),sh=shade(v_p+normalize(v_n)*u_k*.012,max(nl,0.)); vec3 L=u_sun,h=normalize(L+V),R=reflect(-V,n);
  vec3 c=vec3(0),dc=b.rgb*(1.-m); float low=.62+.38*sh;
  // hair: lit along the strand, dark at the root, two soft glints that slide over the coat
  if(fur>.5){ vec3 Td=normalize(v_lie+(hr-.5)*.5*normalize(v_n)); float tl=dot(Td,L),tv=dot(Td,V),sl=sqrt(max(1.-tl*tl,0.)),sv=sqrt(max(1.-tv*tv,0.)),hi=max(sl*sv-tl*tv,0.); vec3 g=normalize(v_n); float wl=sat((dot(g,L)+.45)/1.45); c=dc*(room(g,1.)*1.05*low+u_sunc*sl*wl*mix(sh,1.,.15)*1.05)+u_sunc*sh*wl*(pow(hi,42.)*.035+b.rgb*pow(hi,10.)*.28); c*=mix(.30,1.22,u_shell)*mix(.70,1.25,hr); float e=pow(1.-clamp(dot(g,V),0.,1.),3.); c+=(b.rgb*.8+.03)*room(reflect(-V,g),.9)*e*.9*low; } else {
  vec3 F0=mix(vec3(.04),b.rgb,m); vec4 kk=r*vec4(-1.,-.0275,-.572,.022)+vec4(1.,.0425,1.04,-.04); float a4=min(kk.x*kk.x,exp2(-9.28*nv))*kk.x+kk.y; vec2 ab=vec2(-1.04,1.04)*a4+kk.zw; vec3 Fe=F0*ab.x+ab.y;
  c=dc*room(n,1.)*low+room(R,sqrt(r)*.8)*Fe*mix(low,1.,m*.4)*mix(.55+.45*sat(R.y+1.),1.,.4);
  float al=r*r,nh=max(dot(n,h),0.),dd=nh*nh*(al*al-1.)+1.,Dg=al*al/(PI*dd*dd),vk=(r+1.)*(r+1.)/8.,G=1./((nv*(1.-vk)+vk)*(max(nl,0.)*(1.-vk)+vk)*4.),fh=pow(1.-max(dot(h,V),0.),5.);
  float wr=mix(sat(nl),sat((nl+.35)/1.35),u_sheen); c+=(dc/PI*wr+(F0+(1.-F0)*fh)*Dg*G*sat(nl)*(1.-u_sheen*.7))*u_sunc*PI*mix(sh,1.,u_sheen*.12);
  if(u_coat>0.){ vec3 g=normalize(v_n); if(!gl_FrontFacing) g=-g; float gv=max(dot(g,V),0.),f=(.04+.96*pow(1.-gv,5.))*u_coat; c=c*(1.-f)+room(reflect(-V,g),.0)*f*mix(low,1.,.5); float gh=max(dot(g,h),0.); c+=u_sunc*pow(gh,1400.)*8.*u_coat*sh; }
  if(u_sheen>0.){ float e=pow(1.-nv,2.5); c+=b.rgb*mix(vec3(1),room(n,1.),.5)*e*.75*u_sheen*low; float back=pow(sat(dot(-V,L)*.5+.5),2.)*e; c+=b.rgb*u_sunc*back*.5*u_sheen; }
  if(u_strand>0.) c*=mix(1.,.34,sat(v_fur*3.)); }
  c+=lin(u_rim)*pow(1.-nv,2.5)*2.2; c+=u_glow+own; vec3 k=tone(c); k+=max(c-6.,0.)*.12;
  float A=u_alpha*edge; if(u_thick>0.){ A*=mix(b.a,1.,sat(pow(1.-nv,3.)+dot(room(R,.1),vec3(.12)))); } o=vec4(max(k,0.)*A,A); }`;
const LAY = `${HEAD}uniform sampler2D u_a; uniform vec4 u_rect,u_col,u_sink; uniform vec2 u_used; uniform float u_mask; in vec2 v_k; out vec4 o; void main(){ vec4 c=texture(u_a,vec2(v_k.x,1.-v_k.y)*u_used); if(u_sink.z>0.){ vec2 d=mix(u_rect.xy,u_rect.zw,v_k)-u_sink.xy; if(d.y>0.) c*=sat(u_sink.z-length(d)+.5)*ss(u_sink.w,0.,d.y); } o=u_mask>.5?u_col*c.a:c; }`;
const LAYV = `layout(location=0) in vec2 a_pos; uniform vec4 u_rect; out vec2 v_k; void main(){ v_k=a_pos*.5+.5; vec2 p=mix(u_rect.xy,u_rect.zw,v_k); gl_Position=vec4((p/u_size*2.-1.)*vec2(1.,-1.),0.,1.); }`;
const BLUR = `${HEAD}uniform sampler2D u_a; uniform vec2 u_dir; in vec2 v_uv; out vec4 o; void main(){ vec2 u=vec2(v_uv.x,1.-v_uv.y); float s=0.,w=0.; for(int i=-6;i<=6;i++){ float g=exp(-float(i*i)/14.); s+=g*texture(u_a,u+u_dir*float(i)).a; w+=g; } o=vec4(0.,0.,0.,s/w); }`;
const FULLV = `#version 300 es
layout(location=0) in vec2 a_pos; out vec2 v_uv; void main(){ v_uv=vec2(a_pos.x*.5+.5,.5-a_pos.y*.5); gl_Position=vec4(a_pos,0.,1.); }`;

const kits = new WeakMap();
const kit = (gl) => kits.get(gl) || shared(() => furnish(gl));
function furnish(gl) {
  const wide = gl.getExtension("EXT_color_buffer_float") || gl.getExtension("EXT_color_buffer_half_float");
  gl.getExtension("OES_texture_float_linear");
  const depth = gl.createTexture(), S = 1024;
  gl.bindTexture(gl.TEXTURE_2D, depth);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.DEPTH_COMPONENT24, S, S, 0, gl.DEPTH_COMPONENT, gl.UNSIGNED_INT, null);
  for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.NEAREST], [gl.TEXTURE_MAG_FILTER, gl.NEAREST], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
  const was = gl.getParameter(gl.FRAMEBUFFER_BINDING), low = gl.createFramebuffer();
  gl.bindFramebuffer(gl.FRAMEBUFFER, low);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, depth, 0);
  gl.drawBuffers([gl.NONE]);
  gl.bindFramebuffer(gl.FRAMEBUFFER, was);
  let many = null;
  const flat = gl.createVertexArray();
  gl.bindVertexArray(flat);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  gl.bindVertexArray(null);
  const soft = [];
  const k = {
    S, depth, low, flat,
    lay: program(gl, HEAD + LAYV, LAY),
    blur: program(gl, FULLV, BLUR),
    dark: program(gl, HEAD + BODY.replace("COAT", PLAIN) + `uniform vec3 u_l0,u_l1,u_l2; void main(){ body(); gl_Position=vec4(vec3(dot(v_p,u_l0),dot(v_p,u_l1),dot(v_p,u_l2))/(u_k*1.75),1.); }`, `${HEAD}out vec4 o; void main(){ o=vec4(1.); }`),
    // everything squashed flat along the light: on the page, or on a floor under it
    cast: program(gl, HEAD + BODY.replace("COAT", PLAIN) + `uniform float u_floor; uniform vec4 u_box; void main(){ body(); vec3 p=v_p+u_at; vec2 g; if(u_floor>-9.){ vec3 h=p-u_sun*((p.y-u_floor)/u_sun.y); g=vec2(h.x,u_floor-(h.z-u_at.z)/3.2); } else { vec3 h=p-u_sun*(p.z/u_sun.z); g=h.xy; } vec2 q=vec2(g.x*u_size.y*.5+u_size.x*.5,u_size.y*.5-g.y*u_size.y*.5); q=(q-u_box.xy)/(u_box.zw-u_box.xy)*2.-1.; gl_Position=vec4(q.x,-q.y,0.,1.); }`, `${HEAD}out vec4 o; void main(){ o=vec4(0.,0.,0.,1.); }`),
    many(w, h) {
      const up = (v) => Math.ceil(v / 128) * 128;
      if (many && many.w >= w && many.h >= h) return many;
      const [W, H] = [Math.max(up(w), many?.w || 0), Math.max(up(h), many?.h || 0)];
      if (many) gl.deleteFramebuffer(many.fbo), gl.deleteRenderbuffer(many.c), gl.deleteRenderbuffer(many.d), many.flat.free();
      const m = { w: W, h: H, fbo: gl.createFramebuffer(), c: gl.createRenderbuffer(), d: gl.createRenderbuffer(), flat: target(gl, W, H) };
      gl.bindFramebuffer(gl.FRAMEBUFFER, m.fbo);
      const n = Math.min(4, samples(gl));
      gl.bindRenderbuffer(gl.RENDERBUFFER, m.c);
      gl.renderbufferStorageMultisample(gl.RENDERBUFFER, n, wide ? gl.RGBA16F : gl.RGBA8, W, H);
      gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, m.c);
      gl.bindRenderbuffer(gl.RENDERBUFFER, m.d);
      gl.renderbufferStorageMultisample(gl.RENDERBUFFER, n, gl.DEPTH_COMPONENT24, W, H);
      gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, m.d);
      manifold(m.fbo);
      return (many = m);
    },
    soft: (i) => (soft[i] ||= target(gl, 256, 256)),
  };
  kits.set(gl, k);
  return k;
}
const tex = (gl, bmp, mips = true) => {
  const t = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, t);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, bmp);
  if (mips) gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mips ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, mips ? gl.REPEAT : gl.CLAMP_TO_EDGE);
  const a = mips && gl.getExtension("EXT_texture_filter_anisotropic");
  if (a) gl.texParameterf(gl.TEXTURE_2D, a.TEXTURE_MAX_ANISOTROPY_EXT, 8);
  return t;
};
const norm = (v) => v.map((x) => x / len(v));

/** Puts a loaded model on the drawing table. look: { fur: {long, strands, shells, coat (shader lines: grow, lie, dye)}, expo, env, turn, sun, sunc, sheen, surface (shader lines), mats: {n: {...}} }.
 * The result draws it, and takes the same things as a sculpted model plus everything `skeleton.at` does. */
export function actor(gl, name, look = {}) {
  const d = files.get(name)?.d;
  if (!d) throw new Error(`${name} is not loaded yet`);
  const page0 = gl.getParameter(gl.FRAMEBUFFER_BINDING);
  const k = kit(gl);
  gl.bindFramebuffer(gl.FRAMEBUFFER, page0);
  const coat = look.fur?.coat || PLAIN;
  const ink = program(gl, HEAD + BODY.replace("COAT", coat) + `void main(){ body(); gl_Position=see(v_p); }`, INK.replace("uniform mat4 u_unused;", "").replace("COAT", coat).replace("SURFACE", look.surface || ""));
  const bones = skeleton(d);
  const vao = gl.createVertexArray();
  gl.bindVertexArray(vao);
  [["pos", 4, gl.SHORT, true], ["nor", 4, gl.BYTE, true], ["uv", 2, gl.UNSIGNED_SHORT, true], ["ji", 4, gl.UNSIGNED_BYTE, false], ["jw", 4, gl.UNSIGNED_BYTE, true]].forEach(([key, size, type, nrm], i) => {
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, d.at(d[key]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(i);
    gl.vertexAttribPointer(i, size, type, nrm, 0, 0);
  });
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, d.at(d.idx), gl.STATIC_DRAW);
  gl.bindVertexArray(null);
  const type = d.big ? gl.UNSIGNED_INT : gl.UNSIGNED_SHORT, wide = d.big ? 4 : 2, all = d.mats.reduce((a, m) => a + m.of[1], 0);
  const pics = new Map([...d.pics].map(([key, b]) => [key, tex(gl, b)]));
  k.room ||= tex(gl, d.room, false);
  const none = (k.none ||= tex(gl, new ImageData(new Uint8ClampedArray([255, 255, 255, 255]), 1, 1), false));
  const mats = d.mats.map((m, i) => ({ ...m, ...look.mats?.[i] }));
  const bt = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, bt);
  for (const [q, v] of [[gl.TEXTURE_MIN_FILTER, gl.NEAREST], [gl.TEXTURE_MAG_FILTER, gl.NEAREST]]) gl.texParameteri(gl.TEXTURE_2D, q, v);
  const fur = look.fur;
  const sun = norm(look.sun || [-0.5, 0.72, 0.62]);
  const s0 = norm(cross([0, 1, 0.01], sun)), s1 = cross(sun, s0);
  const R = look.R || 1.25;

  // sink: [x, y, r, deep] is a round hole in the page. whatever is below its middle goes behind the rim and out of sight
  const draw = (base, o = {}) => {
    const { x, y, z = 0.3, size, yaw = 0, pitch = 0, roll = 0, alpha = 1, rim = [0, 0, 0], shadow = 1, floor = 0, only, tint = {}, glow = {}, expo = 1, over, hide, sink = [0, 0, 0, 0] } = o;
    const [w, h] = base.u_size, dpr = base.u_px, K = (size * 2) / h, at = [((x - w / 2) / h) * 2, ((h / 2 - y) / h) * 2, z];
    const [cy, sy, cp, sp, cr, sr] = [Math.cos(yaw), Math.sin(yaw), Math.cos(pitch), Math.sin(pitch), Math.cos(roll), Math.sin(roll)];
    // columns this time: where the model's own x, y and z end up
    const m0 = [cr * cy - sr * sp * sy, sr * cy + cr * sp * sy, -cp * sy], m1 = [-sr * cp, cr * cp, sp], m2 = [cr * sy + sr * sp * cy, sr * sy - cr * sp * cy, cp * cy];
    const page = gl.getParameter(gl.FRAMEBUFFER_BINDING);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, bt);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA32F, d.bones.length * 3, 1, 0, gl.RGBA, gl.FLOAT, bones.at(o));
    const put = { ...base, u_bones: bt, u_m0: m0, u_m1: m1, u_m2: m2, u_at: at, u_k: K, u_span: d.span, u_uv0: d.uv0, u_shell: 0, u_shag: fur?.long || 0, u_l0: s0, u_l1: s1, u_l2: sun.map((v) => -v), u_sun: sun };
    const near = 5 / (5 - z - K * 0.8), ex = w / 2 + (x - w / 2) * (5 / (5 - z)), ey = h / 2 + (y - h / 2) * (5 / (5 - z)), r = size * R * near;
    gl.disable(gl.BLEND);
    const elements = (from = 0, n = all) => gl.drawElements(gl.TRIANGLES, n, type, from * wide);
    const lay = (t, q, used, col) => {
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      gl.bindVertexArray(k.flat);
      k.lay({ ...base, u_a: t, u_rect: q, u_used: used, u_mask: col ? 1 : 0, u_col: col, u_sink: sink });
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      gl.disable(gl.BLEND);
    };
    const back = () => (gl.bindFramebuffer(gl.FRAMEBUFFER, page), gl.viewport(0, 0, Math.round(w * dpr), Math.round(h * dpr)));
    if (shadow && only !== "ink") {
      const fl = floor ? at[1] - K * floor : -10, fy = floor ? h / 2 - (fl * h) / 2 : y, lift = z * h * 0.55;
      const q = floor ? [x - r * 1.9, fy - r * 0.6, x + r * 1.9, fy + r * 0.8] : [x - r * 1.35, y - r * 1.35, x + r * 1.35 + lift, y + r * 1.35 + lift * 1.2];
      const sums = floor ? [[[0, 1, 0.02], 7, 0.5], [[-0.42, 1, 0.3], 3, 0.34]] : [[[-0.3, 0.5, 1], 2.2 + z * 9, 0.42]];
      sums.forEach(([l, wide1, dark]) => {
        const [a, b] = [k.soft(0), k.soft(1)];
        gl.bindFramebuffer(gl.FRAMEBUFFER, a.fbo);
        gl.viewport(0, 0, 256, 256);
        gl.clearColor(0, 0, 0, 0);
        gl.clear(gl.COLOR_BUFFER_BIT);
        gl.bindVertexArray(vao);
        k.cast({ ...put, u_floor: fl, u_box: q, u_sun: norm(l) });
        elements();
        gl.bindVertexArray(k.flat);
        for (const [from, to, dir] of [[a, b, [wide1 / 6 / 256, 0]], [b, a, [0, wide1 / 6 / 256]], [a, b, [wide1 / 3 / 256, 0]], [b, a, [0, wide1 / 3 / 256]]]) gl.bindFramebuffer(gl.FRAMEBUFFER, to.fbo), k.blur({ ...base, u_a: from.tex, u_dir: dir }), gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
        back();
        lay(a.tex, q, [1, 1], [0, 0, 0, dark * alpha * shadow]);
      });
    }
    if (only === "shadow") return gl.bindVertexArray(null);
    // the shade it throws on itself
    gl.enable(gl.DEPTH_TEST);
    gl.depthMask(true);
    gl.depthFunc(gl.LEQUAL);
    gl.bindFramebuffer(gl.FRAMEBUFFER, k.low);
    gl.viewport(0, 0, k.S, k.S);
    gl.clear(gl.DEPTH_BUFFER_BIT);
    gl.bindVertexArray(vao);
    k.dark(put);
    elements();
    const q = [Math.max(ex - r, 0), Math.max(ey - r, 0), Math.min(ex + r, w), Math.min(ey + r, h)];
    if (q[2] - q[0] > 1 && q[3] - q[1] > 1) {
      const W = Math.round((q[2] - q[0]) * dpr), H = Math.round((q[3] - q[1]) * dpr), t = k.many(W, H);
      gl.bindFramebuffer(gl.FRAMEBUFFER, t.fbo);
      gl.viewport(0, 0, W, H);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.enable(gl.SCISSOR_TEST);
      gl.scissor(0, 0, W, H);
      gl.bindVertexArray(vao);
      const sx = w / (q[2] - q[0]), sy2 = h / (q[3] - q[1]);
      const crop = [sx, sy2, sx - 1 - (2 * q[0]) / (q[2] - q[0]), -(sy2 - 1 - (2 * q[1]) / (q[3] - q[1]))];
      const same = { ...put, u_crop: crop, u_room: k.room, u_shade: k.depth, u_sunc: (look.sunc || [2.1, 2, 1.85]), u_rim: rim, u_alpha: 1, u_expo: (look.expo || 1) * expo, u_env: look.env ?? 1, u_turn: look.turn || 0, u_soft: look.soft || 1, u_strand: fur?.strands || 0, ...over };
      const each = (m, i, more = {}) => {
        if (hide?.includes(i)) return;
        ink({ ...same, u_map: pics.get(m.map?.[0]) || none, u_mr: pics.get(m.mr?.[0]) || none, u_nor: pics.get(m.nor?.[0]) || none, u_has: [m.map ? 1 : 0, m.mr ? 1 : 0, m.nor ? 1 : 0], u_c: m.c, u_m: m.m, u_r: m.r, u_coat: m.coat || 0, u_bump: m.bump ?? 1, u_sheen: m.sheen ?? look.sheen ?? 0, u_glow: glow[i] || m.glow || [0, 0, 0], u_tint: tint[i] || m.tint || [1, 1, 1], u_thick: m.glass ? 1 : 0, ...more });
        elements(...m.of);
      };
      mats.forEach((m, i) => m.glass || each(m, i));
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      if (fur) for (let s = 1, n = Math.max(12, Math.round((fur.shells || 18) * Math.min(1, 0.1 + (base.scale || 1)))); s <= n; s++) mats.forEach((m, i) => m.glass || m.bald || each(m, i, { u_shell: s / n }));
      gl.depthMask(false);
      mats.forEach((m, i) => m.glass && each(m, i));
      gl.depthMask(true);
      gl.disable(gl.BLEND);
      gl.disable(gl.SCISSOR_TEST);
      gl.bindFramebuffer(gl.READ_FRAMEBUFFER, t.fbo);
      gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, t.flat.fbo);
      gl.blitFramebuffer(0, 0, W, H, 0, 0, W, H, gl.COLOR_BUFFER_BIT, gl.NEAREST);
      gl.invalidateFramebuffer(gl.READ_FRAMEBUFFER, [gl.COLOR_ATTACHMENT0, gl.DEPTH_ATTACHMENT]);
      gl.disable(gl.DEPTH_TEST);
      back();
      lay(t.flat.tex, q, [W / t.w, H / t.h]);
    }
    gl.disable(gl.DEPTH_TEST);
    gl.bindVertexArray(null);
    gl.disable(gl.BLEND);
  };
  draw.bones = bones;
  draw.data = d;
  /** Where a bone is on the page after the last draw. */
  return draw;
}
