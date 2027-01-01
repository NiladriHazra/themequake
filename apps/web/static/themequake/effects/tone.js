import { painted } from "../core/gl.js";
import { define } from "../core/show.js";

// the contrast goes out of the page until it is one flat tone half way between the two themes, and comes back as the other one
const body = `uniform vec3 u_mid; uniform float u_flat;
void main(){ vec2 p=start(); vec3 c=t<.5?Was(p):Next(p); o=vec4(mix(c,u_mid,u_flat),1.); }`;

export default define({
  id: "tone",
  name: "Tone",
  line: "The page settles to one quiet tone and rises again in the other theme.",
  seconds: 0.5,
  controls: { depth: { label: "Depth", min: 0.6, max: 1, step: 0.02, value: 1 } },
  make: (gl) => painted(gl, body),
  scene: ({ tools, full, opts }) => (t, sec, base) => {
    const k = 1 - Math.abs(2 * t - 1);
    tools({ ...base, u_mid: base.u_ink.map((v, i) => (v + base.u_ground[i]) / 2), u_flat: k * k * (3 - 2 * k) * opts.depth });
    full.draw();
  },
});
