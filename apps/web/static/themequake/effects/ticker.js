import { painted } from "../core/gl.js";
import { define } from "../core/show.js";

// the page cut into tapes. the new page is printed on the same tape right after the old one, so each row only has to be pulled once
const body = `uniform float u_rows,u_deep,u_blur;
float pull(float k){ k=sat(k); return k<.5?8.*k*k*k*k:1.-pow(-2.*k+2.,4.)*.5; }
void main(){ vec2 p=start(); float n=u_rows; float i=floor((1.-p.y)*.5*n),f=fract((1.-p.y)*.5*n); float way=mod(i,2.)<.5?1.:-1.; float far=abs((i+.5)/n-(1.-O.y)*.5); float lag=far*.30+.05*hash(i+3.); float k0=(t-lag*.62)/.72; float e=pull(k0),v=pull(k0+.012)-pull(k0-.012); 
  float live=ss(0.,.10,k0)*ss(1.,.90,k0); vec3 c=vec3(0.); for(int j=0;j<19;j++){ float w=(float(j)-9.)/18.; float x=p.x*way+2.*asp*(e+v*w*.75*u_blur); float y=p.y; vec3 q; if(x<asp) q=Was(vec2(x*way,y)); else q=Next(vec2((x-2.*asp)*way,y)); c+=q; } c/=19.;
  // tapes lie over and under each other and round off at their edges
  float hgt=2./n; float u=f*2.-1.; float over=way>0.?1.:0.; float edge=exp(-(1.-abs(u))*hgt*.5*70.); c*=1.-(.40*(1.-over)*exp(-(1.-abs(u))*hgt*.5*22.)+.10*edge)*live*u_deep; c+=vec3(.9,.95,1.)*over*exp(-f*hgt*190.)*.16*live*u_deep; 
  float seam=exp(-abs(p.x*way+2.*asp*e-asp)*60.)*step(.0001,e)*step(e,.9999); c*=1.-.25*seam; float spd=sat(v*9.); c+=vec3(1.)*pow(sat(1.-abs(u*.9+.25)),6.)*.07*spd*u_deep; o=vec4(c,1.); }`;

export default define({
  id: "ticker",
  name: "Ticker",
  line: "Every row runs off sideways like tape, with the new page printed behind it.",
  seconds: 1.8,
  controls: {
    rows: { label: "Rows", min: 5, max: 24, step: 1, value: 12 },
    shade: { label: "Depth", min: 0, max: 2, step: 0.05, value: 1 },
    blur: { label: "Blur", min: 0, max: 2, step: 0.05, value: 1 },
  },
  make: (gl) => painted(gl, body),
  scene: ({ tools, full, opts }) => (t, sec, base) => {
    tools({ ...base, u_rows: opts.rows, u_deep: opts.shade, u_blur: opts.blur });
    full.draw();
  },
});
