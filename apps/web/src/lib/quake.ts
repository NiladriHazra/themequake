// the opening. the uneasy line on the sheet (veil.ts) breaks out: the quake throws the name up out of it, as liquid metal, and then the hammer
// comes down through the whole sheet on its way to the page. the sheet has the colour of the other theme, so this is what the components do
import { begun, compiled, FULL, gently, mesh, program } from "$themequake/core/gl.js";
import { depth } from "$lib/melt";
import { THICK, WAVE, WRITE, type Veil } from "$lib/veil";

/** Seconds from the first shock until the hammer is thrown, if it is there by then. */
export const THROW = 1.22;
/** From here on the name stands. until the throw, other things may be got ready beside it. */
const STANDS = 0.95;
/** So long after the sheet was first seen it breaks, with the hammer or without. */
const LAST = 4.2;
const NAME = ["Theme", "quake"];
const K = 46;
const EM = 300; // how many dots high a letter is kept. these are larger on the screen than the headline
const TOP = `#version 300 es
precision highp float; precision highp sampler2D; in vec2 v_uv; out vec4 o;
#define sat(x) clamp(x,0.,1.)
float ss(float a,float b,float x){ float t=sat((x-a)/(b-a)); return t*t*(3.-2.*t); }
`;
// the line, as how deep inside it you are. the shock runs along it first
const WIRE = `${TOP} uniform vec2 u_size,u_ends; uniform float u_em,u_sec,u_q,u_burst,u_thick,u_from;
${WAVE}
float peak(float a){ float s=sin(a); return s*s*s*s*s; }
float shock(float x){ float e=(x-u_from)/u_size.x,k=6.2831853/u_em,a=x-u_from; return exp(-e*e*11.)*u_burst*(peak(a*k*1.15-u_q*9.)*(.75+.25*sin(a*k*.37+u_q*13.))+.38*peak(a*k*2.7+u_q*21.)+.10*sin(a*k*7.3-u_q*47.)); }
float at(float x){ return wave(x,u_sec)*(1.-ss(.25,.7,u_q))+shock(x); }
void main(){ vec2 p=v_uv*u_size; float y=p.y-u_size.y*.5,d=1e4; vec2 a=vec2(-15.,at(p.x-15.)-y);
  // the nearest of a few short straight pieces round here. one slope alone would leave threads hanging off every peak
  for(int i=1;i<11;i++){ vec2 b=vec2(float(i)*3.-15.,at(p.x+float(i)*3.-15.)-y),e=b-a; d=min(d,length(a-e*sat(dot(a,e)/dot(e,e)))); a=b; }
  float end=min(p.x-u_ends.x,u_ends.y-p.x),k=ss(-.02*u_em,.24*u_em,end); float f=(u_thick*k-d)/u_em; if(end<0.) f=min(f,end/u_em);
  o=vec4(max(exp(clamp(f,-.22,.22)*${K}.)-exp(-.17*${K}.),0.),0.,0.,1.); }`;
// every letter is pulled up out of the line, so at first it is as flat as that. a_at: where it stands, a_box: its picture around that, a_move: how high it is, how wide, how turned
const GLYPH_V = `#version 300 es
precision highp float;
layout(location=0) in vec2 a_c; layout(location=1) in vec4 a_at; layout(location=2) in vec4 a_box; layout(location=3) in vec4 a_uv; layout(location=4) in vec4 a_move;
uniform vec2 u_size; out vec2 v_uv;
void main(){ vec2 k=a_c*.5+.5,q=a_box.xy+k*a_box.zw,m=vec2(a_at.z,0.); float c=cos(a_move.z),s=sin(a_move.z); q-=m; q.x*=a_move.y; q=vec2(c*q.x-s*q.y,s*q.x+c*q.y)+m;
  vec2 p=a_at.xy+q; float mid=u_size.y*.5; p.y=mid+(p.y-mid)*a_move.x+a_move.w; v_uv=a_uv.xy+k*a_uv.zw; gl_Position=vec4(p.x/u_size.x*2.-1.,p.y/u_size.y*2.-1.,0.,1.); }`;
