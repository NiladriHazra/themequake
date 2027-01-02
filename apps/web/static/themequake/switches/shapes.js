// the objects. each says how big it is (in switch heights), how far its shadow may fall, how it moves, and what it is made of.
// one unit in the shader is half a switch height, the page is z = 0 and up is towards you.
// `small` is what changes below 64px: `zoom` draws it closer, `ox` makes room for the word beside it, and `tiny` is 1 in the shader,
// where fine parts are left out and the rest gets heavier
export const shapes = {
  // a chrome toggle, the sort on a guitar amplifier
  lever: {
    w: 1.1, air: [0.6, 0.8], top: 2, names: "side", small: { w: 2.5, ox: -1.45, zoom: 1.4 }, way: "y", go: 1.5, give: 0.03, nudge: 0.13, spring: [620, 23],
    glsl: `
float tilt(){return mix(.56,-.56,x);}
vec2 map(vec3 p){
  float r=length(p.xy),a=atan(p.y,p.x);
  // dress washer with a milled edge
  float milled=.58+mix(.012,.03,tiny)*smoothstep(.25,-.25,abs(fract(a*mix(36.,18.,tiny)/6.28318)-.5)-.25);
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
  float bat=cone(p,c,c+u*mix(1.36,1.1,tiny),mix(.09,.14,tiny),mix(.185,.25,tiny));
  bat=smin(bat,length(p-c)-.17,.05);
  d=near(d,vec2(bat,4.));
  return near(d,vec2(p.z,0.));
}
Mat mat(float id,vec3 p,vec3 n){
  if(id<1.5)return Mat(mix(vec3(.035,.035,.038),vec3(.12,.12,.13),tiny*night),0.,.3,vec3(0),0.);
  if(id<2.5)return Mat(vec3(.93,.92,.9),1.,.1,vec3(0),0.);
  if(id<3.5)return Mat(vec3(.72,.71,.69),1.,.16,vec3(0),0.);
  return Mat(vec3(.95,.945,.94),1.,.03,vec3(.07,.072,.08)*tiny*night,0.);
}`,
  },
  // an enamel rocker in a brass frame. its two halves meet in a valley, so one lies flat while the other stands up and shows its side
  rocker: {
    w: 0.86, air: [0.4, 0.55], top: 1.1, step: 0.7, way: "y", go: 1, give: 0.02, nudge: 0.16, spring: [620, 25], words: "rocker",
    glsl: `
vec3 face(vec3 p){p.z-=.07;p.yz=rot(mix(-.33,.33,x))*p.yz;return p;}
float key2(vec3 p){vec3 q=face(p);float z=max(q.z,0.);
  float d=box(q.xy,vec2(.64-z*.16,.9-z*.82),.09);
  float v=(q.z-.02-sqrt(q.y*q.y+.0005)*.34)*.94;
  return smax(smax(d*.78,v,.05),-q.z-.4,.02)*.95;}
vec2 map(vec3 p){
  float out2=box(p.xy,vec2(.86,1.),.24);
  float rim=lift(out2,p.z-.04,.1,.045);
  float well=box(p.xy,vec2(.685,.915),.12);
  rim=smax(rim,-max(well,-p.z-.4),.025);
  vec2 d=vec2(rim,1.);
  d=near(d,vec2(max(out2+.05,p.z+.2),3.));
  d=near(d,vec2(key2(p),2.));
  return near(d,vec2(max(p.z,-out2-.06),0.));
}
Mat mat(float id,vec3 p,vec3 n){
  if(id<1.5)return Mat(mix(vec3(.93,.72,.42),vec3(.85,.63,.36),night)*(1.+.1*(noise(vec2(p.x*6.,p.y*260.))-.5)),1.,.22,vec3(0),0.);
  if(id>2.5)return Mat(vec3(.012),0.,.6,vec3(0),0.);
  vec3 shell=mix(vec3(.86,.84,.79),vec3(.05,.075,.07),night),q=face(p);
  // how much this spot belongs to an end, and not to the top
  vec3 m=n;m.yz=rot(mix(-.33,.33,x))*m.yz;float end=smoothstep(.45,.62,-sign(q.y)*-m.y)*step(.35,abs(q.y));
  float a=texture(words,vec2(q.x/1.2+.5,q.y/1.84+.5)).a*(1.-end);
  // too small for words: a full round cut into one half, a crescent into the other
  if(tiny>.5){vec2 k=vec2(q.x,abs(q.y)-.45);float d=length(k)-.25;if(q.y<0.)d=max(d,.22-length(k-vec2(.13,-.08)));a=smoothstep(.03,-.03,d)*(1.-end);}
  float here=clamp(q.y>0.?1.-x:x,0.,1.);
  // the word that is on has the colour, by day as ink and by night as light
  vec3 warm=vec3(1.,.45,.1),on=mix(vec3(.62,.13,.015),warm,night),off=mix(vec3(.3,.29,.27),vec3(.2,.22,.21),night);
  // the end that stands up is the same enamel, a little deeper
  vec3 c=mix(shell*mix(1.,mix(.72,2.6,night),end),mix(mix(shell,off,mix(.4,.8,night)),on,here*here),a);
  vec3 glow=warm*a*here*here*night*1.1;
  return Mat(c,0.,.1,glow,0.);
}`,
  },
  // a pool of liquid metal in a milled groove
  mercury: {
    w: 2.05, air: [0.3, 0.45], top: 0.7, names: "under", small: { w: 3.55, ox: -1.5 }, step: 0.8, way: "x", go: 2.04, nudge: 0.05, tail: [150, 21], spring: [210, 23],
    glsl: `
// liquid is never quite even, so neither is what it mirrors
#define WARP(d) (.2*sin(d.yx*vec2(2.6,2.2)+vec2(1.3,.4)))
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
  float part=smoothstep(.0,1.6,s),ra=.62*pow(1.-part*.42,.3333),rb=.62*pow(1.-part*.55,.3333)-part*.1,flat2=mix(1.,.0,part);
  float ring=press*.09;
  vec3 q=p-vec3(a,0,.1);float an=atan(q.y,q.x);
  float lazy=flat2*(.022*sin(an*3.+.9)+.03*cos(an*2.-.5));
  float da=(length(q*vec3(1.-.12*part-.2*flat2,1.+.1*part-.02*flat2,1.7))-ra-lazy*min(dot(q.xy,q.xy)*2.4,1.))*.58-ring*.25*cos(an*2.)*smoothstep(0.,.6,length(q.xy));
  q=p-vec3(b,0,.1);
  float db=(length(q*vec3(1.-.2*flat2,1,1.7))-rb)*.58;
  float neck=(length(vec2(p.y*(1.+.2*s),(p.z-.05)*1.9))-mix(.2,.42,min(s*3.,1.))*exp(-s*1.1))*.5;
  neck=max(neck,abs(p.x-(a+b)*.5)-s*.5);
  float m=smin(smin(da,db,.42),neck,.3);
  m=smax(m,groove+.035,.06);
  return near(near(d,vec2(m,2.)),vec2(max(p.z,-pill-.06),0.));
}
Mat mat(float id,vec3 p,vec3 n){
  if(id<1.5){float in2=smoothstep(.02,-.03,box(p.xy,vec2(1.8,.78),.78));
    vec3 c=mix(mix(vec3(.78,.765,.735),vec3(.075,.075,.08),night),mix(vec3(.6,.585,.55),vec3(.018),night),in2);
    return Mat(c*(1.+.03*(noise(p.xy*90.)-.5)),0.,.42,vec3(0),0.);}
  // bright silver by day, and by night as black as oil
  return Mat(mix(vec3(.95,.955,.965),vec3(.34,.35,.38),night),1.,.015,vec3(0),0.);
}`,
  },
  // a turned aluminium dial with three stops
  dial: {
    w: 2.5, h: 1.24, rise: -0.3, air: [0.1, 0.3], top: 0.75, way: "turn", spring: [420, 27], stops: 3, small: { w: 2.5, h: 1, rise: 0, ox: -1.5, zoom: 1.12, air: [0.25, 0.3] },
    glsl: `
float ang(){return mix(.96,-.96,x);}
vec2 map(vec3 p){
  float r=length(p.xy);vec2 q=rot(ang())*p.xy;
  float skirt=lift(r-.86,p.z-.03,.06,.03);
  float top=.5-press*.04;
  float grip=lift(r-.71,p.z-top*.5,top*.5,.045)*.85;
  // the face is dished a little
  grip=smax(grip,-(length(p-vec3(0,0,top+2.9))-2.935),.012);
  float line=max(box(q-vec2(0,.45),vec2(mix(.022,.06,tiny),.17),.022),abs(p.z-top)-.05);
  grip=smax(grip,-line,.008);
  return near(near(vec2(skirt,1.),vec2(grip,2.)),vec2(p.z,0.));
}
Mat mat(float id,vec3 p,vec3 n){
  if(id<1.5){float cut=9.,lit2=0.;
    for(float i=0.;i<3.;i++){vec2 w=rot(mix(.96,-.96,i*.5))*p.xy;float d=box(w-vec2(0,.785),vec2(mix(.016,.045,tiny),.042),.012);cut=min(cut,d);if(d<.02)lit2=smoothstep(.3,.0,abs(x*2.-i));}
    float m=smoothstep(.007,-.007,cut);
    return Mat(mix(mix(vec3(.13),vec3(.05),night),mix(vec3(.75),vec3(.9,.2,.02),lit2),m),.0,.35,mix(vec3(.16),vec3(1.,.22,.02)*.8,lit2)*m*mix(.5,1.,night),0.);}
  vec2 q=rot(ang())*p.xy;float r=length(q);
  float line=box(q-vec2(0,.45),vec2(mix(.024,.063,tiny),.172),.024);
  if(line<0.&&p.z>.3){return Mat(vec3(.9,.16,.01),0.,.7,vec3(1.,.2,.015)*mix(.06,.9,night),0.);}
  float grain=.5+.5*noise(vec2(r*220.,1.))*.5+.25*noise(vec2(r*70.,7.));
  if(n.z>.75)return Mat(vec3(.9,.895,.885)*mix(.86,1.06,grain),1.,.16,vec3(0),.5);
  return Mat(vec3(.86,.855,.85),1.,.16,vec3(0),0.);
}`,
  },
  // a milk glass lamp on a pull chain
  lamp: {
    w: 0.9, h: 1.36, rise: 0.36, small: { h: 1.16, rise: 0.16 }, air: [0.75, 0.6], top: 1.05, way: "pull", spring: [300, 30],
    glsl: `
const vec3 C=vec3(0,.34,.3);
float globe(vec3 p){vec3 q=p-C;q.z*=.92;return length(q)-.6;}
vec2 map(vec3 p){
  vec3 q=p-C;float r=length(q.xy);
  vec2 d=vec2(globe(p),1.);
  d=near(d,vec2(lift(r-mix(.66,.7,tiny),p.z-.06,.085,.04),2.));
  // the chain comes out of a little brass spout
  d=near(d,vec2(lift(box(q.xy+vec2(0,.68),vec2(.075,.08),.03),p.z-.08,.075,.03),2.));
  float side=box(p.xy-vec2(0,-1.1),vec2(1.3,1.15),.1);
  if(side<.05){float m=9.;for(int i=0;i<13;i++)m=min(m,length(vec3(p.xy-pts[i],p.z-.13))-mix(.03,.045,tiny));
    for(int i=0;i<12;i++){vec2 a=pts[i],b=pts[i+1]-a,w=p.xy-a;m=min(m,length(vec3(w-b*clamp(dot(w,b)/dot(b,b),0.,1.),p.z-.13))-.009);}
    vec2 w0=p.xy-vec2(0,-.42);float le=max(-.42-pts[0].y,1e-4);m=min(m,length(vec3(w0.x-pts[0].x,w0.y+clamp(-w0.y,0.,le),p.z-.13))-.012);
    vec2 e=pts[13],u=normalize(e-pts[12]);vec2 w=p.xy-pts[12];float l=dot(w,u),c=dot(w,vec2(u.y,-u.x));
    float bell=cone(vec3(c,l,p.z-.13),vec3(0,.05,0),vec3(0,.2,0),mix(.035,.06,tiny),mix(.085,.14,tiny));
    d=near(d,vec2(min(m,bell),3.));}
  return near(d,vec2(p.z,0.));
}
Mat mat(float id,vec3 p,vec3 n){
  float on=1.-night;
  if(id<1.5){vec3 q=normalize(p-C);
    // the bulb sits low in the glass, and the glass spreads it
    float core=pow(max(dot(q,normalize(vec3(0,-.08,1))),0.),2.2);
    vec3 glow=mix(vec3(1.,.62,.27),vec3(1.,.9,.72),core)*mix(.55,1.34,core)*on;
    return Mat(mix(vec3(.19,.185,.18),vec3(.82,.78,.7),on)*mix(1.,.55,on),0.,.06,glow,0.);}
  vec3 brass=vec3(1.,.74,.38);
  return Mat(brass,1.,id<2.5?.14:.1,vec3(0),0.);
}
vec4 spill(vec2 q){float d=max(length(q-C.xy)-.62,0.);return vec4(1.,.79,.42,(exp(-d*3.4)*.46+exp(-d*1.3)*.16)*(1.-night)*smoothstep(1.28,.5,d));}`,
  },
  // three words under a drop of clear glass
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
  vec4 bare=back*inside,t=word(p);back=over(t*.8,back)*inside;
  // its shadow, longer when it is lifted
  float sd=box(q+vec2(0,.1+big*1.5),hs,r);
  float sh=smoothstep(.34+big*2.,-.25,sd)*(.16+.1*night)+exp(-max(d,0.)*16.)*.12;
  back=over(vec4(0,0,0,sh)*max(inside,smoothstep(0.,.1,big)),back);
  if(d>px)return back;
  // glass: flat in the middle and steep at the rim, so the rim looks far to the side
  float deep=clamp(-d/.46,0.,1.),slope2=pow(1.-deep,2.);
  vec2 e=vec2(px*2.,0),nn=normalize(vec2(box(q+e.xy,hs,r)-box(q-e.xy,hs,r),box(q+e.yx,hs,r)-box(q-e.yx,hs,r))+1e-5);
  // a lens: the page under it is bent in made.js. the letters are only made larger, so they stay whole
  float bend=smoothstep(0.,.12,go+big);
  vec2 z=c+q*(1.-.05-big*.6);
  vec4 T=word(z);vec3 al=vec3(T.a);
  vec3 clear=mix(vec3(1.),vec3(.27,.275,.29),night);
  float body=mix(.5,.4,night)*mix(1.,.2,bend)+.06*slope2;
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
  return mix(back,over(g,bare),smoothstep(px,-px,d));
}`,
  },
  // one key of a good keyboard. the mark on it turns over, and lights up at night
  key: {
    w: 1, air: [0.35, 0.45], top: 0.95, step: 0.8, spring: [260, 24], push: [1100, 42], words: "key",
    glsl: `
