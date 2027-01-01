import { painted } from "../core/gl.js";
import { define } from "../core/show.js";

// the change runs along every line the way an eye does, left to right, one after another
const body = `uniform float u_rows[41],u_ease,u_dir; uniform int u_n;
void main(){ vec2 p=start(); float y=v_uv.y*u_size.y,x=u_dir>0.?v_uv.x:1.-v_uv.x; float i=0.; for(int j=1;j<u_n;j++) if(y>=u_rows[j]) i=float(j); 
  float at=i/max(float(u_n)-1.,1.)*.52; float k=sat((t-at)/.48); k=k*k*(3.-2.*k); float w=u_ease; float m=ss(0.,1.,(k*(1.+w)-x)/w); o=vec4(mix(Was(p),Next(p),m),1.); }`;

export default define({
  id: "read-through",
  name: "Read Through",
  line: "The theme changes line by line, in the order you would read it.",
  seconds: 0.9,
  controls: { ease: { label: "Softness", min: 0.05, max: 1, step: 0.05, value: 0.25 } },
  make: (gl) => painted(gl, body),
  scene({ tools, full, words, h, opts }) {
    const mids = [];
    for (const b of words || []) if (b.ink && (!mids.length || b.y - mids.at(-1) > Math.max(16, h * 0.035))) mids.push(b.y);
    if (mids.length < 4) for (let i = (mids.length = 0); i < 9; i++) mids.push((h * (i + 0.5)) / 9);
    while (mids.length > 40) mids.splice(1, mids.length, ...mids.slice(1).filter((_, i) => i % 2));
    const rows = new Float32Array(41);
    mids.forEach((m, i) => i && (rows[i] = Math.round((m + mids[i - 1]) / 2)));
    const rtl = getComputedStyle(document.documentElement).direction === "rtl";
    return (t, sec, base) => {
      tools({ ...base, u_rows: rows, u_n: mids.length, u_ease: opts.ease, u_dir: rtl ? -1 : 1 });
      full.draw();
    };
  },
});