const GLYPH_F = `${TOP} uniform sampler2D u_a; void main(){ float d=texture(u_a,v_uv).r; o=vec4(max(exp(clamp(d,-.22,.22)*${K}.)-exp(-.17*${K}.),0.),0.,0.,1.); }`;
const SCENE = `${TOP} uniform sampler2D u_f,u_paint; uniform vec2 u_size,u_from; uniform vec3 u_ground,u_shade; uniform float u_half,u_em,u_q,u_sec,u_dark,u_px,u_grow,u_gleam;
float field(vec2 uv){ return log(texture(u_f,uv).r+exp(-.17*${K}.))/${K}.; }
float hash(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
float vn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y); }
float pane(vec3 r,vec3 b,vec2 s,float w){ vec3 t=normalize(cross(vec3(0,1,0),b)),v=cross(b,t); float d=dot(r,b); vec2 q=abs(vec2(dot(r,t),dot(r,v))/max(d,.05))-s; return (1.-ss(-w,w,q.x))*(1.-ss(-w,w,q.y))*ss(0.,.2,d); }
// the painting of the plume, from its white fire down to where it is violet. below that it ends
vec3 art(vec2 at,float l){ vec3 c=textureLod(u_paint,vec2(abs(fract(at.x*.5+.5)*2.-1.),clamp(at.y,.46,.90)),l).rgb; return c*c; }
void main(){
  vec2 p=v_uv*u_size,a=p-u_from; float wide=max(u_size.x,u_size.y);
  // the sheet itself: the shock runs out through it in rings, and the light that grazes it shows them
  float r=length(a)/wide,front=u_q*1.15,ring=sin((r-front)*88.)*ss(front,front-.03,r)*exp(-max(front-r,0.)*11.)*exp(-u_q*.9)*ss(0.,.1,u_q);
  float lean=dot(a/max(length(a),1.),normalize(vec2(-.6,-.8)))*ring; vec3 col=u_ground+mix(vec3(.10,.085,.07),vec3(.17,.155,.16),u_dark)*lean;
  float f=field(v_uv),s=f+u_grow; vec2 e=vec2(.017*u_em)/u_size;
  vec2 g=vec2(field(v_uv+vec2(e.x,0.))-field(v_uv-vec2(e.x,0.)),field(v_uv+vec2(0.,e.y))-field(v_uv-vec2(0.,e.y)))/.034; float gl=length(g); vec2 dir=g/max(gl,.08);
  vec2 q=p/u_size.x*1.25,here=vec2(.5+(v_uv.x-.5)*.74+sin(u_sec*.9+v_uv.x*5.)*.02,.725+(p.y-u_size.y*.5)/u_half*.17+sin(u_sec*1.3+v_uv.x*9.)*.018);
  // it stands off the sheet and shines on it
  float sh=ss(-.10,.05,field(v_uv-vec2(-.035,.075)*u_em/u_size)+u_grow); sh*=ss(0.,.2,u_q); col*=1.-sh*mix(.20,.62,u_dark);
  float shine=max(exp(min(f+.03,0.)*7.)-.30,0.)*1.4*ss(0.,.2,u_q); vec3 lit=sqrt(art(here,5.)); col=mix(col,lit,shine*mix(.12,.15,u_dark));
  if(s>-.02){
    float R=.088,t=sat(s/R),c=1.-t; float n0=vn(q*17.+vec2(u_sec*.9,u_sec*.3)),n1=vn(q*17.+vec2(7.3-u_sec*.5,u_sec*.8)); vec2 wob=(vec2(n0,n1)-.5)*.5*exp(-max(u_q-.35,0.)*1.1);
    vec2 nx=-dir*c*min(gl,1.)+wob*t; nx*=min(1.,.97/max(length(nx),1e-3)); vec3 n=vec3(nx.x,-nx.y,sqrt(max(1.-dot(nx,nx),.02)));
    vec3 paint=art(here+nx*vec2(.05,.10),.6),far=art(here+vec2(n.x,-n.y)*vec2(.3,.3),4.5),re=reflect(vec3(0.,0.,-1.),n); float fr=pow(1.-n.z,3.);
    float key=pane(re,normalize(vec3(-.45,.72,.52)),vec2(.42,.2),.10),side=pane(re,normalize(vec3(.86,.15,.42)),vec2(.07,.7),.10);
    // one long lamp is drawn past the whole name while it stands
    float lamp=(p.x-u_gleam*u_size.x+(p.y-u_size.y*.5)*.45)/u_em+nx.x*.9; float gleam=exp(-lamp*lamp*26.)+.35*exp(-(lamp-.42)*(lamp-.42)*90.);
    float lum=dot(paint,vec3(.3,.55,.15)); vec3 m=mix(vec3(lum),paint,1.5)*1.25; m=max(m,0.)+vec3(.02,.03,.16)*(1.-ss(0.,.16,lum));
    m*=.58+.6*sat(dot(n,normalize(vec3(-.4,.7,.6)))); m=mix(m,far*2.3+vec3(.01,.015,.05),fr*.75); m+=vec3(1.,.97,.92)*(key*1.25+side*.8+gleam*.8*(.3+.7*c));
    m=m/(1.+max(max(max(m.r,m.g),m.b)-.7,0.)*.6); m=pow(max(m,0.),vec3(.5)); float w=u_px/u_em;
    // at first it has the plain colours the line was drawn in, so nobody sees one become the other
    float x=v_uv.x; vec3 thin=mix(mix(vec3(1.,.541,.361),vec3(.949,.376,.624),sat(x/.3)),mix(vec3(.604,.42,1.),vec3(.373,.553,1.),sat((x-.6)/.4)),sat((x-.3)/.3)); m=mix(thin,m,ss(0.,.16,u_q)); col=mix(col,m,ss(-w,w,s)); }
  // the hammer on its way
  float h=length((p-u_shade.xy)/wide); col*=1.-u_shade.z*exp(-h*h*60.);
  o=vec4(col+(hash(gl_FragCoord.xy)-.5)/255.,1.); }`;