float deep(){return press*.46;}
vec2 map(vec3 p){
  float out2=box(p.xy,vec2(1.),.3);
  float tray=lift(out2,p.z-.02,.12,.05);
  tray=smax(tray,-max(box(p.xy,vec2(.87),.2),-(p.z+.1)),.03);
  vec3 q=p;q.z+=deep();
  float k=clamp(q.z/.78,0.,1.),b=mix(.82,.615,k*(1.3-.3*k));
  float cap=lift(box(q.xy-vec2(0,.035*k),vec2(b),.2),q.z-.34,.46,.1)*.88;
  // the top is hollowed from side to side
  cap=smax(cap,-(length(vec2(q.x,q.z-3.02))-2.3),.05);
  // the floor of the socket, so that no wall shows round a key that is down
  return near(near(vec2(min(tray,max(out2+.05,p.z+.1)),1.),vec2(cap,2.)),vec2(max(p.z,-out2-.05),0.));
}
Mat mat(float id,vec3 p,vec3 n){
  if(id<1.5)return Mat(mix(vec3(.1,.1,.105),vec3(.035),night),0.,.35,vec3(0),0.);
  vec2 q=p.xy-vec2(0,.035);float r=length(vec2(max(abs(q.x)-.3,0.),q.y)),up=step(.55,p.z+deep());
  // the word is cut through the cap: one fades out before the other comes up, and by night the light is behind it
  vec2 at=vec2(q.x/1.2+.5,clamp(q.y/1.2,-.24,.24));
  float mark=(texture(words,at+vec2(0,.75)).a*smoothstep(.45,.15,x)+texture(words,at+vec2(0,.25)).a*smoothstep(.55,.85,x))*up*(1.-tiny);
  vec3 c=mix(vec3(.86,.19,.07),vec3(.045,.045,.05),night);
  c*=(1.+.05*(noise(p.xy*150.)-.5))*(1.-.3*press);
  vec3 warm=vec3(1.,.42,.12),glow=warm*mark*night*1.25+vec3(.8,.2,.06)*up*(1.-tiny)*night*.1*exp(-max(r-.1,0.)*7.);
  // too small for a word: the light comes up round the cap instead
  glow+=warm*(1.-up)*tiny*night*.9*smoothstep(.75,.0,p.z+deep());
  return Mat(mix(c,vec3(.97,.93,.87),mark),0.,.38,glow,0.);
}`,
  },
  // a wheel under your thumb with the three words printed round it
  wheel: {
    w: 1.9, air: [0.3, 0.4], top: 0.5, step: 0.85, way: "roll", go: 1.36, spring: [300, 21], stops: 3, grip: true, words: "wheel",
    glsl: `
