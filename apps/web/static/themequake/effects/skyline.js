import { hex, painted } from "../core/gl.js";
import { define } from "../core/show.js";

// four rows of buildings, the near ones darkest. they come up like a pop up book, the lights go on, and they fold away again
const body = `uniform vec3 u_sky,u_night,u_lamp; uniform float u_tall;
float rise(float k){ k=sat(k); float b=1.15,m=k-1.; return 1.+(b+1.)*m*m*m+b*m*m; }
void main(){ vec2 p=start(); float px=2./u_size.y; float evening=ss(.02,.32,t)*ss(.98,.70,t); float dusk=D>.5?ss(.10,.74,t):1.-ss(.26,.90,t); vec3 page=mix(Was(p),Next(p),ss(.36,.64,t));
  // the page is still there as the sky
  float y=p.y*.5+.5; vec3 low=mix(u_sky*1.08,mix(u_sky*.55,u_night,.45),dusk),high=mix(mix(u_sky,vec3(.45,.55,.86),.62),u_night*.55,dusk); vec3 sky=mix(low,high,ss(.05,.95,y)); sky+=u_sky*exp(-pow((y-.20)*3.4,2.))*.34*(1.-.6*dusk); 
  for(int i=0;i<1;i++){ vec2 g=p*19.; vec2 id=floor(g),h=hash2(id+3.); sky+=vec3(.9,.94,1.)*step(.84,hash(id+8.))*ss(.10,0.,length(fract(g)-.2-.6*h))*dusk*dusk*ss(.35,.8,y); } 
  float cl=ss(.50,.78,fbm4(vec2(p.x*1.1+T*.06,p.y*4.6)+3.)); sky=mix(sky,low*1.12+.03,cl*.38*(1.-.5*dusk)); vec3 c=mix(page,mix(sky,page*sky*1.5,.16),evening);
  for(int j=0;j<4;j++){ float z=float(j); float s=mix(7.6,3.0,z/3.); float x=p.x+z*3.7+.05*z*(t-.5); float cell=x*s; float id=floor(cell); float f=fract(cell); float a=hash(id+z*31.+2.),b=hash(id+z*17.+9.); float gapx=.03+.05*b; float ht=(.30+.62*a*a+.16*b)*mix(1.28,.66,z/3.)*u_tall; 
    float lag=.045*z+.10*hash(id+z*5.)+.02; float up=rise((t-.06-lag*.8)/.26)*rise((.965-t-lag*.55)/.20); float roof=-1.02+ht*up; float q=p.y-roof; float in1=ss(px,-px,q)*ss(gapx,gapx+px*s,f)*ss(1.-gapx,1.-gapx-px*s,f); if(up<=.002) in1=0.;
    // a stepped top or a mast on some of them
    float st=step(.62,b)*ss(px,-px,q-.05*up)*step(abs(f-.5),.24); float mast=step(.84,a)*ss(px,-px,q-.17*up)*ss(px,-px,abs(f-.5)/s-.0022); in1=max(in1,max(st,mast)*step(.01,up)); if(in1<=0.) continue;
    vec3 far=mix(low,high,.35); vec3 wall=mix(far*.72,mix(u_night*.34,vec3(.018,.020,.040),.45),.30+.70*z/3.); wall*=1.+.16*(f-.5)*-2.; wall+=u_sky*.16*(1.-dusk)*ss(.22,.0,f)*ss(0.,-.5,q);
    float ww=mix(.021,.036,z/3.),wh=ww*1.35; vec2 k=vec2((f-gapx-.03)/s/ww,-(q+.025)/wh); vec2 wi=floor(k),wf=fract(k); float inb=step(0.,k.x)*step((f+gapx+.03),1.)*step(0.,k.y)*step(0.,-q-.015); float pane=ss(.20,.27,wf.x)*ss(.80,.73,wf.x)*ss(.20,.27,wf.y)*ss(.84,.77,wf.y)*inb*(1.-max(st,mast)*step(0.,q)); float hh=hash(wi+vec2(id*7.+z*3.,z*11.)); float when=D>.5?.24+.40*hash(wi.yx+id*3.+z):.66-.34*hash(wi.yx+id*3.+z); float lit=D>.5?ss(0.,.02,t-when):1.-ss(0.,.02,t-when); lit*=step(hh,.62); vec3 glow=mix(u_lamp,vec3(.80,.90,1.),step(.55,hh))*(.75+.55*hash(wi+id)); 
    wall=mix(wall,wall*1.30+.012,pane); wall=mix(wall,glow*mix(.95,1.25,z/3.),pane*lit); c=mix(c,wall,in1); }
  c=mix(c,page,1.-ss(0.,.03,t)*ss(1.,.975,t)); o=vec4(c,1.); }`;

export default define({
  id: "skyline",
  name: "Skyline",
  line: "The page becomes a city at dusk, and its windows light up one by one.",
  seconds: 2.7,
  controls: {
    sky: { label: "Sky", type: "color", value: "#ff8a5b" },
    night: { label: "Night", type: "color", value: "#141a3c" },
    lamp: { label: "Windows", type: "color", value: "#ffd58a" },
    tall: { label: "Height", min: 0.5, max: 1.5, step: 0.05, value: 1 },
  },
  make: (gl) => painted(gl, body),
  scene: ({ tools, full, opts }) => (t, sec, base) => {
    tools({ ...base, u_sky: hex(opts.sky), u_night: hex(opts.night), u_lamp: hex(opts.lamp), u_tall: opts.tall });
    full.draw();
    return { bloom: 0.3 };
  },
});
