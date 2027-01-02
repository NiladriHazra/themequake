// the headline, molten. heat runs through the letters as a liquid: it comes from where the hammer hit and from the pointer,
// it flows, and where a letter is hot it swells, closes the gap to the next one and shows the painting that runs inside it.
// the letters themselves stay ordinary text underneath. this only draws the hot part, and nothing at all once it is cold.
// while the page is dented it draws the letters as well, printed on a sheet that gives way under a weight
import { compiled, FULL, gently, mesh, program } from "$themequake/core/gl.js";

export type Place = { ch: string; x: number; y: number; ox: number; oy: number; dx: number; dy: number; a: number };
type Target = { tex: WebGLTexture; fbo: WebGLFramebuffer; w: number; h: number };

const TOP = `#version 300 es
precision highp float; precision highp sampler2D; in vec2 v_uv; out vec4 o;
#define sat(x) clamp(x,0.,1.)
float ss(float a,float b,float x){ float t=sat((x-a)/(b-a)); return t*t*(3.-2.*t); }
`;
// the water: speed in xy, heat in z, and a second sheet that says how far the paint has been carried
const ADVECT = `${TOP} uniform sampler2D u_v,u_a; uniform vec2 u_grid; uniform float u_dt,u_keep,u_cool;
void main(){ vec2 uv=v_uv-texture(u_v,v_uv).xy*u_dt/u_grid; vec4 c=texture(u_a,uv); o=vec4(c.xy*u_keep,c.z*u_cool-(1.-u_cool)*.02,c.w); o.z=max(o.z,0.); }`;
const CARRY = `${TOP} uniform sampler2D u_v,u_a; uniform vec2 u_grid; uniform float u_dt,u_keep;
void main(){ vec2 v=texture(u_v,v_uv).xy*u_dt; o=vec4((texture(u_a,v_uv-v/u_grid).xy-v)*u_keep,0.,1.); }`;
const SPLAT = `${TOP} uniform sampler2D u_a; uniform vec2 u_grid,u_p,u_q,u_push; uniform float u_r,u_heat,u_burst,u_top,u_add;
void main(){ vec2 p=v_uv*u_grid,d=u_q-u_p; float t=sat(dot(p-u_p,d)/max(dot(d,d),1e-4)); vec2 e=p-u_p-d*t; float k=exp(-dot(e,e)/(u_r*u_r));
  vec4 c=texture(u_a,v_uv); c.xy+=u_push*k+e/max(length(e),.5)*u_burst*k; c.z=max(c.z,min(c.z*u_add+u_heat*k,u_top)); o=c; }`;
const DIV = `${TOP} uniform sampler2D u_v; uniform vec2 u_grid; void main(){ vec2 e=1./u_grid;
  o=vec4(.5*(texture(u_v,v_uv+vec2(e.x,0.)).x-texture(u_v,v_uv-vec2(e.x,0.)).x+texture(u_v,v_uv+vec2(0.,e.y)).y-texture(u_v,v_uv-vec2(0.,e.y)).y),0.,0.,1.); }`;
const SOLVE = `${TOP} uniform sampler2D u_a,u_d; uniform vec2 u_grid; void main(){ vec2 e=1./u_grid;
  o=vec4((texture(u_a,v_uv+vec2(e.x,0.)).x+texture(u_a,v_uv-vec2(e.x,0.)).x+texture(u_a,v_uv+vec2(0.,e.y)).x+texture(u_a,v_uv-vec2(0.,e.y)).x-texture(u_d,v_uv).x)*.25,0.,0.,1.); }`;
const FREE = `${TOP} uniform sampler2D u_a,u_d; uniform vec2 u_grid; void main(){ vec2 e=1./u_grid; vec4 c=texture(u_a,v_uv);
  c.xy-=.5*vec2(texture(u_d,v_uv+vec2(e.x,0.)).x-texture(u_d,v_uv-vec2(e.x,0.)).x,texture(u_d,v_uv+vec2(0.,e.y)).x-texture(u_d,v_uv-vec2(0.,e.y)).x); o=c; }`;
