import { hex, painted, ss } from "../core/gl.js";
import { define } from "../core/show.js";
import { quake } from "../core/trail.js";

// light speed. every letter is pulled out into a line of light from one point, the lines become the stars, and the stars shrink back into the letters of the other page.
// the dark between the two is the same space both ways, so a light page never washes out
const body = `uniform vec3 u_blue; uniform float u_stars,u_long,u_twist,u_zoom,u_pull,u_near,u_fast,u_run,u_back,u_open,u_come;
vec3 warm(vec3 c){ return pow(max(c,0.),vec3(2.2)); }
// the paper without the print: the lightest of a light page, the darkest of a dark one
vec3 paper(){ vec3 m=textureLod(u_old,vec2(.5),12.).rgb,best=m; float up=dot(m,vec3(.33))>.45?1.:-1.; for(int i=0;i<6;i++){ vec3 c=textureLod(u_old,vec2(.12+.15*float(i),fract(.13+.37*float(i))*.8+.1),3.).rgb; if(dot(c-best,vec3(1.))*up>0.) best=c; } return best; }
vec3 PA;
// how much of this spot is print
float ink(vec2 q,float lod){ vec2 uv=toP(q)/u_size,e=min(uv,1.-uv); if(min(e.x,e.y)<0.) return 0.; return ss(.07,.42,length(textureLod(u_old,uv,lod).rgb-PA)); }
// the same for the page that arrives
vec3 paper2(){ vec3 m=textureLod(u_new,vec2(.5),12.).rgb,best=m; float up=dot(m,vec3(.33))>.45?1.:-1.; for(int i=0;i<6;i++){ vec3 c=textureLod(u_new,vec2(.12+.15*float(i),fract(.13+.37*float(i))*.8+.1),3.).rgb; if(dot(c-best,vec3(1.))*up>0.) best=c; } return best; }
vec3 PB;
float ink2(vec2 q,float lod){ vec2 uv=toP(q)/u_size,e=min(uv,1.-uv); if(min(e.x,e.y)<0.) return 0.; return ss(.07,.42,length(textureLod(u_new,uv,lod).rgb-PB)); }
void main(){ vec2 p=start(),d=p-O; float r=length(d); vec2 n=d/max(r,1e-4); float j=fract(52.9829189*fract(dot(gl_FragCoord.xy+T*5.,vec2(.06711056,.00583715)))); PA=paper();
  float far=length(vec2(asp+abs(O.x),1.+abs(O.y)));
  // space opens from the point you are flying at
  float an=atan(d.y,d.x)/TAU+.5; float f9=vn(n*52.+3.); float open=ss(-.10,.10,ss(.12,.40,t)*1.62-.31-r/far+(f9-.5)*.42*ss(.0,.25,t)); vec3 deep=vec3(.0016,.0022,.0085)*(1.+2.*exp(-r*1.4)); 
  // fine threads, every one a straight line from the point
  float f1=vn(n*38.),f2=vn(n*130.+7.),f3=vn(n*310.-3.); float thread=.18+2.6*pow(f2,2.5)+1.6*pow(f3,4.);
  // the old page, pulled out along those lines. near the start it is the page with a tail, later only the tails
  float z=log(max(r,.01)),a=0.,w=0.,ray=0.; vec3 tone=vec3(0.); float turn_=u_twist*.05*u_pull;
  for(int i=0;i<30;i++){ float k=(float(i)+j)/30.; vec2 q=O+rot(k*turn_)*d*exp(-k*u_pull)/u_zoom; float g=exp(-k*1.5); float m=ink(q,u_pull*.35); a+=m*g; w+=g; if(m>.01&&i%3==0) tone+=Was(q)*m; ray+=m; } a/=w; ray/=30.;
  vec3 own=ray>0.?tone/max(dot(tone,vec3(.33)),.02)*.33:vec3(.33); own=mix(vec3(1.),own*3.,.55);
  // a tail is thinner than the letter it comes from, but brighter
  float tail=1.-exp(-a*mix(2.2,7.,ss(.2,1.4,u_pull))); 
  float hue=vn(n*23.+40.); vec3 star=mix(vec3(.42,.34,1.),u_blue,ss(.18,.5,hue)); star=mix(star,vec3(.72,.95,1.),ss(.60,.85,hue)*.8); float h2=vn(n*71.+13.); star=mix(star,vec3(1.,.72,.42),ss(.74,.88,h2)*.85); star=mix(star,vec3(1.,.50,.66),ss(.24,.12,h2)*.7); star=warm(star);
  float split=ss(.25,1.5,u_pull); float line=mix(1.,thread,split);
  vec3 lit=star*own*tail*line*(1.1+.5*split)+vec3(1.)*pow(max(tail*line-.9,0.),2.)*.5;
  float gone=1.-ss(.34,.54,t); vec3 col=mix(warm(PA),deep,open);
  // on paper the tails are ink. in space they are light
  vec2 q0=O+d/u_zoom; vec3 plain=warm(Was(q0)); vec3 inkc=dot(PA,vec3(.33))>.45?vec3(.012,.012,.016):vec3(.80,.79,.74); vec3 onPaper=mix(plain,mix(warm(PA),inkc,sat(tail*mix(1.,thread*.9,split))),ss(.02,.30,u_pull)); 
  vec3 inSpace=deep+lit*u_stars*gone*mix(1.,ss(.03,.55,r),split); col=mix(onPaper,inSpace,open);
  // the stars you fly through, in four depths: the far ones are fine, dim and slow, the near ones long, bright and fast
  vec3 rush=vec3(0.); for(int i=0;i<4;i++){ float l=float(i),N=260.-62.*l,g=an*N,id=floor(g); vec3 h=hash3(id*1.37+l*41.3),v=hash3(id*2.91+l*17.7+3.); float spd=(.035+.030*l)*(.6+.9*v.x),x=fract(h.x+u_run*spd),c=mix(-3.4,1.25,x),len=(.10+.55*h.z*h.z+.22*l)*(.15+1.25*u_fast)*u_long; 
    float u=(c-z)/len; if(u<0.||u>1.||v.y>.62+.08*l) continue; float off=abs(fract(g)-.5-(h.y-.5)*.5)/N*TAU*r,wd=(.0011+.0009*l+.0022*v.z*v.z*l*.5)*(.35+r*1.1); float k=ss(wd,wd*.25,off)*pow(1.-u,1.3)*ss(0.,.05,u)*ss(-3.2,-1.6,c);
    vec3 tint=v.z<.60?mix(star,vec3(.82,.92,1.),.55):v.z<.78?u_blue:v.z<.90?vec3(1.,.74,.46):vec3(1.,.56,.70); rush+=warm(tint)*k*(.35+.55*l)*(.5+1.6*h.y*h.y); }
  col+=rush*u_fast*u_stars*open*1.5; 
  // the page that arrives was in the stars all along. the lines shrink back, each into the letter it belongs to, and its paper opens from the same point
  if(u_near>0.){ PB=paper2(); float a2=0.,w2=0.,ray2=0.; vec3 tone2=vec3(0.); for(int i=0;i<26;i++){ float k=(float(i)+j)/26.; vec2 q=O+rot(-k*u_twist*.05*u_back)*d*exp(-k*u_back)/u_near; float g=exp(-k*1.5),m=ink2(q,u_back*.35); a2+=m*g; w2+=g; if(m>.01&&i%3==0) tone2+=Next(q)*m; ray2+=m; } a2/=w2; ray2/=26.;
    vec3 own2=ray2>0.?tone2/max(dot(tone2,vec3(.33)),.02)*.33:vec3(.33); own2=mix(vec3(1.),own2*3.,.55); float split2=ss(.03,.75,u_back),tail2=1.-exp(-a2*mix(2.2,7.,split2)),line2=mix(1.,thread,split2);
    vec3 ground=warm(PB); bool pale=dot(PB,vec3(.33))>.45; vec3 lit2=mix(star,vec3(1.),.35*(1.-split2))*own2*tail2*line2*(1.1+1.5*split2)*u_stars*mix(1.,ss(.03,.55,r),split2);
    float wide=ss(-.16,.16,u_open*1.34-.17-r/far+(f9-.5)*.34*split2); vec2 q0=O+d/u_near; // the tails stay light, and only the letter itself is print
    vec3 inkb=pale?vec3(.012,.012,.016):vec3(.80,.79,.74),glowb=pale?mix(star*.55,star*star*.5,.5):star*1.15; vec3 print=mix(ground,mix(inkb,glowb,ss(.0,.22,u_back)),sat(tail2*mix(1.,thread*ss(.03,.5,r),split2)*(pale?.85:1.))); print=mix(print,warm(Next(q0)),ink2(q0,0.)*ss(1.1,.12,u_back));
    print=mix(warm(Next(q0)),print,ss(.004,.14,u_back)); col=mix(col+lit2*u_come*.42,print,wide); col+=star*exp(-pow((u_open*1.34-.17-r/far)/.10,2.))*thread*.20*split2*(pale?.4:1.)*u_come; }
  col+=mix(u_blue,vec3(1.),.6)*u_fast*(.0016/(r*r*7.+.0035)+.05*exp(-r*5.))*ss(.18,.34,t)*ss(.62,.42,t);
  vec3 o3=pow(max(col,0.),vec3(1./2.2)); o=vec4(mix(o3,t<.5?Was(p):Next(p),t<.5?ss(.025,0.,t):ss(.985,1.,t)),1.); }`;

