import { painted } from "../core/gl.js";
import { define } from "../core/show.js";

// a bad cable. the picture only changes twenty four times a second, and each slip is smaller than the last until it holds
const body = `uniform float u_amt,u_split,u_blk;
vec3 look(vec2 p,float n){ return mix(Was(p),Next(p),n); }
void main(){ vec2 p=start(); float fr=floor(T*24.),tt=t; float env=ss(0.,.10,tt)*pow(1.-tt,1.15)*ss(1.,.86,tt); float hit=.45+.55*step(.35,hash(fr+2.)); float A=env*hit*u_amt; 
  // rows of very different heights, some of them split again
  float y=p.y*3.2/u_blk; float row=floor(y+hash(floor(y*.5)+fr)*1.5); float fine=floor(p.y*(11.+20.*hash(row+fr))/u_blk); float h=hash(fine*1.7+fr*3.1),g=hash(row*2.3+fr*5.7); float slip=(g-.5)*step(.52,hash(row+fr*1.3))*.50*A+(h-.5)*step(.66,hash(fine+fr*2.1))*.90*A; 
  vec2 cell=vec2(floor((p.x+slip)*3.1/u_blk+hash(fine)*3.),fine); float b=hash(cell+fr*.37); float blk=step(1.-.16*A,b); vec2 q=p+vec2(slip,0.)+blk*vec2((hash(cell+3.)-.5)*.5,(hash(cell+6.)-.5)*.16);
  float n=step(.5,ss(.18,.62,tt)+.42*(hash(row*3.+fr)-.5)*ss(0.,.1,env)); n=tt<.10?0.:tt>.74?1.:n; float s=.030*u_split*A*(.5+abs(slip)*5.); vec3 c; c.r=look(q+vec2(s,0.),n).r; c.g=look(q,n).g; c.b=look(q-vec2(s,0.),n).b;
  float l=dot(c,vec3(.33)); float torn=step(.5,hash(fine+fr*.7))*step(.10,abs(slip)); c=mix(c,vec3(l)+vec3(.95,.10,.45)*(hash(fine+1.)>.5?1.:0.)*.5+vec3(.0,.75,.95)*(hash(fine+1.)<=.5?1.:0.)*.4,torn*.42*sat(A)); float ln=.5+.5*sin(v_uv.y*u_size.y*PI*.5); c*=1.-.16*ln*sat(A*1.6); 
  float roll=exp(-pow((p.y-1.3+mod(T*3.1,2.9))*9.,2.)); c+=roll*.14*sat(A*1.4)*(.4+hash(vec2(fine,floor(p.x*90.)+fr))); o=vec4(max(c,0.),1.); }`;

export default define({
  id: "glitch",
  name: "Glitch",
  line: "The signal slips for a moment, and the right page locks back in.",
  seconds: 1.0,
  controls: {
    amount: { label: "Amount", min: 0.2, max: 2, step: 0.05, value: 1 },
    split: { label: "Colour split", min: 0, max: 2, step: 0.05, value: 1 },
    blocks: { label: "Blocks", min: 0.5, max: 2, step: 0.05, value: 1 },
  },
  make: (gl) => painted(gl, body),
  scene: ({ tools, full, opts }) => (t, sec, base) => {
    tools({ ...base, u_amt: opts.amount, u_split: opts.split, u_blk: opts.blocks });
    full.draw();
  },
});
