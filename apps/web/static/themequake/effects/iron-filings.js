import { painted } from "../core/gl.js";
import { define } from "../core/show.js";

// every filing is a needle with one patch of the page on it. a magnet goes round under the page and they all turn to follow
const body = `uniform float u_cell,u_shine,u_pull,u_far;
float io(float k){ k=sat(k); return k*k*k*(k*(k*6.-15.)+10.); }
vec2 field(vec2 p){ float a=mix(-.6,PI*1.5,ss(.0,1.,t)); vec2 m=vec2(cos(a)*asp*.46,sin(a)*.42); vec2 ax=vec2(cos(a*1.6),sin(a*1.6))*.30; vec2 n=p-m-ax,s=p-m+ax; return n/pow(dot(n,n)+.012,1.5)-s/pow(dot(s,s)+.012,1.5); }
void main(){ vec2 p=start(); float px=2./u_size.y; float r=length(p-O)/u_far; float k=io((t-.02-r*.16)/.24)*io((1.-t-.02-r*.12)/.24); vec3 pa=Was(p),pb=Next(p); float chp=step(.5,t); vec3 page=mix(pa,pb,chp);
  float g=u_cell; vec3 tray=mix(vec3(.90,.89,.86),vec3(.055,.058,.066),D>.5?ss(.40,.62,t):1.-ss(.40,.62,t)); vec3 c=tray; float shade=0.; vec3 top=vec3(0.); float cov=0.,z=-1.;
  // needles are longer than their cell, so the neighbours are looked at too
  vec2 id0=floor(p/g); for(int y=-1;y<=1;y++) for(int x=-1;x<=1;x++){ vec2 id=id0+vec2(x,y); vec2 h=hash2(id+4.); vec2 m=(id+.5+(h-.5)*.55)*g; vec2 F=field(m); float s=length(F); float hv=hash(id+9.); vec2 dir=F/max(s,1e-4); float wild=(hv-.5)*.55; dir=turn(wild*exp(-s*.05),dir);
    float crowd=sat(s*.05*u_pull); vec2 d=p-m; float al=dot(d,dir),ac=dot(d,vec2(-dir.y,dir.x)); float len=g*(.72+.62*crowd+.25*hv),wd=g*(.15+.05*h.x); float dd=max(abs(ac)-wd*(1.-pow(abs(al)/len,2.)*.75),abs(al)-len); 
    vec2 sd=d-vec2(.16,-.26)*g; float sl=dot(sd,dir),sc=dot(sd,vec2(-dir.y,dir.x)); shade=max(shade,ss(g*.16,-g*.05,max(abs(sc)-wd,abs(sl)-len)));
    float on=ss(px,-px,dd); if(on>0.&&hv>z){ vec3 a=textureLod(u_old,clamp(toP(m)/u_size,.002,.998),3.).rgb,b=textureLod(u_new,clamp(toP(m)/u_size,.002,.998),3.).rgb; float ch=ss(0.,.10,t-.40-.14*hv); vec3 q=mix(a,b,ch); float l=dot(q,vec3(.3,.59,.11)),lt=dot(tray,vec3(.33)); 
      float same=1.-sat(abs(l-lt)*2.4); vec3 steel=mix(vec3(.30,.31,.34),vec3(.50,.52,.56),hv); q=mix(q,steel,same*.80); float up=ac/max(wd,1e-4); q*=.72+.40*dot(vec2(-dir.y,dir.x)*up,normalize(vec2(-.5,.85))); float gl=pow(sat(1.-abs(up-.25)),3.)*pow(abs(dot(dir,normalize(vec2(.85,.5)))),9.); q+=vec3(1.,.99,.96)*gl*.85*u_shine; top=mix(top,q,on); cov=max(cov,on); z=mix(z,hv,step(.5,on)); } }
  c*=1.-.42*shade; c=mix(c,top,cov); float grain=hash(floor(p/g)+2.); c=mix(page,c,ss(grain*.6,grain*.6+.4,k)); o=vec4(c,1.); }`;

export default define({
  id: "iron-filings",
  name: "Iron Filings",
  line: "The page turns to filings that swing along a magnet’s field and settle again.",
  seconds: 2.5,
  controls: {
    size: { label: "Filing", min: 0.5, max: 2, step: 0.05, value: 1 },
    shine: { label: "Shine", min: 0, max: 2, step: 0.05, value: 1 },
    pull: { label: "Pull", min: 0.2, max: 2, step: 0.05, value: 1 },
  },
  make: (gl) => painted(gl, body),
  scene: ({ tools, full, opts, reach, h }) => (t, sec, base) => {
    tools({ ...base, u_cell: 0.03 * opts.size, u_shine: opts.shine, u_pull: opts.pull, u_far: (reach / h) * 2 + 0.12 });
    full.draw();
  },
});
