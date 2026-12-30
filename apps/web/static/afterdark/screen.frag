precision highp float;
uniform sampler2D tile;
uniform vec2 res,origin;
uniform float phase,clock,kind;
uniform vec3 paper;
float n(vec2 p){return texture2D(tile,(p+.5)/256.).r-.5;}
float fb(vec2 p){float f=0.,s=.52;for(int i=0;i<5;i++){f+=s*n(p);p=mat2(1.73,1.,-1.,1.73)*p+11.7;s*=.53;}return f;}
void main(){
 vec2 uv=gl_FragCoord.xy/res;float aspect=res.x/res.y;
 vec2 p=(uv-origin)*vec2(aspect,1.);float r=length(p);float t=phase;
 vec3 red=vec3(.99,.23,.09), col=paper;float d=0.;float grain=n(gl_FragCoord.xy);
 if(kind<.5){
  vec2 q=p*3.1;float a=clock*.55;
  vec2 w=vec2(fb(q+a),fb(q+3.7-a));
  vec2 v=vec2(fb(q+4.*w+vec2(0.,a)),fb(q+4.*w+12.));
  float veins=fb(q+v*3.2+w*2.);
  float reach=length(max(origin,1.-origin)*vec2(aspect,1.));
  vec2 radial=p/max(.001,r);
  float branch=fb(radial*5.+w*2.1+v*.62+q*.22);
  float bleed=.55*veins+.51*v.x+.32*w.y+.87*branch;
  d=r/reach-t*1.83+.37+clamp(bleed,-.36,.40)*min(1.,r*8.)+.014*grain;
  col=mix(paper,vec3(.36),smoothstep(-.24,.03,d)*(.32+veins));
 }else if(kind<2.5){
  float ang=atan(p.y,p.x); float corona=fb(vec2(cos(ang),sin(ang))*24.+r-clock);
  d=r-t*(length(vec2(aspect,1.))*.5+.33)+.17;
  float halo=exp(-abs(d)*21.)*(.65+corona);
  col=mix(col,red,halo);col+=vec3(1.,.72,.32)*exp(-abs(d)*210.);
  gl_FragColor=vec4(col,max(1.-smoothstep(-.002,.002,d),halo*1.6));return;
 }else if(kind<4.5 && kind>3.5){
  float angle=atan(p.y,p.x)+4.5*clock+4.*r;
  float ring=log(r+.02)*3.-clock*3.;
  float check=sign(sin(angle*8.)*sin(ring*3.));
  d=r/length(vec2(aspect,1.))+.065*sin(8.*angle)+.045*check-.8*t+.135;
  if(check>0.) col=mix(paper,1.-paper,smoothstep(-.21,.0,d));
 }else{
  float x=uv.x*6.+clock*4.;float h=sin(x+1.7*sin(uv.y*6.+clock*5.));
  float foam=fb(uv*vec2(10.,8.)+h-clock*3.);
  d=uv.y+(.15*h+.13*foam+.063*sin(x*2.5))* (kind>4.5?.48:1.)-t*1.8+.4;
  if(kind<4.5){float line=sin((d+foam*.07)*110.);col=mix(col,1.-col,smoothstep(.4,1.,line)*smoothstep(-.27,0.,d));if(d>-.026) col=red;}
 }
 gl_FragColor=vec4(col,1.-smoothstep(-.002,.002,d));
}
