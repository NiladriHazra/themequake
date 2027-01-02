import { mix, sat, solid } from "../core/gl.js";
import { define } from "../core/show.js";

const V = `layout(location=0) in vec3 a_p; layout(location=1) in vec3 a_n; layout(location=2) in vec2 a_uv; layout(location=3) in vec2 a_c; layout(location=4) in vec3 a_f; out vec2 v_q,v_c; out vec3 v_n,v_w; flat out vec3 v_f;
void main(){ v_n=a_n; v_q=a_uv; v_c=a_c; v_w=a_p; v_f=a_f; place(a_p); }`;
const F = `in vec2 v_q,v_c; in vec3 v_n,v_w; flat in vec3 v_f; uniform float u_shine,u_shade,u_crease,u_grain;
void main(){ vec3 V=normalize(vec3(u_size*.5,u_size.y*1.5)-v_w),n=normalize(v_n); if(dot(n,V)<0.) n=-n; float fold=v_f.y;
  // past the edge of the screen the paper goes on
  vec2 q=abs(v_q); q=u_size-abs(u_size-q); vec3 c=v_f.x>.5?next(q):was(q); float lum=dot(c,vec3(.33));
  vec3 L=normalize(vec3(-.55,-.50,.67)); float df=max(dot(n,L),0.)/L.z,sky=.55+.45*n.z; float li=mix(1.,.62*df+.38*sky,u_shade);
  // creases: light catches the ridge, the fold keeps a little shade
  vec2 e=min(v_c,1.-v_c),fw=fwidth(v_c)+1e-5; float near=min(e.x,e.y); float ao=(1.-.20*u_crease*fold*exp(-near*9.))*mix(1.,.72+.56*sat(v_w.z/(u_size.y*.16)+.5),sat(fold)); vec2 l=1.-smoothstep(vec2(0.),fw*1.6,e); float ridge=max(l.x,l.y)*sat(fold*5.)*u_crease;
  float fib=((vn(v_q*.8)-.5)*.02+(vn(v_q*vec2(.04,.3))-.5)*.016)*sat(fold*4.)*u_grain; vec3 h=normalize(L+V); float sh=(pow(max(dot(n,h),0.),26.)*.12)*u_shine*sat(fold*3.);
  vec3 lit=c*clamp(li,.30,1.22)*mix(vec3(.84,.88,1.),vec3(1.02,1.,.97),sat(li))*ao*(1.+fib); lit+=(sh+ridge*.07)*mix(1.7,.5,lum)+(max(li-.50,0.)*.13+.030*ss(.30,0.,near))*(1.-lum)*sat(fold*2.); o=vec4(mix(c,lit,sat(fold*7.)),1.); }`;

const ease = (x) => ((x = sat(x)), x * x * x * (x * (x * 6 - 15) + 10));

