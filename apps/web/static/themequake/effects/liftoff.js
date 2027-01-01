import { aside, hex, painted } from "../core/gl.js";
import { define } from "../core/show.js";

// the smoke is worked out first, at half size: how high each puff stands, and how much smoke there is. the painting is done from that
const SMOKE = `uniform float u_r,u_y,u_thick;
float dome(vec2 p){ vec2 i=floor(p),f=fract(p); float m=0.; for(int y=-1;y<=1;y++) for(int x=-1;x<=1;x++){ vec2 g=vec2(float(x),float(y)); vec2 h=hash2(i+g); vec2 c=g+.15+.7*h-f; float r=.62+.38*h.y; float d=1.-dot(c,c)/(r*r); m=max(m,d); } return sqrt(max(m,0.)); }
void main(){ vec2 p=start(); float side=p.x/(abs(p.x)+.9); vec2 q=p; q.x-=side*.11*T; q.y-=.20*T-.16*T*ss(.0,1.4,abs(p.x)); vec2 w=vec2(vn(q*1.5+T*.25),vn(q*1.5+vec2(7.,-T*.2)))-.5; q+=w*.42; float h=.56*dome(q*1.9)+.27*dome(q*4.1+3.)+.13*dome(q*8.7+9.); float soft=fbm(q*2.4+T*.1);
  // it comes up from the pad on both sides, closes over the page, then thins from the middle
  float ax=abs(p.x),rise=ss(.05,.64,t); float up=-1.75+3.9*rise*rise-(p.y)+.30*(h-.5)+.34*ss(0.,asp,ax); float close=ss(.50,.70,t)*2.6; float body=max(up*1.3,(ss(.30,.66,t)*(asp+1.)-abs(ax-u_r*1.25))*.9-.35+.45*(h-.5)-.5*max(0.,p.y-u_y-.9)); float cov=max(body,close-1.2+.6*(h-.5)); float x=sat((t-.67)/.31); x=x*(1.5-.5*x); cov=min(cov,.74-2.05*x+.58*length(p/vec2(max(asp,1.),1.))+.85*(h-.45)+.6*(soft-.5)+step(x,0.)*9.); 
  float a=ss(-.02,.26,cov*u_thick+.22*(soft-.5))*ss(0.,.05,t); o=vec4(h,a,soft,1.); }`;

