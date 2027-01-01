import { aside, quad, solid } from "../core/gl.js";
import { define } from "../core/show.js";

const V = `layout(location=0) in vec3 a_p; layout(location=1) in vec3 a_n; layout(location=2) in vec2 a_uv; uniform float u_cast; out vec2 v_uv; out vec3 v_n,v_w;
void main(){ vec3 p=a_p*u_size.y; v_n=a_n; v_uv=a_uv; v_w=p; if(u_cast>.5) p=vec3(p.xy+vec2(-.22,.5)*p.z,0.); gl_Position=cam(p); }`;
const F = `in vec2 v_uv; in vec3 v_n,v_w; uniform float u_cast,u_weave,u_shine; uniform vec3 u_ink;
void main(){ if(u_cast>.5){ float z=v_w.z/u_size.y; o=vec4(1.,sat(z*3.),0.,1.); return; }
  vec3 V=normalize(vec3(u_size*.5,u_size.y*1.5)-v_w),n=normalize(v_n); bool bk=dot(n,V)<0.; if(bk) n=-n; vec3 c=texture(u_old,v_uv).rgb;
  float on=ss(0.,.02,length(n.xy))*1.; vec3 g=mix(u_ink,vec3(.93,.92,.9),.35); if(bk) c=mix(g,texture(u_old,v_uv,2.).rgb,.16)*.86;
  vec2 th=v_uv*u_size/u_unit*.62; on*=ss(1.3,.5,max(length(dFdx(th)),length(dFdy(th)))*2.4); float wv=sin(th.x*2.4)*sin(th.y*2.4); n=normalize(n+vec3(cos(th.x*2.4),cos(th.y*2.4),0.)*.05*u_weave*on);
  vec3 L=normalize(vec3(-.42,-.62,.66)); float df=dot(n,L)/.66,wrap=dot(n,L)*.5+.5; vec3 r=reflect(-V,n);
  float li=mix(1.,.34+.66*df,.8); li=mix(li,wrap*1.15,.25); c*=mix(1.,li,sat(length(n.xy)*7.)); c*=1.+.035*wv*u_weave*on;
  float lum=dot(c,vec3(.33)); c+=(pow(max(dot(r,L),0.),9.)*.22+pow(1.-max(dot(n,V),0.),3.)*.22)*u_shine*on*mix(1.,.55,lum); o=vec4(max(c,0.),1.); }`;
const B = `uniform sampler2D u_a; uniform vec2 u_d; void main(){ vec2 p=v_uv*u_size,uv=vec2(v_uv.x,1.-v_uv.y); float s=0.,w=0.; for(int i=0;i<20;i++){ float f=float(i)+.5,r=sqrt(f/20.),a=f*2.399; vec2 k=texture(u_a,uv+vec2(cos(a),sin(a))*r*u_d).rg; s+=k.r; w+=1.; } s/=w; vec3 c=next(p); o=vec4(c*(1.-.55*s),1.); }`;

export default define({
  id: "tablecloth",
  name: "Tablecloth",
  line: "One hand, one pull, and the page is a sheet of silk leaving the room.",
  seconds: 1.9,
  // the last thing to move is gone by the end
  beats: [[0, 0.01], [0.22, 0.25], [1, 0.755]],
  rust: true,
  solid: true,
  mirror: true,
  controls: {
    stiff: { label: "Stiffness", min: 0, max: 1, step: 0.05, value: 0.35 },
    flutter: { label: "Flutter", min: 0, max: 2, step: 0.05, value: 0.8 },
    shine: { label: "Silk", min: 0, max: 2, step: 0.05, value: 0.9 },
    weave: { label: "Weave", min: 0, max: 1.5, step: 0.05, value: 0.4 },
  },
  make: (gl) => ({ under: quad(gl, B), cloth: solid(gl, V, F) }),
  scene({ k, gl, tools, full, core, mesh, w, h, ox, oy, opts }) {
    const film = core().cloth(w, h, ox, oy, opts.stiff, opts.flutter);
    const index = [];
    for (let y = 0; y < film.ny - 1; y++)
      for (let x = 0; x < film.nx - 1; x++) {
        const i = y * film.nx + x;
        index.push(i, i + 1, i + film.nx, i + 1, i + film.nx + 1, i + film.nx);
      }
    const sheet = mesh([3, 3, 2], { index, usage: gl.DYNAMIC_DRAW });
    return (t, sec, base) => {
      sheet.fill(film.at(t));
      const u = { ...base, u_shine: opts.shine, u_weave: opts.weave };
      const a = aside(k, 2, () => {
        tools.cloth({ ...u, u_cast: 1 });
        sheet.draw();
      });
      gl.disable(gl.DEPTH_TEST);
      tools.under({ ...u, u_a: a, u_d: [(0.022 * h) / w, 0.022] });
      full.draw();
      gl.enable(gl.DEPTH_TEST);
      tools.cloth({ ...u, u_cast: 0 });
      sheet.draw();
    };
  },
});
