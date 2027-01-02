// the room the made objects are photographed in. one WebGL2 canvas for every switch on the page: each object is a shape described by
// distances, lit by a big soft lamp from above, and everything around it (its shadow, its glow) comes out see-through so it sits on any page
import { turn } from "../core/queue.js";
import { shapes } from "./shapes.js";

const VERT = `#version 300 es
in vec2 a;void main(){gl_Position=vec4(a,0.,1.);}`;

const HEAD = `#version 300 es
precision highp float;precision highp int;
uniform vec2 res,mid,lean;uniform float unit,x,y,night,press,time,tiny;uniform int fine,edge;uniform vec3 ink;uniform vec2 pts[14];uniform sampler2D words;
out vec4 o;
float box(vec2 p,vec2 b,float r){vec2 q=abs(p)-b+r;return min(max(q.x,q.y),0.)+length(max(q,0.))-r;}
float box(vec3 p,vec3 b,float r){vec3 q=abs(p)-b+r;return min(max(q.x,max(q.y,q.z)),0.)+length(max(q,0.))-r;}
// a flat outline pulled up to a height, with its edge rounded off
float lift(float d,float z,float h,float r){vec2 w=vec2(d,abs(z)-h)+r;return min(max(w.x,w.y),0.)+length(max(w,0.))-r;}
float cone(vec3 p,vec3 a,vec3 b,float r1,float r2){vec3 ba=b-a;float l2=dot(ba,ba),rr=r1-r2,a2=l2-rr*rr,il=1./l2;vec3 pa=p-a;float t=dot(pa,ba),z=t-l2;vec3 c=pa*l2-ba*t;float x2=dot(c,c),y2=t*t*l2,z2=z*z*l2,k=sign(rr)*rr*rr*x2;if(sign(z)*a2*z2>k)return sqrt(x2+z2)*il-r2;if(sign(t)*a2*y2<k)return sqrt(x2+y2)*il-r1;return(sqrt(x2*a2*il)+t*rr)*il-r1;}
float smin(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*h*k/6.;}
float smax(float a,float b,float k){return -smin(-a,-b,k);}
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
float hash(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f*=f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);}
vec2 near(vec2 a,vec2 b){return a.x<b.x?a:b;}
// nothing, in a way no compiler can see through. it keeps loops as loops: unrolled, every turn is another copy of the whole object, and
// the first drawing of a page waits for all of them to be got ready. for the same reason the shape is asked for in as few places as can be
#define NIL min(0,int(unit))
struct Mat{vec3 col;float metal,rough;vec3 glow;float brush;};
`;