const PAINT = `uniform sampler2D u_smoke; uniform float u_r,u_y,u_brush; uniform vec3 u_plume,u_fire;
float shp(float a,float b,float x){ return sat((x-a)/(b-a)); }
// one dab of paint keeps one colour: everything under it looks at the same place
vec2 dab(vec2 p,float n,float a,float s){ vec2 q=turn(a,p)*vec2(n,n*3.4); q.x+=hash(vec2(floor(q.y),s))*5.; vec2 i=floor(q); return (hash2(i+s)-.5)*vec2(1.1,.5)/n; }
vec4 cloud(vec2 p){ vec2 P=toP(p); return texture(u_smoke,vec2(P.x,u_size.y-P.y)/u_size); }
vec3 steel(float n,float y){ float a=asin(clamp(n,-1.,1.)); vec3 c=vec3(.075,.095,.15); c+=vec3(.80,.90,1.)*(exp(-pow((a+.62)*5.2,2.))*.95+exp(-pow((a+.20)*15.,2.))*.35); c+=vec3(1.,.80,.60)*(exp(-pow((a-.70)*6.,2.))*.85+exp(-pow((a-.34)*18.,2.))*.25); c+=vec3(.20,.28,.50)*ss(.9,1.5,abs(a)); return c; }
void main(){ vec2 p=start(); float px=2./u_size.y; float R=u_r,y0=u_y; float live=ss(0.,.05,t)*ss(1.,.90,t); 
  vec2 d1=dab(p,15.,.5,1.)*.55+dab(p,26.,-.9,4.)*.45; d1*=u_brush; 
  // the page, lit from below as the engines light
  vec3 page=t<.55?Was(p):Next(p); float burn=ss(.02,.30,t)*ss(.86,.62,t); vec3 glow=mix(u_fire,u_plume,.35); float under=exp(-length((p-vec2(0.,min(y0-.5,-.2)))*vec2(.75,.55))*1.25); vec3 c=page*(1.-.38*burn)+page*glow*under*burn*1.1+glow*under*burn*.10; 
  // plume: long streaks that fall away from the bells
  float fall=y0-p.y; float fl=max(fall,0.); float spread=R*(.86+.30*(1.-exp(-fl*1.1))); float ox=p.x+.05*sin(fl*3.-T*9.)*fl*.25; float u=ox/spread; float edge=.10*(vn(vec2(p.x*9.,p.y*3.+T*9.))-.5)+.08*(vn(vec2(p.x*23.,p.y*6.+T*15.))-.5); float in1=ss(1.02,.72,abs(u)+edge*(1.+fl)); 
  vec2 sq=vec2(u*7.,fl*.9-T*5.2); float s1=fbm(sq+vec2(0.,0.)),s2=vn(vec2(u*19.,fl*1.7-T*9.)),s3=vn(vec2(u*41.+3.,fl*2.6-T*13.)); float st=s1*.55+s2*.28+s3*.17; 
  vec3 blue=vec3(.36,.30,.98),pink=mix(u_plume,vec3(1.,.60,.72),.25); vec3 pl=mix(blue*.62,u_plume*.95,ss(.30,.50,st)); pl=mix(pl,pink*1.15,ss(.48,.64,st)); pl=mix(pl,vec3(1.,.90,.86)*1.25,ss(.62,.80,st)*.85); float core=exp(-pow(u*3.1,2.))*exp(-fl*.75)+exp(-pow(u*9.,2.))*exp(-fl*.35)*.9; pl+=mix(u_fire,vec3(1.,.95,.82),sat(core*1.2))*core*(.75+1.35*st); pl+=vec3(1.,.72,.45)*exp(-fl*7.)*.75; 
  // the smoke behind and beside it
  vec4 s=cloud(p+d1); float e=.016; float hx=cloud(p+d1+vec2(e,0.)).x-cloud(p+d1-vec2(e,0.)).x,hy=cloud(p+d1+vec2(0.,e)).x-cloud(p+d1-vec2(0.,e)).x; vec3 N=normalize(vec3(-hx,-hy,.085)); float ly=clamp(p.y,-1.6,y0-.15); vec2 to=vec2(0.,ly)-p; float ld=length(to*vec2(.8,1.)); vec3 Lf=normalize(vec3(to,.55)); float fire=sat(dot(N,Lf)*.75+.35); float lamp=ss(.03,.30,t)*ss(.94,.66,t)*exp(-max(ld-R*.5,0.)*.85); float sky=sat(dot(N,normalize(vec3(-.45,.75,.55)))*.6+.42); float crease=ss(.10,.62,s.x); 
  vec3 shade=vec3(.17,.16,.30),mid=vec3(.60,.53,.62),top=vec3(.97,.91,.89); vec3 sm=mix(shade,mid,ss(.05,.55,sky*.75+crease*.35)); sm=mix(sm,top,ss(.50,1.,sky*.72+crease*.38)); vec3 hot=mix(u_fire,vec3(1.,.80,.52),ss(.45,1.,fire)); vec3 dusk=mix(vec3(.15,.11,.27),u_plume*.42,.35); vec3 lit=mix(dusk,hot*.92,ss(.22,.92,fire*.72+crease*.34)); sm=mix(sm,lit,sat(lamp*1.15)*.92); float beside=exp(-max(abs(p.x)-R*.9,0.)*3.2)*ss(.25,-.25,p.y-y0)*ss(.10,.34,t)*ss(.78,.62,t); sm=mix(sm,mix(vec3(.24,.13,.42),mix(u_plume,u_fire,.22)*.92,ss(.25,.95,fire*.5+crease*.55)),beside*mix(.38,.66,ss(.45,1.2,asp))); sm+=vec3(1.,.70,.42)*pow(fire,8.)*lamp*crease*.28; 
  // it clears to the other theme, so the last of it takes the page's own light
  vec3 g=textureLod(u_new,vec2(.5),8.).rgb; sm=mix(sm,sm*(.35+.9*dot(g,vec3(.33)))+g*.25,ss(.72,.98,t)*.75); float bris=vn(turn(.5,p)*vec2(38.,260.))-.5; sm*=1.+.13*bris*u_brush; float a=mix(s.y,cloud(p+d1*.3).y,.75); float ax=abs(p.x); 
  c=mix(c,sm,a);
  float pa=in1*step(0.,fall+.02)*ss(.0,.10,t)*mix(1.,.0,ss(.66,.80,t)); pa*=.97-.34*ss(.6,2.4,fl)*(1.-st); c=mix(c,pl,sat(pa)); c+=u_plume*exp(-max(abs(u)-.9,0.)*5.)*.22*burn*step(0.,fall)*(1.-in1); 
  // low smoke rolls in front of the plume, in its own shapes
  float roll=ss(-.15,.30,-p.y-1.12+.75*(s.x-.3)+2.6*ss(.56,.76,t)+.22*abs(u)); c=mix(c,sm,a*roll*ss(.10,.20,t));
  // the rocket
  float L=R*6.2; float yb=y0+R*.44; float v=p.y-yb; if(v>-R*1.1&&v<L+.1&&ax<R*1.15){ float rb=v<L*.80?R*.80:R*.80*sqrt(max(1.-pow((v-L*.80)/(L*.20),2.),0.)); float n=p.x/max(rb,1e-3); vec3 col=c; 
    float arch=sqrt(max(1.-n*n,0.)); float rim=v+R*.06-R*.15*arch;
    // the engines. seen from a little below, the near ones sit highest, so they are painted last
    if(v<R*.34){ vec3 dk=vec3(.02,.018,.03); float pl2=length(vec2(p.x/(R*.80),(v+R*.06)/(R*.15))); col=mix(col,dk+u_fire*.34*ss(1.,.1,pl2)+u_plume*.05,ss(1.01,.98,pl2));
      for(int i=0;i<33;i++){ float k=float(i); int ri=i<13?0:i<20?1:2; float a1,ro; 
        // back half of the outer ring, back of the inner ring, the middle three, then the front halves
        if(i<9){ a1=PI+(k+.5)/9.*PI; ro=.74; } else if(i<13){ a1=PI+(k-9.+.5)/4.*PI; ro=.45; } else if(i<16){ a1=(k-13.)*TAU/3.+.5; ro=.17; } else if(i<21){ a1=(k-16.+.5)/5.*PI; ro=.45; } else { a1=(k-21.+.5)/12.*PI; if(k>32.) break; ro=.74; } 
        vec2 cs=vec2(cos(a1),sin(a1)); float z=cs.y*ro; float sc=1.+.16*z; vec2 m=vec2(cs.x*ro*R*(1.+.07*z),y0+R*.15+z*R*.27-R*.02); float rm=R*.098*sc,hb=R*.27*sc; vec2 q=p-m; if(abs(q.x)>rm*1.3||q.y<-rm||q.y>hb*1.3) continue; 
        float w=sat(q.y/hb); float pr=rm*mix(1.,.34,pow(w,.62)); float ybow=q.y+.34*rm*sqrt(max(1.-pow(q.x/rm,2.),0.)); float bell=ss(px*.6,-px*.6,abs(q.x)-pr)*step(0.,ybow)*step(q.y,hb); float nn=clamp(q.x/max(pr,1e-4),-1.,1.); vec3 bc=vec3(.030,.030,.045)+vec3(.42,.50,.66)*exp(-pow((nn+.52)*4.6,2.))*.55+vec3(1.,.62,.36)*exp(-pow((nn-.66)*4.2,2.))*.62; bc*=.62+.38*w; bc*=1.-.35*ss(.25,.05,abs(fract(w*5.)-.5))*step(.15,w); bc+=u_fire*exp(-w*7.)*.55; col=mix(col,bc,bell); 
        float nk=length(vec2(q.x,(q.y-hb*1.05)*1.2))-rm*.42; col=mix(col,vec3(.09,.09,.12)+vec3(.5,.55,.65)*ss(-.2,-1.,nn)*.3,ss(px*.6,-px*.6,nk)*step(hb*.9,q.y)); 
        float el=length(vec2(q.x/rm,q.y/(rm*.34))); vec3 lip=mix(vec3(1.,.82,.50),vec3(1.,.97,.88),ss(.9,.1,el))*(1.15+.7*ss(.8,.0,el))*(.9+.1*sin(T*60.+k*9.)); lip=mix(lip,vec3(.50,.28,.16),ss(.80,.92,el)*ss(1.05,.96,el)*.75); float ig=ss(.02,.10,t); col=mix(col,lip*ig,ss(1.+px/rm*.7,1.-px/rm*.7,el)); } }
    if(rim>-px&&ax<rb+px&&v<L){ vec3 b=steel(n,v); float band=v/(R*.62); float bf=fract(band); b*=1.-.42*ss(.035,.0,min(bf,1.-bf)); b*=.93+.14*hash(vec2(floor(band),floor(asin(clamp(n,-1.,1.))*4.+.5))); float riv=ss(.30,.12,length(vec2(fract(asin(clamp(n,-1.,1.))*26.)-.5,(bf-.10)*R*.62*40.))); b+=riv*.10; float frost=ss(.42,.72,fbm(vec2(n*3.,v*1.6+2.)))*.38*ss(0.,L*.4,v); b=mix(b,vec3(.80,.85,.93)*(.45+.55*sqrt(max(1.-n*n,0.))),frost); float skirt=ss(R*.62,R*.58,v); b=mix(b,b*.42+.01,skirt*.85); float up=exp(-v/(R*.9)); b+=mix(u_fire,u_plume,.25)*up*(.20+.75*pow(abs(n),3.))*1.1; b*=1.+.10*(vn(vec2(p.x*160.,p.y*22.))-.5)*u_brush; b=mix(b,mix(u_fire,vec3(1.,.9,.75),.4)*.9,ss(R*.022,0.,rim)*.7); col=mix(col,b,ss(rb+px*.5,rb-px*.5,ax)*ss(-px*.5,px*.5,rim)); }
    c=col; 
    float wis=cloud(p*1.6+vec2(.3,-.2)).x; c=mix(c,sm*1.05,ss(.62,.90,ax/R)*ss(1.15,.98,ax/R)*ss(.35,.75,wis)*.45*a*ss(R*2.6,0.,v)*step(0.,v)*live); }
  c=mix(t<.5?Was(p):Next(p),c,ss(0.,.03,t)*ss(1.,.965,t)); o=vec4(c,1.); }`;