// every letter as how deep inside it you are. added up so that letters that come close run into each other
const GLYPH_V = `#version 300 es
precision highp float;
layout(location=0) in vec2 a_c; layout(location=1) in vec4 a_at; layout(location=2) in vec4 a_box; layout(location=3) in vec4 a_uv; layout(location=4) in float a_turn; layout(location=5) in vec3 a_ink;
uniform vec2 u_size,u_own; uniform float u_up; uniform vec4 u_dent; out vec2 v_uv;
// one dent for the whole sheet. how far a dot of ink gives way depends on how far it is from the weight and on nothing else: not on its letter,
// not on its word. x, y: where the weight lies, z: how wide it is, w: seconds since it fell, less than 0 is a flat sheet
vec2 give(vec2 p){ if(u_dent.w<0.) return p; vec2 e=u_dent.xy-p; float r=max(length(e)/u_dent.z,.001),t=u_dent.w-max(r-.7,0.)/SPEED; if(t<=0.) return p;
  float in0=min(t/.1,1.); in0*=in0*(3.-2.*in0);
  // down at once, the weight lies in it for a moment, then it springs back past flat and comes to rest. small waves run out on top of that
  float b=max(t-.2,0.),s=in0*(.9+.1*min(t/.2,1.))*exp(-b*3.2)*(cos(b*6.5)+.49*sin(b*6.5))+.09*sin(t*50.)*exp(-t*5.); s*=1.-smoothstep(float(SETTLE)-.45,float(SETTLE),u_dent.w);
  return p+e*tanh(DEEP*exp(-r*r/WIDE)*s/r); }
void main(){ vec2 q=a_box.xy+(a_c*.5+.5)*a_box.zw; float c=cos(a_turn),s=sin(a_turn),k=cos(a_ink.z),l=sin(a_ink.z); vec2 p=give(a_at.xy+a_at.zw+vec2(c*q.x-s*q.y,s*q.x+c*q.y));
  v_uv=u_own.x>0.?(a_ink.xy+vec2(k*q.x-l*q.y,l*q.x+k*q.y))*u_own:a_uv.xy+(a_c*.5+.5)*a_uv.zw; gl_Position=vec4(p.x/u_size.x*2.-1.,(p.y/u_size.y*2.-1.)*u_up,0.,1.); }`;
