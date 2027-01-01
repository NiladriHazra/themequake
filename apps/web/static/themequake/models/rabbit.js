// how the scanned rabbit is dressed: a soft wild coat, pale underneath, thin on the ears, and a dark wet eye
const coat = `uniform float u_cut;
float eyes(vec2 u){ return length((u-vec2(.867,.584))/vec2(.027,.027)); }
float grow(vec3 r,vec2 u){ float f=1.; f*=mix(1.,.30,ss(.38,.50,r.y)); f*=mix(1.,.45,ss(.45,.85,r.z)); f*=mix(1.,.45,ss(-.45,-.70,r.y)); if(r.z>.4) f*=ss(1.,1.9,eyes(u)); f*=1.-ss(.90,.97,r.z); f*=mix(1.,1.6,ss(-.88,-.95,r.z)); return f; }
vec3 lie(vec3 r){ vec3 d=vec3(0.,-.30,-1.); d=mix(d,vec3(0.,-1.,-.25),ss(-.25,-.5,r.y)); if(r.y>.36&&r.z<.5) d=vec3(0.,1.,-.35); return normalize(d); }
vec3 dye(vec3 c,vec3 r,vec2 u,float f){ float l=dot(c,vec3(.3,.5,.2)); vec3 h=mix(c,vec3(l)*vec3(1.12,.94,.74),.62)*.82; float under=ss(-.22,-.42,r.y)*ss(.26,.10,abs(r.x))*.75; under=max(under,ss(-.60,-.78,r.y)*.35); under=max(under,ss(-.90,-.95,r.z)*ss(-.16,-.24,r.y)*.9); under=max(under,ss(.55,.75,r.z)*ss(.06,-.02,r.y)*.6); h=mix(h,vec3(.72,.66,.58),under); h*=mix(1.,.72,ss(.0,.32,r.y)*step(r.y,.36)*step(r.z,.45)); if(r.z>.4) h=mix(h,vec3(.62,.52,.42),ss(1.9,1.1,eyes(u))*.7); return h; }`;
// what is under the water line is gone
const surface = `if((v_p.y+u_at.y)*5./(5.-v_p.z-u_at.z)<u_cut) discard; { float wet=(v_p.y+u_at.y)*5./(5.-v_p.z-u_at.z)-u_cut; own+=vec3(1.,.86,.52)*(ss(.012,.0,wet)*.9+ss(.07,.0,wet)*.10); } if(v_rest.z>.4){ float l=eyes(v_uv); float in_=ss(1.,.82,l); b.rgb=mix(b.rgb,mix(vec3(.016,.007,.004),vec3(.002),ss(.75,.5,l)),in_); r=mix(r,.05,in_); own+=vec3(1.7)*in_*ss(.22,.09,length((v_uv-vec2(.867,.584))/.027-vec2(-.26,.32))); }`;
export const look = { fur: { long: 0.07, strands: 190, shells: 26, coat }, surface, sheen: 0.3 };
