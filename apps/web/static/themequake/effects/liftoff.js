import { hex, mix, painted, quad, sat, solid, target } from "../core/gl.js";
import { define } from "../core/show.js";

// the smoke is a few hundred soft clouds, each on a path of its own. every one is lit by the flame and laid over the ones behind it, the way it would be painted
// one cloud's surface: bumps on bumps, drawn once and used by all of them. it repeats without a seam
const TILE = `float cell(vec2 p,float n,float s){ vec2 i=floor(p*n),f=fract(p*n); float m=0.; for(int y=-1;y<=1;y++) for(int x=-1;x<=1;x++){ vec2 g=vec2(float(x),float(y)); vec2 h=hash2(mod(i+g,n)+s); vec2 c=g+.1+.8*h-f; float r=.66+.34*h.x; m=max(m,1.-dot(c,c)/(r*r)); } return sqrt(max(m,0.)); }
void main(){ vec2 p=v_uv; float a=cell(p,4.,3.),b=cell(p,9.,11.),c=cell(p,19.,23.),d=cell(p,41.,37.); o=vec4(a*.62+b*.27+c*.08+d*.03,b*.5+c*.3+d*.2,hash(floor(p*512.)),1.); }`;
// where every cloud is. it is thrown out flat along the ground, rises, and is blown apart from the ground up while the rocket is still climbing
const PUFF = `layout(location=0) in vec2 a_q; layout(location=1) in vec4 a_to; layout(location=2) in vec4 a_id; out vec2 v_q; out vec2 v_roll; out vec4 v_s; out vec2 v_p; uniform float u_r,u_gone,u_thick;
void main(){ float asp=u_size.x/u_size.y; float age=max(u_t-a_to.w,0.); float side=a_to.x<0.?-1.:1.; vec2 src=vec2(side*u_r*(.1+.5*a_id.x),-1.28); float far=1.-exp(-age*15.),up=1.-exp(-age*11.5); up*=up; 
  vec2 p=vec2(mix(src.x,a_to.x,far),mix(src.y,a_to.y,up)); p+=vec2(side*.16,.24)*age+.03*vec2(sin(u_sec*1.3+a_id.y*TAU),cos(u_sec*1.1+a_id.x*TAU)); 
  vec2 from=p-vec2(0.,-.1); float c=sat((u_t-.455-.25*sat((a_to.y+1.1)/2.3)-.075*(.5+.5*sin(a_to.x*6.1+1.7*sin(a_to.y*3.7+1.))*cos(a_to.y*6.7+1.3*sin(a_to.x*2.9)))-.03*a_id.w)/.17); p+=normalize(from+1e-3)*c*c*.80+vec2(0.,.26)*c*c; 
  float grow=.22+.78*(1.-exp(-age*11.)); float r=a_to.z*grow*(1.+.75*c); v_q=a_q*1.25; v_p=p+a_q*1.25*r; v_s=vec4(a_id.y,c,r,sat(age*26.)); 
  // the face of each cloud turns over as it goes, up the front and back over the top
  vec2 go=vec2(side*(p.x*side+far*.5),-p.y*.5-up*.4); v_roll=a_id.zw*7.3-go*.42-vec2(side*.08,-.15)*u_sec*(.5+a_id.x); 
  gl_Position=vec4(v_p/vec2(asp,1.),0.,1.); if(age<=0.||c>=1.) gl_Position=vec4(3.,3.,0.,1.); }`;
