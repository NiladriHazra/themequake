// the drawing kit. one canvas and one context for every effect, drawn in high dynamic range so light can be brighter than white

import { turn } from "./queue.js";

export const sat = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const mix = (a, b, t) => a + (b - a) * t;
export const ss = (a, b, x) => {
  const t = sat((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};
export const rng = (seed = 7) => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
export const hex = (c) => {
  const n = parseInt(c.slice(1), 16);
  return [(n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
};

// u_size is the page in css pixels, y down. everything in a scene is placed in those pixels, z comes towards you
export const HEAD = `#version 300 es
precision highp float; precision highp int; precision highp sampler2D;
uniform vec2 u_size,u_o; uniform float u_t,u_sec,u_unit,u_px;
#define PI 3.14159265
#define TAU 6.2831853
float sat(float x){ return clamp(x,0.,1.); }
float ss(float a,float b,float x){ return smoothstep(a,b,x); }
mat2 rot(float a){ float c=cos(a),s=sin(a); return mat2(c,-s,s,c); }
float hash(float n){ return fract(sin(n*127.1)*43758.5453); }
float hash(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
vec2 hash2(vec2 p){ float n=hash(p); return vec2(n,hash(p+n+17.3)); }
vec3 hash3(float n){ return fract(sin(vec3(n,n+1.7,n+4.1)*vec3(127.1,269.5,419.2))*43758.5453); }
float vn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y); }
float fbm(vec2 p){ float s=0.,a=.5; for(int i=0;i<5;i++){ s+=a*vn(p); p=mat2(.8,.6,-.6,.8)*p*2.03+17.1; a*=.5; } return s; }
mat3 spin(vec3 k,float a){ float c=cos(a),s=sin(a),t=1.-c; return mat3(t*k.x*k.x+c,t*k.x*k.y+s*k.z,t*k.x*k.z-s*k.y,t*k.x*k.y-s*k.z,t*k.y*k.y+c,t*k.y*k.z+s*k.x,t*k.x*k.z+s*k.y,t*k.y*k.z-s*k.x,t*k.z*k.z+c); }
float smin(float a,float b,float k){ float h=max(k-abs(a-b),0.)/k; return min(a,b)-h*h*k*.25; }
uniform sampler2D u_old,u_new;
vec3 was(vec2 p){ return textureLod(u_old,clamp(p/u_size,vec2(.001),vec2(.999)),0.).rgb; }
vec3 next(vec2 p){ return textureLod(u_new,clamp(p/u_size,vec2(.001),vec2(.999)),0.).rgb; }
// the other way to measure a page: y runs 1 (top) to -1, x from -aspect to aspect
vec2 toU(vec2 p){ return (p-u_size*.5)/(u_size.y*.5)*vec2(1.,-1.); }
vec2 toP(vec2 q){ return q*vec2(1.,-1.)*u_size.y*.5+u_size*.5; }
`;
export const BOLT = `
// lightning from a to b. about 1 on the core, falling off as glow
float bolt(vec2 p,vec2 a,vec2 b,float s){ vec2 d=b-a; float L=length(d); vec2 u=d/max(L,1e-4),r=p-a; float x=dot(r,u),k=x/max(L,1e-4),env=sqrt(sat(4.*k*(1.-k)));
  float off=(vn(vec2(x*3.,s*7.3))-.5)*.42+(vn(vec2(x*9.,s*3.1+40.))-.5)*.15+(vn(vec2(x*31.,s*5.7+90.))-.5)*.045;
  float y=abs(dot(r,vec2(-u.y,u.x))-off*env)+max(max(-x,x-L),0.)*2.; return .0065/(y+.0045)*exp(-y*5.); }
`;
export const PAGE = `uniform float u_dark; in vec2 v_uv; out vec4 o;
// for scenes painted whole: y runs 1 (top) to -1, x from -asp to asp
float t,T,D,asp; vec2 O;
vec3 Was(vec2 p){ return was(toP(p)); } vec3 Next(vec2 p){ return next(toP(p)); }
vec2 turn(float a,vec2 p){ float s=sin(a),c=cos(a); return vec2(c*p.x+s*p.y,c*p.y-s*p.x); }
float h1(float n){ return hash(vec2(floor(n),17.)); }
float fbm4(vec2 p){ float s=0.,a=.5; for(int i=0;i<4;i++){ s+=a*vn(p); p=vec2(1.6*p.x-1.2*p.y,1.2*p.x+1.6*p.y)+3.7; a*=.5; } return s/.9375; }
vec2 start(){ t=u_t; T=u_sec; D=u_dark; asp=u_size.x/u_size.y; O=toU(u_o); return toU(v_uv*u_size); }
`;
export const PROJ = `
// a camera straight above the page. z=0 is exactly the page, pixel for pixel
vec4 cam(vec3 p){ float F=u_size.y*1.5,n=F*.02,f=F*7.,d=max(F-p.z,n); vec2 q=(p.xy-u_size*.5)/(u_size*.5)*vec2(1.,-1.);
  return vec4(q*F,((f+n)*d-2.*f*n)/(f-n),d); }
void place(vec3 p){ gl_Position=cam(p); }
`;
export const FULL = `#version 300 es
layout(location=0) in vec2 a_pos; out vec2 v_uv; void main(){ v_uv=vec2(a_pos.x*.5+.5,.5-a_pos.y*.5); gl_Position=vec4(a_pos,0.,1.); }`;
export const quad = (gl, body) => program(gl, FULL, `${HEAD}in vec2 v_uv; out vec4 o; ${body}`);
/** A scene painted whole, in page space. */
export const painted = (gl, body) => program(gl, FULL, HEAD + PAGE + body);
export const solid = (gl, vs, fs) => program(gl, HEAD + PROJ + vs, HEAD + "out vec4 o;" + fs);
const FS = (body) => `#version 300 es
precision highp float; precision highp sampler2D; in vec2 v_uv; out vec4 o; ${body}`;

// shaders that are asked for but not ready yet. they are only noted down at first: building them is the queue's work
const making = new WeakMap();
const rest = (ms) => new Promise((r) => setTimeout(r, ms));
/** Waits for the graphics card to finish without holding up the page, and says how long that took. */
export function through(gl, exact, most = 400) {
  const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0), from = performance.now(), pipe = exact ? new MessageChannel() : null;
  gl.flush();
  return new Promise((done) => {
    const look = () => {
      const ms = performance.now() - from;
      if (ms < most && !gl.isContextLost() && gl.clientWaitSync(sync, 0, 0) === gl.TIMEOUT_EXPIRED) return again();
      gl.deleteSync(sync);
      pipe?.port1.close();
      done(ms);
    };
    const again = () => (pipe ? pipe.port2.postMessage(0) : setTimeout(look, 4));
    if (pipe) pipe.port1.onmessage = look;
    again();
  });
}

/**
 * Gets every shader asked for so far built without holding up the page. The browser does that beside it, but an answer from a busy
 * graphics card takes as long as all it still has to do, so nothing is asked before everything is there.
 * only: just these, and what every effect needs. rank and tag: its place in the queue.
 */
export async function compiled(gl, { rank = 0, tag = null, only } = {}) {
  const list = [...(making.get(gl) || [])].filter((one) => !only || one.common || only.includes(one));
  // somebody in more of a hurry may get them built first
  if (list.length) await Promise.race([Promise.all(list.map((one) => one.done)), build(gl, list, rank, tag)]);
}
/** Hands shaders over to be built beside the page, without waiting for them. */
export const begun = (gl, { rank = 3, tag = null, only }) => turn(() => {
  for (const one of only || making.get(gl) || []) one.start();
  gl.flush();
}, rank, tag);
/** The same at once, past everybody who waits, and one at a time. Done when the browser has taken them all in. What is built after that is built beside the page. */
export async function spread(gl, only, most = 250) {
  for (const one of [...(making.get(gl) || [])].filter((one) => one.common || only.includes(one))) one.start(), gl.flush(), await rest(0);
  await through(gl, false, most);
}
async function build(gl, list, rank, tag) {
  await begun(gl, { rank, tag, only: list });
  // nobody has to wait for his turn while these are being built
  const ext = gl.getExtension("KHR_parallel_shader_compile");
  for (const one of list) while (ext && !gl.isContextLost() && !one.linked(ext)) await rest(12);
  await turn(async () => {
    await through(gl, false, 5000);
    for (const [i, one] of list.entries()) {
      if (gl.isContextLost()) return;
      one.ask();
      if (i % 5 === 4) await rest(0);
    }
  }, rank, tag);
}

/**
 * The first time a shader draws, the graphics card stops for everything else until it has it ready, the page included: nothing for a
 * small one, half a second for a big one. Once for every way of drawing with it. So this draws the same picture over and over with
 * one new shader more each time, and the page gets its frames in between.
 */
const known = new WeakMap();
export async function gently(gl, paint, { rank = 0, tag = null, stop = () => false } = {}) {
  if (!known.has(gl)) known.set(gl, new Map());
  const seen = known.get(gl);
  let few = 4;
  for (let more = true, n = 0; more && n < 40 && !stop() && !gl.isContextLost(); n++) {
    await turn(async () => {
      more = false;
      if (stop() || gl.isContextLost()) return;
      // a big one goes alone, middling ones in twos, small ones a few at a time, and more of them as long as that is quick
      let room = few, mode = "";
      const names = ["drawArrays", "drawElements", "drawArraysInstanced", "drawElementsInstanced"];
      gl.blendFunc = (a, b) => ((mode = `${a},${b}`), WebGL2RenderingContext.prototype.blendFunc.call(gl, a, b));
      for (const name of names)
        gl[name] = (...a) => {
          const p = gl.getParameter(gl.CURRENT_PROGRAM), to = gl.getParameter(gl.FRAMEBUFFER_BINDING);
          const key = `${kinds.get(to) || (to ? "picture" : "screen")} ${gl.isEnabled(gl.BLEND) ? mode : ""}`;
          if (!seen.has(p)) seen.set(p, new Set());
          if (!seen.get(p).has(key)) {
            const cost = weight.get(p) > 7000 ? few : Math.min(few, Math.ceil(weight.get(p) / 1500));
            if (room < cost) return void (more = true);
            room -= cost;
            seen.get(p).add(key);
          }
          WebGL2RenderingContext.prototype[name].apply(gl, a);
        };
      try {
        paint();
      } finally {
        for (const name of [...names, "blendFunc"]) delete gl[name];
      }
      few = (await through(gl, false, 5000)) < 30 ? few * 2 : 4;
    }, rank, tag);
  }
}
// what a shader draws into is part of how it is got ready
const kinds = new WeakMap();
/** Says that this is a place where every dot is drawn several times over. */
export const manifold = (fbo) => kinds.set(fbo, "many");
const weight = new WeakMap();

/** Programs that have not drawn anything yet. */
export const unused = new Set();

// what every effect needs belongs to none of them
let common = false;
/** Shaders asked for in here are got ready with whichever effect comes first. */
export const shared = (make) => {
  const was = common;
  common = true;
  try {
    return make();
  } finally {
    common = was;
  }
};

const many = new WeakMap();
/** How many samples a dot can have at most. Asked once: an answer from a busy graphics card takes a while. */
export const samples = (gl) => many.get(gl) ?? (many.set(gl, gl.getParameter(gl.MAX_SAMPLES)), many.get(gl));

export function program(gl, vs, fs) {
  let p = null, parts, info = null, tell;
  const start = () => {
    if (p) return p;
    p = gl.createProgram();
    parts = [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]].map(([type, src]) => {
      const s = gl.createShader(type);
      gl.shaderSource(s, src);
      gl.compileShader(s);
      gl.attachShader(p, s);
      return s;
    });
    // only a program linked after this can be asked how far it is without waiting for everything else the graphics card is doing
    gl.getExtension("KHR_parallel_shader_compile");
    gl.linkProgram(p);
    weight.set(p, fs.length);
    return p;
  };
  const ask = () => {
    if (info) return tell();
    start();
    making.get(gl).delete(me);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(parts.map((s) => gl.getShaderInfoLog(s)).join("\n") || gl.getProgramInfoLog(p));
    info = {};
    const n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
    for (let i = 0; i < n; i++) {
      const u = gl.getActiveUniform(p, i);
      info[u.name.replace("[0]", "")] = { type: u.type, loc: gl.getUniformLocation(p, u.name) };
    }
    tell();
  };
  const me = { common, done: new Promise((ok) => (tell = ok)), start, ask, linked: (ext) => gl.getProgramParameter(p, ext.COMPLETION_STATUS_KHR) };
  if (!making.has(gl)) making.set(gl, new Set());
  making.get(gl).add(me);
  unused.add(me);
  return (values) => {
    if (!info) ask();
    unused.delete(me);
    gl.useProgram(p);
    let unit = 0;
    for (const k in values) {
      const u = info[k];
      const v = values[k];
      if (!u || v === undefined) continue;
      if (u.type === gl.SAMPLER_2D) {
        gl.activeTexture(gl.TEXTURE0 + unit);
        gl.bindTexture(gl.TEXTURE_2D, v);
        gl.uniform1i(u.loc, unit++);
      } else if (u.type === gl.FLOAT) typeof v === "number" ? gl.uniform1f(u.loc, v) : gl.uniform1fv(u.loc, v);
      else if (u.type === gl.INT) gl.uniform1i(u.loc, v);
      else if (u.type === gl.FLOAT_VEC2) gl.uniform2fv(u.loc, v);
      else if (u.type === gl.FLOAT_VEC3) gl.uniform3fv(u.loc, v);
      else gl.uniform4fv(u.loc, v);
    }
  };
}

/** A vertex buffer. parts are sizes in order; `each` makes them step once per instance after a corner attribute. */
export function mesh(gl, parts, { each = false, corner = [-1, -1, 1, -1, -1, 1, 1, 1], usage = gl.STATIC_DRAW, index } = {}) {
  const vao = gl.createVertexArray();
  const buf = gl.createBuffer();
  const stride = parts.reduce((a, b) => a + b, 0);
  gl.bindVertexArray(vao);
  let at = 0;
  if (each) {
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(corner), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    at = 1;
  }
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  let off = 0;
  for (const n of parts) {
    gl.enableVertexAttribArray(at);
    gl.vertexAttribPointer(at, n, gl.FLOAT, false, stride * 4, off * 4);
    if (each) gl.vertexAttribDivisor(at, 1);
    off += n;
    at++;
  }
  let ib = null;
  if (index) {
    ib = gl.createBuffer();
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(index), gl.STATIC_DRAW);
  }
  gl.bindVertexArray(null);
  const m = {
    count: 0,
    fill(data) {
      gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      gl.bufferData(gl.ARRAY_BUFFER, data, usage);
      m.count = data.length / stride;
      return m;
    },
    draw(mode = each ? gl.TRIANGLE_STRIP : gl.TRIANGLES, count = m.count) {
      if (!count) return;
      gl.bindVertexArray(vao);
      index ? gl.drawElements(gl.TRIANGLES, index.length, gl.UNSIGNED_SHORT, 0) : each ? gl.drawArraysInstanced(mode, 0, corner.length / 2, count) : gl.drawArrays(mode, 0, count);
      gl.bindVertexArray(null);
    },
    free: () => (gl.deleteBuffer(buf), ib && gl.deleteBuffer(ib), gl.deleteVertexArray(vao)),
  };
  return m;
}

export function picture(gl, source, old) {
  const t = old || gl.createTexture();
  gl.activeTexture(gl.TEXTURE0);
  gl.bindTexture(gl.TEXTURE_2D, t);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
  gl.generateMipmap(gl.TEXTURE_2D);
  wrap(gl, gl.LINEAR_MIPMAP_LINEAR);
  return t;
}
const wrap = (gl, min = gl.LINEAR) => {
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, min);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
};

