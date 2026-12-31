// a bead of clear glass that has not made up its mind. it carries its own light, so it reads on any colour. joints: 0 how it is feeling
export default { show: { yaw: 0.5, pitch: 0.25, size: 0.42, bg: "#ff6f4a", j: [0] }, R: 1.35, shape: `
vec2 map(vec3 p){ float t=J(0),R=.60; vec3 q=p; float a=q.y*1.1+t; q.xz=mul(q.xz,a); float d=length(vec2(length(q.xy*vec2(1.,.9))-.55,q.z))-(.27+.07*sin(atan(q.y,q.x)*2.+t)); return vec2(d*.72,1.); }
void skin(float m,vec3 p,inout vec3 n,inout Skin s){ float f=pow(1.-abs(dot(n,normalize(vec3(0.,0.,1.)))),1.); vec3 ir=.5+.5*cos(TAU*(p.y*.55+p.x*.35+n.x*.4+vec3(0.,.33,.67))); s.c=vec3(.9,.97,1.); s.rough=-1.; s.glow=ir*f*.30-vec3(.03); }` };
