import { hex, painted } from "../core/gl.js";
import { define } from "../core/show.js";

// frost on a window. feathers of ice grow from seeds near the edge, meet over the middle, and melt from the button outwards
const body = `uniform vec3 u_frost; uniform float u_far,u_crys,u_thick;
// one feather: a stem with barbs at sixty degrees, and barbs on the barbs
float feather(vec2 q){ float s=0.,w=1.; for(int i=0;i<3;i++){ q.x=abs(q.x); float stem=exp(-q.x*(34.+float(i)*20.)); s=max(s,stem*w); q=vec2(q.x*.5+q.y*.866,q.y*.5-q.x*.866); q.y=(fract(q.y*(5.+float(i)*4.))-.5)/(5.+float(i)*4.); q=q.yx; w*=.72; } return s; }
vec2 ice(vec2 p){ float s=3.1/u_crys; vec2 g=floor(p*s),f=fract(p*s); float b1=9.,b2=9.; vec2 id=vec2(0.),at=vec2(0.); for(int y=-1;y<=1;y++) for(int x=-1;x<=1;x++){ vec2 c=vec2(x,y); vec2 h=hash2(g+c+5.); vec2 d=c+h-f; float l=dot(d,d); if(l<b1){ b2=b1; b1=l; id=g+c; at=-d; } else b2=min(b2,l); }
  float a=hash(id+9.)*TAU; vec2 q=turn(a,at); float an=atan(q.y,q.x),k=TAU/6.; an=mod(an+k*.5,k)-k*.5; q=length(q)*vec2(sin(an),cos(an)); return vec2(feather(q*.55),sqrt(b2)-sqrt(b1)); }
void main(){ vec2 p=start(); float px=2./u_size.y; vec2 w=p+.05*vec2(fbm(p*3.)-.5,fbm(p*3.+9.)-.5); vec2 e=vec2(asp,1.)-abs(p); float side=min(e.x,e.y)/min(asp,1.);
  vec2 i0=ice(w); vec2 i1=ice(w*2.3+4.); float fea=max(i0.x,i1.x*.75); float rough=fbm(p*5.+2.);
  // grows along the feathers first, then fills in between them
  float when=side*.80+rough*.26; float g=ss(0.,.50,t)*1.34-.14; float lead=sat((g-when+fea*.20)/.16),fill=sat((g-when-.06)/.30);
  float melt=length(p-O)/u_far*.84+rough*.20; float m=ss(.50,1.,t)*1.36-.14; float thaw=sat((m-melt)/.16);
  float cover=max(lead*ss(.10,.55,fea),fill*(.70+.30*fea))*(1.-thaw); cover*=ss(0.,.05,t)*ss(1.,.95,t)*min(u_thick,1.);
  float bump=.010;  vec2 n=vec2(ice(w+vec2(bump,0.)).x-i0.x,ice(w+vec2(0.,bump)).x-i0.x);
  float drop=ss(0.,.3,thaw)*ss(1.,.35,thaw); vec2 slip=vec2(vn(p*16.)-.5,vn(p*vec2(18.,7.)+4.)-.2)*.05*drop;
  vec2 at=p+n*.10*cover*u_thick+slip; float blur=cover*5.; vec2 uv=clamp(toP(at)/u_size,.001,.999); vec3 a=textureLod(u_old,uv,blur).rgb,b=textureLod(u_new,uv,blur).rgb;
  float change=ss(.40,.58,t-.05*rough); vec3 c=mix(a,b,change);
  float l=.60+.50*ss(.0,.8,fea)+dot(n,normalize(vec2(-.5,.8)))*1.3; float body=.30+.45*rough; vec3 f=u_frost*(body+l*.52); float cool=mix(.90,.50,mix(1.-D,D,change)); f*=cool;
  c=mix(c,f,sat(cover*(.50+.48*fea)*(.72+.35*u_thick))); 
  // light catches the tips, and the wet line where it melts
  float tip=pow(fea,3.)*ss(.72,1.,vn(p*9.+T*.6)); c+=vec3(.9,.97,1.)*tip*cover*.55; c+=vec3(1.)*pow(drop,3.)*ss(.62,.80,vn(p*22.))*.16; c*=1.-.10*drop; o=vec4(c,1.); }`;

export default define({
  id: "ice-over",
  name: "Ice Over",
  line: "Frost grows in from the edges, covers the page, then melts clear.",
  seconds: 2.6,
  controls: {
    frost: { label: "Frost", type: "color", value: "#dcecff" },
    size: { label: "Crystals", min: 0.5, max: 2, step: 0.05, value: 1 },
    thick: { label: "Thickness", min: 0.3, max: 1.5, step: 0.05, value: 1 },
  },
  make: (gl) => painted(gl, body),
  scene: ({ tools, full, opts, reach, h }) => (t, sec, base) => {
    tools({ ...base, u_frost: hex(opts.frost), u_crys: opts.size, u_thick: opts.thick, u_far: (reach / h) * 2 + 0.12 });
    full.draw();
    return { bloom: 0.2 };
  },
});