export function target(gl, w, h) {
  const tex = gl.createTexture();
  gl.activeTexture(gl.TEXTURE0);
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA16F, w, h);
  wrap(gl);
  const fbo = gl.createFramebuffer();
  gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
  return { tex, fbo, w, h, free: () => (gl.deleteTexture(tex), gl.deleteFramebuffer(fbo)) };
}

// what moved while the shutter was open is smeared along its way. u_move holds that way in page pixels
const SMEAR = `vec2 way=texture(u_move,uv).xy; if(dot(way,way)>1.){ way/=u_size; way.y=-way.y; float j=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))-.5; c=vec3(0.); for(int i=0;i<9;i++) c+=texture(u_a,clamp(uv+way*((float(i)+j)/8.-.5),vec2(.0005),vec2(.9995))).rgb; c/=9.; } else `;

let kit = null;

/** Takes the glass off the page, if there ever was one. */
export const away = () => kit?.canvas.remove();
export function stage() {
  if (kit && !kit.gl.isContextLost()) return kit;
  return shared(open);
}
function open() {
  const canvas = document.createElement("canvas");
  canvas.dataset.themequake = "";
  canvas.setAttribute("aria-hidden", "true");
  const gl = canvas.getContext("webgl2", { alpha: false, antialias: false, depth: false, powerPreference: "high-performance" });
  if (!gl) throw new Error("no webgl2");
  if (!gl.getExtension("EXT_color_buffer_float") && !gl.getExtension("EXT_color_buffer_half_float")) throw new Error("no float targets");
  gl.getExtension("OES_texture_float_linear");
  const full = mesh(gl, [2]).fill(new Float32Array([-1, -1, 3, -1, -1, 3]));
  const down = program(gl, FULL, FS(`uniform sampler2D u_a; uniform vec2 u_d; uniform float u_first; void main(){
    vec2 uv=vec2(v_uv.x,1.-v_uv.y); vec3 c=vec3(0.);
    for(int y=-1;y<=1;y++) for(int x=-1;x<=1;x++){ vec3 q=texture(u_a,uv+vec2(x,y)*u_d).rgb; if(u_first>.5){ q=max(q-1.,0.); q=min(q,vec3(24.)); q/=1.+.12*max(q.r,max(q.g,q.b)); } c+=q*(x==0?2.:1.)*(y==0?2.:1.); }
    o=vec4(c/16.,1.); }`));
  const up = program(gl, FULL, FS(`uniform sampler2D u_a; uniform vec2 u_d; uniform float u_k; void main(){
    vec2 uv=vec2(v_uv.x,1.-v_uv.y); vec3 c=vec3(0.);
    for(int y=-1;y<=1;y++) for(int x=-1;x<=1;x++) c+=texture(u_a,uv+vec2(x,y)*u_d).rgb*(x==0?2.:1.)*(y==0?2.:1.);
    o=vec4(c/16.*u_k,1.); }`));
  const finish = (blur) => program(gl, FULL, FS(`uniform sampler2D u_a,u_b${blur ? ",u_move; uniform vec2 u_size" : ""}; uniform vec2 u_shake,u_from; uniform float u_bloom,u_split,u_crisp; uniform vec3 u_flash; void main(){
    vec2 uv=clamp(v_uv+u_shake,vec2(.0005),vec2(.9995)); uv.y=1.-uv.y; vec3 c;
    ${blur ? SMEAR : ""}if(u_split>.00001){ vec2 g=min(uv,1.-uv),d=(v_uv-u_from)*vec2(1.,-1.)*u_split*smoothstep(0.,.05,min(g.x,g.y)); c=vec3(texture(u_a,uv+d).r,texture(u_a,uv).g,texture(u_a,uv-d).b); } else c=texture(u_a,uv).rgb;
    // worked out smaller than the screen: a little sharper, and never past what is next to it
    if(u_crisp>0.){ vec2 g=1./vec2(textureSize(u_a,0)); vec3 e=texture(u_a,uv+vec2(g.x,0.)).rgb,f=texture(u_a,uv-vec2(g.x,0.)).rgb,h=texture(u_a,uv+vec2(0.,g.y)).rgb,i=texture(u_a,uv-vec2(0.,g.y)).rgb; c=clamp(c+(c*4.-e-f-h-i)*u_crisp,min(c,min(min(e,f),min(h,i))),max(c,max(max(e,f),max(h,i)))); }
    c+=texture(u_b,uv).rgb*u_bloom+u_flash;
    // too bright goes the way film does: orange to yellow to white, never orange to pink
    float m=max(c.r,max(c.g,c.b)); if(m>1.){ vec3 k=min(mix(c/m,c,.6),1.); c=mix(k,vec3(1.),1.-1./(1.+max(m-1.6,0.)*.3)); }
    o=vec4(c,1.); }`));
  const last = finish(false);
  const moved = finish(true);
  const page = quad(gl, `uniform float u_which,u_rest; void main(){ vec2 p=v_uv*u_size; o=vec4((u_which>.5?next(p):was(p))*u_rest,u_rest); }`);
  kit = { canvas, gl, full, down, up, last, moved, page, sets: new Map(), made: new Map(), hot: new Set() };
  return kit;
}