const GLYPH_F = `${TOP} uniform sampler2D u_a; const float K=46.;
void main(){ float d=texture(u_a,v_uv).r; o=vec4(max(exp(clamp(d,-.22,.22)*K)-exp(-.17*K),0.),0.,0.,1.); }`;
// the same letters as plain ink, dot for dot the way the browser sets them
const PRINT_F = `${TOP} uniform sampler2D u_a; void main(){ o=texture(u_a,v_uv); }`;
const INK = `${TOP} uniform sampler2D u_f,u_v,u_c,u_paint; uniform vec2 u_size,u_grid; uniform float u_em,u_sec,u_dark,u_px,u_lift; const float K=46.;
float field(vec2 uv){ return log(texture(u_f,uv).r+exp(-.17*K))/K; }
float hash(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
float vn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y); }
float pane(vec3 r,vec3 b,vec2 s,float w){ vec3 t=normalize(cross(vec3(0,1,0),b)),v=cross(b,t); float d=dot(r,b); vec2 q=abs(vec2(dot(r,t),dot(r,v))/max(d,.05))-s; return (1.-ss(-w,w,q.x))*(1.-ss(-w,w,q.y))*ss(0.,.2,d); }
void main(){
  vec2 p=v_uv*u_size; vec3 w=texture(u_v,v_uv).xyz; float heat=w.z; if(heat<.012){ o=vec4(0.); return; }
  // it creeps in along a ragged front
  float rag=vn(p/u_em*9.+u_sec*.2)*.6+vn(p/u_em*23.)*.4,H=ss(.05,.62,heat+(rag-.5)*.10);
  float warm0=ss(.05,.7,heat),grow=.036*H,f=field(v_uv),s=f+grow; vec2 e=vec2(.016*u_em)/u_size;
  vec2 g=vec2(field(v_uv+vec2(e.x,0.))-field(v_uv-vec2(e.x,0.)),field(v_uv+vec2(0.,e.y))-field(v_uv-vec2(0.,e.y)))/(.032); float gl=length(g); vec2 dir=g/max(gl,.08);
  float R=.040+grow*.62,t=sat(s/R),c=1.-t; vec2 ge=3./u_grid; vec2 flow=vec2(texture(u_v,v_uv+vec2(ge.x,0.)).z-texture(u_v,v_uv-vec2(ge.x,0.)).z,texture(u_v,v_uv+vec2(0.,ge.y)).z-texture(u_v,v_uv-vec2(0.,ge.y)).z);
  vec2 drift=texture(u_c,v_uv).xy/u_grid*vec2(1.,u_size.y/u_size.x);
  vec2 q=p/u_size.x*1.25+drift*.9; float rip=vn(q*26.+vec2(u_sec*.35,0.))-vn(q*26.+vec2(.35,u_sec*.3));
  vec2 nx=-dir*c*min(gl,1.)+flow*.55+vec2(rip,vn(q*31.-u_sec*.3)-.5)*.16*t; nx*=min(1.,.97/max(length(nx),1e-3)); vec3 n=vec3(nx.x,-nx.y,sqrt(max(1.-dot(nx,nx),.02)));
  // the painting, seen through the liquid. on a phone the lines reach further down, so it is moved along to the same colours
  vec2 at=vec2(q.x*1.3,q.y*2.1+u_lift)+vec2(nx.x,nx.y)*.05; at=abs(fract(at*.5+.5)*2.-1.); vec3 paint=textureLod(u_paint,at,1.).rgb; paint*=paint; 
  vec3 far=textureLod(u_paint,abs(fract((at+n.xy*.35)*.5+.5)*2.-1.),4.5).rgb; far*=far;
  vec3 r=reflect(vec3(0.,0.,-1.),n); float fr=pow(1.-n.z,3.);
  float key=pane(r,normalize(vec3(-.45,.72,.52)),vec2(.42,.20),.05),side=pane(r,normalize(vec3(.86,.15,.42)),vec2(.07,.7),.06);
  float lum=dot(paint,vec3(.3,.55,.15)); vec3 col=mix(vec3(lum),paint,1.45)*1.14; col=max(col,0.)+vec3(.012,.03,.15)*(1.-ss(0.,.16,lum));
  col=mix(col,vec3(1.3,.5,.10),ss(.8,1.5,heat)*.7); col+=vec3(1.,.82,.5)*ss(1.1,1.6,heat)*1.1;
  col*=.62+.55*sat(dot(n,normalize(vec3(-.4,.7,.6)))); col=mix(col,far*2.2+vec3(.01,.015,.05),fr*.75); col+=vec3(1.,.97,.92)*(key*.95+side*.5);
  col=col/(1.+max(max(max(col.r,col.g),col.b)-.7,0.)*.6); col=pow(max(col,0.),vec3(.5)); 
  float edge=u_px/u_em,A=ss(-edge,edge,s)*ss(.0,.16,H);
  // it stands a little off the page, and shines on it
  float sh=ss(-.05,.06,field(v_uv-vec2(-.028,.055)*u_em/u_size)+grow)*H*mix(.26,.6,u_dark);
  float shine=max(exp(min(f+.036*warm0,0.)*15.)-.14,0.)*1.16*warm0*mix(.16,.40,u_dark); vec3 lit=textureLod(u_paint,abs(fract(vec2(q.x*1.3,q.y*2.1+u_lift)*.5+.5)*2.-1.),5.).rgb; vec3 warm=mix(vec3(1.,.46,.16),lit+vec3(.25,.05,.05),.55);
  vec4 under=vec4(mix(vec3(.10,.05,.04),vec3(0.),u_dark)*sh,sh); under=vec4(warm*shine,shine*mix(1.,.25,u_dark))+under*(1.-shine);
  o=vec4(col*A,A)+under*(1.-A); }`;

/** Seconds until a dented sheet is flat again. */
export const SETTLE = 1.85;
// every letter is a net of this many squares a side, or it could not bend
const NET = 12;
const net: number[] = [];
for (let y = 0; y < NET; y++)
  for (let x = 0; x <= NET; x++) {
    const at = (i: number, j: number) => [(i / NET) * 2 - 1, (j / NET) * 2 - 1];
    if (y && !x) net.push(...at(0, y)); // on to the next row without drawing anything
    net.push(...at(x, y), ...at(x, y + 1));
    if (x === NET && y < NET - 1) net.push(...at(x, y + 1));
  }