// the sheet in pieces. they go out from where it was hit, the near ones first and fastest, and turn in the light
const SHARD_V = `#version 300 es
precision highp float;
layout(location=0) in vec2 a_p; layout(location=1) in vec2 a_m; layout(location=2) in float a_e; layout(location=3) in vec4 a_r;
uniform vec2 u_size,u_hit; uniform float u_t,u_cast; out vec2 v_uv; out vec3 v_n; out float v_e,v_a,v_gone,v_far; out vec2 v_o;
mat3 spin(vec3 k,float a){ float c=cos(a),s=sin(a),t=1.-c; return mat3(t*k.x*k.x+c,t*k.x*k.y+s*k.z,t*k.x*k.z-s*k.y,t*k.x*k.y-s*k.z,t*k.y*k.y+c,t*k.y*k.z+s*k.x,t*k.x*k.z+s*k.y,t*k.y*k.z-s*k.x,t*k.z*k.z+c); }
void main(){ float unit=max(u_size.x,u_size.y); vec2 e=a_m-u_hit; float d=length(e)/unit,near=exp(-d*6.),l=max(u_t-.06-d*.16,0.);
  vec2 dir=normalize(normalize(e+1e-3)+(a_r.xy-.5)*.7); float go=l*(1.+l*.9);
  vec3 c=vec3(a_m+dir*(.45+1.5*near)*(.7+.6*a_r.z)*go*unit+vec2(0.,1.15*l*l)*unit,(.28+1.05*near)*(.5+a_r.w)*go*unit);
  float turn=(1.1+5.5*near+3.*a_r.z*a_r.z)*l; mat3 m=spin(normalize(vec3(-dir.y+(a_r.x-.5),dir.x+(a_r.y-.5),(a_r.w-.5)*.9)),turn);
  vec3 q=m*vec3(a_p-a_m,0.)+c; v_n=m*vec3(0.,0.,1.); v_far=turn;
  float F=unit*1.3; vec2 s=u_size*.5; if(u_cast>0.){ q.xy+=vec2(.05,.11)*q.z+vec2(.006,.012)*unit*sat01(l*9.); q.z=0.; }
  float w=max(F-q.z,F*.12)/F; vec2 o=(q.xy-s)/w+s; v_o=(o-s)/unit; gl_Position=vec4((o.x/u_size.x*2.-1.)*w,(1.-o.y/u_size.y*2.)*w,0.,w);
  v_uv=a_p/u_size; v_e=a_e; v_a=1.-smoothstep(.34,.74,l); v_gone=ss01(u_t*5.-d*1.3); }`
  .replace("void main", "float sat01(float x){ return clamp(x,0.,1.); } float ss01(float x){ x=sat01(x*6.); return x*x*(3.-2.*x); }\nvoid main");