const sat = (x) => Math.min(1, Math.max(0, x));
// the old page: a breath back, then the kick. the new one: the same thing the other way round, with a long settle
const pull = (t) => 3.1 * sat((t - 0.07) / 0.37) ** 2.3;
const zoom = (t) => Math.exp(1.35 * sat((t - 0.07) / 0.45) ** 2.2 - 0.045 * Math.sin(sat(t / 0.16) * Math.PI) ** 2);
const near = (t) => (t < 0.36 ? 0 : 1 - 0.42 * (1 - sat((t - 0.36) / 0.62)) ** 2.6);
// how far its letters are still pulled out
const back = (t) => 3 * (1 - sat((t - 0.4) / 0.56)) ** 2.4;
const fast = (t) => { const a = sat((t - 0.1) / 0.3), b = sat((t - 0.44) / 0.46); return a * a * (3 - 2 * a) * (1 - b * b * (3 - 2 * b)); };

export default define({
  id: "hyperjump",
  name: "Hyperjump",
  line: "Punch it. Every letter stretches into a line of starlight, and the stars shrink back into the other page.",
  seconds: 2.8,
  ends: 1,
  controls: {
    blue: { label: "Light", type: "color", value: "#8fb4ff" },
    stars: { label: "Brightness", min: 0, max: 2.5, step: 0.05, value: 1 },
    long: { label: "Stretch", min: 0.2, max: 2, step: 0.05, value: 1 },
    twist: { label: "Twist", min: -3, max: 3, step: 0.1, value: 1 },
    shake: { label: "Shake", min: 0, max: 2, step: 0.05, value: 1 },
  },
  make: (gl) => painted(gl, body),
  scene({ tools, full, opts, w, h, ox, oy }) {
    return (t, sec, base) => {
      const f = fast(t);
      // it starts where you pressed, and swings round until you fly straight ahead
      const e = ss(0.02, 0.3, t), u_o = [ox + (w / 2 - ox) * e, oy + (h / 2 - oy) * e];
      tools({ ...base, u_o, u_blue: hex(opts.blue), u_stars: opts.stars, u_long: opts.long, u_twist: opts.twist, u_zoom: zoom(t), u_pull: pull(t) * opts.long, u_near: near(t), u_back: back(t) * opts.long, u_open: ss(0.46, 0.84, t), u_come: ss(0.36, 0.52, t), u_fast: f, u_run: 9 * t + 7 * t * t });
      full.draw();
      return { bloom: 0.45 * f, split: 0.005 * f ** 3, shake: quake(sec, 0.003 * f ** 3 * opts.shake) };
    };
  },
});
