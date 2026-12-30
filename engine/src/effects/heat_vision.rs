use super::{Control, Effect, Mesh};

pub const EFFECT: Effect = Effect {
    id: "heat-vision",
    name: "Heat Vision",
    line: "Two beams, straight from your eyes. The page burns where you look.",
    duration: 2500,
    mesh: Mesh::None,
    controls: &[
        Control::Color { key: "beam", label: "Beam", value: "#ff1e12" },
        Control::Color { key: "ember", label: "Embers", value: "#ff8a2b" },
        Control::Range { key: "width", label: "Beam width", min: 0.3, max: 2.5, step: 0.1, value: 1.0 },
        Control::Range { key: "burn", label: "Burn rate", min: 0.5, max: 2.0, step: 0.05, value: 1.0 },
        Control::Range { key: "haze", label: "Heat haze", min: 0.0, max: 2.0, step: 0.05, value: 1.0 },
    ],
    back: r##"
float asp;
vec2 look(float s){
  float y=mix(.72,-.72,s);
  return vec2(sin(s*PI*3.2-.9)*asp*.74,y+.1*sin(s*21.));
}
void main(){
  vec2 p=page();asp=R.x/R.y;
  float s=sat((t-.09)/.62),fire=ss(.06,.09,t)*(1.-ss(.7,.74,t));
  vec2 spot=look(s);
  // How long ago did the beam pass, and how far has the burn eaten since?
  float f=-9.,heat=0.;
  for(int i=0;i<46;i++){
    float k=float(i)/45.;if(k>s+.011)break;k=min(k,s);
    float age=(s-k)+max(t-.71,0.)*2.4;
    float d=length((p-look(k)));
    f=max(f,(.018+age*.62*burn+age*age*1.9*burn)*step(.0001,s)-d);
    heat+=exp(-d*7.-age*7.)*.16;
  }
  float ns=fbm(p*5.+3.)*.62+fbm(p*17.)*.38;
  f+=(ns-.52)*.24*ss(.0,.03,s);
  heat=min(heat*fire,1.2);
  vec2 wob=vec2(vn(p*11.+vec2(0,-T*7.)),vn(p*11.+vec2(5.,-T*8.)))-.5;
  vec2 q=p+wob*.03*haze*heat;
  vec3 a=was(q);
  // Paper browns, chars, glows, then it is gone.
  float edge=-f;
  a=mix(a,a*vec3(.62,.36,.18),ss(.2,.0,edge)*.9*step(.0001,s));
  a=mix(a,vec3(.018,.011,.009),ss(.075,.012,edge)*step(.0001,s));
  float crack=ss(.62,.8,vn(p*42.)*.6+vn(p*19.)*.55)*ss(.09,.01,edge)*step(0.,edge);
  float hot=exp(-abs(edge)*62.)*step(.0001,s);
  a+=ember*crack*.9*(.6+.4*sin(T*13.+ns*30.));
  vec3 b=next(p);
  b*=1.-.5*exp(-max(f,0.)*17.)*(1.-ss(.85,1.,t));
  vec3 c=mix(a,b,ss(-.004,.006,f));
  vec3 glow=mix(beam,ember,ss(0.,.35,hot));glow=mix(glow,vec3(1.,.93,.7),ss(.55,1.,hot));
  c=mix(c,glow*1.25,sat(hot*1.15)*(1.-ss(.93,1.,t)));
  c+=ember*exp(-abs(edge)*9.)*.24*step(.0001,s)*(1.-ss(.8,1.,t));
  // Sparks thrown from the cut.
  if(fire>0.){
    for(int i=0;i<22;i++){
      float n=float(i),life=fract(T*(1.2+h1(n))+h1(n+9.)),born=max(s-life*.05,0.);
      vec2 v=(vec2(h1(n+floor(T*1.3)),h1(n+31.+floor(T*1.7)))-vec2(.5,.25))*vec2(1.9,1.6);
      vec2 x=look(born)+v*life-vec2(0,1.4*life*life);
      vec2 dv=normalize(v-vec2(0,2.8*life));vec2 r=p-x;
      float d=length(vec2(dot(r,dv)*.22,dot(r,vec2(-dv.y,dv.x))));
      c+=mix(ember,vec3(1.,.9,.6),1.-life)*sat(.0022/(d*d*60.+.0009)*.25)*(1.-life)*fire;
    }
    // The beams. Wide at your eyes, needle-thin at the page.
    for(int i=0;i<2;i++){
      float sd=float(i)*2.-1.;vec2 e=vec2(sd*(asp*.22+.12),-1.25),d=spot-e;float L=length(d);d/=L;
      vec2 r=p-e;float x=dot(r,d),y=abs(dot(r,vec2(-d.y,d.x)));
      float w=mix(.085,.011,sat(x/L))*width*(1.+.13*sin(x*34.-T*70.));
      float in_=ss(L+.012,L-.012,x);
      float core=ss(w*.45,w*.12,y)*in_,halo=exp(-y/w*1.25)*in_;
      c=mix(c,beam,sat(halo*.95)*fire);c=mix(c,mix(beam,vec3(1.,.95,.85),.86),core*fire);
      c+=beam*exp(-y*6.)*in_*.16*fire;
    }
    float r=length(p-spot);
    c+=(vec3(1.,.86,.62)*exp(-r*r*900.)*1.6+beam*.05/(r+.05)+ember*.02/(r+.03))*fire;
    // Your pupils light the lower edge.
    c+=beam*exp(-length((p-vec2(0,-1.35))*vec2(.8/asp*1.6,1.))*2.3)*.55*ss(0.,.08,t)*(1.-ss(.68,.76,t));
  }
  // Smoke.
  float sm=fbm(vec2(p.x*2.2+wob.x*.2,p.y*1.5-T*1.1)+fbm(p*2.+T*.2))*exp(-abs(edge)*3.5)*ss(.1,.3,t)*(1.-ss(.75,.97,t));
  c=mix(c,vec3(.32,.29,.28),sat(sm*.55-.08));
  c=mix(c,was(p),1.-ss(0.,.05,t));
  o=vec4(mix(c,next(p),ss(.94,1.,t)),1.);
}"##,
    skin: "",
    front: "",
};