export default define({
  id: "liftoff",
  name: "Liftoff",
  line: "A rocket climbs through the page, and its painted smoke clears on the other theme.",
  seconds: 4.2,
  controls: {
    plume: { label: "Plume", type: "color", value: "#d273e6" },
    fire: { label: "Fire", type: "color", value: "#ff8a3c" },
    brush: { label: "Brush", min: 0, max: 2, step: 0.05, value: 1 },
    smoke: { label: "Smoke", min: 0.6, max: 1.6, step: 0.05, value: 1 },
  },
  make: (gl) => ({ smoke: painted(gl, SMOKE), paint: painted(gl, PAINT) }),
  scene({ k, tools, full, w, h, opts }) {
    const R = Math.min(0.56, (w / h) * 0.78);
    const top = R * 6.64;
    // quick off the pad, slow while the engines go by, then gone
    const climb = (t) => {
      const keys = [[0.04, -1.05 - top], [0.2, -1.9 - R * 1.4], [0.36, -0.52], [0.5, -0.12], [0.6, 0.42], [0.74, 2.1], [1, 6]];
      if (t <= keys[0][0]) return keys[0][1];
      const i = Math.min(keys.length - 2, keys.findIndex(([a], n) => t < (keys[n + 1]?.[0] ?? 2)));
      const slope = (n) => (n <= 0 || n >= keys.length - 1 ? 0.6 * ((keys[Math.min(n + 1, keys.length - 1)][1] - keys[Math.max(n - 1, 0)][1]) / (keys[Math.min(n + 1, keys.length - 1)][0] - keys[Math.max(n - 1, 0)][0])) : (() => {
        const [a, b] = [(keys[n][1] - keys[n - 1][1]) / (keys[n][0] - keys[n - 1][0]), (keys[n + 1][1] - keys[n][1]) / (keys[n + 1][0] - keys[n][0])];
        return (2 * a * b) / (a + b);
      })());
      const [[t0, y0], [t1, y1]] = [keys[i], keys[i + 1]];
      const d = t1 - t0;
      const s = (t - t0) / d;
      return y0 * (1 + 2 * s) * (1 - s) ** 2 + slope(i) * d * s * (1 - s) ** 2 + y1 * s * s * (3 - 2 * s) + slope(i + 1) * d * s * s * (s - 1);
    };
    return (t, sec, base) => {
      const u = { ...base, u_r: R, u_y: climb(t), u_thick: opts.smoke, u_brush: opts.brush, u_plume: hex(opts.plume), u_fire: hex(opts.fire) };
      const smoke = aside(k, 1, () => {
        tools.smoke(u);
        full.draw();
      });
      tools.paint({ ...u, u_smoke: smoke });
      full.draw();
      const shake = 0.0032 * Math.min(1, t / 0.1) * Math.max(0, 1 - t / 0.72);
      return { bloom: 0.16, shake: [Math.sin(sec * 71) * shake * 0.6, Math.sin(sec * 83 + 1) * shake] };
    };
  },
});