const float R=1.12,CZ=-.72;
#define D mix(.6,.95,tiny)
#define HALF mix(1.1,1.34,tiny)
vec2 map(vec3 p){
  float out2=box(p.xy,vec2(1.9,1.),.36);
  float body=lift(out2,p.z+.22,.34,.07);
  float win=box(p.xy,vec2(1.6,.74),.14);
  body=smax(body,-max(win,-(p.z+.5)),.04);
  float rr=length(vec2(p.y,p.z-CZ)),a=atan(p.y,p.z-CZ)+x*2.*D;
  // milled ends for the thumb
  float mill=.018*smoothstep(HALF+.06,HALF+.09,abs(p.x))*smoothstep(.3,.0,abs(fract(a*mix(64.,30.,tiny)/6.28318)-.5)-.12);
  float groove=.03*smoothstep(.03,.0,abs(abs(p.x)-HALF-.05));
  float drum=max(rr-R+mill+groove,abs(p.x)-1.55)*.85;
  return near(near(vec2(body,1.),vec2(drum,2.)),vec2(max(p.z,-out2-.05),0.));
}
Mat mat(float id,vec3 p,vec3 n){
  if(id<1.5)return Mat(mix(vec3(.3,.37,.33),vec3(.05,.065,.058),night),0.,.34,vec3(0),0.);
  float a=atan(p.y,p.z-CZ),v=-a/D+2.*x,i=floor(v+.5),f=v-i;
  float ink2=0.;
  if(i>-.5&&i<2.5&&abs(p.x)<HALF)ink2=texture(words,vec2(p.x/HALF*.5+.5,1.-(i+.5+f)/3.)).a;
  float away=smoothstep(.0,.9,abs(a)/D);ink2*=1.-tiny*smoothstep(.5,.66,abs(a)/D);
  if(abs(p.x)>HALF+.07)return Mat(vec3(.84,.835,.82),1.,.2,vec3(0),0.);
  vec3 c=mix(vec3(.9,.885,.84),vec3(.06,.062,.064),night);
  vec3 l=mix(vec3(.05),vec3(.9,.87,.78),night);
  return Mat(mix(c,l,ink2*(1.-.55*away)),0.,.4,vec3(1.,.86,.6)*ink2*night*.55*(1.-away),0.);
}`,
  },
  // the blades of a camera lens, with the light behind them
  shutter: {
    w: 1, air: [0.35, 0.45], top: 0.6, spring: [170, 23], nudge: 0.12, dusk: 1.7, small: { zoom: 1.08 },
    glsl: `