export default define({
  id: "origami",
  name: "Origami",
  line: "Your page creases into a real Miura fold. Tilt it, and the other theme is on the far side of every pleat.",
  seconds: 2.4,
  solid: true,
  moments: [[0, "Crease"], [0.24, "Fold"], [0.44, "Turn over"], [0.62, "Open out"]],
  controls: {
    folds: { group: "Folds", label: "Pleats", hint: "How many pleats lie side by side.", at: 0.3, ends: ["4 wide ones", "20 narrow ones"], min: 4, max: 20, step: 1, value: 10 },
    slant: { group: "Folds", label: "Zigzag", hint: "How sharply the creases go back and forth.", at: 0.3, ends: ["Sharp", "Nearly straight"], unit: "°", min: 50, max: 72, step: 1, value: 62 },
    tight: { group: "Folds", label: "How tight", hint: "How far the paper is folded shut.", at: 0.44, ends: ["Loose", "Closed"], unit: "%", min: 0.6, max: 1, step: 0.05, value: 0.8 },
    crease: { group: "Paper", label: "Creases", hint: "The light on each ridge and the shade beside it.", at: 0.42, near: 2, eye: [0.4, 0.5], ends: ["Soft", "Sharp"], min: 0, max: 3, step: 0.05, value: 1 },
    shade: { group: "Paper", label: "Light and shade", hint: "How much lighter one side of a pleat is than the other.", at: 0.42, ends: ["Flat", "Strong"], min: 0, max: 1.6, step: 0.05, value: 1 },
    grain: { group: "Paper", label: "Paper grain", hint: "The fibres you see in the paper.", at: 0.3, near: 3, eye: [0.25, 0.3], ends: ["Smooth", "Handmade"], min: 0, max: 12, step: 0.1, value: 1 },
    shine: { group: "Paper", label: "Shine", hint: "How glossy the paper is.", at: 0.36, ends: ["Matt", "Glossy"], min: 0, max: 4, step: 0.05, value: 1 },
    tilt: { group: "Movement", label: "Tilt", hint: "How far the sheet is turned to show one side, then the other.", at: 0.3, move: [0.1, 0.75], ends: ["Seen from above", "Leans far over"], min: 0, max: 1.4, step: 0.05, value: 1 },
    wave: { group: "Movement", label: "Wave", hint: "Whether the page folds all at once or one part after another.", at: 0.2, move: [0.02, 0.6], ends: ["All at once", "Travels across"], unit: "%", min: 0, max: 1, step: 0.05, value: 0.6 },
  },
  make: (gl) => ({ sheet: solid(gl, V, F) }),
  scene({ gl, tools, mesh, w, h, ox, oy, reach, opts }) {
    const g = (opts.slant * Math.PI) / 180, tan = Math.tan(g), nx = Math.max(4, Math.round(w >= h ? opts.folds : opts.folds * 0.6)), sx = w / nx, b = sx / Math.sin(g), lean = b * Math.cos(g);
    const ny = Math.max(2, Math.round(h / (b * 1.05))), a = h / ny, X0 = -3, X1 = nx + 3, Y0 = -4, Y1 = ny + 4, cols = X1 - X0 + 1;
    const facets = (X1 - X0) * (Y1 - Y0), data = new Float32Array(facets * 6 * 13), paper = mesh([3, 3, 2, 2, 3], { usage: gl.DYNAMIC_DRAW });
    const odd = (n) => ((n % 2) + 2) % 2, spread = 0.34 * opts.wave, span = 1 - spread;
    // the fold starts at the button and travels. each corner is at its own moment of the same movement
    const when = (x, y, t) => sat((t - spread * Math.min(1, Math.hypot(x - ox, y - oy) / reach)) / span);
    const corner = (i, j, t) => {
      const fx = i * sx, fy = j * a + lean * odd(i), k = when(fx, fy, t), open = sat((1 - k) / 0.42), fold = Math.min(ease(k / 0.4), open * open * (3 - 2 * open)), th = fold * opts.tight * 1.45, c = Math.cos(th);
      // the one way this pattern can move, drawn larger by as much as it closes, so the page never leaves the screen
      const d = Math.sqrt(1 + (c * tan) ** 2), D = b / d, L = a * Math.sqrt(1 - (Math.sin(th) * Math.sin(g)) ** 2), grow = a / L, H = a * Math.sin(th) * Math.sin(g) * Math.sqrt(grow);
      const z = (odd(j) - 0.5) * H;
      // first it is seen from one side, then from the other
      const look = fold * opts.tilt * mix(0.92, -0.92, ease((k - 0.36) / 0.28));
      return [fx + z * look, j * a + lean / 2 + (odd(i) - 0.5) * mix(lean, D * grow * 0.8, sat(th * 1.2)), z * 0.9, fold, fx, fy];
    };
    return (t, sec, base) => {
      const net = [];
      for (let j = Y0; j <= Y1; j++) for (let i = X0; i <= X1; i++) net.push(corner(i, j, t));
      const at = (i, j) => net[(j - Y0) * cols + i - X0];
      let o = 0;
      for (let j = Y0; j < Y1; j++)
        for (let i = X0; i < X1; i++) {
          const q = [at(i, j), at(i + 1, j), at(i + 1, j + 1), at(i, j + 1)], e = [0, 1, 2].map((n) => q[1][n] - q[0][n]), f = [0, 1, 2].map((n) => q[3][n] - q[0][n]);
          const n = [e[1] * f[2] - e[2] * f[1], e[2] * f[0] - e[0] * f[2], e[0] * f[1] - e[1] * f[0]], l = Math.hypot(...n) || 1;
          // a pleat changes its print only while it is turned away from you
          const side = 1 - odd(i + j), k = when((q[0][4] + q[2][4]) / 2, (q[0][5] + q[2][5]) / 2, t), flip = k > (side ? 0.37 : 0.63) ? 1 : 0, fold = (q[0][3] + q[2][3]) / 2;
          for (const m of [0, 1, 2, 0, 2, 3]) {
            const p = q[m];
            data.set([p[0], p[1], p[2], n[0] / l, n[1] / l, n[2] / l, p[4], p[5], m === 1 || m === 2 ? 1 : 0, m > 1 ? 1 : 0, flip, fold, side], o);
            o += 13;
          }
        }
      paper.fill(data);
      gl.enable(gl.DEPTH_TEST);
      tools.sheet({ ...base, u_shine: opts.shine, u_shade: opts.shade, u_crease: opts.crease, u_grain: opts.grain });
      paper.draw();
    };
  },
});
