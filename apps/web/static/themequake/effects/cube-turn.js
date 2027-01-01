import { painted } from "../core/gl.js";
import { define } from "../core/show.js";

// a block that turns a quarter of the way round. it is only as deep as the page is wide, so the new face lands exactly where the old one was
const body = `uniform float u_back,u_floor,u_lean,u_way;
float turnk(float k){ k=sat(k); return k<.5?16.*k*k*k*k*k:1.-pow(-2.*k+2.,5.)*.5; }
// one face of the block. a is how far it has turned, and it stands asp away from the middle
vec4 face(vec2 p,float a,float tip,float dz,bool nw){ float F=3.; float ca=cos(a),sa=sin(a),ct=cos(tip),st=sin(tip); vec3 o1=vec3(0.,0.,F+dz),d=vec3(p,-F); 
  o1.yz=vec2(ct*o1.y-st*o1.z,st*o1.y+ct*o1.z); d.yz=vec2(ct*d.y-st*d.z,st*d.y+ct*d.z); o1.z+=asp; vec3 n=vec3(sa,0.,ca); float dn=dot(d,n); if(dn>=-1e-4) return vec4(0.); float k=(asp-dot(o1,n))/dn; if(k<0.) return vec4(0.); vec3 P=o1+d*k; vec2 q=vec2(dot(P,vec3(ca,0.,-sa)),P.y); float fw=.004*(1.+dz*.3); float on=ss(asp+fw*.2,asp-fw*.8,abs(q.x))*ss(1.+fw*.2,1.-fw*.8,abs(q.y)); vec3 c=nw?Next(q):Was(q); return vec4(c,on); }
void main(){ vec2 p=start(); float e=turnk((t-.01)/.98); float live=ss(0.,.16,t)*ss(1.,.84,t); float a=e*PI*.5*u_way; float dz=live*(1.1*u_back)+asp*.42*sin(e*PI)*1.; float tip=.11*u_lean*live; 
  vec4 A=face(p,-a,tip,dz,false),B=face(p,-a+PI*.5*u_way,tip,dz,true); float la=.34+.66*pow(max(cos(a),0.),.8),lb=.34+.66*pow(max(cos(PI*.5-abs(a)),0.),.8); A.rgb*=mix(1.,la,live); B.rgb*=mix(1.,lb,live);
  float pick=step(.5,e); vec4 c=e<.5?mix(vec4(B.rgb*B.a,B.a),vec4(A.rgb,1.),A.a):mix(vec4(A.rgb*A.a,A.a),vec4(B.rgb,1.),B.a); float cov=max(A.a,B.a);
  // the room takes its colour from the two pages, and the floor shows the block upside down
  vec3 room=mix(textureLod(u_old,vec2(.5),9.).rgb,textureLod(u_new,vec2(.5),9.).rgb,e); room=mix(room*.34,vec3(.03),.35); float y=p.y; vec3 bg=room*(.62+.50*exp(-dot(p*vec2(.6,1.)+vec2(0.,.1),p*vec2(.6,1.)+vec2(0.,.1))*.9)); 
  float base=-3./(3.+dz)*1.0-.0; vec2 m=vec2(p.x,2.*base-p.y-.012); if(p.y<base&&u_floor>0.){ vec4 A2=face(m,-a,tip,dz,false),B2=face(m,-a+PI*.5*u_way,tip,dz,true); vec4 r=e<.5?mix(vec4(B2.rgb*lb,B2.a),vec4(A2.rgb*la,1.),A2.a):mix(vec4(A2.rgb*la,A2.a),vec4(B2.rgb*lb,1.),B2.a); bg=mix(bg,r.rgb,max(A2.a,B2.a)*u_floor*.42*exp((p.y-base)*3.2)); } 
  vec3 col=mix(bg,c.rgb,live>0.?cov:1.); col=mix(t<.5?Was(p):Next(p),col,ss(0.,.06,live)); o=vec4(col,1.); }`;

export default define({
  id: "cube-turn",
  name: "Cube Turn",
  line: "The page is one face of a turning block, and the other theme is on the next.",
  seconds: 1.7,
  controls: {
    back: { label: "Distance", min: 0.1, max: 1.2, step: 0.05, value: 0.5 },
    floor: { label: "Reflection", min: 0, max: 1, step: 0.05, value: 0.6 },
    lean: { label: "Lean", min: 0, max: 2, step: 0.05, value: 1 },
  },
  make: (gl) => painted(gl, body),
  scene: ({ tools, full, opts, ox, w }) => (t, sec, base) => {
    tools({ ...base, u_back: opts.back, u_floor: opts.floor, u_lean: opts.lean, u_way: ox > w / 2 ? -1 : 1 });
    full.draw();
  },
});