// the same bumps, softened, with their slopes worked out once: the height, which way it leans, and a streaky mark for the brush
const SOFT = `uniform sampler2D u_bumps; float L1(vec2 u){ return textureLod(u_bumps,u,3.2).x; }
void main(){ vec2 u=v_uv; float e=.020; o=vec4(L1(u),L1(u+vec2(e,0.))-L1(u-vec2(e,0.)),L1(u+vec2(0.,e))-L1(u-vec2(0.,e)),textureLod(u_bumps,u,2.9).y); }`;
// one light, in the flame. near it the smoke is pale gold, further off it goes orange, then rose. the edges are thin, so the light comes through them
const PUFFED = `in vec2 v_q,v_roll,v_p; in vec4 v_s; uniform sampler2D u_tile; uniform vec3 u_lamp,u_fire,u_plume; uniform float u_power,u_cool,u_brush;
void main(){ float d=length(v_q); if(d>1.25) discard; float r=v_s.z; vec2 uv=v_roll*.6+v_q*(.15+.34*r)*(.75+.5*v_s.x); uv+=.020*vec2(sin(uv.y*17.+v_s.x*6.),sin(uv.x*15.+v_s.x*9.));
  // big soft swellings first, and only a little of the small stuff
  float far=length(u_lamp-vec3(v_p,.1)); float crisp=mix(.55,.16,ss(.5,2.2,far))*(1.-.5*u_cool); vec4 B=textureLod(u_tile,uv,0.),S=textureLod(u_tile,uv*1.9+.3,0.); float big=B.x,sm=S.x; vec2 gb=B.yz,gs=S.yz;
  float e=1.-d+(big-.60)*1.05+(sm-.60)*.34; float al=ss(0.,mix(.46,.80,v_s.y),e-v_s.y*1.60); al*=al*(3.-2.*al); al*=v_s.w*ss(1.25,.95,d); if(al<=.002) discard;
  float z=sqrt(max(1.-d*d*.62,.05)); vec3 N=normalize(vec3(v_q*1.15-gb*3.8-gs*2.8*crisp,z)); 
  vec3 l=u_lamp-vec3(v_p,.05+.3*r*z); l/=length(l); float fall=1./(1.+pow(far/1.10,2.2)); float face=ss(-.45,1.,dot(N,l)); float warm=u_power*fall; 
  vec3 hot=mix(vec3(1.,.90,.66),vec3(1.,.70,.44),ss(.35,.95,far)); hot=mix(hot,mix(u_fire,vec3(1.,.62,.50),.62),ss(.8,2.1,far)); 
  vec3 shade=mix(mix(u_fire,vec3(.80,.30,.16),.5)*.86,vec3(.40,.22,.27),ss(.55,1.9,far)); 
  float up=sat(N.y*.55+.5); vec3 dusk=mix(vec3(.30,.17,.23),vec3(.62,.44,.47),up); vec3 lit=mix(shade,hot*1.10,pow(face,1.25)); vec3 c=mix(dusk,lit,sat(warm*1.9)); 
  // once the rocket has gone it is evening light on plain cream cloud
  float sun=ss(-.35,1.,dot(N,normalize(vec3(-.50,.66,.42)))); vec3 day=mix(vec3(.74,.52,.48),vec3(1.,.93,.82),pow(sun,1.15)); day=mix(day,vec3(1.,.80,.68),.35*sun*(1.-sun)*2.); c=mix(c,day,u_cool); 
  // thin edges glow
  float thin=ss(.55,.0,e); c=mix(c,hot*1.15,thin*.55*sat(warm*1.6)); c+=u_plume*.10*warm*thin; c=mix(c,mix(vec3(.86,.77,.77),vec3(.97,.92,.88),sun),thin*.6*u_cool); 
  // strokes that follow the cloud round
  float an=atan(v_q.x,-v_q.y)/TAU; float st=textureLod(u_tile,vec2(an+v_s.x,d*.95+v_s.x*7.),0.).w-.56; c*=1.+st*.20*u_brush*(.5+.5*al); 
  o=vec4(min(c,1.)*al,al); }`;
