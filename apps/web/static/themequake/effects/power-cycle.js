import { hex, painted } from "../core/gl.js";
import { define } from "../core/show.js";

// an old television. the picture falls to a line and then a spot, the glass stays dark for a beat, and the tube warms up again
const body = `uniform vec3 u_glow; uniform float u_lines,u_curve;
void main(){ vec2 p=start(); bool off=t<.5; float live=ss(0.,.06,t)*ss(1.,.88,t);
  // the glass bulges a little while the set is being switched
  vec2 q=p*(1.+.045*u_curve*live*dot(p/vec2(asp,1.),p/vec2(asp,1.))); 
  float k=off?t/.44:1.-(t-.54)/.34; k=sat(k); float tall=off?pow(1.-ss(.0,.58,k),1.6):1.-ss(0.,.62,k); float wide=1.-ss(.60,1.,k); tall=max(tall,.0042); wide=max(wide,.004); vec2 half1=vec2(asp*wide,tall); vec2 z=q/vec2(wide,tall);
  float in1=ss(1.,.985,abs(z.y))*ss(asp,asp*.99,abs(z.x)); in1=mix(1.,in1,live); float hot=pow(1.-tall,3.); vec3 c=off?Was(z):Next(z); vec3 soft=off?textureLod(u_old,vec2(v_uv.x,.5),6.).rgb:textureLod(u_new,vec2(v_uv.x,.5),6.).rgb; 
  float ab=.006*live*(1.+3.*(1.-tall)); c.r=(off?Was(z+vec2(ab,0.)):Next(z+vec2(ab,0.))).r; c.b=(off?Was(z-vec2(ab,0.)):Next(z-vec2(ab,0.))).b;
  float scan=1.-.20*u_lines*live*(.5+.5*sin(v_uv.y*u_size.y*PI*.5)); c*=scan; c*=1.+hot*.9; c=mix(c,u_glow*(1.1+1.6*hot),pow(hot,1.4)*.92);
  // the picture lights the glass around it, less and less
  float dy=max(abs(q.y)-half1.y,0.),dx=max(abs(q.x)-half1.x,0.); float dd=length(vec2(dx,dy)); float energy=off?ss(1.,.72,k)*.9+.1*ss(.53,.44,t):ss(1.,.80,k); float there=off?ss(.505,.44,t):ss(.53,.56,t); vec3 dark=vec3(.006,.007,.010)+u_glow*.010; 
  vec3 back=dark+u_glow*hot*there*(exp(-dd*26.)*.95+exp(-dd*6.)*.16); vec3 v=mix(back,c,in1*there); float dot1=exp(-length(q)*length(q)*900.)*ss(.66,.92,k)*there; v+=u_glow*dot1*3.; float vig=1.-.34*live*pow(dot(p/vec2(asp,1.),p/vec2(asp,1.))*.5,2.); v*=vig;
  // it comes back a shade too bright, with one roll of the picture, then settles
  if(!off){ float s=exp(-pow((t-.80)*16.,2.)); v*=1.+.16*s; v+=u_glow*.10*exp(-pow((p.y+1.2-(t-.66)*9.)*3.,2.))*ss(.66,.70,t)*ss(1.,.9,t); } o=vec4(v,1.); }`;

export default define({
  id: "power-cycle",
  name: "Power Cycle",
  line: "The screen shrinks to a line, then a dot, then switches back on.",
  seconds: 1.5,
  controls: {
    glow: { label: "Glow", type: "color", value: "#cfe4ff" },
    lines: { label: "Lines", min: 0, max: 2, step: 0.05, value: 1 },
    curve: { label: "Curve", min: 0, max: 2, step: 0.05, value: 1 },
  },
  make: (gl) => painted(gl, body),
  scene: ({ tools, full, opts }) => (t, sec, base) => {
    tools({ ...base, u_glow: hex(opts.glow), u_lines: opts.lines, u_curve: opts.curve });
    full.draw();
    return { bloom: 0.6 };
  },
});
