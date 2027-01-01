import { BOLT, hex, painted } from "../core/gl.js";
import { define } from "../core/show.js";

// a storm seen from above the page. the cloud is thick enough to have a lit side and a dark side, and the flash comes from inside it
const body = `uniform vec3 u_cloud,u_bolt; uniform float u_storm,u_far;
float mass(vec2 p){ vec2 w=vec2(fbm4(p*1.1+vec2(T*.10,3.)),fbm4(p*1.1+vec2(8.,-T*.08))); float a=fbm(p*1.25+w*.75+vec2(T*.14,0.)); float b=0.,k=.5; vec2 q=p*2.1+w*.9+vec2(T*.10,0.); for(int i=0;i<4;i++){ b+=k*(1.-abs(2.*vn(q)-1.)); q=turn(.6,q)*2.05+3.; k*=.5; } return mix(a,b*.95,.42); }
float strike(float a){ return step(a,t)*exp(-(t-a)*20.); }
void main(){ vec2 p=start(); vec2 e=vec2(asp,1.)-abs(p); float side=min(e.x,e.y)/min(asp,1.); float m=mass(p); float in1=ss(0.,.42,t)*1.75-.35,out1=ss(.56,.99,t)*1.9-.35; float a=ss(-.22,.20,in1-side*.85+(m-.5)*1.7); float away=ss(-.24,.24,out1-length(p-O)/u_far*1.05+(m-.5)*1.5); float cov=a*(1.-away); 
  float fl=max(max(strike(.470),strike(.505)*.55),strike(.575)*1.); float ch=ss(.46,.475,t); vec2 under=p+(vec2(m)-.5)*.05*cov; vec3 page=mix(Was(under),Next(under),ch); 
  // light from the upper left: compare the cloud here with the cloud a step towards it
  float m2=mass(p+vec2(-.075,.11)); float lit=sat(.46+(m-m2)*2.7); float deep=ss(.28,.72,m); vec3 dark=u_cloud*.16,mid=u_cloud*.62,hi=mix(u_cloud*1.25,vec3(.95,.96,1.),.45); vec3 c=mix(dark,mid,ss(.10,.62,lit)); c=mix(c,hi,ss(.58,1.,lit)*.78); c*=.62+.50*deep; 
  // the flash lights the cloud from behind, brightest where it is thin
  vec2 s0=vec2(-.18*asp,.30),s1=vec2(.34*asp,-.10); vec2 s=t<.56?s0:s1; float near=exp(-dot(p-s,p-s)*1.25); c+=u_bolt*fl*near*(1.35-deep*.85)*1.35*u_storm; c+=u_bolt*fl*.16; 
  float thin=ss(.42,.30,m)*cov; vec3 col=mix(page*(1.-.42*ss(0.,.34,t)*ss(1.,.62,t)),c,sat(cov*(1.25-.55*thin*fl))); col+=page*fl*.55*(1.-cov*.6); 
  float b=0.; if(fl>.02){ vec2 A=s+vec2(.02,.95),B=s+vec2(.20,-.95); b=bolt(p,A,B,t<.56?3.:7.)+.55*bolt(p,mix(A,B,.42)+vec2(.02,0.),s+vec2(-.55,-.72),5.); } col+=u_bolt*b*fl*1.5*u_storm; 
  // rain in the thick of it
  vec2 rq=vec2(p.x*34.+p.y*5.,p.y*2.1+T*7.5); float rn=step(.80,hash(floor(rq)))*ss(.48,.5,fract(rq.x)+0.)*ss(.56,.52,fract(rq.x))*ss(0.,.5,fract(rq.y)); col+=vec3(.75,.82,.95)*rn*.13*cov*ss(.25,.45,t); col=mix(col,mix(Was(p),Next(p),step(.5,t)),1.-ss(0.,.04,t)*ss(1.,.97,t)); o=vec4(col,1.); }`;

export default define({
  id: "thunderhead",
  name: "Thunderhead",
  line: "Clouds close over the page, and one flash of lightning shows the other theme.",
  seconds: 2.7,
  controls: {
    cloud: { label: "Cloud", type: "color", value: "#5d6a86" },
    bolt: { label: "Lightning", type: "color", value: "#cfd8ff" },
    storm: { label: "Storm", min: 0.3, max: 1.6, step: 0.05, value: 1 },
  },
  make: (gl) => painted(gl, BOLT + body),
  scene: ({ tools, full, opts, reach, h }) => (t, sec, base) => {
    tools({ ...base, u_cloud: hex(opts.cloud), u_bolt: hex(opts.bolt), u_storm: opts.storm, u_far: (reach / h) * 2 + 0.12 });
    full.draw();
    return { bloom: 0.35 };
  },
});
