// a solid glass prism, three sided, standing on its end. joint 0 is how lit it is inside
export default { show: { yaw: 0.5, pitch: 0.22, size: 0.46, up: -0.03, floor: 0, bg: "#141a3c", j: [2.4] }, R: 1.25, shape: `
vec2 map(vec3 p){ vec2 q=p.xy; q.y+=.1; const float k=1.7320508; float r=.72; q.x=abs(q.x)-r; q.y=q.y+r/k; if(q.x+k*q.y>0.) q=vec2(q.x-k*q.y,-k*q.x-q.y)/2.; q.x-=clamp(q.x,-2.*r,0.); float t=-length(q)*sign(q.y); vec2 w=vec2(t,abs(p.z)-.34)+.05; return vec2(min(max(w.x,w.y),0.)+length(max(w,0.))-.05,1.); }
void skin(float m,vec3 p,inout vec3 n,inout Skin s){ s.c=vec3(.88,.95,1.); s.rough=-1.; float e=ss(.5,.0,abs(p.y+.1)); s.glow=J(0)*(.5+.5*cos(TAU*(p.x*.75+vec3(0.,.33,.67))))*e*.35; }` };