const GLYPH = GLYPH_V.replace("float(SETTLE)-.45", `${(SETTLE - 0.45).toFixed(3)}`).replace("float(SETTLE)", SETTLE.toFixed(3)).replace("SPEED", "5.").replace("DEEP", ".82").replace("WIDE", "2.1");
const EM = 200; // how many dots high a letter is kept
const PAD = 0.17; // how far around it, in letters
/** How deep inside the letter every dot is, in letter heights. */
export function depth(ink: Uint8ClampedArray, w: number, h: number, em = EM): Float32Array {
  const far = 1e9;
  const line = (f: Float64Array, n: number, v: Int32Array, z: Float64Array, d: Float64Array) => {
    let k = 0;
    v[0] = 0;
    z[0] = -far;
    z[1] = far;
    for (let q = 1; q < n; q++) {
      let s = 0;
      do s = (f[q]! + q * q - (f[v[k]!]! + v[k]! * v[k]!)) / (2 * q - 2 * v[k]!);
      while (s <= z[k]! && --k > -1);
      v[++k] = q;
      z[k] = s;
      z[k + 1] = far;
    }
    k = 0;
    for (let q = 0; q < n; q++) {
      while (z[k + 1]! < q) k++;
      d[q] = (q - v[k]!) ** 2 + f[v[k]!]!;
    }
  };
  const n = Math.max(w, h);
  const [f, d, z, v] = [new Float64Array(n), new Float64Array(n), new Float64Array(n + 1), new Int32Array(n)];
  const run = (grid: Float64Array) => {
    for (let x = 0; x < w; x++) {
      for (let y = 0; y < h; y++) f[y] = grid[y * w + x]!;
      line(f, h, v, z, d);
      for (let y = 0; y < h; y++) grid[y * w + x] = d[y]!;
    }
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) f[x] = grid[y * w + x]!;
      line(f, w, v, z, d);
      for (let x = 0; x < w; x++) grid[y * w + x] = d[x]!;
    }
  };
  const [out, inn] = [new Float64Array(w * h), new Float64Array(w * h)];
  for (let i = 0; i < w * h; i++) {
    const a = ink[i * 4 + 3]! / 255;
    // a dot that is half ink has the edge running through it
    out[i] = a >= 1 ? 0 : a <= 0 ? far : Math.max(0, 0.5 - a) ** 2;
    inn[i] = a >= 1 ? far : a <= 0 ? 0 : Math.max(0, a - 0.5) ** 2;
  }
  run(out);
  run(inn);
  return Float32Array.from(out, (o, i) => (Math.sqrt(inn[i]!) - Math.sqrt(o)) / em);
}

const pause = () => new Promise((r) => setTimeout(r));