const ROOM = `
vec3 key(){return normalize(vec3(-.5+lean.x*.45,.8+lean.y*.35,1.05));}
// what a polished thing sees when it looks that way
vec3 room(vec3 d,float r){
  float s=.02+r*.9;
  vec3 K=key(),U=normalize(cross(vec3(0,1,0),K)),V=cross(K,U);
  float f=max(dot(d,K),.001);vec2 q=vec2(dot(d,U),dot(d,V))/f+WARP(d);
  float soft=dot(d,K)>0.?smoothstep(.62+s,.62-s,abs(q.x))*smoothstep(.34+s,.34-s,abs(q.y)):0.;
  float strip=smoothstep(.13+s,.13-s,abs(d.x-.86))*smoothstep(-.7-s,-.2+s,d.y)*smoothstep(.95+s,.5-s,d.y);
  float low=smoothstep(.1+s,.1-s,abs(d.y+.72))*smoothstep(.9+s,.3-s,abs(d.x+.2));
  vec3 day=mix(vec3(.07,.068,.066),vec3(.86,.87,.89),smoothstep(-.6-r,.62+r,d.y+d.z*.12));
  day=mix(day,vec3(.05),.75*smoothstep(.2+s,.0-s,abs(d.y-.02))*smoothstep(.75,.35,d.z));
  day+=vec3(1.75,1.7,1.62)*soft+vec3(.75,.8,.9)*strip*.7+vec3(.5,.46,.4)*low;
  vec3 dark=mix(vec3(.008),vec3(.14,.147,.165),smoothstep(-.6-r,.8+r,d.y));
  dark+=vec3(.95,.97,1.05)*soft+vec3(.8,.92,1.2)*strip+vec3(.3,.22,.16)*low;
  return mix(day,dark,night);
}
float shadow(vec3 p,vec3 l){float t=.03,k=1.;for(int i=NIL;i<22;i++){float h=map(p+l*t).x;k=min(k,.5+.5*h/(.13*t));if(k<0.||t>3.2)break;t+=clamp(h,.025,.22);}k=max(k,0.);return k*k*(3.-2.*k);}
float hollow(vec3 p,vec3 n){float a=0.,w=1.;for(int i=1+NIL;i<6;i++){float h=.015+.07*float(i);a+=(h-map(p+n*h).x)*w;w*=.72;}return clamp(1.-1.5*a,0.,1.);}
vec3 slope(vec3 p){vec3 n=vec3(0);for(int i=NIL;i<4;i++){vec3 k=2.*vec3(((i+3)>>1)&1,(i>>1)&1,i&1)-1.;n+=k*map(p+k*.0012).x;}return normalize(n);}
vec2 met; // what the last march ran into
float march(vec3 a,vec3 d,float t,float far,int n){for(int i=NIL;i<=n;i++){met=map(a+d*t);
  // it ran out of steps while skimming along an edge: that is the edge, not a hole in it
  if(i==n)return met.x<.012?t:-1.;
  if(met.x<.0007*(1.+t*.1))return t;t+=met.x*STEP;if(t>far)return -1.;}return -1.;}
vec3 lit(vec3 p,vec3 n,vec3 v,Mat m,float ao,float sh){
  vec3 K=key();float nl=max(dot(n,K),0.);
  float fr=pow(1.-clamp(dot(n,v),0.,1.),5.);
  vec3 sky=mix(mix(vec3(.2,.19,.18),vec3(.5,.505,.52),n.y*.5+.5),mix(vec3(.018),vec3(.06,.064,.08),n.y*.5+.5),night);
  vec3 sun=mix(vec3(.74,.72,.69),vec3(.26,.275,.32),night);
  vec3 c=m.col*(1.-m.metal)*(sky*ao+sun*nl*sh);
  vec3 f0=mix(vec3(.04),m.col,m.metal),F=f0+(max(vec3(1.-m.rough),f0)-f0)*fr;
  vec3 g=vec3(0);
  if(m.brush>0.){
    // turned on a lathe: every groove spreads the light away from the middle, which makes the fans
    vec3 r=normalize(vec3(p.xy,0)+1e-5);
    for(int i=0;i<9;i++){float s=(float(i)-4.)/4.;vec3 q=normalize(n+r*s*m.brush);g+=room(reflect(-v,q),m.rough)*(1.-.55*s*s);}g/=6.9;
  }else{
    vec3 r=reflect(-v,n);g=room(r,m.rough);
    if(m.metal>.5){float t=march(p+n*.02,r,.02,2.6,26);if(t>0.){vec3 q=p+n*.02+r*t;vec2 h=met;if(h.y>.5){vec3 qn=slope(q);Mat w=mat(h.y,q,qn);vec3 a=w.col*(mix(vec3(.5),vec3(.045),night)*hollow(q,qn)+sun*max(dot(qn,K),0.)*.8)*(1.-w.metal)+w.col*w.metal*room(reflect(r,qn),.3)+w.glow;g=mix(a,g,.12);}else g*=mix(.75,.5,night);}
    // seen along its edge it mirrors the page under it, which is in its own shadow
    if(m.metal>.5)g*=mix(.3,1.,smoothstep(-.6,.0,r.z));}
  }
  c+=g*F*mix(1.,ao,.75)*mix(1.,.55+.45*sh,.6);
  return c+m.glow;
}
vec3 tone(vec3 c){c=max(c,0.);c=c*(1.+c*.12)/(1.+c*.38);return pow(min(c*1.06,1.),vec3(1./2.2));}
vec4 ray(vec2 q){
  vec3 a=vec3(0,0,EYE),d=normalize(vec3(q,0)-a);
  float t=march(a,d,(EYE-TOP)/-d.z,(EYE+1.2)/-d.z,120);
  bool hit=t>0.&&met.y>.5;float id=met.y;
  // where nothing is hit it is the page itself: only what the object does to it
  vec3 p=hit?a+d*t:vec3(q,0),n=vec3(0,0,1);if(hit)n=slope(p);
  float ao=hollow(p,n),sh=shadow(p+n*(hit?.006:.004),key());
  if(hit)return vec4(tone(lit(p,n,-d,mat(id,p,n),ao,sh)),1);
  float k=1.-(1.-mix(.34,.5,night)*(1.-sh))*(1.-mix(.42,.6,night)*(1.-ao));
  vec4 g=spill(q);return vec4(g.rgb*g.a,1.-(1.-k)*(1.-g.a));
}
void main(){
  vec4 s=vec4(0),lo=vec4(9),hi=vec4(-9);int n=fine*fine;bool close=false;
  for(int i=NIL;i<n;i++){
    vec2 e=close?vec2((float(i)+.5)/25.,fract(float(i*7)/25.+.02))-.5:(vec2(i/fine,i%fine)+.5)/float(fine)-.5;
    vec4 c=ray((gl_FragCoord.xy+e-mid)/unit);s+=c;
    if(!close){
      lo=min(lo,c);hi=max(hi,c);vec4 gap=hi-lo;
      // at rest, a pixel that an edge runs through is looked at again, much closer. walls thinner than a pixel would leave specks
      if(i==n-1&&edge>0&&max(max(gap.r,gap.g),max(gap.b,gap.a))>.07){close=true;s=vec4(0);n=25;i=-1;}
    }
  }
  o=s/float(n);
  // a little grain, so that soft shadows never show steps
  o+=(hash(gl_FragCoord.xy)-.5)/255.*vec4(o.a,o.a,o.a,1);
}`;

