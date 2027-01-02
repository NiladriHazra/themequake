import { painted, sat, ss } from "../core/gl.js";
import { sculpt } from "../core/clay.js";
import { define } from "../core/show.js";
import { inout } from "../core/trail.js";
import prism from "../models/prism.js";

// one white beam in, every colour out. the fan turns once round the prism and what it has passed over has changed
const body = `uniform float u_fan,u_beam,u_turn,u_on,u_r,u_from;
vec3 hue(float x){ vec3 c=vec3(ss(.62,.2,x)+ss(.82,1.,x)*.55,ss(.08,.38,x)*ss(.78,.52,x),ss(.46,.72,x)); return c*c*(1.6-.6*c)*ss(0.,.06,x)*ss(1.,.94,x); }
void main(){ vec2 p=start(),d=p-O; float r=length(d),a=atan(d.y,d.x); float x=mod(u_from-a+TAU*2.,TAU); float lead=u_turn*(TAU+u_fan*1.3)-u_fan*.15,w=u_fan; float k=(lead-x)/w; float edge=ss(0.,.012/max(r,.03),(lead-w*.5)-x); 
  vec3 A=Was(p),B=Next(p); float dim=u_on*mix(.72,.35,D<.5?1.:0.); vec3 c=mix(A*(1.-dim)+vec3(.0,.004,.02)*u_on,B*(1.-u_on*.25),edge*step(.0001,u_turn)); if(u_turn<=0.) c=A*(1.-dim);
  float fog=.62+.55*fbm(vec2(a*6.,r*2.2-T*1.1)+T*.2)+.12*vn(vec2(a*160.,3.)); float out1=ss(u_r*.35,u_r*1.05,r); float go=ss(0.,.18,u_on*1.2-.2); vec3 L=hue(sat(k))*step(0.,k)*step(k,1.)*fog*out1/(1.+r*.28)*u_beam*go; float s=max(L.r,max(L.g,L.b)); c=mix(c,c*c*.8,sat(s)*.35); c+=L*(1.05+.7*c); c+=hue(sat(k*.7+.15))*exp(-abs(k-.5)*2.6)*.16*out1*u_beam*go;
  // the beam that comes in
  vec2 b=normalize(vec2(-1.,.16)); float y=abs(dot(d,vec2(-b.y,b.x))),q=dot(d,b); float in1=ss(u_r*.2,u_r*.55,q); float reach=ss(0.,.05,q-(1.-ss(0.,.10,t))*2.4*asp-.0); c+=vec3(1.,.98,.95)*(exp(-y*330.)*3.+exp(-y*34.)*.42+exp(-y*7.)*.07)*in1*reach*ss(0.,.02,u_on)*u_beam; c+=vec3(1.)*exp(-r/u_r*2.4)*.35*go*u_on; o=vec4(c,1.); }`;

export default define({
  id: "spectrum",
  name: "Spectrum",
  line: "A laser meets a glass prism. The rainbow sweeps round once and repaints the page.",
  seconds: 2.7,
  beats: [[0, 0], [0.12, 0.135], [0.2, 0.27], [0.8, 0.765], [0.855, 0.865], [1, 0.965]],
  controls: {
    beam: { label: "Beam", min: 0.3, max: 2.5, step: 0.05, value: 1 },
    fan: { label: "Spread", min: 0.15, max: 1.6, step: 0.05, value: 0.6 },
    size: { label: "Prism", min: 0.5, max: 2, step: 0.05, value: 1 },
    turn: { label: "Tumble", min: 0, max: 3, step: 0.1, value: 1 },
  },
  make: (gl) => ({ back: painted(gl, body), prism: sculpt(gl, prism) }),
  scene({ tools, full, w, h, ox, oy, opts }) {
    const size = Math.min(h, w * 1.1) * 0.13 * opts.size;
    return (t, sec, base) => {
      const on = ss(0, 0.13, t) * (1 - ss(0.86, 0.96, t));
      const turn = inout((t - 0.15) / 0.74);
      tools.back({ ...base, u_fan: opts.fan, u_beam: opts.beam * (1 - ss(0.88, 0.96, t)), u_turn: turn, u_on: on, u_r: (size / h) * 2, u_from: 0.5 });
      full.draw();
      const k = ss(0, 0.12, t) * (1 - ss(0.86, 0.96, t));
      if (k > 0.01) tools.prism(base, { x: ox, y: oy, z: 0.12, size: size * (0.4 + 0.6 * k), yaw: 0.35 * Math.sin(turn * 6.28) * opts.turn + (1 - k) * 2, pitch: 0.42 * Math.cos(turn * 6.28) * opts.turn, roll: -turn * 2.09 * opts.turn, j: [ss(0, 0.125, t) * opts.beam], alpha: ss(0, 0.4, k), shadow: 0.6 });
      return { bloom: 0.6 };
    };
  },
});
