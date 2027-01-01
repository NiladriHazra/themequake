import { hex, painted } from "../core/gl.js";
import { define } from "../core/show.js";

// one thin line of light. it leaves the side the button is on, and the page is already changed behind it
const body = `uniform vec3 u_light; uniform float u_at,u_way,u_lean,u_glow,u_live;
void main(){ vec2 p=start(); float s=(p.x*u_way-p.y*u_lean)-u_at; float px=2./u_size.y;
  // the page leans into the line a little on both sides, like heat over a wire
  float k=exp(-s*s*420.)*u_live; vec2 n=normalize(vec2(u_way,-u_lean)); vec3 a=Was(p-n*k*.012*sign(s)),b=Next(p+n*k*.012);
  vec3 c=mix(b,a,ss(-px,px,s)); float reach=.55+.45*exp(-pow(p.y-O.y,2.)*.8);
  float behind=exp(min(s,0.)*9.)*step(s,0.),ahead=exp(-max(s,0.)*26.)*step(0.,s);
  c*=mix(vec3(1.),u_light,ahead*.55*min(u_glow,1.5)*u_live*reach); c+=u_light*behind*.16*u_glow*u_live*reach; c+=mix(u_light,vec3(1.),.55)*exp(-abs(s)/(px*.9))*2.6*u_live*reach;
  c+=u_light*exp(-abs(s)*34.)*.34*u_glow*u_live*reach*(1.-.8*dot(c,vec3(.33))); o=vec4(c,1.); }`;

export default define({
  id: "hairline",
  name: "Hairline",
  line: "One thin line of light crosses the page, and the theme has changed behind it.",
  seconds: 0.8,
  controls: {
    light: { label: "Light", type: "color", value: "#ffb27a" },
    lean: { label: "Lean", min: -0.6, max: 0.6, step: 0.02, value: 0.12 },
    glow: { label: "Glow", min: 0, max: 2.5, step: 0.05, value: 1 },
  },
  make: (gl) => painted(gl, body),
  scene: ({ tools, full, opts, ox, w, h }) => (t, sec, base) => {
    const far = w / h + Math.abs(opts.lean) + 0.06;
    const k = t * t * t * (t * (6 * t - 15) + 10) * 0.75 + t * 0.25;
    tools({ ...base, u_light: hex(opts.light), u_way: ox > w / 2 ? -1 : 1, u_lean: opts.lean, u_glow: opts.glow, u_at: far * (2 * k - 1), u_live: Math.min(1, t * 9, (1 - t) * 9) });
    full.draw();
    return { bloom: 0.1 };
  },
});
