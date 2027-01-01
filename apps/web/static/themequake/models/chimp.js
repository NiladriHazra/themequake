// how the scanned chimp is dressed: a long dark coat, bare face, ears, palms and soles, wet eyes that can close
const coat = `uniform float u_lid;
float spot(vec2 u,vec2 c,vec2 r){ return length((u-c)/r); }
float grow(vec3 r,vec2 u){ float f=1.;
  f*=ss(.03,.19,r.y+step(abs(r.x),.40)*9.); f*=ss(-.95,-.84,r.y);
  if(r.y>.62&&abs(r.x-.02)<.24){ float face=min(spot(u,vec2(.827,.742),vec2(.088,.088)),spot(u,vec2(.775,.738),vec2(.050,.062))); float ears=min(spot(u,vec2(.828,.627),vec2(.036,.036)),spot(u,vec2(.825,.853),vec2(.036,.036))); f*=ss(.95,1.5,face)*ss(.9,1.4,ears); f*=mix(.55,1.,ss(1.4,3.,face)); }
  f*=mix(1.,.55,ss(.05,.14,r.z)*step(r.y,.6)*step(-.1,r.y)*step(abs(r.x),.2)); return f; }
vec3 lie(vec3 r){ vec3 d=vec3(sign(r.x)*.12,-1.,-.10); if(r.y>.70&&abs(r.x)<.24) d=mix(d,vec3((r.x-.02)*3.,-.25,-1.),ss(.72,.82,r.y)); return normalize(d); }
vec3 dye(vec3 c,vec3 r,vec2 u,float f){ float l=dot(c,vec3(.3,.5,.2)); vec3 h=mix(vec3(.020,.014,.012),vec3(.072,.042,.027),sat(l*5.)); return mix(c,h,sat(f*3.)); }`;
// the eyes: dark amber and wet, with lids that come down over them
const surface = `for(int i=0;i<2;i++){ vec2 d=(v_uv-vec2(.8585,i==0?.7125:.7745))/vec2(.0125,.0165); float l=length(d); if(l<1.25&&v_rest.y>.7){ float in_=ss(1.05,.85,l); float iris=ss(.80,.62,l),pupil=ss(.46,.34,l); vec3 eye=mix(vec3(.030,.018,.013),mix(vec3(.085,.034,.012),vec3(.003),pupil),iris);
  b.rgb=mix(b.rgb,eye,in_); r=mix(r,.06,in_); own+=vec3(1.2)*in_*ss(.21,.08,length(d-vec2(.34,.20))); float lid=ss(-.12,.12,d.x-mix(1.3,-1.1,u_lid))*ss(1.25,1.05,l); vec3 skin=mix(vec3(.40,.235,.145),vec3(.22,.115,.075),ss(.2,1.1,l)); skin*=1.-.75*ss(.20,.04,abs(d.x-max(mix(1.3,-1.1,u_lid),-.62-.25*(1.-d.y*d.y)))); b.rgb=mix(b.rgb,skin,lid); r=mix(r,.6,lid); own*=1.-lid; } }`;
export const look = { fur: { long: 0.085, strands: 230, shells: 28, coat }, surface, R: 1.72, sheen: 0.25, expo: 1.3, mats: [{ bump: 0.8 }] };
