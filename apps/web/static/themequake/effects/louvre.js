import { painted } from "../core/gl.js";
import { define } from "../core/show.js";

// tall, thick slats, each on its own pin. the page is printed on their fronts and the other one on their backs. they turn in one wave, and the light turns with them
const body = `uniform float u_n,u_wave,u_way,u_shade,u_thick;
const float DD=4.6;
vec3 PA,PB;
// how far slat i has turned, in half turns
float turned(float i){ float far=i/max(u_n-1.,1.); if(u_way<0.) far=1.-far; float k=sat(t*(1.+u_wave)-far*u_wave); return k*k*k*(k*(6.*k-15.)+10.); }
vec3 seen(vec2 s){ float w=2.*asp/u_n,th=w*u_thick*.5,g=floor((s.x+asp)/w); vec2 dir=vec2(s.x/DD,1.); // down into the page, per unit of depth
  float best=1e3,side=0.,who=0.,lx=0.,lz=0.,an=0.; 
  for(int j=-1;j<=1;j++){ float i=g+float(j); if(i<0.||i>u_n-1.) continue; float a=turned(i)*PI*u_way,ca=cos(a),sa=sin(a); vec2 c=vec2(-asp+(i+.5)*w,-th); vec2 o1=vec2(s.x,0.)-c; o1-=dir*w; 
    vec2 dd=vec2(dir.x,-1.); o1=vec2(s.x-dir.x*w,w)-c; vec2 lo=vec2(ca*o1.x+sa*o1.y,-sa*o1.x+ca*o1.y),ld=vec2(ca*dd.x+sa*dd.y,-sa*dd.x+ca*dd.y); ld+=vec2(equal(ld,vec2(0.)))*1e-6; vec2 b=vec2(w*.5,th); vec2 t0=(-b-lo)/ld,t1=(b-lo)/ld; vec2 a0=min(t0,t1),a1=max(t0,t1); float n0=max(a0.x,a0.y),f0=min(a1.x,a1.y); if(n0<f0+1e-5&&n0<best){ best=n0; who=i; side=a0.x>a0.y?1.:0.; vec2 h=lo+ld*n0; lx=h.x; lz=h.y; an=a; } }
  vec3 paperC=mix(PA,PB,ss(.25,.75,t));
  if(best>900.){ // the wall behind: in the shade of the slats, with light coming through between them
    vec2 wp=vec2(s.x*(1.+w*1.6/DD),s.y*(1.+w*1.6/DD)); float i=(wp.x+asp)/w+.35; float op=abs(sin(turned(clamp(floor(i),0.,u_n-1.))*PI)); float bar=ss(.05,.30,abs(fract(i)-.5)); return paperC*mix(.50,.86,op*bar)*(.95+.08*s.y)+vec3(.03); }
  float depth=best-w; float y=s.y*(1.+depth/DD); float ca=cos(an),sa=sin(an),c0=-asp+(who+.5)*w; float still=abs(sa);
  if(side<.5){ bool back=lz<0.; vec2 q=vec2(c0+(back?-lx:lx),y); vec2 uv=toP(q)/u_size; vec3 f=back?Next(q):Was(q); vec2 n=back?vec2(sa,-ca):vec2(-sa,ca); 
    // one lamp up by the button. a sheen crosses each face as it swings through it
    float li=dot(n,normalize(vec2(u_way*-.45,.9))); float lam=li/.894; float sh=pow(sat(dot(n,normalize(vec2(u_way*-.62,.78+.10*s.y)))),60.); f*=mix(1.,.58+.42*sat(lam),sat(u_shade)*ss(0.,.25,still)); f+=(f*.35+.16)*sh*ss(.10,.5,still)*u_shade;
    // the faces shade each other where they come close, and the cut edge catches light
    float e=w*.5-abs(lx); f*=1.-.14*exp(-e*(26./w)*.35)*still*u_shade*.8; f+=vec3(.55)*exp(-e*u_size.y*.5/1.2)*ss(.05,.3,still)*(.25+.75*sat(li))*.5; return f; }
  // the edge: solid board, light on one long corner
  float li=abs(sa)*.75+.25; float z=lz/th; vec3 m=mix(PA,PB,ss(-.9,.9,-z)); m=mix(m,vec3(.80,.78,.75),.34)*(.66+.42*li); m*=.94+.06*vn(vec2(y*3.,z*9.+who*7.)); m+=vec3(.34)*ss(.72,1.,abs(z))*li; return m*(1.-.10*u_shade*(1.-s.y*.5)); }
void main(){ vec2 p=start(); PA=textureLod(u_old,vec2(.5),12.).rgb; PB=textureLod(u_new,vec2(.5),12.).rgb; float w=2.*asp/u_n,i=clamp(floor((p.x+asp)/w),0.,u_n-1.); float k0=turned(i),k1=turned(max(i-1.,0.)),k2=turned(min(i+1.,u_n-1.)); 
  // at rest it is the page itself, to the pixel
  if(max(k0,max(k1,k2))<1e-5){ o=vec4(Was(p),1.); return; } if(min(k0,min(k1,k2))>1.-1e-5){ o=vec4(Next(p),1.); return; }
  float px=2./u_size.y/max(u_px,.5); vec3 c=(seen(p-vec2(px*.33,0.))+seen(p)+seen(p+vec2(px*.33,0.)))/3.; float a=min(abs(sin(k0*PI))+abs(sin(k1*PI))+abs(sin(k2*PI)),1.); c=mix(k0<.5?Was(p):Next(p),c,ss(0.,.02,a)); o=vec4(c,1.); }`;

export default define({
  id: "louvre",
  name: "Louvre",
  line: "Thick slats turn in one wave, with the other theme on their backs and light running over their edges.",
  seconds: 1.7,
  controls: {
    slats: { label: "Slats", min: 0.4, max: 2.5, step: 0.05, value: 1 },
    wave: { label: "Wave", min: 0, max: 2, step: 0.05, value: 0.9 },
    thick: { label: "Thickness", min: 0.04, max: 0.3, step: 0.01, value: 0.13 },
    shade: { label: "Shade", min: 0, max: 1.6, step: 0.05, value: 1 },
  },
  make: (gl) => painted(gl, body),
  scene: ({ tools, full, opts, w, h, ox }) => (t, sec, base) => {
    tools({ ...base, u_n: Math.max(4, Math.round((w / h) * 4.6 * opts.slats)), u_wave: opts.wave, u_thick: opts.thick, u_shade: opts.shade, u_way: ox > w / 2 ? -1 : 1 });
    full.draw();
  },
});
