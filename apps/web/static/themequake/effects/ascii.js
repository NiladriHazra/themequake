import { hex, painted } from "../core/gl.js";
import { define } from "../core/show.js";

// the page as text. each cell looks up how bright the page is there and types the character that covers about as much
const body = `uniform vec3 u_ink; uniform float u_cell,u_own,u_far;
// five by seven dots, lightest first:  . : - + / = x o % # @
float glyph(int i,vec2 f){ ivec2 c=ivec2(floor(f*vec2(7.,9.)))-1; if(c.x<0||c.y<0||c.x>4||c.y>6) return 0.; 
  bool on=false; int x=c.x,y=c.y;
  if(i==0) on=y==6&&x==2; else if(i==1) on=(y==2||y==5)&&x==2; else if(i==2) on=y==3&&x>0&&x<4; else if(i==3) on=(y==3&&x>0&&x<4)||(x==2&&y>1&&y<5); else if(i==4) on=(y==0&&x==4)||(y==1&&x==4)||(y==2&&x==3)||(y==3&&x==2)||(y==4&&x==1)||(y>4&&x==0);
  else if(i==5) on=y==2||y==4; else if(i==6) on=y>1&&(abs(x-2)==abs(y-4)); else if(i==7) on=y>1&&((y==2||y==6)?(x>0&&x<4):(x==0||x==4)); else if(i==8) on=(x<2&&y<2)||(x>2&&y>4)||(x+y==5&&y>0)||(y==1&&x==4)||(y==5&&x==0);
  else if(i==9) on=(x==1||x==3)||(y==2||y==4); else on=((y==0||y==6)&&x>0&&x<4)||(x==0&&y>0&&y<6)||(x==4&&y>0&&y<5)||(y>1&&y<5&&x>1); return on?1.:0.; }
void main(){ vec2 p=start(); vec2 cell=vec2(7.,9.)*u_cell; vec2 P=v_uv*u_size; vec2 id=floor(P/cell),f=fract(P/cell); vec2 mid=(id+.5)*cell; float h=hash(id+1.); vec2 m=toU(mid); float r=length(m-O)/u_far;
  float in1=ss(0.,.05,t-.02-r*.24-h*.06),out1=ss(0.,.05,t-.66-r*.20-h*.07); float k=ss(0.,.02,t-.30-r*.20-h*.16); float lod=log2(max(cell.x*u_size.x/u_size.x,1.)); vec2 uv=mid/u_size; vec3 a=textureLod(u_old,uv,lod).rgb,b=textureLod(u_new,uv,lod).rgb; vec3 c=mix(a,b,k); 
  // type only what stands out from the paper, so an empty page stays quiet
  float l=dot(c,vec3(.3,.59,.11)); float ground=mix(dot(Was(vec2(-asp+.02,-.0)),vec3(.3,.59,.11)),dot(Next(vec2(-asp+.02,-.0)),vec3(.3,.59,.11)),k); float ed=abs(l-ground); vec2 dx=vec2(cell.x*.5,0.)/u_size; float ink2=abs(dot(mix(textureLod(u_old,uv+dx,lod-1.).rgb-textureLod(u_old,uv-dx,lod-1.).rgb,textureLod(u_new,uv+dx,lod-1.).rgb-textureLod(u_new,uv-dx,lod-1.).rgb,k),vec3(.3,.59,.11))); float pic=ss(.10,.30,max(c.r,max(c.g,c.b))-min(c.r,min(c.g,c.b))); float den=mix(pow(sat(ed*1.5+ink2*1.6),.55),sat(pow(l,.85)*1.25+ink2*1.4+.06),pic); 
  float busy=exp(-pow((t-.34-r*.20-h*.10)*11.,2.)); float tick=floor(T*22.+h*9.); float any=hash(id+tick*1.7); int gi=int(clamp(floor(den*10.9),0.,10.)); float sp=step(.975,hash(id+floor(T*9.)))*busy; if(any<busy*1.15&&(den>.12||sp>.5)) gi=int(floor(hash(id*1.3+tick)*10.99)); float g=glyph(gi,f); 
  vec3 bg=vec3(.022,.030,.030); float vivid=max(c.r,max(c.g,c.b)); vec3 own=c/max(vivid,.12); vec3 ink=mix(u_ink,own,u_own*pic); float br=mix(.10+1.25*den,1.15,busy*.7*step(.12,den)); br*=ss(.0,.10,den+sp*.6)*.94+.06; vec3 tx=bg+ink*g*br; float front=exp(-abs(t-.04-r*.24-h*.06)*70.)+exp(-abs(t-.68-r*.20-h*.07)*70.); tx+=u_ink*front*(.25+.9*g);
  vec3 q=mix(Was(p),tx,in1); q=mix(q,Next(p),out1); o=vec4(q,1.); }`;

export default define({
  id: "ascii",
  name: "ASCII",
  line: "The page turns into typed characters that scramble and settle.",
  seconds: 2.1,
  controls: {
    ink: { label: "Type", type: "color", value: "#7dffb0" },
    size: { label: "Size", min: 0.5, max: 2, step: 0.05, value: 1 },
    own: { label: "Own colours", min: 0, max: 1, step: 0.05, value: 0.9 },
  },
  make: (gl) => painted(gl, body),
  scene: ({ tools, full, opts, reach, h }) => (t, sec, base) => {
    tools({ ...base, u_ink: hex(opts.ink), u_cell: opts.size * 1.7, u_own: opts.own, u_far: (reach / h) * 2 + 0.12 });
    full.draw();
    return { bloom: 0.3 };
  },
});
