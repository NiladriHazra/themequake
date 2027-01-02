import { hex, painted } from "../core/gl.js";
import { define } from "../core/show.js";

// an eye, very close. in the dark the pupil widens until the whole page is inside it. in the light it narrows back down to the button
const body = `uniform vec3 u_in,u_out; uniform float u_rp,u_w,u_fib,u_wet,u_live;
float fib(vec2 n,float f,float r,float z){ return vn(n*f+vec2(r*.9+z,r*.5-z)); }
void main(){ vec2 p=start(),d=p-O; float r=length(d); vec2 n=d/max(r,1e-4); float px=1./(u_size.y*.5*u_px); 
  // the edge of the pupil is very slightly frayed
  float fr=(fib(n,26.,0.,2.)-.5)*.030*u_w+(fib(n,70.,0.,5.)-.5)*.012*u_w; float rp=max(u_rp+fr,0.),ro=u_rp+u_w*(1.+.03*(fib(n,5.,0.,8.)-.5)); float u=(r-rp)/max(ro-rp,1e-4); 
  // dark is always what lies in the pupil, light is what lies outside the eye
  vec3 inner=D>.5?Next(p):Was(p),outer=D>.5?Was(p):Next(p); 
  // the white of the page is shaded where the eye curves under it
  outer*=1.-.30*u_live*exp(-max(r-ro,0.)/(u_w*.16+.004)); vec3 c=outer; 
  if(u<1.06&&u_w>.0005){ float v=sat(u); float wav=.05*(fib(n,7.,v*1.3,1.)-.5); vec2 m=turn(wav*(1.-v)*2.+.10*(vn(vec2(v*3.,1.))-.5),n); 
    float a=fib(m,15.,v*.9,0.),b=fib(m,38.,v*1.6,3.),e=fib(m,92.,v*2.4,7.); float f=a*.42+b*.36+e*.22; float ridge=pow(1.-abs(b*2.-1.),3.)*.6+pow(1.-abs(a*2.-1.),4.)*.5+pow(1.-abs(e*2.-1.),3.)*.35; ridge*=u_fib; 
    // the ruffled collar a third of the way out, and the dark pits beyond it
    float col1=.32+.07*(fib(n,9.,0.,4.)-.5)*2.; float collar=exp(-pow((v-col1)/.045,2.)); float pit=ss(.66,.80,fib(m,11.,v*5.,12.))*ss(col1,col1+.12,v)*ss(.95,.72,v); 
    vec3 k=mix(u_in,u_out,ss(col1-.14,col1+.24,v+.30*(f-.5))); k*=.30+1.05*f; k+=mix(u_in,vec3(1.,.95,.82),.45)*ridge*mix(.50,.34,v); k+=u_in*collar*.34*(.5+f); k*=1.-.62*pit; 
    float pupil=ss(.16,.0,v); k*=1.-.80*pupil; float limb=ss(.74,1.,v); k=mix(k,u_out*.10,limb*.88); 
    // light comes in from the top left, crosses the bowl, and lands on the far side
    float lit=dot(n,normalize(vec2(.55,-.83))); k*=.82+.34*lit*ss(.1,.7,v)+.10; 
    // and a window in the wet surface over it
    float al=(u_rp+u_w*.50); vec2 g=(d-al*normalize(vec2(-.62,.78)))/(u_w*.26+1e-4); g=turn(.66,g); float win=ss(1.,.80,max(abs(g.x)*.62,abs(g.y)*1.5)); k+=vec3(.92,.97,1.)*win*.50*u_wet*(.75+.25*g.y); 
    float on=ss(1.03,.97,u); c=mix(c,k,on*u_live); } 
  float pe=ss(px,-px,r-rp); c=mix(c,inner*(1.-.25*u_live*exp(-max(rp-r,0.)/(u_w*.10+.003))),pe); o=vec4(t<=0.?Was(p):t>=1.?Next(p):c,1.); }`;

export default define({
  id: "iris",
  name: "Iris",
  line: "The pupil of an eye opens from the button until the page is dark, and narrows back to it in the light.",
  seconds: 1.7,
  controls: {
    inner: { label: "Inner colour", type: "color", value: "#e2a23c" },
    outer: { label: "Outer colour", type: "color", value: "#2b8fa3" },
    width: { label: "Width", min: 0.4, max: 1.8, step: 0.05, value: 1 },
    fibres: { label: "Fibres", min: 0, max: 2, step: 0.05, value: 1 },
    wet: { label: "Shine", min: 0, max: 2, step: 0.05, value: 1 },
  },
  make: (gl) => painted(gl, body),
  scene: ({ tools, full, opts, reach, h, night }) => (t, sec, base) => {
    const far = (reach / h) * 2 + 0.08;
    // wide open is the same picture as gone, so one way is the other played back
    const k = night ? t : 1 - t;
    const open = k * k * (3 - 2 * k) * 0.35 + k * 0.65;
    const r = far * open ** 1.25;
    tools({ ...base, u_rp: r, u_w: opts.width * 0.62 * (1 - Math.exp(-r * 2.6)) + 0.05 * Math.min(1, k * 14), u_in: hex(opts.inner), u_out: hex(opts.outer), u_fib: opts.fibres, u_wet: opts.wet, u_live: Math.min(1, k * 16) });
    full.draw();
  },
});