/** Sizes the canvas and its buffers. `solid` also gives the scene depth and smooth edges. */
export function fit(k, w, h, dpr, solid, loose, scale = 1) {
  const { gl, canvas } = k;
  // what reaches the screen is always full size. only the work behind it may be smaller
  const OW = Math.round(w * dpr);
  const OH = Math.round(h * dpr);
  const W = Math.round(w * dpr * scale);
  const H = Math.round(h * dpr * scale);
  // a small picture may use a corner of a bigger canvas, so many of them can share it without resizing it each time
  if (loose ? canvas.width < OW || canvas.height < OH : canvas.width !== OW || canvas.height !== OH) {
    const was = [canvas.width, canvas.height];
    canvas.width = loose ? Math.max(OW, was[0]) : OW;
    canvas.height = loose ? Math.max(OH, was[1]) : OH;
  }
  const key = `${W}x${H}`;
  let set = k.sets.get(key);
  if (!set) {
    // big ones cost memory, and small ones next to nothing. so many small pictures never push out the big one, which takes long to make again
    const big = W * H > 6e5, like = [...k.sets].filter(([, s]) => s.big === big);
    if (like.length >= (big ? 4 : 8)) {
      const [old, s] = like[0];
      s.chain.forEach((t) => t.free());
      for (const t of Object.values(s.side)) t.free();
      if (s.ms) gl.deleteFramebuffer(s.ms.fbo), s.ms.rb.forEach((r) => gl.deleteRenderbuffer(r));
      k.sets.delete(old);
    }
    set = { big, chain: [target(gl, W, H)], ms: null, side: {} };
    for (let i = 0, a = W, b = H; i < 6; i++) set.chain.push(target(gl, (a = Math.max(2, a >> 1)), (b = Math.max(2, b >> 1))));
  } else k.sets.delete(key);
  k.sets.set(key, set);
  if (solid && !set.ms) {
    // the same for every size on this screen: another number would mean getting every shader ready again
    const n = Math.min(innerWidth * innerHeight * Math.min(devicePixelRatio || 1, 2) ** 2 > 3.2e6 ? 2 : 4, samples(gl));
    const fbo = gl.createFramebuffer();
    const rb = [gl.createRenderbuffer(), gl.createRenderbuffer()];
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
    [[gl.RGBA16F, gl.COLOR_ATTACHMENT0], [gl.DEPTH_COMPONENT24, gl.DEPTH_ATTACHMENT]].forEach(([f, a], i) => {
      gl.bindRenderbuffer(gl.RENDERBUFFER, rb[i]);
      gl.renderbufferStorageMultisample(gl.RENDERBUFFER, n, f, W, H);
      gl.framebufferRenderbuffer(gl.FRAMEBUFFER, a, gl.RENDERBUFFER, rb[i]);
    });
    manifold(fbo);
    set.ms = { fbo, rb };
  }
  Object.assign(k, { W, H, OW, OH, w, h, dpr, chain: set.chain, side: set.side, ms: solid ? set.ms : null });
}

