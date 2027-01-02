import { hex, painted } from "../core/gl.js";
import { define } from "../core/show.js";

const F = `uniform vec3 u_metal,u_tape; uniform float u_teeth,u_give,u_wide,u_shine,u_band,u_shade,u_snag,u_swing;
float X; float sy; float pitch; float away;
float bx(vec2 p,vec2 b,float r){ vec2 q=abs(p)-b+r; return length(max(q,0.))+min(max(q.x,q.y),0.)-r; }
// how far each side has come away at this height
float gap(float y){ float k=max(y-sy-.03,0.); return u_wide*(.20*pow(k,1.25)+.10*k)*(1.+.10*sin(k*5.-T*3.)*u_give)+away*(1.+.25*sin(y*2.2+away*3.)*u_give); }
float line(float y){ return X+.012*sin(y*2.1+1.)*u_give; }
vec3 steel(vec2 n,vec3 c){ vec3 q=normalize(vec3(n,.7)); float k=dot(q,normalize(vec3(-.45,.75,.6))); float sky=ss(-.25,.35,q.y+.25*q.x)*.62+ss(.55,.75,q.y)*.5; return c*(.28+.75*sat(k))+vec3(.9,.95,1.)*(sky*.26+pow(sat(k),22.)*1.5)*u_shine; }
void main(){ vec2 p=start(); pitch=.052/u_teeth; X=clamp(O.x,-asp*.62,asp*.62);
  float r=sat((t-.04)/.60); float snag=.055*u_snag*sin(sat((t-.33)/.1)*PI);
  sy=mix(1.12,-1.35,mix(r*r*(3.-2.*r),r,.25))+snag; away=pow(sat((t-.42)/.56),1.85)*(asp*2.3+.7);
  float shake=exp(-pow((t-.37)/.03,2.))*.005*u_snag; p.x+=sin(T*120.)*shake;
  float g=gap(p.y),c=line(p.y),x=p.x-c,s=x<0.?-1.:1.,ax=abs(x),e=ax-g;
  
  // the teeth rise out of the cloth one by one, a little ahead of the slider
  float lead=min(sy,mix(1.25,-1.45,sat((t-.005)/.12))); float drawn=ss(lead,lead+.22,p.y); float fold=away*.9+g;
  // the night underneath, with the shade of the page on it
  vec3 deep=Next(p); float sh=(exp(-max(-e,0.)*9.)*.55+exp(-g*7.)*.35)*u_shade; vec3 col=deep*(1.-sat(sh)*(1.-ss(.8,1.,t)));
  float tw=.034*u_band*drawn;
  if(e>0.){ // cloth, gathered where it is pulled hardest
    // it is laid in folds that run up from the slider. between two folds the print keeps its shape, and a fold swallows what is left over
    float S=0.,lit=0.,deepf=0.,late=ss(.45,.88,t),zone=mix(1.25,4.2,late)*mix(.22,1.,ss(0.,1.1,p.y-sy)); for(int i=0;i<4;i++){ float f=float(i); float at=zone*(.16+.25*f+.03*sin(f*5.+s))+.035*sin(p.y*(2.1+.5*f)+f*2.4+s+T*.8)*u_give*ss(0.,.2,g); float wd=(.085+.03*f)*mix(.45,1.,ss(0.,.3,g)),z=(e-at)/wd; S+=.25*ss(-1.,1.,z); lit+=exp(-pow(z+2.1,2.)*.22); deepf+=exp(-pow(max(z-.2,-z*1.6),2.)*.30)*step(-9.,z); }
    float held=ss(0.,.10,g)*(1.-.55*late); float pull=g*(1.-S)*1.; vec2 q=vec2(p.x-s*pull,p.y);
    float rip=sin(e*9.-p.y*3.+sin(p.y*4.)*1.2)*ss(.0,.12,g)*u_give; vec3 a=Was(q);
    a*=1.+rip*.035; a*=1.-.46*sat(deepf)*held*min(u_give,1.3); a+=(1.-a)*.5*sat(lit)*held*.22+sat(lit)*held*.035; a*=1.-.30*exp(-abs(e-tw)*34.)*drawn; a*=1.+.10*exp(-pow((e-.07)*22.,2.))*ss(0.,.1,g);
    // tape, woven, with a line of stitches
    if(e<tw){ float w=sin(p.x*900.+p.y*500.)*.5+sin(p.y*760.)*.5; vec3 tp=u_tape*(1.+.16*w)*(.72+.5*ss(tw,0.,e)); float st=bx(vec2(e-tw+.007,mod(p.y,.03)-.015),vec2(.0016,.009),.0016); tp=mix(tp,vec3(.78,.75,.7),ss(.0015,-.0008,st)); a=tp; }
    col=a; }
  // teeth: two rows that miss each other by half
  if(drawn>.0&&ax<g+.06){ for(int i=0;i<2;i++){ float side=float(i)*2.-1.; float y=p.y+(i==0?0.:pitch*.5); float id=floor(y/pitch); float ty=(id+.5)*pitch-(i==0?0.:pitch*.5); float bite=gap(ty); float tx=c+side*(bite+.004);
      vec2 q=vec2((p.x-tx)*side,p.y-ty); float lean=ss(0.,.18,bite)*.5; q=turn(-lean*side*side,q);
      float d=min(bx(q-vec2(.005,0.),vec2(.0185,pitch*.235),.004),length((q-vec2(-.012,0.))*vec2(1.,1.))-pitch*.30); vec2 n=vec2(q.x*side*14.,q.y/(pitch*.3)); float up=ss(lead,lead+.16,ty); d+=.02*(1.-up); float on=ss(.0016,-.0016,d);
      col=mix(col,col*.35,ss(.012,0.,d-.002)*.45*(1.-on)); vec3 m=steel(n*vec2(.8,1.),u_metal); m*=.72+.28*ss(0.,-.006,d); col=mix(col,m,on*step(.02,up)); } }
  // the slider, and the tab that swings from it
  { vec2 q=p-vec2(line(sy),sy); float sw=(.38*sin(T*9.)*(1.-r)*ss(.03,.1,t)+.10*sin(T*15.))*u_swing; vec2 k=turn(-sw,q-vec2(0.,-.022));
    float sd=ss(.02,-.06,bx(q-vec2(.02,-.09),vec2(.055,.15),.03)); col*=1.-.42*sd;
    float b=smin(bx(q-vec2(0.,.012),vec2(.050,.030),.018),bx(q-vec2(0.,-.03),vec2(.031,.032),.014),.03); float bb=smoothstep(-.02,0.,b);
    vec2 bn=vec2(q.x/.052,(q.y+.008)/.055)*bb*1.5; vec3 m=steel(bn+vec2(0.,.12),u_metal*1.1); m*=1.-.5*ss(.006,0.,abs(b+.008)); col=mix(col,m,ss(.002,-.002,b));
    float tab=bx(k-vec2(0.,-.125),vec2(mix(.021,.031,sat(-k.y*5.)),.105),.018); float hole=bx(k-vec2(0.,-.185),vec2(.012,.024),.012); tab=max(tab,-hole); float loop=abs(bx(k-vec2(0.,-.012),vec2(.013,.022),.013))-.005; tab=min(tab,loop);
    float tb=smoothstep(-.012,0.,tab); vec3 tm=steel(vec2(k.x*12.,k.y*2.+.15)*(.35+tb),u_metal*1.12); tm+=.10*vn(vec2(k.x*30.,k.y*420.)); tm*=1.-.4*ss(.004,0.,abs(tab+.006)); col=mix(col,tm,ss(.002,-.002,tab)); }
  col=mix(Was(toU(v_uv*u_size)),col,ss(0.,.015,t)); o=vec4(max(mix(col,deep,ss(.94,1.,t)),0.),1.); }`;

