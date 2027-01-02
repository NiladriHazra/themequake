// how the scanned bat is dressed: a thick brown coat on the body and head with a warm ruff. wings, ears, nose and feet stay bare
const coat = `
float grow(vec3 r,vec2 u){ float z=abs(r.z),f=ss(.150,.085,z)*ss(-.35,-.27,r.y); f*=mix(1.,ss(.245,.205,r.y),ss(.035,.06,z)); f*=mix(1.,.5,ss(.05,.10,r.x)*ss(.08,.12,r.y)); f*=ss(.158,.125,r.x); return f*mix(1.,1.35,ss(.09,.0,abs(r.y-.06))); }
vec3 lie(vec3 r){ vec3 d=vec3(-.25,-1.,sign(r.z)*.18); if(r.y>.10) d=mix(d,vec3(-1.,.25,sign(r.z)*.25),ss(.10,.16,r.y)); return normalize(d); }
vec3 dye(vec3 c,vec3 r,vec2 u,float f){ vec3 h=mix(vec3(.060,.033,.020),vec3(.25,.125,.055),ss(.11,.0,abs(r.y-.065))*.85); h=mix(h,vec3(.17,.105,.065),ss(-.04,.04,r.x)*ss(.06,-.02,r.y)*.6); return mix(c*.75,h,sat(f*3.)); }`;
export const look = { fur: { long: 0.045, strands: 360, shells: 22, coat }, expo: 1.3, sheen: 0.2 };
