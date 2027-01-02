import { HEAD, blend, hex, mix, program, sat, ss } from "../core/gl.js";
import { actor } from "../core/cast.js";
import { define } from "../core/show.js";
import { wash } from "../core/trail.js";

const N = 64;
const YELLOW = "#f2b705";
// the yellow of the car, and only that, takes another paint
const PAINT = `float mx=max(b.r,max(b.g,b.b)),mn=min(b.r,min(b.g,b.b)); if(u_hot.x>=0.) b.rgb=mix(b.rgb,u_hot*mx*1.5+.02*mx,ss(.45,.75,(mx-mn)/max(mx,1e-3))*ss(.2,.4,b.g/max(b.r,1e-3))); `;
const DONE = 0.9;
// where it has been: two black lines, smoke, and night pouring out from between them
const back = `uniform float u_spin,u_smoke,u_beam,u_marks,u_pour,u_puff; uniform vec4 u_car; uniform vec3 u_lamp; uniform float u_wide,u_on,u_brake;
void main(){ vec2 p=v_uv*u_size; float H=u_size.y; float best=-1e5,side=1e5,age=9.,sh=0.; int si=0; 
  for(int i=0;i<${N - 1};i++){ vec3 a=vec3(u_way[i*3],u_way[i*3+1],u_way[i*3+2]),b=vec3(u_way[i*3+3],u_way[i*3+4],u_way[i*3+5]); if(a.z>u_t) break; vec2 d=b.xy-a.xy; float h=clamp(dot(p-a.xy,d)/max(dot(d,d),1.),0.,min(1.,(u_t-a.z)/max(b.z-a.z,1e-4))); float D=length(p-a.xy-d*h),g=u_t-mix(a.z,b.z,h);
    float v=H*((.02+.34*g+2.5*g*g)*u_pour+3.2*max(u_t-.74,0.))-D; if(D<side){ side=D; age=g; si=i; sh=h; } best=-smin(-best,-v,H*.06); }
  // the tyres follow the true curve, not the short straight lines it is drawn from
  { int q=max(si-1,0)*3,r=min(si+2,${N - 1})*3; si*=3; vec2 A=vec2(u_way[q],u_way[q+1]),B=vec2(u_way[si],u_way[si+1]),C=vec2(u_way[si+3],u_way[si+4]),E=vec2(u_way[r],u_way[r+1]); vec2 c1=(C-A)*.5,c2=A-2.5*B+2.*C-.5*E,c3=(E-A)*.5+1.5*(B-C); float cap=min(1.35,(u_t-u_way[si+2])/max(u_way[si+5]-u_way[si+2],1e-4)),u=sh; for(int i=0;i<3;i++){ vec2 d=B+u*(c1+u*(c2+u*c3))-p,v=c1+u*(2.*c2+3.*u*c3); u=clamp(u-dot(d,v)/max(dot(v,v),1.),-.35,cap); } side=length(B+u*(c1+u*(c2+u*c3))-p); }
  float n=fbm(p/H*5.+vec2(u_sec*.5,-u_sec*.3)),nn=fbm(p/H*14.-u_sec*.5); float e=best/H+(n-.5)*.16*ss(0.,.1,age)+(nn-.5)*.03; float on=ss(-.004,.012,e);
  vec3 a=was(p),b=next(p); float dark=u_dark*1.; vec2 to=p-u_car.xy; float L=length(to),c0=dot(to/max(L,1.),u_car.zw); vec2 nn2=vec2(-u_car.w,u_car.z); float beam=0.; for(int i=0;i<2;i++){ vec2 q=to-u_car.zw*u_wide*1.15-nn2*u_wide*.42*(i==0?1.:-1.); float x=dot(q,u_car.zw),y=abs(dot(q,nn2)); beam+=ss(1.,.0,y/(u_wide*.2+max(x,0.)*.42))*step(0.,x)*exp(-x/(H*.42))*ss(0.,H*.03,x); }
  vec3 c=mix(a,b,on); float tyre=ss(u_wide*.13,u_wide*.09,abs(side-u_wide*.42))*ss(0.,.004,age)*(.55+.45*vn(p*.35)); c*=1.-min(tyre*.8*u_marks,1.)*exp(-age*3.)*(1.-on*.4)*(1.-ss(.78,.95,u_t))*mix(1.-ss(.05,.24,age),1.,u_dark); // on a bright page they are gone before you read the words again
  // headlights are for the dark. on a bright page they only warm it, so the words stay readable
  float bright=mix(on,1.-on,u_dark),str=1.-.86*bright; c=c*(1.+u_lamp*beam*1.5*str*u_on*u_beam)+u_lamp*beam*.15*str*u_on*u_beam; c*=mix(vec3(1.),mix(vec3(1.),u_lamp,.55),min(beam*u_beam,1.)*bright*u_on);
  for(int i=0;i<2;i++){ vec2 q=to+u_car.zw*u_wide*1.22-nn2*u_wide*.40*(i==0?1.:-1.); float x=-dot(q,u_car.zw); c+=vec3(1.,.07,.04)*u_brake*exp(-length(vec2(x>0.?x*.55:x*2.2,dot(q,nn2)))/(u_wide*.17))*.7*(1.-.5*bright); }
  float band=ss(-.10,.0,e)*ss(.15,.0,e); float sm=band*ss(.28,.72,fbm(p/H*7./u_puff+vec2(-u_sec*.8,u_sec*.6))+band*.18)*u_smoke; float lit=.55+.45*ss(.3,.7,fbm(p/H*7./u_puff+vec2(-u_sec*.8,u_sec*.6)-.02)); c=mix(c,mix(vec3(.55,.57,.62),vec3(.97),lit),sat(sm)*.9*exp(-max(age-.1,0.)*1.5)); o=vec4(c,1.); }`;