const PAINT = `uniform sampler2D u_smoke; uniform float u_r,u_y,u_brush,u_gone,u_long; uniform vec3 u_plume,u_fire;
// the theme turns over in the thick of the smoke, from the ground up
float turned(vec2 p){ return .425+.205*sat((p.y+1.)*.5)+.05*(vn(p*2.3+3.)-.5); }
vec4 cloud(vec2 p){ vec2 P=toP(p); vec4 m=texture(u_smoke,vec2(P.x,u_size.y-P.y)/u_size); m.rgb/=max(m.a,1e-3); float w=(t-turned(p))/.05; m.a=1.-pow(1.-min(m.a,1.),1.+7.*exp(-w*w)); return m; }
vec3 steel(float n){ float a=asin(clamp(n,-1.,1.)); vec3 c=vec3(.060,.080,.135); c+=vec3(.78,.88,1.)*(exp(-pow((a+.66)*4.6,2.))*.80+exp(-pow((a+.22)*13.,2.))*.26); c+=vec3(1.,.66,.40)*(exp(-pow((a-.78)*4.8,2.))*.85+exp(-pow((a-.36)*16.,2.))*.20); c+=vec3(.17,.17,.24)*ss(.9,1.5,abs(a)); return c; }
void main(){ vec2 p=start(); float px=2./u_size.y; float R=u_r,y0=u_y; float ax=abs(p.x); float fall=y0-p.y,fl=max(fall,0.); float on=ss(0.,.05,t); 
  // the page shakes in the heat beside the flame
  float heat=ss(.03,.2,t)*ss(u_gone+.06,u_gone-.04,t)*exp(-max(ax-R,0.)*3.)*ss(-.5,.3,fall); vec2 hz=(vec2(vn(vec2(p.x*9.,p.y*7.+T*6.)),vn(vec2(p.x*8.+5.,p.y*9.+T*7.)))-.5)*.016*heat; vec3 page=mix(Was(p+hz),Next(p+hz),ss(-.006,.006,t-turned(p))); 
  float burn=ss(.02,.30,t)*ss(u_gone+.02,u_gone-.06,t); vec3 glow=mix(u_fire,u_plume,.22); float under=exp(-length((p-vec2(0.,min(y0-.35,-.35)))*vec2(.72,.60))*1.35)*burn; vec3 c=page*(1.-.16*burn)+page*glow*under*1.25+glow*under*.12; 
  vec2 j=(vec2(vn(p*30.),vn(p*30.+9.))-.5)*.010*u_brush; vec4 s=cloud(p+j); c=mix(c,s.rgb,s.a); 
  // the flame. each engine has a white jet of its own, and they run together into one torn curtain
  float spread=R*(.86+.55*(1.-exp(-fl*1.1))+.16*fl); float boil=ss(.05,1.1,fl); vec2 bq=vec2(p.x/R*1.5,fl/R*.62-T*4.2); float b1=vn(bq)-.5,b2=vn(bq*2.3+7.)-.5; float u=(p.x+R*(b1*.62+b2*.34)*boil)/spread; float tear=(vn(vec2(p.x*7.,p.y*2.6+T*8.))-.5)*.34+(vn(vec2(p.x*17.,p.y*11.+T*14.))-.5)*.30; float in1=ss(1.02,.66,abs(u)+tear*ss(0.,.7,fl)); 
  float s1=fbm4(vec2(u*3.1+b2*2.,fl*mix(1.6,2.9,boil)-T*6.5)),s2=vn(vec2(u*9.+s1*4.+b1*5.,fl*5.5-T*12.)),s3=vn(vec2(u*21.+s1*5.,fl*11.-T*19.)); float st=s1*.56+s2*.28+s3*.16; st=mix(st,.5+(st-.5)*1.4,boil)+.10*exp(-u*u*3.); 
  vec3 blue=vec3(.30,.27,.92),pink=mix(u_fire,vec3(1.,.58,.34),.55); vec3 pl=mix(mix(blue*.55,u_plume*.62+u_fire*.14,boil),mix(u_plume,u_fire,.18)*.84,ss(.22,.42,st)); pl=mix(pl,pink*1.04,ss(.40,.56,st)); pl=mix(pl,vec3(1.,.88,.62)*1.22,ss(.54,.74,st)); pl=mix(pl,pl*vec3(1.10,.82,.66)+mix(u_fire,vec3(1.,.72,.5),.45)*.30,ss(.9,2.4,fl+.5*(st-.5))); 
  float jet=0.; for(int i=0;i<9;i++){ float k=float(i); float xi=sin((-.84+1.68*k/8.)*1.45)*.80; float ln=(.55+.75*hash(vec2(k,3.))+.9*exp(-xi*xi*9.))*R*1.5*(.86+.28*vn(vec2(k*7.,T*13.))); float wd=.052+.11*fl/ln*(1.-.55*fl/ln); jet+=exp(-pow((u-xi*(1.-.12*fl))/max(wd*(1.-fl/ln*.75),.012),2.))*ss(ln,ln*.15,fl); } jet=min(jet,1.5)*(.86+.26*cos(fl/R*15.-.6)*exp(-fl/R*.9))*(.80+.45*s2); 
  float core=exp(-pow(u*4.,2.))*exp(-fl*1.05)*(.55+.9*st); pl+=vec3(1.,.90,.66)*jet*1.25+vec3(1.,.78,.44)*core*1.1+u_fire*exp(-fl*6.)*.5; 
  float tail=ss(u_long,u_long*.45,fl+.6*(st-.5)); float pa=ss(u_gone+.10,u_gone+.03,t)*in1*ss(-.01,.01,fall)*ss(.0,.10,t)*tail; pa*=1.-.85*ss(.10,.55,fl)*(1.-ss(.28,.52,st+.16*exp(-u*u*4.))); 
  // the smoke rolls in front of it lower down, where the flame has hit the ground
  float roll=ss(-.12,.34,-p.y-.86+.55*(vn(p*3.1+vec2(0.,-T*.5))-.5)+.34*abs(u)+2.9*ss(u_gone-.06,u_gone+.10,t)); c=mix(c,pl,sat(pa)*(1.-s.a*roll)); c+=mix(u_plume,u_fire,.45)*exp(-max(abs(u)-.8,0.)*4.2)*.20*burn*ss(-.1,.2,fall)*tail*(1.-in1); 
  // the rocket
  float L=R*7.6; float yb=y0+R*.44; float v=p.y-yb; if(v>-R*1.1&&v<L+.1&&ax<R*1.75){ float rb=v<L*.80?R*.80:R*.80*sqrt(max(1.-pow((v-L*.80)/(L*.20),2.),0.)); float n=p.x/max(rb,1e-3); vec3 col=c; 
    float arch=sqrt(max(1.-n*n,0.)); float rim=v+R*.06-R*.15*arch;
    // the engines. seen from a little below, the near ones sit highest, so they are painted last
    if(v<R*.34&&ax<R*1.1){ vec3 dk=vec3(.02,.018,.03); float pl2=length(vec2(p.x/(R*.80),(v+R*.06)/(R*.15))); col=mix(col,dk+u_fire*.34*ss(1.,.1,pl2)+u_plume*.05,ss(1.01,.98,pl2));
      for(int i=0;i<33;i++){ float k=float(i); int ri=i<13?0:i<20?1:2; float a1,ro; 
        // back half of the outer ring, back of the inner ring, the middle three, then the front halves
        if(i<9){ a1=PI+(k+.5)/9.*PI; ro=.74; } else if(i<13){ a1=PI+(k-9.+.5)/4.*PI; ro=.45; } else if(i<16){ a1=(k-13.)*TAU/3.+.5; ro=.17; } else if(i<21){ a1=(k-16.+.5)/5.*PI; ro=.45; } else { a1=(k-21.+.5)/12.*PI; if(k>32.) break; ro=.74; } 
        vec2 cs=vec2(cos(a1),sin(a1)); float z=cs.y*ro; vec3 hv=hash3(k*3.7+1.); float sc=(1.+.24*z)*(.95+.12*hv.x)*(ri==2?1.14:1.); vec2 m=vec2(cs.x*ro*R*(1.+.09*z)+(hv.y-.5)*R*.014,y0+R*.16+z*R*.38-R*.02); float rm=R*.104*sc,hb=R*.285*sc; vec2 q=p-m; q.x-=((hv.z-.5)*.10+cs.x*.10)*(q.y-hb); if(abs(q.x)>rm*1.3||q.y<-rm||q.y>hb*1.3) continue; 
        float w=sat(q.y/hb); float pr=rm*mix(1.,.30,pow(w,.58)); float ybow=q.y+.34*rm*sqrt(max(1.-pow(q.x/rm,2.),0.)); float bell=ss(px*.6,-px*.6,abs(q.x)-pr)*step(0.,ybow)*step(q.y,hb); float nn=clamp(q.x/max(pr,1e-4),-1.,1.); vec3 bc=vec3(.030,.030,.045)+vec3(.42,.50,.66)*exp(-pow((nn+.52)*4.6,2.))*.55+vec3(1.,.62,.36)*exp(-pow((nn-.66)*4.2,2.))*.62; bc*=.62+.38*w; bc*=1.-.40*ss(.25,.05,abs(fract(w*5.)-.5))*step(.15,w); bc+=vec3(.9,.62,.36)*ss(.035,.0,abs(w-.10))*(.25+.5*sat(1.-abs(nn)))*.7; bc*=.80+.40*hv.y; bc+=mix(u_fire,u_plume,.5*hv.z)*exp(-w*5.5)*(.40+.45*hv.x); col=mix(col,bc,bell); 
        float nk=length(vec2(q.x,(q.y-hb*1.05)*1.2))-rm*.42; col=mix(col,vec3(.09,.09,.12)+vec3(.5,.55,.65)*ss(-.2,-1.,nn)*.3,ss(px*.6,-px*.6,nk)*step(hb*.9,q.y)); 
        float el=length(vec2(q.x/rm,q.y/(rm*.34))); vec3 lip=mix(vec3(1.,.82,.50),vec3(1.,.97,.88),ss(.9,.1,el))*(1.02+.55*ss(.8,.0,el)+(ri==2?.55:ri==1?.18:0.))*(.84+.22*hv.x+.08*sin(T*60.+k*9.)); lip=mix(lip,lip*vec3(1.,.80,.52),ss(.1,-.9,cs.y)*.55+.25*hv.z); lip*=1.-.38*ss(-.1,1.,q.y/(rm*.34))*ss(.25,.9,el); lip=mix(lip,vec3(.50,.28,.16),ss(.80,.92,el)*ss(1.05,.96,el)*.75); float ig=ss(.02,.10,t); col=mix(col,lip*ig,ss(1.+px/rm*.7,1.-px/rm*.7,el)); } }
    if(rim>-px&&ax<rb+px&&v<L){ vec3 b=steel(n); float band=v/(R*.62); float bf=fract(band); b*=1.-.42*ss(.035,.0,min(bf,1.-bf)); b*=.93+.14*hash(vec2(floor(band),floor(asin(clamp(n,-1.,1.))*4.+.5))); float riv=ss(.30,.12,length(vec2(fract(asin(clamp(n,-1.,1.))*26.)-.5,(bf-.10)*R*.62*40.))); b+=riv*.10; float frost=ss(.42,.72,fbm(vec2(n*3.,v*1.6+2.)))*.38*ss(0.,L*.4,v); b=mix(b,vec3(.80,.85,.93)*(.45+.55*sqrt(max(1.-n*n,0.))),frost); float an=asin(clamp(n,-1.,1.)); float duct=ss(.085,.070,abs(an-.30)); b=mix(b,vec3(.045,.05,.075)+vec3(.50,.52,.60)*ss(.035,.0,abs(an-.245))*.8,duct*step(R*.62,v)*step(v,L*.70)*.9); b*=1.-.5*duct*ss(.10,.05,abs(fract(v/(R*.31))-.5)); float jo=v-L*.44; float vent=step(0.,jo)*step(jo,R*.30); float slot=ss(.30,.22,abs(fract(an*5.)-.5))*ss(R*.04,R*.07,jo)*ss(R*.26,R*.23,jo); b=mix(b,b*.38,vent*.85); b=mix(b,vec3(.01,.01,.015)+u_fire*.10,slot*vent); b+=vec3(.55,.60,.70)*(ss(R*.02,0.,abs(jo))+ss(R*.02,0.,abs(jo-R*.30)))*sqrt(max(1.-n*n,0.))*.55; float tile1=ss(.70,.80,an); b=mix(b,vec3(.035,.035,.05)*(1.+.5*step(.5,fract(floor(v/(R*.085))*.5+floor(an*14.)*.5))),tile1*step(L*.50,v)*.75); float skirt=ss(R*.62,R*.58,v); b=mix(b,b*.42+.01,skirt*.85); float up=exp(-v/(R*.9)); b+=mix(u_fire,u_plume,.25)*up*(.20+.75*pow(abs(n),3.))*1.1; b*=1.+.10*(vn(vec2(p.x*160.,p.y*22.))-.5)*u_brush; b=mix(b,mix(u_fire,vec3(1.,.9,.75),.4)*.9,ss(R*.022,0.,rim)*.7); col=mix(col,b,ss(rb+px*.5,rb-px*.5,ax)*ss(-px*.5,px*.5,rim)); }
    // the grid fins under the joint, and the flaps up by the nose
    float out1=ax-rb,sd=p.x<0.?1.:0.; vec3 finc=mix(vec3(.16,.10,.085)+u_fire*.10,vec3(.34,.40,.52),sd); vec2 gf=vec2(out1/(R*.30),(v-L*.385)/(R*.17)); if(gf.x>0.&&gf.x<1.&&abs(gf.y)<1.){ vec2 cellg=abs(fract(vec2(gf.x*3.+gf.y*1.2,gf.x*3.-gf.y*1.2))-.5); float bar=max(ss(.30,.40,max(cellg.x,cellg.y)),max(ss(.86,.92,abs(gf.y)),ss(.90,.95,gf.x))); col=mix(col,finc*(.75+.5*bar),bar); }
    float fv=(v-L*.70)/(L*.125); float fw=R*.36*ss(0.,.34,fv)*ss(1.,.55,fv); if(fv>0.&&fv<1.){ float fl1=ss(px*.5,-px*.5,out1-fw)*step(0.,out1); col=mix(col,finc*(.55+.45*out1/max(fw,1e-3))+vec3(.6,.64,.72)*ss(px*3.,0.,fw-out1)*.5*sd+u_fire*ss(px*3.,0.,fw-out1)*.35*(1.-sd),fl1); }
    c=col; 
    // cold air falls off the tanks and hides the edges
    float vap=vn(vec2(p.x*7.,v*3.2+T*3.2))*.55+vn(vec2(p.x*17.,v*7.+T*5.))*.30+vn(vec2(p.x*39.,v*16.+T*8.))*.15; float e1=ax/(R*.80); float cold=ss(.30,.58,vap+.16*ss(.7,1.1,e1))*ss(.62,1.10,e1+.5*(vap-.5))*ss(1.66,1.06,e1+1.1*(vap-.5))*ss(-R*.1,R*.5,v)*ss(L*.92,L*.6,v)*ss(.03,.1,t); vec3 vc=mix(vec3(.50,.44,.52),vec3(1.,.92,.84),ss(.32,.70,vap)); vc=mix(vc,vc*mix(u_fire,vec3(1.),.45)*1.3,exp(-max(v,0.)/(R*1.5))); c=mix(c,vc,cold*.82); }
  c=mix(t<turned(p)?Was(p):Next(p),c,on*ss(1.,.985,t)); o=vec4(c,1.); }`;