const SHARD_F = `#version 300 es
precision highp float; uniform sampler2D u_was; uniform float u_cast,u_dark,u_edge; in vec2 v_uv; in vec3 v_n; in float v_e,v_a,v_gone,v_far; in vec2 v_o; out vec4 o;
void main(){ if(u_cast>0.){ float a=.055*v_a*clamp(v_far*3.,0.,1.)*smoothstep(0.,40.,v_e); o=vec4(0.,0.,0.,a); return; }
  vec3 c=texture(u_was,vec2(v_uv.x,1.-v_uv.y)).rgb,n=v_n; if(n.z<0.) n=-n; float on=clamp(v_far*4.,0.,1.);
  vec3 L=normalize(vec3(-.45,-.62,.64)); c*=mix(1.,.45+.86*max(dot(n,L),0.),on); // it is polished: a long lamp and a broad window pass over it as it turns
  vec3 r=reflect(normalize(vec3(v_o,-1.1)),n); float lamp=exp(-pow((r.x*.8+r.y*.6+.42)*7.,2.))+.45*exp(-pow((r.x*.8+r.y*.6-.18)*16.,2.)); c+=mix(vec3(1.,.97,.92),vec3(.86,.80,1.),.35)*lamp*on*mix(.20,.30,u_dark);
  // where it is broken it is bright
  float w=fwidth(v_e),rim=1.-smoothstep(w*u_edge*.4,w*u_edge,v_e),cut=1.-smoothstep(0.,w*u_edge*6.,v_e); vec2 g=vec2(dFdx(v_e),dFdy(v_e)); float face=dot(g/max(length(g),1e-5),normalize(vec2(.55,-.83)));
  c+=vec3(1.,.95,.97)*rim*v_gone*mix(-.24+.30*face,.34+.46*face,u_dark)+vec3(.82,.74,1.)*cut*on*(mix(-.05,.05,u_dark)+.13*face); o=vec4(clamp(c,0.,1.)*v_a,v_a); }`;