export default define({
  id: "joyride",
  name: "Joyride",
  line: "A little yellow coupe drifts across the page, and night pours out of the tyre smoke.",
  seconds: 3.4,
  ends: 0.94,
  moments: [[0, "Drives in"], [0.24, "Drifts"], [0.6, "Second corner"], [0.8, "Drives off"]],
  controls: {
    paint: { group: "Car", label: "Paint", hint: "The colour of the car.", at: 0.43, near: 2.6, eye: [0.64, 0.28], type: "color", value: "#f2b705" },
    size: { group: "Car", label: "Size", hint: "How big the car is.", at: 0.43, ends: ["A toy", "Big"], min: 0.5, max: 1.8, step: 0.05, value: 1 },
    lamps: { group: "Car", label: "Headlight colour", hint: "The colour of the light in front of the car.", at: 0.63, type: "color", value: "#ffe9b8" },
    beam: { group: "Car", label: "Headlights", hint: "How bright the headlights are.", at: 0.63, ends: ["Off", "Full beam"], min: 0, max: 2, step: 0.05, value: 1 },
    brakes: { group: "Car", label: "Brake lights", hint: "The red glow behind the car in a corner.", at: 0.56, near: 3, eye: [0.22, 0.24], ends: ["Off", "Bright"], min: 0, max: 2.5, step: 0.05, value: 1 },
    shadow: { group: "Car", label: "Shadow", hint: "The shadow under the car.", at: 0.16, near: 3, eye: [0.3, 0.84], ends: ["None", "Dark"], min: 0, max: 1.6, step: 0.05, value: 1 },
    drift: { group: "Driving", label: "Drift", hint: "How far the tail slides out in the corners.", at: 0.36, ends: ["Grips", "Sideways"], min: 0, max: 1.6, step: 0.05, value: 0.8 },
    loop: { group: "Driving", label: "First corner", hint: "How wide the first corner is.", at: 0.4, ends: ["Tight", "Wide"], min: 0.3, max: 1.5, step: 0.05, value: 1 },
    marks: { group: "Driving", label: "Tyre marks", hint: "How dark the lines behind the wheels are.", at: 0.77, ends: ["None", "Burnt rubber"], min: 0, max: 2, step: 0.05, value: 1 },
    smoke: { group: "Smoke", label: "Smoke", hint: "How thick the tyre smoke is.", at: 0.43, ends: ["None", "Thick"], min: 0, max: 1.5, step: 0.05, value: 1 },
    puff: { group: "Smoke", label: "Size of the clouds", hint: "Whether the smoke comes in small puffs or big clouds.", at: 0.43, near: 1.6, eye: [0.7, 0.5], needs: { smoke: 0.05 }, ends: ["Small puffs", "Big clouds"], min: 0.5, max: 2.5, step: 0.05, value: 1 },
    pour: { group: "Smoke", label: "New page spreads", hint: "How quickly your new page opens up behind the car.", at: 0.43, ends: ["Slowly", "Quickly"], min: 0.4, max: 2.2, step: 0.05, value: 1 },
  },
  cast: ["car"],
  make: (gl) => ({ back: wash(gl, `uniform float u_dark;${back}`, N), car: actor(gl, "car", { expo: 1.05, sunc: [2.5, 2.35, 2.1], surface: PAINT }) }),
  scene({ tools, full, w, h, opts }) {
    const size = Math.min(h * 0.2, w * 0.22) * opts.size;
    const TILT = 0.86, paint = opts.paint.toLowerCase() === YELLOW ? [-1, 0, 0] : hex(opts.paint).map((v) => v ** 2.2);
    const m = opts.loop;
    // in along the bottom, round a wide corner, and out over the top
    const pts = [[-0.2, 0.86], [0.12, 0.84], [0.44, 0.83], [0.44 + 0.34 * m, 0.72], [0.46 + 0.36 * m, 0.42], [0.55, 0.26], [0.28, 0.3], [0.2, 0.5], [0.36, 0.62], [0.6, 0.5], [0.86, 0.26], [1.25, -0.06]].map(([x, y]) => [x * w, y * h]);
    const at = (u) => {
      const s = sat(u) * (pts.length - 3) + 1;
      const i = Math.min(Math.floor(s), pts.length - 3), k = s - i;
      const [a, b, c, d] = [pts[i - 1], pts[i], pts[i + 1], pts[i + 2]];
      return [0, 1].map((q) => 0.5 * (2 * b[q] + (c[q] - a[q]) * k + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * k * k + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * k ** 3));
    };
    pts.unshift([-0.5 * w, 0.88 * h]);
    pts.push([1.7 * w, -0.4 * h]);
    // even speed however the points are spread, a touch slower in the corners
    const M = 400, len = [0];
    for (let i = 1; i <= M; i++) { const a = at((i - 1) / M), b = at(i / M); len.push(len[i - 1] + Math.hypot(b[0] - a[0], b[1] - a[1])); }
    const where = (s) => { if (s > 1 || s < 0) { const e = at(s > 1 ? 1 : 0), n = at(s > 1 ? 0.995 : 0.005), q = ((s > 1 ? s - 1 : -s) * len[M]) / (Math.hypot(e[0] - n[0], e[1] - n[1]) || 1); return [e[0] + (e[0] - n[0]) * q, e[1] + (e[1] - n[1]) * q]; } const d = s * len[M]; let lo = 0, hi = M; while (hi - lo > 1) { const c = (lo + hi) >> 1; len[c] > d ? (hi = c) : (lo = c); } return at((lo + (d - len[lo]) / Math.max(1e-3, len[hi] - len[lo])) / M); };
    const way = new Float32Array(N * 3);
    for (let i = 0; i < N; i++) way.set([...where(i / (N - 1)), (i / (N - 1)) * DONE], i * 3);
    const head = (s) => { const a = where(s - 0.012), b = where(s + 0.012); return [b[0] - a[0], b[1] - a[1]]; };
    const turn = (s) => { const d = head(s), e = head(s + 0.05); return Math.atan2(d[0] * e[1] - d[1] * e[0], d[0] * e[0] + d[1] * e[1]); };
    const soft = (s) => { let v = 0, n = 0; for (let i = -6; i <= 6; i++) { const g = Math.exp(-i * i / 12); v += turn(s + i * 0.009) * g; n += g; } return v / n; };
    return (t, sec, base) => {
      const s = t / DONE;
      const [x, y] = where(s);
      const d = head(s);
      const bend = soft(s);
      const slide = 0.95 * Math.tanh(bend * 1.55) * opts.drift;
      const face = Math.atan2(d[1], d[0]) + slide;
      const f = [Math.cos(face), Math.sin(face)];
      tools.back({ ...base, u_way: way, u_smoke: opts.smoke, u_beam: opts.beam, u_marks: opts.marks, u_pour: opts.pour, u_puff: opts.puff, u_car: [x, y, f[0], f[1]], u_wide: size * 0.72, u_lamp: hex(opts.lamps), u_on: 1 - ss(0.97, 1, s), u_brake: ss(0.25, 0.6, Math.abs(slide)) * (1 - ss(0.97, 1, s)) * opts.brakes });
      full.draw();
      // every wheel rolls about its own axle, and the front pair steer against the slide
      const roll = (s * len[M]) / (size * 0.15), steer = -0.52 - 0.72 * Math.tanh(slide * 1.5 + bend * 0.5);
      const front = [[[0.866, 0, 0.5], roll], [[0, 1, 0], -steer - 1.04]], rear = [[1, 0, 0], roll * 1.15];
      if (s < 1) tools.car(base, { x, y: y - size * 0.1, z: 0.12, size, yaw: Math.atan2(f[0], f[1] / Math.sin(TILT)), pitch: TILT, roll: 0, bend: { fl: front, fr: front, bl: rear, br: rear }, shadow: 1.4 * opts.shadow, over: { u_hot: paint } });
      return { bloom: 0.45 };
    };
  },
});