const FLAT = `void main(){vec4 s=vec4(0);for(int i=0;i<fine;i++)for(int j=0;j<fine;j++){vec2 e=(vec2(i,j)+.5)/float(fine)-.5;s+=ray((gl_FragCoord.xy+e-mid)/unit);}o=s/float(fine*fine);}`;

let gl = null, board = null, dead = false;
const made = new Map();

function open() {
  if (gl || dead) return gl;
  board = document.createElement("canvas");
  gl = board.getContext("webgl2", { alpha: true, premultipliedAlpha: true, antialias: false, powerPreference: "high-performance" });
  if (!gl) return (dead = true), null;
  const b = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, b);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  gl.disable(gl.BLEND);
  // the browser took the card away. the next drawing asks for a new one
  board.addEventListener("webglcontextlost", () => ((gl = null), made.clear()), { once: true });
  return gl;
}

function program(name) {
  const part = (type, text) => {
    const s = gl.createShader(type);
    gl.shaderSource(s, text);
    gl.compileShader(s);
    return s;
  };
  const shape = shapes[name];
  const body = shape.flat ? shape.glsl + FLAT : `\n#define EYE 9.\n#define TOP ${(shape.top ?? 1).toFixed(3)}\n#define STEP ${(shape.step ?? 0.9).toFixed(2)}\n${shape.glsl}${shape.glsl.includes("define WARP") ? "" : "\n#define WARP(d) 0.\n"}${shape.glsl.includes("vec4 spill") ? "" : "vec4 spill(vec2 q){return vec4(0);}"}${ROOM}`;
  const p = gl.createProgram();
  const parts = [part(gl.VERTEX_SHADER, VERT), part(gl.FRAGMENT_SHADER, HEAD + body)];
  for (const s of parts) gl.attachShader(p, s);
  gl.bindAttribLocation(p, 0, "a");
  // has to be on before, or asking how far it is waits for everything else the graphics card is doing
  gl.getExtension("KHR_parallel_shader_compile");
  gl.linkProgram(p);
  return { p, parts };
}
const rest = (ms) => new Promise((r) => setTimeout(r, ms));
const done = async (card) => {
  const sync = card.fenceSync(card.SYNC_GPU_COMMANDS_COMPLETE, 0);
  card.flush();
  while (!card.isContextLost() && card.clientWaitSync(sync, 0, 0) === card.TIMEOUT_EXPIRED) await rest(4);
};
// builds one and draws a dot with it, and asks nothing before the graphics card has finished, so the page is never held up
function build(name, it) {
  if (it.ok !== null || it.built || !gl || made.get(name) !== it) return;
  it.built = program(name);
  gl.flush();
}
// it is built beside the page, and nobody else has to wait for that
async function built(it) {
  const card = gl, p = it.built?.p;
  if (!p || !card || it.ok !== null) return;
  const fast = card.getExtension("KHR_parallel_shader_compile");
  if (fast) while (!card.isContextLost() && !card.getProgramParameter(p, fast.COMPLETION_STATUS_KHR)) await rest(4);
}
// the first drawing is what the page stands still for, so it has a turn of its own: somebody may have begun to scroll meanwhile
async function first(name, it) {
  const card = gl;
  if (it.ok !== null || !it.built || !card || made.get(name) !== it || card.isContextLost()) return;
  const { p, parts } = it.built;
  await done(card);
  if (card.isContextLost() || it.ok !== null) return;
  const ok = card.getProgramParameter(p, card.LINK_STATUS);
  if (!ok) console.warn(`theme-switch ${name}:`, card.getShaderInfoLog(parts[1]) || card.getProgramInfoLog(p));
  else {
    card.viewport(0, 0, 1, 1);
    card.useProgram(p);
    card.drawArrays(card.TRIANGLES, 0, 3);
    await done(card);
  }
  Object.assign(it, { p, at: (k) => (it[`_${k}`] ??= card.getUniformLocation(p, k)), ok });
}