export async function melt(canvas: HTMLCanvasElement, letters: Place[], font: string, painting: string, rank: () => number) {
  const gl = canvas.getContext("webgl2", { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, preserveDrawingBuffer: true });
  if (!gl?.getExtension("EXT_color_buffer_float")) return null;
  gl.getExtension("OES_texture_float_linear");
  // the alphabet of the headline, as depths
  const pen = document.createElement("canvas").getContext("2d", { willReadFrequently: true })!;
  const face = font.replace("$", `${EM}px`);
  pen.font = face;
  const chars = [...new Set(letters.map((l) => l.ch))];
  const pad = Math.ceil(PAD * EM);
  const cells = chars.map((ch) => {
    const m = pen.measureText(ch);
    const [l, t] = [Math.ceil(m.actualBoundingBoxLeft) + pad, Math.ceil(m.actualBoundingBoxAscent) + pad];
    return { ch, l, t, w: l + Math.ceil(m.actualBoundingBoxRight) + pad, h: t + Math.ceil(m.actualBoundingBoxDescent) + pad, x: 0, y: 0 };
  });
  const W = 2048;
  let [cx, cy, row] = [0, 0, 0];
  for (const c of [...cells].sort((a, b) => b.h - a.h)) {
    if (cx + c.w > W) (cx = 0), (cy += row), (row = 0);
    [c.x, c.y] = [cx, cy];
    cx += c.w;
    row = Math.max(row, c.h);
  }
  const H = cy + row;
  const atlas = gl.createTexture()!;
  gl.bindTexture(gl.TEXTURE_2D, atlas);
  gl.texStorage2D(gl.TEXTURE_2D, 1, gl.R16F, W, H);
  const soft = (near: number = gl.LINEAR) => {
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, near);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  };
  soft();
  gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
  for (const c of cells) {
    await pause(); // one letter at a time, so the page never waits
    pen.canvas.width = c.w;
    pen.canvas.height = c.h;
    pen.font = face;
    pen.fillText(c.ch, c.l, c.t);
    const d = depth(pen.getImageData(0, 0, c.w, c.h).data, c.w, c.h);
    gl.bindTexture(gl.TEXTURE_2D, atlas);
    gl.texSubImage2D(gl.TEXTURE_2D, 0, c.x, c.y, c.w, c.h, gl.RED, gl.FLOAT, d);
  }
  const img = new Image();
  img.src = painting;
  await img.decode();
  const paint = gl.createTexture()!;
  gl.bindTexture(gl.TEXTURE_2D, paint);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
  gl.generateMipmap(gl.TEXTURE_2D);
  soft(gl.LINEAR_MIPMAP_LINEAR);

  const flat = FULL.replace(".5-a_pos.y*.5", ".5+a_pos.y*.5");
  const pass = (fs: string) => program(gl, flat, fs);
  const [advect, carry, splat, div, solve, free, glyph, ink] = [pass(ADVECT), pass(CARRY), pass(SPLAT), pass(DIV), pass(SOLVE), pass(FREE), program(gl, GLYPH, GLYPH_F), program(gl, FULL, INK)];
  const print = program(gl, GLYPH, PRINT_F);
  const all = mesh(gl, [2]).fill(new Float32Array([-1, -1, 3, -1, -1, 3]));
  const quads = mesh(gl, [4, 4, 4, 1, 3], { each: true, corner: net, usage: gl.DYNAMIC_DRAW });
  const room = (w: number, h: number, kind: number = gl.RGBA16F): Target => {
    const tex = gl.createTexture()!;
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texStorage2D(gl.TEXTURE_2D, 1, kind, w, h);
    soft();
    const fbo = gl.createFramebuffer()!;
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    return { tex, fbo, w, h };
  };
  const drop = (t?: Target) => t && (gl.deleteTexture(t.tex), gl.deleteFramebuffer(t.fbo));
  const into = (t: Target | null) => {
    gl.bindFramebuffer(gl.FRAMEBUFFER, t?.fbo ?? null);
    gl.viewport(0, 0, t?.w ?? canvas.width, t?.h ?? canvas.height);
  };

  let [vel, velB, way, wayB, p, pB, d]: Target[] = [] as Target[];
  let sheet: Target | undefined;
  let size = [0, 0];
  let em = 1;
  let cell = 9;
  let grid = [1, 1];
  const data = new Float32Array(letters.length * 16);
  let warm = 0; // seconds of heat that may be left
  let fine = 1; // dots to a page pixel
  let plain: WebGLTexture | null = null; // the letters as ordinary ink, only there while they are needed
  let own: number[][] = []; // where each one is in that picture, and how it was turned
  let area = [1, 1];
  let tone = "";
  const dent = [0, 0, 1, -1];

  function resize(w: number, h: number, letter: number, dpr: number) {
    em = letter;
    fine = dpr;
    const [cw, ch] = [Math.round(w * dpr), Math.round(h * dpr)];
    if (canvas.width !== cw || canvas.height !== ch) (canvas.width = cw), (canvas.height = ch);
    if (size[0] === w && size[1] === h) return;
    size = [w, h];
    cell = Math.max(5, w / 176);
    grid = [Math.round(w / cell), Math.round(h / cell)];
    for (const t of [vel, velB, way, wayB, p, pB, d, sheet]) drop(t);
    [vel, velB, way, wayB, p, pB, d] = Array.from({ length: 7 }, () => room(grid[0]!, grid[1]!));
    const less = Math.min(1, 1100 / w);
    sheet = room(Math.round(w * less), Math.round(h * less), gl!.R16F);
    warm = 0;
    if (plain) ready(tone);
  }
  /** Heat along a line, in page pixels. push: how fast it is thrown, burst: how hard outwards, top: it gets no hotter than this, over: it does not add up with what is there. */
  function heat(x0: number, y0: number, x1: number, y1: number, { r = 60, hot = 0.3, push = [0, 0], burst = 0, top = 1.6, over = false }: { r?: number; hot?: number; push?: number[]; burst?: number; top?: number; over?: boolean } = {}) {
    if (!vel) return;
    into(velB!);
    splat({ u_a: vel.tex, u_grid: grid, u_p: [x0 / cell, y0 / cell], u_q: [x1 / cell, y1 / cell], u_push: [push[0]! / cell, push[1]! / cell], u_r: r / cell, u_heat: hot, u_burst: burst / cell, u_top: top, u_add: over ? 0 : 1 });
    all.draw();
    [vel, velB] = [velB!, vel];
    warm = 7;
  }
  function flow(dt: number) {
    into(velB!);
    advect({ u_v: vel!.tex, u_a: vel!.tex, u_grid: grid, u_dt: dt, u_keep: Math.exp(-dt * 0.9), u_cool: Math.exp(-dt * 0.42) });
    all.draw();
    [vel, velB] = [velB!, vel!];
    into(d!);
    div({ u_v: vel.tex, u_grid: grid });
    all.draw();
    for (let i = 0; i < 12; i++) {
      into(pB!);
      solve({ u_a: p!.tex, u_d: d!.tex, u_grid: grid });
      all.draw();
      [p, pB] = [pB!, p!];
    }
    into(velB!);
    free({ u_a: vel.tex, u_d: p!.tex, u_grid: grid });
    all.draw();
    [vel, velB] = [velB!, vel];
    into(wayB!);
    carry({ u_v: vel.tex, u_a: way!.tex, u_grid: grid, u_dt: dt, u_keep: Math.exp(-dt * 0.12) });
    all.draw();
    [way, wayB] = [wayB!, way!];
  }
  /** Prints the letters for the sheet, in the colour they have now and exactly where they stand. Done well before it is dented. */
  function ready(colour: string) {
    // every letter gets a place of its own, a whole number of dots away from where it is on the page. so a flat sheet shows the very dots the browser would
    tone = colour;
    const f = canvas.width / size[0]!;
    const k = em / EM;
    const wide = Math.min(4096, gl!.getParameter(gl!.MAX_TEXTURE_SIZE));
    let [x, y, tall] = [0, 0, 0];
    const put = letters.map((l) => {
      const c = cells[chars.indexOf(l.ch)]!;
      const [hx, hy] = [Math.cos(l.a), Math.sin(l.a)];
      const [mx, my] = [l.x + l.dx, l.y + l.dy];
      const [px, py] = [l.ox - c.l * k, l.oy - c.t * k];
      const at = [px, px + c.w * k].flatMap((u) => [py, py + c.h * k].map((v) => [mx + hx * u - hy * v, my + hy * u + hx * v]));
      const [x0, y0] = [0, 1].map((i) => Math.floor(Math.min(...at.map((q) => q[i]!)) * f) - 1) as [number, number];
      const [w, h] = [Math.ceil(Math.max(...at.map((q) => q[0]!)) * f) + 1 - x0, Math.ceil(Math.max(...at.map((q) => q[1]!)) * f) + 1 - y0];
      if (x + w > wide) (x = 0), (y += tall), (tall = 0);
      const to = { l, hx, hy, tx: mx * f - x0 + x, ty: my * f - y0 + y };
      x += w;
      tall = Math.max(tall, h);
      return to;
    });
    const c = document.createElement("canvas");
    [c.width, c.height] = [wide, y + tall];
    // in the page, out of sight, so that it takes over how the page smooths its letters
    c.style.cssText = "position:absolute;visibility:hidden;width:1px;height:1px";
    canvas.parentElement?.append(c);
    const ink = c.getContext("2d")!;
    for (const { l, hx, hy, tx, ty } of put) {
      ink.setTransform(hx * f, hy * f, -hy * f, hx * f, tx, ty);
      ink.font = font.replace("$", `${em}px`);
      ink.fillStyle = colour;
      ink.fillText(l.ch, l.ox, l.oy);
    }
    c.remove();
    level();
    own = put.map(({ l, tx, ty }) => [tx / f, ty / f, l.a]);
    area = [f / c.width, f / c.height];
    plain = gl!.createTexture()!;
    gl!.bindTexture(gl!.TEXTURE_2D, plain);
    gl!.pixelStorei(gl!.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    gl!.texImage2D(gl!.TEXTURE_2D, 0, gl!.RGBA, gl!.RGBA, gl!.UNSIGNED_BYTE, c);
    gl!.pixelStorei(gl!.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    soft();
  }
  /** A weight of this width lies here since so many seconds. From now on the letters are drawn here, and the real ones have to be out of sight. */
  const press = (x: number, y: number, wide: number, sec: number) => void ([dent[0], dent[1], dent[2], dent[3]] = [x, y, wide, sec]);
  /** The sheet is flat and the real letters are back. */
  function level() {
    dent[3] = -1;
    if (plain) gl!.deleteTexture(plain);
    plain = null;
  }
  /** One picture. Says whether any of it is still warm. */
  function draw(dt: number, sec: number, dark: boolean): boolean {
    if (!vel || !sheet || gl!.isContextLost()) return false;
    if (warm <= 0) return false;
    warm -= dt;
    gl!.disable(gl!.BLEND);
    for (let left = Math.min(dt, 0.05); left > 0.001; left -= 1 / 60) flow(Math.min(left, 1 / 60));
    const k = em / EM;
    letters.forEach((l, i) => {
      const c = cells[chars.indexOf(l.ch)]!;
      data.set([l.x, l.y, l.dx, l.dy, l.ox - c.l * k, l.oy - c.t * k, c.w * k, c.h * k, c.x / W, c.y / H, c.w / W, c.h / H, l.a], i * 16);
      if (plain) data.set(own[i]!, i * 16 + 13);
    });
    into(sheet);
    gl!.clearColor(0, 0, 0, 0);
    gl!.clear(gl!.COLOR_BUFFER_BIT);
    gl!.enable(gl!.BLEND);
    gl!.blendFunc(gl!.ONE, gl!.ONE);
    glyph({ u_a: atlas, u_size: size, u_up: 1, u_dent: dent, u_own: [0, 0] });
    quads.fill(data).draw();
    into(null);
    gl!.clear(gl!.COLOR_BUFFER_BIT);
    gl!.blendFunc(gl!.ONE, gl!.ONE_MINUS_SRC_ALPHA);
    if (plain && dent[3]! >= 0) print({ u_a: plain, u_size: size, u_up: -1, u_dent: dent, u_own: area }), quads.draw();
    if (warm > 0) ink({ u_f: sheet.tex, u_v: vel.tex, u_c: way!.tex, u_paint: paint, u_size: size, u_grid: grid, u_em: em, u_sec: sec, u_dark: +dark, u_px: size[0]! / canvas.width, u_lift: size[1]! > size[0]! * 0.8 ? -1.5 : 0.12 }), all.draw();
    gl!.disable(gl!.BLEND);
    return warm > 0;
  }
  /** Out at once, for when something bigger happens. */
  function out() {
    warm = 0;
    if (!vel || gl!.isContextLost()) return;
    for (const t of [vel, velB, way, wayB, p, pB, null]) t === undefined || (into(t), gl!.clearColor(0, 0, 0, 0), gl!.clear(gl!.COLOR_BUFFER_BIT));
  }
  await compiled(gl, { rank });
  // everything is drawn once very small and stone cold, so the first touch has nothing left to get ready
  resize(64, 64, 20, 1);
  ready("#000");
  press(8, 8, 8, 0.1);
  await gently(gl, () => (heat(8, 8, 9, 9, { hot: 0 }), draw(0.016, 0, false)), { rank });
  level();
  out();
  size = [0, 0];
  return { heat, draw, resize, out, ready, press, level, free: () => gl.getExtension("WEBGL_lose_context")?.loseContext() };
}