const screen = (k) => {
  k.gl.bindFramebuffer(k.gl.FRAMEBUFFER, (k.ms || k.chain[0]).fbo);
  k.gl.viewport(0, 0, k.W, k.H);
};

/** Draws into a smaller picture first, 1/2, 1/4, 1/8 of the size, and gives back its texture: a height map or a shadow. With a name the picture is kept until the frame is finished. */
export function aside(k, level, draw, name) {
  const { gl } = k;
  const t = name ? (k.side[name] ||= target(gl, k.chain[level].w, k.chain[level].h)) : k.chain[level];
  gl.bindFramebuffer(gl.FRAMEBUFFER, t.fbo);
  gl.viewport(0, 0, t.w, t.h);
  gl.disable(gl.DEPTH_TEST);
  gl.disable(gl.BLEND);
  gl.clearColor(0, 0, 0, 0);
  gl.clear(gl.COLOR_BUFFER_BIT);
  draw();
  screen(k);
  if (k.ms) gl.enable(gl.DEPTH_TEST);
  return t.tex;
}

export function begin(k) {
  const { gl } = k;
  screen(k);
  gl.disable(gl.BLEND);
  gl.disable(gl.CULL_FACE);
  gl.depthMask(true);
  gl.clearColor(0, 0, 0, 1);
  gl.clear(gl.COLOR_BUFFER_BIT | (k.ms ? gl.DEPTH_BUFFER_BIT : 0));
  k.ms ? gl.enable(gl.DEPTH_TEST) : gl.disable(gl.DEPTH_TEST);
  gl.depthFunc(gl.LEQUAL);
}

