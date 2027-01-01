// the objects. each says how big it is (in switch heights), how far its shadow may fall, how it moves, and what it is made of.
// one unit in the shader is half a switch height, the page is z = 0 and up is towards you
export const shapes = {
  // a chrome toggle, the sort on a guitar amplifier
  lever: {
    w: 1.1, air: [0.6, 0.8], top: 2, way: "y", go: 1.5, give: 0.03, nudge: 0.13, spring: [620, 23],
    glsl: `
float tilt(){return mix(.56,-.56,x);}
vec2 map(vec3 p){
  float r=length(p.xy),a=atan(p.y,p.x);
  // dress washer with a milled edge
  float milled=.58+.012*smoothstep(.25,-.25,abs(fract(a*36./6.28318)-.5)-.25);
  vec2 d=vec2(lift(r-milled,p.z-.03,.045,.022)*.9,1.);
  d=near(vec2(max(d.x,-lift(r-.5,p.z-.085,.02,.008)),1.),d.y==0.?d:vec2(9,0));
  // the nut, its corners turned off
  vec2 h=abs(rot(.26)*p.xy);float hex=max(h.x*.866+h.y*.5,h.y)-.405;
  float nut=smax(lift(hex,p.z-.17,.12,.02),(r+p.z*.62-.585)*.85,.02);
  d=near(d,vec2(nut,2.));
  // threaded neck with a round mouth
  float neck=lift(r-.27-.008*sin((p.z+a/6.28318*.05)*125.),p.z-.3,.13,.02)*.85;
  neck=smax(neck,-(length(p-vec3(0,0,.5))-.2),.02);
  d=near(d,vec2(neck,3.));
  float t=tilt();vec3 u=vec3(0,sin(t),cos(t)),c=vec3(0,0,.34-press*.03);
  float bat=cone(p,c,c+u*1.36,.09,.185);
  bat=smin(bat,length(p-c)-.17,.05);
  d=near(d,vec2(bat,4.));
  return near(d,vec2(p.z,0.));
}
Mat mat(float id,vec3 p,vec3 n){
  if(id<1.5)return Mat(vec3(.035,.035,.038),0.,.3,vec3(0),0.);
  if(id<2.5)return Mat(vec3(.93,.92,.9),1.,.1,vec3(0),0.);
  if(id<3.5)return Mat(vec3(.72,.71,.69),1.,.16,vec3(0),0.);
  return Mat(vec3(.95,.945,.94),1.,.03,vec3(0),0.);
}`,
  },
  // a moulded wall rocker with a light behind its marks
  rocker: {
    w: 0.72, air: [0.3, 0.4], top: 0.62, way: "y", go: 1, nudge: 0.3, spring: [900, 36],
    glsl: `
vec3 face(vec3 p){p.z-=.13;p.yz=rot(mix(-.19,.19,x))*p.yz;return p;}
float key2(vec3 p){vec3 q=face(p);float d=lift(box(q.xy,vec2(.55,.84),.13),q.z-.02,.2,.045);
  // dished, so a finger finds it
  return smax(d,-(length(vec2(q.y,q.z-3.36))-3.17),.03);}
vec2 map(vec3 p){
  float out2=box(p.xy,vec2(.72,1.),.27);
  float rim=lift(out2,p.z-.06,.16,.07);
  float well=box(p.xy,vec2(.585,.875),.16);
  rim=smax(rim,-max(well,-p.z-.3),.03);
  vec2 d=vec2(rim,1.);
  d=near(d,vec2(max(max(out2+.05,p.z+.12),-9.),3.));
  d=near(d,vec2(key2(p),2.));
  return near(d,vec2(max(p.z,-out2-.06),0.));
}
Mat mat(float id,vec3 p,vec3 n){
  vec3 shell=mix(vec3(.8,.785,.75),vec3(.07,.085,.09),night);
  if(id<1.5)return Mat(shell,0.,.32,vec3(0),0.);
  if(id>2.5)return Mat(vec3(.02),0.,.6,vec3(0),0.);
  vec3 q=face(p);float aa2=.007;
  float bar=box(q.xy-vec2(0,.5),vec2(.02,.12),.02),ring=abs(length(q.xy+vec2(0,.5))-.1)-.02;
  float top=step(0.,q.z);
  float b=smoothstep(aa2,-aa2,bar)*top,g=smoothstep(aa2,-aa2,ring)*top;
  float on=1.-x;
  vec3 warm=vec3(1.,.36,.06),c=mix(shell*1.04,mix(mix(vec3(.22,.21,.2),vec3(.5,.1,.01),b*on),vec3(.045),night),max(b,g));
  vec3 glow=warm*(b*on*mix(.55,.8,night)+g*x*1.25);
  // what shines out of a mark lands on the plastic round it
  glow+=warm*top*(exp(-max(ring,0.)*13.)*x*.1);
  return Mat(c,0.,.3,glow,0.);
}`,
  },
  // a pool of liquid metal in a milled groove
  mercury: {
    w: 2.05, air: [0.3, 0.45], top: 0.7, step: 0.8, way: "x", go: 2.04, nudge: 0.05, tail: [150, 21], spring: [210, 23],
    glsl: `
const float GO=1.02;
vec2 map(vec3 p){
  float pill=box(p.xy,vec2(2.02,1.),1.);
  float body=lift(pill,p.z+.17,.37,.07);
  float groove=box(p.xy,vec2(1.8,.78),.78);
  // a round-bottomed channel
  float cut=length(max(vec2(groove+.4,.28-p.z),0.))-.4;
  body=smax(body,-max(cut,groove),.05);
  vec2 d=vec2(body,1.);
  // two drops that are one drop: it lets go at the back, runs, and pulls itself together
  float a=mix(-GO,GO,x),b=mix(-GO,GO,y),s=abs(a-b);
  float part=smoothstep(.0,1.6,s),ra=.585*pow(1.-part*.42,.3333),rb=.585*pow(1.-part*.55,.3333)-part*.1;
  float ring=press*.09;
  vec3 q=p-vec3(a,0,.16);float an=atan(q.y,q.x);
  float da=(length(q*vec3(1.-.12*part,1.+.1*part,1.35))-ra)*.72-ring*.25*cos(an*2.)*smoothstep(0.,.6,length(q.xy));
  q=p-vec3(b,0,.16);
  float db=(length(q*vec3(1,1,1.35))-rb)*.72;
  float neck=(length(vec2(p.y*(1.+.2*s),(p.z-.08)*1.4))-.42*exp(-s*1.1))*.66;
  neck=max(neck,abs(p.x-(a+b)*.5)-s*.5);
  float m=smin(smin(da,db,.42),neck,.3);
  m=smax(m,groove+.035,.06);
  return near(near(d,vec2(m,2.)),vec2(max(p.z,-pill-.06),0.));
}
Mat mat(float id,vec3 p,vec3 n){
  if(id<1.5){float in2=smoothstep(.02,-.03,box(p.xy,vec2(1.8,.78),.78));
    vec3 c=mix(mix(vec3(.78,.765,.735),vec3(.075,.075,.08),night),mix(vec3(.05,.05,.055),vec3(.02),night),in2);
    return Mat(c*(1.+.03*(noise(p.xy*90.)-.5)),0.,.42,vec3(0),0.);}
  return Mat(vec3(.93,.935,.95),1.,.015,vec3(0),0.);
}`,
  },
  // a turned aluminium dial with three stops
  dial: {
    w: 2.5, h: 1.24, rise: -0.3, air: [0.1, 0.3], top: 0.75, way: "turn", spring: [420, 27], stops: 3,
    glsl: `
float ang(){return mix(.96,-.96,x);}
vec2 map(vec3 p){
  float r=length(p.xy);vec2 q=rot(ang())*p.xy;float a=atan(q.y,q.x);
  float skirt=lift(r-.86,p.z-.03,.06,.03);
  float teeth=.016*smoothstep(.42,.2,abs(fract(a*48./6.28318)-.5));
  float top=.5-press*.04;
  float grip=lift(r-.71-teeth*step(p.z,top-.07),p.z-top*.5,top*.5,.045)*.85;
  // the face is dished a little
  grip=smax(grip,-(length(p-vec3(0,0,top+2.9))-2.935),.012);
  float line=max(box(q-vec2(0,.45),vec2(.022,.17),.022),abs(p.z-top)-.05);
  grip=smax(grip,-line,.008);
  return near(near(vec2(skirt,1.),vec2(grip,2.)),vec2(p.z,0.));
}
Mat mat(float id,vec3 p,vec3 n){
  if(id<1.5)return Mat(mix(vec3(.13),vec3(.05),night),.0,.35,vec3(0),0.);
  vec2 q=rot(ang())*p.xy;float r=length(q);
  float line=box(q-vec2(0,.45),vec2(.024,.172),.024);
  if(line<0.&&p.z>.3){return Mat(vec3(.9,.16,.01),0.,.7,vec3(1.,.2,.015)*mix(.06,.9,night),0.);}
  float grain=.5+.5*noise(vec2(r*220.,1.))*.5+.25*noise(vec2(r*70.,7.));
  if(n.z>.75)return Mat(vec3(.9,.895,.885)*mix(.86,1.06,grain),1.,.16,vec3(0),.5);
  return Mat(vec3(.86,.855,.85),1.,.16,vec3(0),0.);
}`,
  },
  // a milk glass lamp on a pull chain
  lamp: {
    w: 0.9, h: 1.36, rise: 0.36, air: [0.75, 0.6], top: 1.05, way: "pull", spring: [300, 30],
    glsl: `
const vec3 C=vec3(0,.34,.3);
float globe(vec3 p){vec3 q=p-C;q.z*=.92;return length(q)-.6;}
vec2 map(vec3 p){
  vec3 q=p-C;float r=length(q.xy);
  vec2 d=vec2(globe(p),1.);
  d=near(d,vec2(lift(r-.66,p.z-.06,.085,.04),2.));
  // the chain comes out of a little brass spout
  d=near(d,vec2(lift(box(q.xy+vec2(0,.68),vec2(.075,.08),.03),p.z-.08,.075,.03),2.));
  float side=box(p.xy-vec2(0,-.95),vec2(1.3,.95),.1);
  if(side<.05){float m=9.;for(int i=0;i<13;i++)m=min(m,length(vec3(p.xy-pts[i],p.z-.13))-.03);
    for(int i=0;i<12;i++){vec2 a=pts[i],b=pts[i+1]-a,w=p.xy-a;m=min(m,length(vec3(w-b*clamp(dot(w,b)/dot(b,b),0.,1.),p.z-.13))-.009);}
    vec2 w0=p.xy-vec2(0,-.42);float le=max(-.42-pts[0].y,1e-4);m=min(m,length(vec3(w0.x-pts[0].x,w0.y+clamp(-w0.y,0.,le),p.z-.13))-.012);
    vec2 e=pts[13],u=normalize(e-pts[12]);vec2 w=p.xy-pts[12];float l=dot(w,u),c=dot(w,vec2(u.y,-u.x));
    float bell=cone(vec3(c,l,p.z-.13),vec3(0,.05,0),vec3(0,.2,0),.035,.085);
    d=near(d,vec2(min(m,bell),3.));}
  return near(d,vec2(p.z,0.));
}
Mat mat(float id,vec3 p,vec3 n){
  float on=1.-night;
  if(id<1.5){vec3 q=normalize(p-C);
    // the bulb sits low in the glass, and the glass spreads it
    float core=pow(max(dot(q,normalize(vec3(0,-.08,1))),0.),2.2);
    vec3 glow=mix(vec3(1.,.62,.27),vec3(1.,.9,.72),core)*mix(.55,1.5,core)*on;
    return Mat(mix(vec3(.19,.185,.18),vec3(.82,.78,.7),on)*mix(1.,.55,on),0.,.06,glow,0.);}
  vec3 brass=vec3(1.,.74,.38);
  return Mat(brass,1.,id<2.5?.14:.1,vec3(0),0.);
}
vec4 spill(vec2 q){float d=max(length(q-C.xy)-.62,0.);return vec4(1.,.79,.42,(exp(-d*3.4)*.46+exp(-d*1.3)*.16)*(1.-night)*smoothstep(1.28,.5,d));}`,
  },
  // three words under a drop of clear glass, which bends them for real
  glass: {
    flat: true, w: 4.9, air: [0.12, 0.3], way: "x", go: 6.39, spring: [330, 25], stops: 3, words: true,
    glsl: `
const float HW=4.9,PAD=.11;
vec4 word(vec2 p){return texture(words,p/vec2(HW,1.)*.5+.5);}
vec4 over(vec4 a,vec4 b){return a+b*(1.-a.a);}
vec4 ray(vec2 p){
  float px=1./unit,cell=(HW-PAD)/3.*2.,track=box(p,vec2(HW,1.),1.);
  float go=min(abs(y),6.)*.045,big=press*.1;
  vec2 c=vec2(mix(-cell,cell,x),0),hs=vec2(cell*.5+go+big,1.-PAD-go*.35+big*1.35);
  vec2 q=p-c;float r=hs.y,d=box(q,hs,r);
  float inside=smoothstep(px,-px,track);
  // the groove
  vec3 tint=mix(vec3(.0),vec3(1),night);
  float shade=exp(-max(-track,0.)*7.)*(.5+.5*p.y);
  vec4 back=vec4(tint,1)*mix(.075,.1,night);
  back=over(vec4(vec3(0),1)*shade*mix(.13,.5,night),back);
  back=over(vec4(1,1,1,1)*smoothstep(px*1.6,0.,abs(track+px))*(.5-.5*p.y)*mix(.75,.16,night),back);
  vec4 t=word(p);back=over(t*.8,back)*inside;
  // its shadow, longer when it is lifted
  float sd=box(q+vec2(0,.1+big*1.5),hs,r);
  float sh=smoothstep(.34+big*2.,-.25,sd)*(.16+.1*night)+exp(-max(d,0.)*16.)*.12;
  back=over(vec4(0,0,0,sh)*max(inside,smoothstep(0.,.1,big)),back);
  if(d>px)return back;
  // glass: flat in the middle and steep at the rim, so the rim looks far to the side
  float deep=clamp(-d/.46,0.,1.),slope2=pow(1.-deep,2.6);
  vec2 e=vec2(px*2.,0),nn=normalize(vec2(box(q+e.xy,hs,r)-box(q-e.xy,hs,r),box(q+e.yx,hs,r)-box(q-e.yx,hs,r))+1e-5);
  // it bends most while it moves, and sits still over a word you want to read
  float bend=mix(.22,1.,clamp(go*6.+big*6.,0.,1.));
  vec2 off=-nn*slope2*vec2(.55,.16)*bend;
  vec2 z=c+q*(1.-.075-big*.5);
  vec4 T=vec4(word(z+off*.95).r,word(z+off).g,word(z+off*1.05).b,0);
  vec3 al=vec3(word(z+off*.94).a,word(z+off).a,word(z+off*1.06).a);
  vec3 clear=mix(vec3(1.),vec3(.27,.275,.29),night);
  float body=mix(.84,.66,night);
  vec3 col=mix(clear*(1.+.0*deep),ink,al);
  // light runs round the rim, strongest towards the lamp and, through the glass, opposite it
  vec2 L=normalize(vec2(-.55+lean.x*.5,.85));
  float edge=smoothstep(.0,-px*1.5,d)*smoothstep(-.1,-.0,d),f=dot(nn,L);
  float shine=pow(max(f,0.),2.5)+.6*pow(max(-f,0.),4.);
  col*=1.-slope2*mix(.12,.3,night)*(1.-.6*max(f,0.));
  col+=shine*edge*mix(.35,.85,night)+slope2*slope2*max(-f,0.)*mix(.1,.16,night);
  col+=vec3(.9,.95,1.)*smoothstep(.5,-.3,length((q-vec2(-hs.x*.35,hs.y*.62))/vec2(hs.x*.5,.16))-.5)*mix(.0,.07,night);
  float a=mix(body,1.,max(max(al.r,al.g),max(edge*shine,slope2*.6)));
  vec4 g=vec4(min(col,1.)*a,a);
  return mix(back,over(g,back),smoothstep(px,-px,d));
}`,
  },
};