vec2 map(vec3 p){
  float r=length(p.xy),a=atan(p.y,p.x)+x*1.1;
  float teeth=mix(.02,.04,tiny)*smoothstep(.34,.16,abs(fract(a*mix(40.,20.,tiny)/6.28318)-.5));
  float ring=lift(abs(r-.86)-.125-teeth*step(.86,r),p.z-.16,.22,.05)*.9;
  float lip=lift(abs(r-.705)-.045-max(.23-p.z,0.)*.14,p.z-.06,.17,.03)*.95;
  vec2 d=near(vec2(ring,1.),vec2(lip,3.));
  d=near(d,vec2(max(r-.74,p.z-.035),2.));
  return near(d,vec2(p.z,0.));
}
Mat mat(float id,vec3 p,vec3 n){
  if(id<1.5){
    float a=atan(p.y,p.x)+x*1.1-1.5708;
    float dot2=length(vec2(sin(a),cos(a))*length(p.xy)-vec2(0,.855))-mix(.04,.075,tiny);
    if(dot2<0.&&p.z>.3)return Mat(vec3(.85,.1,.03),0.,.4,vec3(1.,.12,.02)*mix(.05,.8,night),0.);
    return Mat(mix(vec3(.1,.1,.104),vec3(.115,.115,.122),night),0.,.24,vec3(0),0.);}
  if(id>2.5)return Mat(vec3(.85,.84,.82),1.,.12,vec3(0),0.);
  float shut=clamp(x+press*.0,0.,1.),open=mix(.63,mix(.035,.075,tiny),shut),turn=shut*1.25+.2;
  float N=mix(9.,6.,tiny);float seen=-1.,edge=0.,mine=0.;vec2 dir=vec2(0);
  for(float i=0.;i<N;i++){
    float a=turn+i/N*6.28318,b=turn+(i+1.)/N*6.28318;
    float d0=dot(p.xy,vec2(cos(a),sin(a)))-open,d1=dot(p.xy,vec2(cos(b),sin(b)))-open;
    if(d0>0.&&d1<=0.){seen=i;edge=-d1;mine=d0;dir=vec2(cos(a),sin(a));}
  }
  if(seen<0.){
    // the lamp behind the glass
    float r=length(p.xy);vec3 warm=mix(vec3(1.25,1.12,.88),vec3(1.05,.6,.22),smoothstep(.0,.72,r));
    return Mat(vec3(.1),0.,.5,warm*mix(1.05,.9,night),0.);}
  // each blade lies over the next one, so it keeps the light off it along that edge
  float lie=smoothstep(.0,.16,edge),lit2=.5+.5*dot(dir,normalize(vec2(-.5,.8)));
  vec3 c=mix(vec3(.2,.205,.215),vec3(.23,.235,.25),night)*mix(.45,1.35,lit2)*mix(.35,1.,lie);
  float rim=smoothstep(mix(.016,.05,tiny),.0,mine);
  return Mat(c,0.,.34,vec3(1.,.74,.44)*rim*mix(.5,mix(.3,.62,night),shut)+vec3(.5,.5,.52)*smoothstep(.01,.0,abs(edge-.006))*.12*mix(1.,.5,night),0.);
}`,
  },
  // the plain one, for a settings row. a satin button in a channel that lights up
  slide: {
    w: 1.72, air: [0.25, 0.4], top: 0.6, way: "x", go: 1.44, nudge: 0.05, spring: [420, 29],
    glsl: `