export default define({
  id: "zip",
  name: "Fly Down",
  line: "The page was only ever a jacket. Night is what it had on underneath.",
  seconds: 2.3,
  beats: [[0, 0], [1, 0.9]],
  moments: [[0, "Unzips"], [0.36, "Snags"], [0.5, "Falls open"]],
  controls: {
    metal: { group: "Zip", label: "Metal", hint: "The colour of the teeth and the slider.", at: 0.48, near: 2.4, eye: [0.81, 0.5], type: "color", value: "#c9a45c" },
    teeth: { group: "Zip", label: "Teeth", hint: "How fine the teeth are.", at: 0.48, near: 2.4, eye: [0.81, 0.46], ends: ["Few big ones", "Many small ones"], min: 0.5, max: 1.6, step: 0.05, value: 0.9, unit: "×" },
    shine: { group: "Zip", label: "Polish", hint: "How much the metal shines.", at: 0.48, near: 3, eye: [0.81, 0.5], ends: ["Dull", "New"], min: 0, max: 2, step: 0.05, value: 1 },
    swing: { group: "Zip", label: "Swinging tab", hint: "How much the tab swings on the slider.", at: 0.25, near: 2, eye: [0.81, 0.24], move: [0.14, 0.32], ends: ["Hangs still", "Swings wildly"], min: 0, max: 2.5, step: 0.05, value: 1 },
    tape: { group: "Cloth", label: "Tape", hint: "The colour of the cloth band along the teeth.", at: 0.48, near: 2.4, eye: [0.81, 0.4], type: "color", value: "#8e1f1c" },
    band: { group: "Cloth", label: "Tape width", hint: "How wide that band is.", at: 0.48, near: 2, eye: [0.81, 0.45], ends: ["A thin edge", "A wide band"], min: 0.4, max: 3, step: 0.05, value: 1 },
    give: { group: "Cloth", label: "Slack", hint: "How loosely the cloth hangs and folds.", at: 0.74, ends: ["Stiff", "Loose"], min: 0, max: 2, step: 0.05, value: 1 },
    wide: { group: "Opening", label: "Opening", hint: "How far the two sides stand apart behind the slider.", at: 0.52, ends: ["Narrow", "Wide open"], min: 0.5, max: 2, step: 0.05, value: 1 },
    shade: { group: "Opening", label: "Shadow", hint: "The shade the cloth throws on the page underneath.", at: 0.5, ends: ["None", "Deep"], min: 0, max: 1.8, step: 0.05, value: 1 },
    snag: { group: "Opening", label: "Snag", hint: "How hard the slider catches, once, on its way down.", at: 0.42, move: [0.34, 0.45], ends: ["Runs smoothly", "Gets stuck"], min: 0, max: 3, step: 0.05, value: 1 },
  },
  make: (gl) => ({ paint: painted(gl, F) }),
  scene: ({ tools, full, opts }) => (t, sec, base) => {
    tools.paint({ ...base, u_metal: hex(opts.metal), u_tape: hex(opts.tape), u_teeth: opts.teeth, u_give: opts.give, u_wide: opts.wide, u_shine: opts.shine, u_band: opts.band, u_shade: opts.shade, u_snag: opts.snag, u_swing: opts.swing });
    full.draw();
    return { bloom: 0.25 };
  },
});
