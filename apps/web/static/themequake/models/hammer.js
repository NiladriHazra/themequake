// joints: 0 charge
// our own hammer, turned on a lathe: a broad steel face in front, a round steel crown behind, and a fluted barrel of black enamel between them. walnut handle, brass where things meet. the rings on its face are a quake spreading
export default { show: { yaw: -0.55, pitch: 0.3, roll: -0.5, size: 0.27, up: 0.03, bg: "#26303d", rim: [0.05, 0.12, 0.2], j: [0.35] }, R: 1.74, shape: `
float turned(vec2 q,vec2 c,vec2 b,float r){ q=abs(q-c)-b+r; return length(max(q,0.))+min(max(q.x,q.y),0.)-r; }
vec2 map(vec3 p){ p.y-=.55; vec2 q=vec2(abs(p.x),length(p.yz));
  // the front is a broad drum with a slightly domed face, the back a smaller one that is round like a river stone. a groove runs round each
  float f=step(0.,p.x),big=mix(.335,.415,f); float drum=turned(vec2(q.x+mix(.9*max(q.y-.10,0.)*max(q.y-.10,0.),.10*q.y*q.y,f),q.y),vec2(.465,0.),vec2(.175,big),mix(.07,.035,f)); drum=max(drum,-turned(q,vec2(mix(.39,.53,f),big),vec2(.008,.014),.002));
  float waist=turned(q,vec2(0.),vec2(.34,.335+.010*abs(cos(atan(p.z,p.y)*8.+1.5708))-.35*p.x*p.x+.10*p.x),.02)*.8;
  float brass=min(turned(vec2(p.x,q.y),vec2(.268,0.),vec2(.030,.392),.018),turned(vec2(p.x,q.y),vec2(-.268,0.),vec2(.030,.322),.018));
  // the handle goes right through the waist and is closed with a cap. it swells where the hand is
  float r=length(p.xz),y=p.y; float belly=.078+.020*ss(-.75,-1.45,y)-.014*ss(-1.62,-1.95,y)+.012*ss(-.62,-.36,y); float wood=max(length(p.xz*vec2(1.,.90))-belly,abs(y+1.1)-.86)*.9;
  brass=min(brass,turned(vec2(r,y),vec2(0.,-.335),vec2(.150,.075),.02)); brass=min(brass,turned(vec2(r,y),vec2(0.,-.425),vec2(.118,.045),.015)); brass=min(brass,ell(p-vec3(0,.350,0),vec3(.105,.060,.105))); brass=min(brass,turned(vec2(r,y),vec2(0.,-1.22),vec2(belly+.016,.016),.010)); brass=min(brass,turned(vec2(r,y),vec2(0.,-1.90),vec2(.105,.030),.014));
  float ball=ell(p+vec3(0,2.03,0),vec3(.135,.125,.135));
  return U(U(vec2(min(drum,ball),1.),vec2(brass,3.)),U(vec2(wood,2.),vec2(waist,4.))); }
void skin(float m,vec3 p,inout vec3 n,inout Skin s){ vec3 q=p-vec3(0,.55,0); float r=length(q.yz),x=abs(q.x),w=fbm(q*5.);
  if(m<1.5){ bool ball=q.y<-1.5; bool front=q.x>0.; float face=ball||!front?0.:ss(.56,.60,x)*ss(.40,.38,r); float cut=ball?q.y:mix(front?x:x*.6+r*.5,r,face),br=vn(vec3(cut*150.,1.,2.))*.6+vn(vec3(cut*60.,5.,2.))*.4; 
    s.metal=1.; s.c=mix(vec3(.50,.53,.58),vec3(.80,.82,.86),w); s.rough=.20+.14*w+.10*br; vec3 ax=ball?vec3(0,1,0):mix(vec3(1,0,0),vec3(0,q.yz/max(r,1e-3)),face); n=normalize(n+ax*(br-.5)*.07);
    float wear=ss(.05,.0,abs(x-.61)+abs(r-.395))*(front&&!ball?1.:0.); s.c=mix(s.c,vec3(.97,.98,1.),wear*.7);
    // a quake on each face: rings that spread, each a little further from the last and a little finer
    float k=0.; if(face>.5){ k=ss(.030,.024,r); k=max(k,ss(.011,.005,abs(r-.075))); k=max(k,ss(.010,.005,abs(r-.135))); k=max(k,ss(.009,.004,abs(r-.208))); k=max(k,ss(.008,.003,abs(r-.292))); }
    if(!ball){ float g=ss(.011,.006,abs(x-(front?.53:.39)))*ss(front?.395:.30,front?.405:.31,r); s.c*=1.-.6*g; s.glow+=u_rim*g*2.2*J(0); } s.c=mix(s.c,vec3(.95,.70,.36),k); s.rough=mix(s.rough,.42,k); s.glow+=u_rim*k*4.2*J(0); }
  else if(m<2.5){ float a=atan(q.z,q.x); float g=vn(vec3(q.x*34.,q.y*2.6,q.z*34.)),f=vn(vec3(q.x*120.,q.y*7.,q.z*120.)),band=sin((length(q.xz-vec2(.16,.05))+.03*g)*150.+q.y*1.5); s.c=mix(vec3(.15,.058,.026),vec3(.46,.215,.095),.25+.45*g+.22*band)*(.72+.45*f); s.rough=.34; s.coat=.55; }
  else if(m<3.5){ s.c=mix(vec3(.80,.57,.27),vec3(.93,.72,.42),w); s.metal=1.; s.rough=.17+.2*w; }
  else { s.c=vec3(.012,.014,.020); s.rough=.3; s.coat=1.; } }` };