const float GO=.72;
vec2 map(vec3 p){
  float pill=box(p.xy,vec2(1.72,1.),1.);
  float body=lift(pill,p.z+.25,.35,.05);
  float cut=length(max(vec2(pill+.1+.3,.2-p.z),0.))-.3;
  body=smax(body,-max(cut,pill+.1),.03);
  float c=mix(-GO,GO,x),far=clamp(press,0.,1.)*.1;
  vec2 q=p.xy-vec2(c,0);
  float knob=lift(box(q,vec2(.8+far,.8),.8)+max(.28-p.z,0.)*.14,p.z-.16,.22,.1);
  knob=smax(knob,-(length(vec3(q*vec2(.9,1.),p.z-3.05))-2.72),.06);
  return near(near(vec2(body,1.),vec2(knob,2.)),vec2(max(p.z,-pill-.05),0.));
}
Mat mat(float id,vec3 p,vec3 n){
  if(id>1.5)return Mat(mix(vec3(.86,.85,.83),vec3(.93,.91,.87),night),0.,.26,vec3(.95,.92,.86)*night*.42,0.);
  float in2=smoothstep(-.07,-.12,box(p.xy,vec2(1.72,1.),1.));
  float c=mix(-.72,.72,x),on=smoothstep(c+.35,c-.1,p.x)*x;
  vec3 lime=mix(vec3(.48,1.,.16),vec3(.78,1.,.2),smoothstep(-1.5,c,p.x));
  vec3 col=mix(mix(vec3(.66,.65,.62),vec3(.1,.1,.1),night),mix(vec3(.5,.49,.465),vec3(.035),night),in2);
  return Mat(mix(col,lime*.3,on*in2),0.,.45,lime*on*in2*(.3+.75*exp(-p.y*p.y*3.5)),0.);
}`,
  },
  // a light set in clear gel. it gives where you press it, and the light inside is bent by the dent
  jelly: {
    w: 1, air: [0.45, 0.5], top: 1, step: 0.62, spring: [120, 21], push: [560, 12], touch: true,
    glsl: `