/** How new ink goes down: "off" covers, "over" is see-through, "add" is light. */
export function blend(gl, how) {
  if (how === "off") return gl.disable(gl.BLEND);
  gl.enable(gl.BLEND);
  gl.blendEquation(gl.FUNC_ADD);
  gl.blendFunc(gl.ONE, how === "add" ? gl.ONE : gl.ONE_MINUS_SRC_ALPHA);
}

/** Bloom, shake, colour split and flash, then onto the screen. */
export function end(k, { bloom = 0, shake = [0, 0], split = 0, from = [0.5, 0.5], flash = [0, 0, 0], move = null } = {}) {
  const { gl, chain, full } = k;
  if (k.ms) {
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER, k.ms.fbo);
    gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, chain[0].fbo);
    gl.blitFramebuffer(0, 0, k.W, k.H, 0, 0, k.W, k.H, gl.COLOR_BUFFER_BIT, gl.NEAREST);
    // the big picture has been used: without this a tiled gpu writes all of it out to memory for nothing
    gl.invalidateFramebuffer(gl.READ_FRAMEBUFFER, [gl.COLOR_ATTACHMENT0, gl.DEPTH_ATTACHMENT]);
  }
  gl.disable(gl.BLEND);
  gl.disable(gl.DEPTH_TEST);
  const to = (t) => {
    gl.bindFramebuffer(gl.FRAMEBUFFER, t.fbo);
    gl.viewport(0, 0, t.w, t.h);
  };
  if (bloom > 0) {
    for (let i = 1; i < chain.length; i++) {
      const a = chain[i - 1];
      to(chain[i]);
      k.down({ u_a: a.tex, u_d: [1 / a.w, 1 / a.h], u_first: i === 1 ? 1 : 0 });
      full.draw();
    }
    blend(gl, "add");
    for (let i = chain.length - 1; i > 1; i--) {
      const a = chain[i];
      to(chain[i - 1]);
      k.up({ u_a: a.tex, u_d: [1 / a.w, 1 / a.h], u_k: 0.92 });
      full.draw();
    }
    gl.disable(gl.BLEND);
  }
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  gl.viewport(0, 0, k.OW, k.OH);
  (move ? k.moved : k.last)({ u_move: move, u_size: [k.w, k.h], u_a: chain[0].tex, u_b: chain[1].tex, u_crisp: !move && !split && k.W < k.OW * 0.95 ? 0.16 : 0, u_bloom: bloom, u_shake: shake, u_split: split, u_from: from, u_flash: flash });
  full.draw();
}
