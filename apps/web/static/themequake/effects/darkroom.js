import { hex, painted } from "../core/gl.js";
import { define } from "../core/show.js";

// a sheet of paper in the tray. the darkest parts come up first, the way a print really does, and then the room light goes on
const body = `uniform vec3 u_lamp; uniform float u_bath,u_grain;
float waves(vec2 p){ float s=0.; for(int i=0;i<4;i++){ float a=float(i)*1.9+.4,f=2.6+float(i)*1.7; s+=sin(dot(p,vec2(cos(a),sin(a)))*f+T*(2.2+float(i)*.5)+float(i))/f; } return s; }
void main(){ vec2 p=start(); float red=ss(0.,.16,t)*ss(1.,.80,t),wet=ss(.06,.24,t)*ss(.97,.66,t)*u_bath;
  float e=.02; vec2 g=vec2(waves(p+vec2(e,0.))-waves(p-vec2(e,0.)),waves(p+vec2(0.,e))-waves(p-vec2(0.,e)))/(2.*e);
  vec2 at=p+g*.0075*wet; vec3 a=Was(at),b=Next(at); float lb=dot(b,vec3(.3,.59,.11));
  // blotches where the developer reached first
  float early=(fbm(p*1.3+3.)-.5)*.16+(.10-.07*length(p-O));
  vec3 paper=vec3(.93,.915,.88); float gone=ss(.05,.26,t-early*.25); vec3 c=mix(a,paper,gone);
  float k=sat((t-.28)/.50+early*.55); float need=mix(0.,.62,pow(lb,.8)); float dev=ss(need,need+.38,k*1.02);
  vec3 tone=mix(vec3(lb),b,ss(.55,.86,t)); c=mix(c,tone,dev*gone); c=mix(c,b,ss(.74,.92,t));
  float gr=hash(floor(v_uv*u_size*1.)+3.)-.5; c+=gr*.07*u_grain*red*(1.-.5*dev);
  // the lamp: everything is only as bright as it is red
  float l=dot(c,vec3(.42,.46,.12)); vec2 q=p-vec2(asp*.35,1.25); float pool=.60+.62*exp(-dot(q,q)*.34); vec3 lit=u_lamp*(l*.98+.022)*pool;
  float s1=g.x*.6+g.y*.8; float gl=exp(-abs(s1-.95)*9.)*ss(-.4,.9,g.y-g.x*.5)+.5*exp(-abs(s1+.8)*14.); lit+=mix(u_lamp,vec3(1.,.62,.5),.35)*gl*.20*wet;
  c=mix(c,lit,red); o=vec4(max(c,0.),1.); }`;

export default define({
  id: "darkroom",
  name: "Darkroom",
  line: "The new page develops slowly out of blank paper under a red light.",
  seconds: 2.4,
  controls: {
    lamp: { label: "Lamp", type: "color", value: "#ff2a14" },
    bath: { label: "Ripple", min: 0, max: 2, step: 0.05, value: 1 },
    grain: { label: "Grain", min: 0, max: 2, step: 0.05, value: 0.8 },
  },
  make: (gl) => painted(gl, body),
  scene: ({ tools, full, opts }) => (t, sec, base) => {
    tools({ ...base, u_lamp: hex(opts.lamp), u_bath: opts.bath, u_grain: opts.grain });
    full.draw();
    return { bloom: 0.15 };
  },
});
