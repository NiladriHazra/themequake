import { HEAD, blend, hex, mix, program, sat, ss } from "../core/gl.js";
import { actor } from "../core/cast.js";
import { define } from "../core/show.js";
import { SPARKS, seeds, wash } from "../core/trail.js";

const HIT = 0.3;
// paper that burns away from where it was hit: scorch, a lit edge, then the other page
const back = `uniform vec3 u_fire; uniform vec2 u_hit,u_sky; uniform float u_k,u_char,u_deep;
void main(){ vec2 p=v_uv*u_size,d=p-u_hit; float H=u_size.y,r=length(d)/H,an=atan(d.y,d.x); 
  if(u_k<0.){ float near=exp(u_k*7.); vec3 c=was(p); float l=exp(-r*mix(2.,5.,near))*near; vec3 dusk=c*mix(vec3(1.),vec3(.50,.44,.50),ss(.0,.28,u_t)); o=vec4(dusk+c*mix(u_fire,vec3(1.,.85,.6),l*.6)*l*1.15,1.); return; }
  float ray=vn(vec2(an*5.+20.,1.))*.5+vn(vec2(an*13.+50.,3.))*.3; float R=pow(u_k,.72)*1.5+.09*ss(0.,.03,u_k); float f=fbm(p/H*7.)*.13+fbm(p/H*24.)*.035+ray*.10; float e=R*(1.+.12*ray)-r-f*min(1.,u_k*3.)*1.2;
  float w=(r-u_k*3.4)*7.,wave=exp(-w*w)*exp(-u_k*3.); vec2 q=p-d/max(length(d),1.)*wave*46.*u_unit; vec3 a=was(q),b=next(q);
  float hole=ss(.23,.2,r+fbm(d/H*9.+3.)*.09-.03)*u_deep*exp(-u_k*2.6); 
  float sc=ss(-.16*u_char,.0,e); a=mix(a,a*vec3(.16,.09,.06),sc*sc); float crack=1.-ss(.0,.05,abs(fbm(p/H*11.+7.)-.5)); a+=u_fire*crack*ss(-.12*u_char,-.01,e)*2.2;
  float on=ss(-.0015,.0015,e),line=exp(-abs(e)*95.)*exp(-u_k*.7),ember=exp(-max(e,0.)*26.)*step(0.,e); float fl=.6+.8*vn(p/H*42.+vec2(0.,u_sec*9.));
  vec3 c=mix(a,b,on); c*=1.-hole*.8; c+=u_fire*line*3.4*fl+mix(u_fire,vec3(1.,.8,.4),.5)*exp(-abs(e)*300.)*2.6*exp(-u_k*.5)+u_fire*ember*.35*fl*exp(-u_k*1.4); c+=u_fire*hole*pow(vn(d/H*30.+vec2(u_sec)),3.)*3.;
  c+=c*u_fire*wave*.5; c*=mix(vec3(1.),vec3(.62,.55,.6),(1.-on)*exp(-u_k*3.)*(1.-exp(min(e,0.)*9.))); float smoke=fbm(d/H*3.+vec2(0.,u_sec*1.6))*ss(.7,.0,r-u_k*.5)*exp(-u_k*3.5)*ss(0.,.05,u_k); c=mix(c,vec3(.16,.13,.13)+u_fire*.12*exp(-r*6.),smoke*.75); o=vec4(c,1.); }`;
// the tail: fire dragged along the way it came
const tail = `uniform vec3 u_fire; uniform vec2 u_at,u_dir; uniform float u_r,u_tail,u_dim;
void main(){ vec2 p=v_uv*u_size-u_at; float x=dot(p,u_dir)/u_r,y=dot(p,vec2(-u_dir.y,u_dir.x))/u_r; float L=u_tail; if(x<-1.6||x>L) discard; float k=sat(x/L); float wd=mix(1.18,.12,pow(k,.7)); 
  float n=fbm(vec2(x*1.1-u_sec*16.,y*2.2))*.65+fbm(vec2(x*2.6-u_sec*26.,y*5.+4.))*.35; float edge=abs(y+(.35*(vn(vec2(x*.8-u_sec*9.,3.))-.5))*k*2.)/wd; float f=ss(1.15,.1,edge+(n-.35)*1.1*(.35+k)); if(x<0.) f*=ss(1.25,.9,length(vec2(x,y))); f*=pow(1.-k,1.3);
  float hot=f*f*(1.-k*.7); vec3 c=mix(u_fire*vec3(1.,.35,.15),u_fire,sat(hot*1.5)); c=mix(c,vec3(1.,.9,.62),ss(.45,.95,hot)); float halo=exp(-length(vec2(max(x,0.)*.35,y))*1.5)*.45; o=vec4((c*f*2.6+u_fire*halo)*u_dim,f*.65*u_dim); }`;
