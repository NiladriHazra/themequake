use super::{Control, Effect, Mesh};

pub const EFFECT: Effect = Effect {
    id: "hammerfall",
    name: "Hammerfall",
    line: "A storm hammer hits the glass. Your page shatters and drops out.",
    duration: 2600,
    mesh: Mesh::Shards,
    controls: &[
        Control::Color { key: "lightning", label: "Lightning", value: "#8fc4ff" },
        Control::Range { key: "pieces", label: "Pieces", min: 20.0, max: 160.0, step: 5.0, value: 110.0 },
        Control::Range { key: "force", label: "Force", min: 0.3, max: 2.0, step: 0.05, value: 1.0 },
        Control::Range { key: "bolts", label: "Bolts", min: 0.0, max: 6.0, step: 1.0, value: 4.0 },
        Control::Range { key: "spin", label: "Hammer spin", min: 0.0, max: 3.0, step: 0.25, value: 1.5 },
    ],
    back: r##"
void main(){
  vec2 p=page();vec3 c=next(p);
  float k=t-.3,r=length(p-vec2(0,.04));
  if(k>0.){
    float glow=exp(-k*7.)*(.10/(r+.06)+.35);
    c=mix(c*(1.-.5*exp(-k*5.)),lightning*1.2,sat(glow));
    float ring=exp(-pow((r-k*7.)*7.,2.))*exp(-k*6.);c+=lightning*ring;
  }
  o=vec4(c,1.);
}"##,
    skin: r##"
void main(){
  float k=t-.3;vec3 m=normalize(n);
  vec3 c=texture(A,uv).rgb;
  // Weather rolls in over the page before the hit.
  vec2 p=w.xy;float storm=ss(0.,.26,t)*(1.-ss(.3,.42,t));
  float cloud=fbm(p*1.4+vec2(T*.35,-T*.1));
  c*=1.-storm*(.35+.5*cloud);
  float fl=step(.72,vn(vec2(floor(T*17.),2.)))*storm;
  c+=lightning*fl*.22*(1.-cloud);
  if(k>0.){
    float face=abs(m.z);
    vec3 r=reflect(vec3(0,0,-1),m);
    float spec=pow(max(dot(r,normalize(vec3(-.3,.6,.7))),0.),26.);
    if(e.y>.5){c=mix(vec3(.16,.3,.36),vec3(.78,.93,1.),.5+.5*m.y)*(.55+.45*e.x)+lightning*exp(-k*5.)*.6;}
    else{
      if(!gl_FrontFacing)c=mix(c*.2,vec3(.2,.24,.28),.75);
      c*=.42+.6*face;c+=spec*.55*ss(0.,.05,k);
      float rim=ss(.955,1.,e.x);c=mix(c,vec3(.86,.96,1.),rim*.55);
      c+=lightning*rim*2.*exp(-k*5.);
    }
    c+=lightning*exp(-k*16.)*.5;
  }
  o=vec4(c,1.);
}"##,
    front: r##"
float box(vec3 p,vec3 b,float r){vec3 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.)-r;}
vec2 map(vec3 p){
  // Head: a chamfered block with two proud bands. Handle hangs along -y.
  float h=box(p,vec3(.43,.255,.255),.018);
  h=max(h,(abs(p.y)+abs(p.z))*.7071-.292);
  h=max(h,(abs(p.x)+max(abs(p.y),abs(p.z)))*.7071-.445);
  h=max(h,-(abs(abs(p.x)-.27)-.012+step(.235,max(abs(p.y),abs(p.z)))*0.));
  h=min(h,max(box(p,vec3(.42,.245,.245),.02),(abs(p.y)+abs(p.z))*.7071-.28));
  vec3 q=p+vec3(0,.72,0);float r=length(q.xz);
  float g=max(r-.058-.007*sin(q.y*62.+atan(q.z,q.x)),abs(q.y)-.48);
  vec3 c=p+vec3(0,1.21,0);float cap=box(c,vec3(.078,.05,.078),.03);
  float col=max(r-.085,abs(p.y+.29)-.05);
  vec2 s=vec2(length(c.xy+vec2(0,.13))-.1,c.z);float loop=length(s)-.014;
  float metal=min(h,min(cap,col));
  float skin=min(g,loop);
  return metal<skin?vec2(metal,1.):vec2(skin,2.);
}
void main(){
  vec2 p=page();vec4 c=vec4(0);float asp=R.x/R.y;
  float a=sat((t-.04)/.26),back=ss(.45,.68,t),k=t-.3;
  vec3 hit=vec3(0,.04,.42);
  vec3 at=mix(vec3(asp*1.1+.5,1.5,1.35),hit,a*a*(1.6-.6*a));
  at=mix(at,vec3(-asp*.7-.8,2.4,1.3),back*back);
  if(k>0.)at.z+=.10*exp(-k*22.)*sin(k*90.);
  float r=length(p-at.xy*(3.2/(3.2-at.z)));
  if(t>.03&&t<.7&&r<1.75*3.2/(3.2-at.z)*.95){
    float sp=(1.-a)*spin*2.*PI+back*spin*5.;
    vec3 ro=vec3(0,0,3.2),rd=normalize(vec3(p,-3.2));
    float d=length(ro-at)-1.5,hitd=0.;d=max(d,0.);vec2 m=vec2(0);
    mat2 r1=rot(sp),r2=rot(-1.12+back*.7),r3=rot(-.72);
    vec3 q;
    for(int i=0;i<64;i++){
      q=ro+rd*d-at;q.xy=r3*q.xy;q.yz=rot(.34)*q.yz;q.xz=r2*q.xz;q.xy=r1*q.xy;
      m=map(q);if(m.x<.0015){hitd=1.;break;}d+=m.x*.9;if(d>7.)break;
    }
    if(hitd>0.){
      vec2 e=vec2(.0015,0);
      vec3 n=normalize(vec3(map(q+e.xyy).x-map(q-e.xyy).x,map(q+e.yxy).x-map(q-e.yxy).x,map(q+e.yyx).x-map(q-e.yyx).x));
      vec3 g=n;g.xy=g.xy*r1;g.xz=g.xz*r2;g.yz=g.yz*rot(.34);g.xy=g.xy*r3;
      vec3 l=normalize(vec3(-.5,.8,.75)),rr=reflect(rd,g);
      float df=max(dot(g,l),0.),sp1=pow(max(dot(rr,l),0.),m.y<1.5?46.:9.);
      float brush=vn(vec2(q.x*5.,(q.y+q.z)*90.))*.5+vn(q.yx*vec2(40.,6.))*.5;
      vec3 base=m.y<1.5?mix(vec3(.30,.33,.37),vec3(.52,.55,.6),brush):vec3(.20,.105,.055)*(.75+.5*brush);
      // Sky and floor reflected in the steel.
      vec3 env=mix(vec3(.05,.06,.09),vec3(.75,.85,1.),ss(-.25,.75,rr.y+.12*brush));
      vec3 s=base*(.18+.95*df)+(m.y<1.5?env*.42:vec3(0))+sp1*(m.y<1.5?1.3:.12);
      float charge=ss(.1,.3,t)*exp(-max(k,0.)*3.);
      s+=lightning*(pow(1.-max(dot(g,-rd),0.),2.5)*1.4+.12)*charge;
      if(m.y<1.5){float vein=bolt(q.xy*1.4+q.z,vec2(-.6,-.1),vec2(.6,.12),floor(T*20.))+bolt(q.zy*1.4,vec2(-.5,.1),vec2(.5,-.1),floor(T*23.)+7.);s+=lightning*sat(vein)*1.3*charge;}
      c=vec4(s,1.);
    }
  }
  // Bolts strike along the hammer's path, then stand in the wound.
  float b=0.,when=ss(.08,.2,t)*(1.-ss(.3,.52,t));
  vec2 tip=k<0.?at.xy*(3.2/(3.2-at.z)):vec2(0,.04);
  if(when>0.)for(int i=0;i<6;i++){
    if(float(i)>=bolts)break;
    float f=float(i),s=floor(T*16.+f*.37)+f*13.;
    if(k<0.&&h1(s)>.45)continue;
    vec2 from=vec2((h1(s+f)-.5)*2.6*asp,1.15);
    b+=bolt(p,from,tip,s)*(.5+.8*h1(s+2.));
    b+=.4*bolt(p,mix(from,tip,.45),mix(from,tip,.6)+vec2(h1(s+4.)-.5,-.5)*.9,s+3.);
  }
  b=min(b*when,3.);
  float flash=k>0.?exp(-k*26.)*.95:0.;
  // Dust thrown off the hit.
  float add=sat(b*b*.6+b*.16);
  vec3 bc=mix(lightning,vec3(1.),sat(b*.55));
  c=vec4(mix(c.rgb,bc,add),max(c.a,add));
  c=vec4(mix(c.rgb,vec3(1.),flash),max(c.a,flash));
  o=vec4(c.rgb*c.a,c.a);
}"##,
};
