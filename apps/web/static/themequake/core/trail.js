// small things several effects share: a way across the page that night spreads out from, and sparks
import { mix, quad, rng, sat } from "./gl.js";

export const ease = (x) => 1 - (1 - sat(x)) ** 3;
export const inout = (x) => ((x = sat(x)), x * x * x * (x * (6 * x - 15) + 10));
/** A shake that rolls instead of jumping: two slow waves each way, never a new random spot. */
export const quake = (sec, amp, seed = 0) => [(Math.sin(sec * 53 + seed) * 0.62 + Math.sin(sec * 31 + seed + 1.3) * 0.38) * amp, (Math.sin(sec * 47 + seed + 2.1) * 0.62 + Math.sin(sec * 29 + seed + 0.6) * 0.38) * amp];
/** A blow: up over a frame or two, then dying away. up and down are how fast. */
export const knock = (k, up, down) => (k <= 0 ? 0 : (1 - Math.exp(-k * up)) * Math.exp(-k * down));
/** 0 to 1 on a spring: it sets off gently, goes a little past, and settles. */
export const spring = (k, damp, speed) => (k <= 0 ? 0 : 1 - Math.exp(-k * damp) * (Math.cos(k * speed) + (damp / speed) * Math.sin(k * speed)));
/** 0 to 1 at an even speed, with a soft start and a soft stop that take r of the way each. */
export const glide = (x, r = 0.15) => ((x = sat(x)), x < r ? (x * x) / (2 * r * (1 - r)) : x > 1 - r ? 1 - (1 - x) ** 2 / (2 * r * (1 - r)) : (x - r / 2) / (1 - r));
export const lerp = (a, b, k) => a.map((v, i) => mix(v, b[i], k));

/** u_way holds x, y and the moment it was passed. far() is how many pixels p is inside what has spread from it, under 0 is outside. */
export const WAY = (n) => `uniform float u_way[${n * 3}]; uniform float u_fast,u_k;
float far(vec2 p){ float best=-1e5; for(int i=0;i<${n - 1};i++){ vec3 a=vec3(u_way[i*3],u_way[i*3+1],u_way[i*3+2]),b=vec3(u_way[i*3+3],u_way[i*3+4],u_way[i*3+5]); if(a.z>u_t) break; vec2 d=b.xy-a.xy; float h=sat(dot(p-a.xy,d)/max(dot(d,d),1.)); float tm=mix(a.z,b.z,h); float v=(u_t-tm)*u_fast-length(p-a.xy-d*h); best=-smin(-best,-v,u_k); } return best; }
`;

/** Sparks and dust, thrown from one place. Everything about each one comes from its own number, so any moment can be asked for. */
export const SPARKS = `layout(location=0) in vec2 a_c; layout(location=1) in vec4 a_r; out vec2 v_c; out float v_heat; flat out vec4 v_r;
uniform vec2 u_at; uniform float u_k,u_throw,u_fall,u_big,u_life; uniform vec2 u_push;
void main(){ float k=u_k*(1.-.3*a_r.w),life=u_life*(.35+.65*a_r.z),q=k/life; v_c=a_c; v_r=a_r; v_heat=1.-q; if(k<0.||q>1.){ gl_Position=vec4(2.); return; }
  float an=a_r.x*TAU,sp=u_throw*u_size.y*(.15+a_r.y*a_r.y); vec2 v=vec2(cos(an),sin(an))*sp+u_push*u_size.y*a_r.y; float dr=(1.-exp(-k*2.6))/2.6; vec2 p=u_at+v*dr+vec2(sin(k*7.+a_r.w*40.)*8.*u_unit*k,.5*u_fall*u_size.y*k*k); vec2 vel=v*exp(-k*2.6)+vec2(0.,u_fall*u_size.y*k);
  float L=length(vel); vec2 d=vel/max(L,1.),n=vec2(-d.y,d.x); float s=u_big*u_unit*(.4+a_r.w)*(1.-q*.6); p+=d*a_c.x*s*(1.+L/u_size.y*3.)+n*a_c.y*s; gl_Position=vec4((p/u_size*2.-1.)*vec2(1.,-1.),0.,1.); }`;

export const seeds = (n, seed = 5) => {
  const r = rng(seed);
  return Float32Array.from({ length: n * 4 }, r);
};
export const wash = (gl, body, n) => quad(gl, (n ? WAY(n) : "") + body);