/** Every piece as triangles around its middle: place, middle, how far from its edge, four numbers of its own. */
function pieces(w: number, h: number, x: number, y: number): Float32Array {
  let seed = 11;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const unit = Math.max(w, h);
  const ring = [0, 0.045, 0.11, 0.2, 0.33, 0.52, 0.8, 1.9];
  const step = [4, 3, 2, 2, 2, 1, 1]; // how many of the finest wedges one piece takes up
  const N = 24;
  const ways = Array.from({ length: N }, (_, i) => ((i + (rnd() - 0.5) * 0.75) / N) * Math.PI * 2);
  const at = ring.map((r, j) => ways.map((a) => {
    const far = r * unit * (j ? 0.8 + rnd() * 0.4 : 0);
    const b = a + (rnd() - 0.5) * 0.09;
    return [x + Math.cos(b) * far, y + Math.sin(b) * far] as [number, number];
  }));
  const out: number[] = [];
  const piece = (list: [number, number][]) => {
    const pts = list.filter((p, i) => Math.hypot(p[0] - list[(i + 1) % list.length]![0], p[1] - list[(i + 1) % list.length]![1]) > 0.5);
    if (pts.length < 3) return;
    const m = [0, 1].map((k) => pts.reduce((a, p) => a + p[k]!, 0) / pts.length);
    // nothing of it can ever be seen
    if (pts.every((p) => p[0] < 0) || pts.every((p) => p[0] > w) || pts.every((p) => p[1] < 0) || pts.every((p) => p[1] > h)) return;
    const own = [rnd(), rnd(), rnd(), rnd()];
    pts.forEach((p, i) => {
      const n = pts[(i + 1) % pts.length]!;
      const long = Math.hypot(n[0] - p[0], n[1] - p[1]);
      const deep = Math.abs((n[0] - p[0]) * (m[1]! - p[1]) - (n[1] - p[1]) * (m[0]! - p[0])) / (long || 1);
      out.push(...p, ...m, 0, ...own, ...n, ...m, 0, ...own, ...m, ...m, deep, ...own);
    });
  };
  for (let j = 0; j < ring.length - 1; j++)
    for (let i = 0; i < N; i += step[j]!) {
      const k = step[j]!;
      const idx = Array.from({ length: k + 1 }, (_, n) => (i + n) % N);
      const low = idx.map((n) => at[j]![n]!);
      const top = idx.map((n) => at[j + 1]![n]!);
      // some break once more, across
      if (j > 0 && rnd() < 0.55) piece([...low, top[k]!]), piece([low[0]!, top[k]!, ...top.slice(0, -1).reverse()]);
      else piece([...low, ...top.reverse()]);
    }
  return new Float32Array(out);
}

const ease = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