export default define({
  id: "liftoff",
  name: "Liftoff",
  line: "A rocket climbs through the page, and its painted smoke clears on the other theme.",
  seconds: 2.9,
  controls: {
    plume: { label: "Plume", type: "color", value: "#c56be8" },
    fire: { label: "Fire", type: "color", value: "#ff7a2c" },
    brush: { label: "Brush", min: 0, max: 2, step: 0.05, value: 1 },
    smoke: { label: "Smoke", min: 0.6, max: 1.6, step: 0.05, value: 1 },
  },
  make: (gl) => ({ tile: quad(gl, TILE), soft: quad(gl, SOFT), puff: solid(gl, PUFF, PUFFED), paint: painted(gl, PAINT), skin: null }),
  scene({ k, gl, tools, full, mesh, w, h, opts }) {
    const asp = w / h;
    const R = Math.min(0.37, asp * 0.6);
    const top = R * 8.04;
    const gone = 0.6;
    // it only ever gets faster: off the top just as the smoke has closed behind it
    const low = -1.01 - top;
    const climb = (t) => low + (1.2 + R * 0.5 - low) * (t / gone) ** 1.45;
    // the smoke is soft, so it is worked out at a fixed, modest size however sharp the screen is
    const W = Math.round(Math.min(640, w * 0.5 + 120));
    const H = Math.round(W / asp);
    const lit = target(gl, W, H);
    // a cloud for every part of the page, in three sizes. the low ones stand in front
    const list = [];
    const rand = (n) => (((Math.sin(n * 127.1) * 43758.5453) % 1) + 1) % 1;
    const step = 0.4;
    const cols = Math.ceil(asp / step);
    let n = 1;
    for (const [grow, shift] of [[1.3, 0], [0.95, 0.5], [0.55, 0.25]])
      for (let y = -1.15; y < 1.35; y += step * 0.92)
        for (let i = -cols; i <= cols; i++) {
          const x = (i + shift + (rand(n) - 0.5) * 0.7) * step;
          const yy = y + shift * step * 0.5 + (rand(n + 0.3) - 0.5) * 0.26;
          const r = (0.27 + 0.3 * rand(n + 0.6) ** 2.2) * grow * opts.smoke ** 0.4;
          const born = 0.08 + 0.36 * sat((yy + 1.1) / 2.3) + 0.05 * (Math.abs(x) / asp) + 0.04 * rand(n + 0.9) + (grow < 1 ? 0.02 : 0);
          list.push([x, yy, r, born, rand(n + 1.3), rand(n + 1.7), rand(n + 2.1), rand(n + 2.9)]);
          n += 1;
        }
    const puffs = mesh([4, 4], { each: true }).fill(new Float32Array(list.sort((a, b) => b[1] + 0.9 * b[2] - a[1] - 0.9 * a[2]).flat()));
    const free = puffs.free;
    puffs.free = () => (lit.free(), free());
    const into = (to) => {
      gl.bindFramebuffer(gl.FRAMEBUFFER, to.fbo);
      gl.viewport(0, 0, to.w, to.h);
    };
    return (t, sec, base) => {
      if (!tools.skin) {
        // like a target, but it keeps smaller, softer copies of itself
        const tex = gl.createTexture();
        const fbo = gl.createFramebuffer();
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, tex);
        gl.texStorage2D(gl.TEXTURE_2D, 10, gl.RGBA16F, 512, 512);
        gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
        gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.REPEAT);
        into({ fbo, w: 512, h: 512 });
        tools.tile(base);
        full.draw();
        gl.bindTexture(gl.TEXTURE_2D, tex);
        gl.generateMipmap(gl.TEXTURE_2D);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.REPEAT);
        tools.skin = target(gl, 256, 256);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.REPEAT);
        into(tools.skin);
        tools.soft({ ...base, u_bumps: tex });
        full.draw();
        gl.deleteTexture(tex);
        gl.deleteFramebuffer(fbo);
      }
      const y = climb(t);
      const u = { ...base, u_r: R, u_y: y, u_gone: gone, u_brush: opts.brush, u_plume: hex(opts.plume), u_fire: hex(opts.fire), u_tile: tools.skin.tex };
      // the light rides with the flame, and leaves with it
      const lamp = [0, Math.max(y - 0.55, -0.95), 0.5];
      const power = sat((t - 0.05) / 0.16) * (1 - sat((t - gone - 0.02) / 0.2));
      into(lit);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      tools.puff({ ...u, u_lamp: lamp, u_power: power * (0.94 + 0.06 * Math.sin(sec * 31)), u_cool: 0.85 * sat((t - gone + 0.04) / 0.22) });
      puffs.draw();
      gl.disable(gl.BLEND);
      gl.bindFramebuffer(gl.FRAMEBUFFER, k.chain[0].fbo);
      gl.viewport(0, 0, k.W, k.H);
      tools.paint({ ...u, u_smoke: lit.tex, u_long: mix(2.6, 3.4, sat(t / gone)) });
      full.draw();
      const shake = 0.0034 * sat(t / 0.16) * (1 - sat((t - gone + 0.1) / 0.16));
      return { bloom: 0.2, shake: [Math.sin(sec * 71) * shake * 0.6, Math.sin(sec * 83 + 1) * shake] };
    };
  },
});