/** Gets one ready. True when it can be drawn, false when it is still being built, null when this browser cannot. rank: its place in the queue. Even one that is on screen waits until the page holds still. */
export function ready(name, rank = 4) {
  if (!open()) return null;
  if (!made.has(name)) made.set(name, { ok: null, rank: 9 });
  const it = made.get(name);
  if (it.ok !== null) return it.ok || null;
  if (rank < it.rank) (it.rank = rank), turn(() => build(name, it), rank).then(() => built(it)).then(() => turn(() => first(name, it), rank)).catch(() => (it.ok = false));
  return false;
}

const MOST = 1.3e6;
/** Draws it into a 2D canvas. `s` holds what moves. `still` asks for the finest edges. */
export function draw(name, to, s, still) {
  if (ready(name) !== true) return false;
  const it = made.get(name), w = to.canvas.width, h = to.canvas.height;
  if (board.width < w || board.height < h) (board.width = Math.max(board.width, w)), (board.height = Math.max(board.height, h));
  gl.viewport(0, 0, w, h);
  gl.useProgram(it.p);
  const { at } = it;
  gl.uniform2f(at("mid"), s.mid[0], h - s.mid[1]);
  gl.uniform1f(at("unit"), s.unit);
  for (const k of ["x", "y", "night", "press", "time", "tiny"]) gl.uniform1f(at(k), s[k] ?? 0);
  gl.uniform2f(at("res"), w, h);
  gl.uniform2f(at("lean"), s.lean[0], s.lean[1]);
  gl.uniform3fv(at("ink"), s.ink ?? [0, 0, 0]);
  if (s.pts) gl.uniform2fv(at("pts"), s.pts);
  gl.uniform1i(at("fine"), still ? (w * h * 9 < MOST * 4 ? 3 : 2) : w * h * 4 < MOST * s.room ? 2 : 1);
  gl.uniform1i(at("edge"), still ? 1 : 0);
  if (s.words) {
    if (s.room3d !== gl) (s.room3d = gl), (s.tex = gl.createTexture()), (s.fresh = true);
    gl.bindTexture(gl.TEXTURE_2D, s.tex);
    if (s.fresh) {
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, s.words);
      for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
      s.fresh = false;
    }
    gl.uniform1i(at("words"), 0);
  }
  gl.drawArrays(gl.TRIANGLES, 0, 3);
  to.clearRect(0, 0, w, h);
  to.drawImage(board, 0, board.height - h, w, h, 0, 0, w, h);
  return true;
}