export type Quake = Awaited<ReturnType<typeof raise>>;
/** Gets the line's way into the name ready, and nothing else. What the sheet breaks into comes after, with more(). */
export async function raise(veil: Veil, font: string, painting: string) {
  const canvas = veil.el.lastElementChild as HTMLCanvasElement;
  const gl = canvas.getContext("webgl2", { alpha: true, premultipliedAlpha: true, antialias: true, depth: false, powerPreference: "high-performance" });
  if (!gl?.getExtension("EXT_color_buffer_float")) return null;
  gl.getExtension("OES_texture_float_linear");
  canvas.style.visibility = "hidden";
  // these are built beside the page while the letters are worked out
  const flat = FULL.replace(".5-a_pos.y*.5", ".5+a_pos.y*.5"); // v_uv runs down the page everywhere, and so do the rows of the field
  const [wire, glyph, scene] = [program(gl, flat, WIRE), program(gl, GLYPH_V, GLYPH_F), program(gl, FULL, SCENE)];
  begun(gl, { rank: 0 });
  const img = new Image();
  img.src = painting;
  const seen = img.decode();
  seen.catch(() => {});
  await document.fonts.load(font.replace("$", "99px"), NAME.join(""));
  const [w, h] = [veil.el.clientWidth, veil.el.clientHeight];
  let dpr = Math.min(devicePixelRatio, 2, Math.sqrt(4.2e6 / (w * h)));
  const ground = getComputedStyle(canvas.parentElement!).getPropertyValue("--sheet").trim();
  const tone = [1, 3, 5].map((i) => parseInt(ground.slice(i, i + 2), 16) / 255);
  const dark = tone[0]! < 0.5 ? 1 : 0;

  // the letters, as depths, and where each one stands. on a narrow screen the name takes two lines
  const pen = document.createElement("canvas").getContext("2d", { willReadFrequently: true })!;
  const face = font.replace("$", `${EM}px`);
  pen.font = face;
  const lines = w < h * 0.85 ? NAME : [NAME.join("")];
  const TIGHT = -0.012 * EM;
  const long = (s: string) => pen.measureText(s).width + TIGHT * (s.length - 1);
  const em = Math.min((w * (lines.length > 1 ? 0.9 : 0.91) * EM) / Math.max(...lines.map(long)), h * (lines.length > 1 ? 0.3 : 0.52));
  const k = em / EM;
  const pad = Math.ceil(0.17 * EM);
  const cells = [...new Set(NAME.join(""))].map((ch) => {
    const m = pen.measureText(ch);
    const [l, t] = [Math.ceil(m.actualBoundingBoxLeft) + pad, Math.ceil(m.actualBoundingBoxAscent) + pad];
    return { ch, l, t, w: l + Math.ceil(m.actualBoundingBoxRight) + pad, h: t + Math.ceil(m.actualBoundingBoxDescent) + pad, x: 0 };
  });
  const [W, H] = [cells.reduce((a, c) => ((c.x = a), a + c.w), 0), Math.max(...cells.map((c) => c.h))];
  const from = [w * 0.46, h / 2];
  const letters = lines.flatMap((line, n) => {
    const left = (w - long(line) * k) / 2;
    // the middle of the small letters stands on the line
    const foot = h / 2 + em * 0.225 + (lines.length > 1 ? (n - 0.5) * em * 0.92 : 0);
    return [...line].map((ch, i) => {
      const c = cells.find((c) => c.ch === ch)!;
      const x = left + (long(line.slice(0, i + 1)) - pen.measureText(ch).width) * k;
      const mid = (pen.measureText(ch).width * k) / 2;
      return { c, x, y: foot, mid, late: 0.13 + (Math.abs(x + mid - from[0]!) / w) * 0.62 + ((i * 7) % 3) * 0.018, turn: (((i * 5 + n * 3) % 7) / 3 - 1) * 0.16 };
    });
  });
  const ends = [Math.min(...letters.map((l) => l.x)) + em * 0.2, Math.max(...letters.map((l) => l.x)) + em * 0.3];
  const atlas = gl.createTexture()!;
  const soft = (near: number = gl.LINEAR) => {
    for (const s of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, s, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, near);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  };
  gl.bindTexture(gl.TEXTURE_2D, atlas);
  gl.texStorage2D(gl.TEXTURE_2D, 1, gl.R16F, W, H);
  soft();
  gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
  for (const c of cells) {
    await new Promise((r) => setTimeout(r)); // one at a time, so the line goes on
    [pen.canvas.width, pen.canvas.height] = [c.w, c.h];
    pen.font = face;
    pen.fillText(c.ch, c.l, c.t);
    const d = depth(pen.getImageData(0, 0, c.w, c.h).data, c.w, c.h, EM);
    gl.bindTexture(gl.TEXTURE_2D, atlas);
    gl.texSubImage2D(gl.TEXTURE_2D, 0, c.x, 0, c.w, c.h, gl.RED, gl.FLOAT, d);
  }
  await seen;
  const paint = gl.createTexture()!;
  gl.bindTexture(gl.TEXTURE_2D, paint);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
  gl.generateMipmap(gl.TEXTURE_2D);
  soft(gl.LINEAR_MIPMAP_LINEAR);

  let shard: ReturnType<typeof program>;
  const all = mesh(gl, [2]).fill(new Float32Array([-1, -1, 3, -1, -1, 3]));
  const quads = mesh(gl, [4, 4, 4, 4], { each: true, usage: gl.DYNAMIC_DRAW });
  const bits = mesh(gl, [2, 2, 1, 4]);
  const less = Math.min(dpr, 2200 / Math.max(w, h));
  const room = { w: Math.round(w * less), h: Math.round(h * less) };
  const sheet = gl.createTexture()!;
  gl.bindTexture(gl.TEXTURE_2D, sheet);
  gl.texStorage2D(gl.TEXTURE_2D, 1, gl.R16F, room.w, room.h);
  soft();
  const fbo = gl.createFramebuffer()!;
  gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, sheet, 0);
  const still = gl.createTexture()!;
  const resize = () => {
    [canvas.width, canvas.height] = [Math.round(w * dpr), Math.round(h * dpr)];
    gl.bindTexture(gl.TEXTURE_2D, still);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, canvas.width, canvas.height, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    soft();
  };
  resize();

  const data = new Float32Array(letters.length * 16);
  /** The sheet, so long after the first shock. coming: the hammer's shadow on it, place and strength. */
  function paintName(q: number, sec: number, coming: number[]) {
    letters.forEach((l, i) => {
      const a = q - l.late;
      // it shoots up past its height, comes back and shivers until it stands
      const up = a <= 0 ? 0 : 1 - Math.exp(-a * 7.2) * (Math.cos(a * 15) - 0.1 * Math.sin(a * 15));
      // and once more when the hammer is about to come
      const shiver = a <= 0 ? 0 : Math.exp(-a * 3.4) + 0.16 * ease(sent - 0.1, sent + 0.35, q) + 0.035 * ease(THROW, THROW + 1, Math.min(q, sent));
      data.set([l.x, l.y, l.mid, 0, -l.c.l * k, -l.c.t * k, l.c.w * k, l.c.h * k, l.c.x / W, 0, l.c.w / W, l.c.h / H, up, 1 + (1 - up) * 0.16, l.turn * shiver * Math.cos(a * 17), shiver * Math.sin(a * 61 + i) * em * 0.018], i * 16);
    });
    gl!.bindFramebuffer(gl!.FRAMEBUFFER, fbo);
    gl!.viewport(0, 0, room.w, room.h);
    gl!.clearColor(0, 0, 0, 0);
    gl!.clear(gl!.COLOR_BUFFER_BIT);
    gl!.enable(gl!.BLEND);
    gl!.blendFunc(gl!.ONE, gl!.ONE);
    const into = ease(0.3, 0.78, q); // the line runs into the name
    const burst = em * 0.5 * ease(0, 0.18, q) * (1 - ease(0.24, 0.6, q));
    if (into < 1) wire({ u_size: [w, h], u_ends: [-em + (ends[0]! + em) * into, w + em + (ends[1]! - w - em) * into], u_em: em, u_sec: sec, u_q: q, u_burst: burst, u_thick: (THICK + em * 0.011 * ease(0, 0.2, q)) * (1 - ease(0.55, 0.8, q) * 1.6), u_from: from[0]! }), all.draw();
    glyph({ u_a: atlas, u_size: [w, h] });
    quads.fill(data.subarray(0, letters.length * 16)).draw();
    gl!.disable(gl!.BLEND);
    gl!.bindFramebuffer(gl!.FRAMEBUFFER, null);
    gl!.viewport(0, 0, canvas.width, canvas.height);
    scene({ u_f: sheet, u_paint: paint, u_size: [w, h], u_from: from, u_ground: tone, u_shade: coming, u_half: em * (lines.length > 1 ? 0.95 : 0.5), u_em: em, u_q: q, u_sec: sec, u_dark: dark, u_px: w / canvas.width, u_grow: 0.03 * ease(0.1, 0.5, q), u_gleam: -0.3 + 1.7 * ease(0.55, 1.45, q < 1.6 ? q : 0.5 + ((q - 1.6) % 1.5)) });
    all.draw();
  }
  const keep = () => (gl!.bindTexture(gl!.TEXTURE_2D, still), gl!.copyTexSubImage2D(gl!.TEXTURE_2D, 0, 0, 0, 0, 0, canvas.width, canvas.height));
  function paintBits(t: number, x: number, y: number) {
    gl!.viewport(0, 0, canvas.width, canvas.height);
    gl!.clearColor(0, 0, 0, 0);
    gl!.clear(gl!.COLOR_BUFFER_BIT);
    gl!.enable(gl!.BLEND);
    gl!.blendFunc(gl!.ONE, gl!.ONE_MINUS_SRC_ALPHA);
    for (const cast of [1, 0]) shard({ u_was: still, u_size: [w, h], u_hit: [x, y], u_t: t, u_cast: cast, u_dark: dark, u_edge: 2.2 * dpr }), bits.draw();
    gl!.disable(gl!.BLEND);
  }
  const free = () => gl!.getExtension("WEBGL_lose_context")?.loseContext();
  // since the first shock, since the line began, the last picture, since the sheet broke, when the hammer was sent
  let [q, sec, last, broke, sent] = [0, 0, 0, -1, 1e9];
  let whole = false; // it can break
  let on = false;
  await compiled(gl, { rank: 0 });
  await gently(gl, () => paintName(0.3, 0, [0, 0, 0]), { rank: 0 });
  /** What is left to get ready. */
  async function more(rank: () => number) {
    shard = program(gl!, SHARD_V, SHARD_F);
    await compiled(gl!, { rank });
    // drawn into nothing: the name is on the canvas by now. the pieces go onto the same kind of picture as later
    const [x, y] = [w / 2, h / 2];
    await gently(gl!, () => {
      if (broke >= 0) return;
      bits.fill(pieces(w, h, x, y));
      gl!.enable(gl!.SCISSOR_TEST);
      gl!.scissor(0, 0, 1, 1);
      gl!.viewport(0, 0, canvas.width, canvas.height);
      gl!.enable(gl!.BLEND);
      gl!.blendFunc(gl!.ONE, gl!.ONE_MINUS_SRC_ALPHA);
      shard({ u_was: still, u_size: [w, h], u_hit: [x, y], u_t: 0.1, u_cast: 1, u_dark: dark, u_edge: 2.2 * dpr });
      bits.draw();
      gl!.disable(gl!.BLEND);
      gl!.disable(gl!.SCISSOR_TEST);
    }, { rank });
    whole = true;
  }

  let [x, y] = [0, 0];
  let coming = [0, 0, 0];
  let frame = 0;
  let over = () => {};
  let slow = 0;
  function strike(px: number, py: number) {
    if (broke >= 0 || !veil.up) return;
    if (!whole) return away();
    [x, y, broke] = [px, py, 0];
    paintName(q, sec, coming);
    keep();
    bits.fill(pieces(w, h, x, y));
    // from now on the page is there to be used
    veil.el.style.background = "none";
    veil.el.style.pointerEvents = "none";
    veil.wipe();
    paintBits(0, x, y);
  }
  // somebody was faster than the pieces
  function away() {
    broke = 0;
    cancelAnimationFrame(frame);
    veil.el.style.pointerEvents = "none";
    veil.el.animate({ opacity: 0 }, { duration: 260, fill: "forwards" }).finished.then(end, end);
  }
  function end() {
    cancelAnimationFrame(frame);
    veil.done();
    free();
    over();
  }
  /** Goes on from the line. ready: the hammer is there. thrown: now it has to set off; if it can't, the next shock breaks the sheet. gone: nothing is left of it. skipped: somebody wants to get on. */
  function begin({ ready, thrown, broken, gone, skipped }: { ready: () => boolean; thrown: () => boolean; broken: () => void; gone: () => void; skipped: () => void }) {
    over = gone;
    on = true;
    canvas.style.visibility = "";
    let alone = false;
    sec = veil.take((px, py) => {
      // somebody does not wait for the hammer: it breaks where they press
      if (broke >= 0) return;
      sent = Math.min(sent, q);
      skipped();
      strike(px < 0 ? w / 2 : px, py < 0 ? h / 2 : py);
    });
    const tick = (now: number) => {
      const real = last ? now - last : 0;
      const dt = Math.min(real / 1000, 1 / 24);
      // a machine that can't keep up gets fewer dots
      slow = real > 26 ? slow + 1 : Math.max(0, slow - 0.5);
      if (slow > 4 && broke < 0 && dpr > 0.7) (dpr = Math.max(0.7, dpr * 0.6)), (slow = 0), resize();
      last = now;
      q += dt;
      sec += dt;
      if (broke >= 0) {
        broke += dt;
        if (broke > 1.02) return end();
        paintBits(broke, x, y);
      } else {
        paintName(q, sec, coming);
        if (q >= THROW && sent > q && (ready() || veil.t > LAST)) (sent = q), (alone = !thrown());
        // nothing came. then it is the quake itself that breaks it
        if (alone && q > sent + 0.34) broken(), strike(w * 0.56, h * 0.5);
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
  }
  return { begin, strike, shade: (px: number, py: number, dim: number) => void (coming = [px, py, dim]), free, end, more,
    /** It moves fast now, and nothing may get in between. */
    get busy() { return on ? broke >= 0 || sent < 1e9 || q < STANDS : veil.t > WRITE - 0.15; } };
}