vec2 map(vec3 p){
  float s=press;vec2 at=vec2(lean.x,lean.y)*.55,q=p.xy/(1.+.06*s);
  float h=.72-.08*s,r=length(q)/.94;
  float body=(pow(pow(r,2.7)+pow(max(p.z,0.)/h,2.7),.37)-1.)*.5;
  body=max(body,-p.z-.02);
  float l=length(p.xy-at);
  body+=min(s,1.1)*(.22*exp(-l*l*6.)-.05*exp(-(l-.66)*(l-.66)*16.));
  return near(vec2(body,1.),vec2(p.z,0.));
}
Mat mat(float id,vec3 p,vec3 n){
  // straight down through the surface, bent by it, to where the light sits
  vec3 b=refract(vec3(0,0,-1),n,.72);vec2 to=p.xy+b.xy/max(-b.z,.2)*max(p.z-.16,0.);
  float d=length(to),on=1.-night,far=pow(clamp(dot(n.xy,normalize(vec2(.5,-.8))),0.,1.),1.4),thin=pow(1.-n.z,2.);
  float core=smoothstep(.3,.24,d),halo=exp(-d*d*3.6);
  vec3 day=mix(vec3(.95,.38,.04),vec3(1.,.72,.3),halo)*(.28+.62*halo+.35*far+.1*thin)+vec3(1.3,1.2,.95)*core;
  vec3 dusk=vec3(.05,.065,.09)+vec3(.16,.2,.28)*(far*.9+thin*.3)+vec3(.02,.025,.03)*core+vec3(.5,.55,.66)*smoothstep(.05,.0,abs(d-.27))*.28;
  return Mat(mix(vec3(.25,.1,.02),vec3(.015),night),0.,.03,mix(dusk,day,on),0.);
}
vec4 spill(vec2 q){float d=max(length(q-vec2(.1,-.16))-.86,0.);return vec4(1.,.66,.28,(exp(-d*4.5)*.42+exp(-d*1.6)*.12)*(1.-night)*smoothstep(1.,.3,d));}`,
  },
  // the board in a station hall. the top half drops and the other word is there
  flap: {
    flat: true, w: 2.3, air: [0.4, 0.35], spring: [95, 8], words: "flap",
    glsl: `
