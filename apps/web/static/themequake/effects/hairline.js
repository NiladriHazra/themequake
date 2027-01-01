import { hex, painted } from "../core/gl.js";
import { define } from "../core/show.js";

// one thin line of light. it leaves the side the button is on, and the page is already changed behind it
const body = `uniform vec3 u_light; uniform float u_at,u_way,u_lean,u_glow,u_live,u_thick,u_hot,u_fade,u_warp,u_trail,u_wave;
void main(){ vec2 p=start(); float s=(p.x*u_way-p.y*u_lean)-u_at+u_wave*.05*sin(p.y*5.+u_at*4.); float px=2./u_size.y;
  // the page leans into the line a little on both sides, like heat over a wire
  float k=exp(-s*s*420.)*u_live; vec2 n=normalize(vec2(u_way,-u_lean)); vec3 a=Was(p-n*k*.012*u_warp*sign(s)),b=Next(p+n*k*.012*u_warp);
  vec3 c=mix(b,a,ss(-px,px,s)); float reach=1.-.45*u_fade*(1.-exp(-pow(p.y-O.y,2.)*.8));
  float behind=exp(min(s,0.)*9./max(u_trail,.05))*step(s,0.),ahead=exp(-max(s,0.)*26.)*step(0.,s);
  c*=mix(vec3(1.),u_light,ahead*.55*min(u_glow,1.5)*u_live*reach); c+=u_light*behind*.16*(.5+.5*u_trail)*u_glow*u_live*reach; c+=mix(u_light,vec3(1.),.55*u_hot)*exp(-abs(s)/(px*.9*u_thick))*2.6*u_live*reach;
  c+=u_light*exp(-abs(s)*34.)*.34*u_glow*u_live*reach*(1.-.8*dot(c,vec3(.33))); o=vec4(c,1.); }`;

export default define({
  id: "hairline",
  name: "Hairline",
  line: "One thin line of light crosses the page, and the theme has changed behind it.",
  seconds: 0.8,
  moments: [[0, "Leaves the button"], [0.3, "Crosses"], [0.72, "Gone"]],
  controls: {
    light: { group: "Line", label: "Colour", hint: "The colour of the light.", at: 0.68, near: 2, eye: [0.25, 0.45], type: "color", value: "#ffb27a" },
    hot: { group: "Line", label: "White centre", hint: "How white the middle of the line burns.", at: 0.68, near: 4, eye: [0.27, 0.4], ends: ["All colour", "White-hot"], unit: "%", min: 0, max: 1.8, step: 0.05, value: 1 },
    thick: { group: "Line", label: "Thickness", hint: "How thick the line is.", at: 0.68, near: 2, eye: [0.25, 0.4], ends: ["A hair", "A cord"], min: 0.5, max: 6, step: 0.1, value: 1 },
    lean: { group: "Line", label: "Lean", hint: "Tilts the line as it crosses.", at: 0.5, ends: ["One way", "The other way"], min: -0.6, max: 0.6, step: 0.02, value: 0.12 },
    wave: { group: "Line", label: "Wave", hint: "Lets the line ripple like a string.", at: 0.5, ends: ["Straight", "Rippling"], min: 0, max: 3, step: 0.1, value: 0 },
    fade: { group: "Line", label: "Fades with distance", hint: "How much the line dims away from your button.", at: 0.68, near: 1.6, eye: [0.25, 0.8], ends: ["Even", "Fades out"], unit: "%", min: 0, max: 2.2, step: 0.05, value: 1 },
    glow: { group: "Glow", label: "Brightness", hint: "How much light spills onto your page.", at: 0.68, near: 1.6, eye: [0.3, 0.35], ends: ["Only the line", "Bright"], min: 0, max: 2.5, step: 0.05, value: 1 },
    trail: { group: "Glow", label: "Trail", hint: "How far the light lingers behind the line.", at: 0.68, near: 1.3, eye: [0.35, 0.3], ends: ["Short", "Long"], min: 0, max: 5, step: 0.1, value: 1 },
    warp: { group: "Glow", label: "Heat", hint: "How much your page bends next to the line, like air over a hot wire.", at: 0.68, near: 3, eye: [0.27, 0.5], ends: ["Still", "Melting"], min: 0, max: 5, step: 0.1, value: 1 },
  },
  make: (gl) => painted(gl, body),
  scene: ({ tools, full, opts, ox, w, h }) => (t, sec, base) => {
    const far = w / h + Math.abs(opts.lean) + 0.06 + opts.wave * 0.05;
    const k = t * t * t * (t * (6 * t - 15) + 10) * 0.75 + t * 0.25;
    tools({ ...base, u_light: hex(opts.light), u_way: ox > w / 2 ? -1 : 1, u_lean: opts.lean, u_glow: opts.glow, u_thick: opts.thick, u_hot: opts.hot, u_fade: opts.fade, u_warp: opts.warp, u_trail: opts.trail, u_wave: opts.wave, u_at: far * (2 * k - 1), u_live: Math.min(1, t * 9, (1 - t) * 9) });
    full.draw();
    return { bloom: 0.1 };
  },
});
