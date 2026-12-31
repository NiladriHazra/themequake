// a black hole and the light it has not swallowed yet. joints: 0 how fast it turns
const paint = `
void main(){ vec2 q=toU(v_uv*u_size)*1.0; float px=2.5/u_size.y; vec3 ro=vec3(0.,.78+u_pitch,4.6),f=normalize(-ro),r=normalize(cross(f,vec3(.28,1.,0.))),u=cross(r,f); vec3 d=normalize(f*2.35+r*q.x+u*q.y),p=ro; vec3 c=vec3(0.); float a=0.; vec3 h=cross(p,d); float h2=dot(h,h); bool in1=false; float jt=hash(v_uv*913.);
  p+=d*(2.4+.05*jt); for(int i=0;i<150;i++){ float R=length(p); if(R<.31){ in1=true; break; } if(R>3.6&&dot(p,d)>0.) break; float st=.045*max(R*.7,.5); vec3 o=p; d=normalize(d-p*h2*.47/pow(R,5.)*st); p+=d*st;
    if(o.y*p.y<0.){ vec3 g=mix(o,p,o.y/(o.y-p.y)); float b=length(g.xz); if(b>.72&&b<2.05){ float an=atan(g.z,g.x)+u_yaw,w=an-2.6/pow(b,1.5)*u_sec*1.4; float n=fbm(vec2(w*2.2,b*8.))*.6+fbm(vec2(w*1.0+8.,b*24.))*.5; n=mix(n,.55,ss(2.6,3.14,abs(mod(w+PI,TAU)-PI))); float e=ss(.72,.80,b)*pow(ss(2.05,.85,b),1.4); float dop=1.+.65*dot(normalize(vec3(-g.z,0.,g.x)),-d); float k=e*(.25+1.6*n*n)*dop*dop; vec3 t=mix(vec3(1.,.24,.05),vec3(1.,.80,.46),sat(k*.85)); t=mix(t,vec3(1.,.97,.92),ss(.9,1.9,k)); float op=sat(k*1.1); c+=(1.-a)*t*k*1.55; a+=(1.-a)*op*.85; } } }
  float rr=length(q); if(in1){ a=1.; } else { float gl=exp(-max(rr-.42,0.)*2.6)*.22; c+=vec3(1.,.42,.14)*gl*(1.-a); a=max(a,gl*.5); }
  c=c/(1.+.28*c); c=pow(c,vec3(.92)); o=vec4(c*1.0,a); }`;
export default { show: { bg: "#140f1f", yaw: 0, pitch: 0 }, paint };