const float W=2.3,E=8.;
float ltr(vec2 p,float row){return texture(words,vec2(p.x/W*.5+.5,(p.y*.5+.5+(1.-row))*.5)).a;}
// one face of a leaf, as it would look lying flat
vec4 leaf(vec2 p,float row,float light){
  float px=1.4/unit,d=box(p,vec2(W,1.),.2);d=max(d,.014-abs(p.y));
  // where the leaf hangs on its pins
  d=max(d,-box(vec2(abs(p.x)-W,p.y),vec2(.075,.13),.03));
  // every leaf keeps its own paper and ink, so the two never mix while one falls in front of the other
  float own=row>8.?night:row;
  vec3 card=mix(vec3(.955,.945,.915),vec3(.115,.115,.118),own);
  card*=1.-.05*smoothstep(.0,1.,-p.y)+.03*p.y;
  card+=mix(.1,.05,own)*smoothstep(px*2.5,0.,abs(d+px*1.5))*step(0.,p.y);
  card*=1.-.35*smoothstep(.1,.014,abs(p.y))*step(p.y,0.);
  vec3 ink2=mix(vec3(.09,.088,.08),vec3(.95,.93,.87),own);
  return vec4(mix(card,ink2,ltr(p,row))*light,1)*smoothstep(px,-px,d);
}
vec4 over(vec4 a,vec4 b){return a+b*(1.-a.a);}
vec4 ray(vec2 p){
  float to=step(.5,y),g=clamp(to>.5?x:1.-x,0.,1.),was=1.-to;
  float a=g*3.14159,c=cos(a),s=sin(a);
  float out2=box(p-vec2(.05,-.09),vec2(W,1.),.22);
  vec4 col=vec4(0,0,0,1)*(exp(-max(out2,0.)*9.)*mix(.3,.6,night));
  // the one behind, seen as a thin edge below
  col=over(leaf(p+vec2(0,.045),9.,mix(.72,.6,night)),col);
  vec4 still=leaf(p,p.y>0.||g>=.9995?to:was,1.);
  // the falling half keeps the light off what is under it
  float shade2=p.y<0.?smoothstep(1.2,0.,-p.y-max(-c,0.))*s*.5:s*.16*step(g,.5);
  still.rgb*=1.-shade2;
  col=over(still,col);
  float q=c*E+p.y*s,h=p.y*E/(abs(q)<1e-4?1e-4:q);
  if(g>.0005&&g<.9995&&h>0.&&h<1.02){
    vec2 l=vec2(p.x*(E-h*s)/E,h);
    vec4 f=c>0.?leaf(l,was,mix(1.,.5,s*s)):leaf(vec2(l.x,-h),to,mix(1.,1.12,s)*mix(1.,.82,s*s));
    col=over(f,col);
  }
  // the axle
  float pin=box(vec2(abs(p.x)-W+.0,p.y),vec2(.05,.095),.03),px=1./unit;
  vec3 steel=mix(vec3(.62,.61,.59),vec3(.3),night)*(1.+.5*smoothstep(-.1,.1,p.y));
  return over(vec4(steel,1)*smoothstep(px,-px,pin),col);
}`,
  },
};