const spark = `in vec2 v_c; in float v_heat; flat in vec4 v_r; out vec4 o; uniform vec3 u_fire; void main(){ float d=dot(v_c,v_c); if(d>1.) discard; float a=(1.-d)*(1.-d)*ss(0.,.3,v_heat); o=vec4(mix(u_fire*vec3(1.,.4,.2),vec3(1.,.86,.55),v_heat*v_heat)*a*4.*v_heat,a*.3); }`;

// stone on the outside, still burning in the cracks
const MOLTEN = `float crack=abs(n3(v_rest*4.2)-.5)+.5*abs(n3(v_rest*11.)-.5); float ember=exp(-crack*15.); b.rgb*=mix(.32,.12,ember); own=u_hot*u_hot*ember*9.; `;

export default define({
  id: "meteor",
  name: "Meteor",
  line: "A rock comes in hot, lands where you clicked, and the page burns away from it.",
  seconds: 2.5,
  ends: 0.92,
  controls: {
    fire: { label: "Fire", type: "color", value: "#ff7a1c" },
    size: { label: "Rock", min: 0.5, max: 2, step: 0.05, value: 1 },
    tail: { label: "Tail", min: 2, max: 16, step: 0.5, value: 9 },
    burn: { label: "Scorch", min: 0.3, max: 2, step: 0.05, value: 1 },
    sparks: { label: "Sparks", min: 0, max: 900, step: 20, value: 460 },
    shake: { label: "Shake", min: 0, max: 2, step: 0.05, value: 1 },
  },
  cast: ["rock"],
  make: (gl) => ({ back: wash(gl, back), tail: wash(gl, tail), spark: program(gl, HEAD + SPARKS, HEAD + spark), rock: actor(gl, "rock", { surface: MOLTEN }) }),
  scene({ gl, tools, full, mesh, w, h, ox, oy, unit, opts }) {
    const bits = mesh([4], { each: true }).fill(seeds(Math.round(opts.sparks) || 1));
    const side = ox > w * 0.5 ? -1 : 1;
    const start = [ox + side * Math.max(w * 0.55, h * 0.7), oy - h * 1.15];
    return (t, sec, base) => {
      const k = (t - HIT) * 1.35;
      const a = sat(t / HIT);
      const e = a ** 1.7;
      const fire = hex(opts.fire);
      const size = mix(0.2, 0.115, e) * h * opts.size * Math.min(1, (w / h) * 1.1);
      const x = mix(start[0], ox, e), y = mix(start[1], oy, e), z = mix(1.3, 0.12, e);
      const u = { ...base, u_fire: fire, u_hit: [ox, oy], u_k: k, u_char: opts.burn, u_deep: opts.size };
      tools.back(u);
      full.draw();
      const near = 5 / (5 - z);
      const at = [w / 2 + (x - w / 2) * near, h / 2 + (y - h / 2) * near];
      if (k < 0.05) {
        const d = Math.hypot(start[0] - ox, start[1] - oy);
        blend(gl, "over");
        const dim = k > 0 ? 1 - k / 0.05 : 1;
        tools.tail({ ...u, u_at: at, u_dir: [(start[0] - ox) / d, (start[1] - oy) / d], u_r: size * near, u_tail: opts.tail, u_dim: dim });
        full.draw();
        if (k < 0) tools.rock(base, { x, y, z, size, yaw: sec * 5 * side, pitch: sec * 3.2, roll: 0.6, over: { u_hot: fire }, rim: fire.map((v) => v * 1.7), shadow: 0 });
      }
      if (k > 0 && k < 0.75 && opts.sparks) {
        blend(gl, "add");
        for (const [push, speed, big, life] of [[[-side * 0.5, -0.5], 3.4, 3.4, 0.55], [[0, -1.1], 1.9, 2.2, 0.75]]) {
          tools.spark({ ...u, u_at: [ox, oy], u_throw: speed, u_fall: 2.2, u_big: big, u_life: life, u_push: push });
          bits.draw();
        }
      }
      const i = Math.floor(sec * 60);
      const s = k > 0 ? Math.exp(-k * 9) * 0.02 * opts.shake : 0;
      const f = k > 0 ? Math.exp(-k * 28) : 0;
      return { bloom: 0.7, split: k > 0 ? 0.014 * Math.exp(-k * 7) : 0, from: [ox / w, oy / h], shake: [Math.sin(i * 12.9) * s, Math.cos(i * 7.7) * s], flash: fire.map((v) => (0.45 + 0.55 * v) * f * 0.9) };
    };
  },
});
