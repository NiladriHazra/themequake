import { hex, painted } from "../core/gl.js";
import { define } from "../core/show.js";

// one soft edge, top to bottom, with the last of the light in it
const body = `uniform vec3 u_light; uniform float u_go,u_soft,u_warm,u_tilt;
void main(){ vec2 p=start(); float w=.55*u_soft,lean=u_tilt*p.x*.35,ends=1.+w+abs(u_tilt)*asp*.35; float y=p.y+lean+.05*sin(p.x*1.7+.6)*u_soft,s=mix(ends,-ends,u_go)-y; float k=ss(w,-w,s);
  vec3 a=Was(p),b=Next(p),c=mix(a,b,k*k*(3.-2.*k)); float band=4.*k*(1.-k); vec3 glow=u_light*band*u_warm; c=mix(c,c*mix(vec3(1.),u_light*1.15,.55),band*min(u_warm,1.)*.75); c+=glow*.10; o=vec4(c,1.); }`;

export default define({
  id: "dusk",
  name: "Dusk",
  line: "Warm light passes down the page once and leaves the night behind it.",
  seconds: 1.05,
  mirror: true,
  controls: {
    light: { label: "Light", type: "color", value: "#ff9d6b" },
    warm: { label: "Warmth", min: 0, max: 2, step: 0.05, value: 1 },
    soft: { label: "Softness", min: 0.2, max: 2, step: 0.05, value: 1 },
    tilt: { label: "Lean", min: -1, max: 1, step: 0.05, value: 0.35 },
  },
  make: (gl) => painted(gl, body),
  scene: ({ tools, full, opts }) => (t, sec, base) => {
    tools({ ...base, u_go: t * t * (3 - 2 * t) * 0.6 + t * 0.4, u_light: hex(opts.light), u_warm: opts.warm, u_soft: opts.soft, u_tilt: opts.tilt });
    full.draw();
  },
});
