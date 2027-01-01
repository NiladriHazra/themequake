import { hex, painted } from "../core/gl.js";
import { define } from "../core/show.js";

// lanes from top to bottom, there and back. what the mouth has passed is the other page
const body = `uniform vec3 u_face,u_moon; uniform float u_n,u_go,u_bite,u_pal,u_dots,u_live;
float R_,lane; 
// where somebody is who has come this far along the whole way
vec3 at(float s){ float L=2.*asp+R_*3.4; float i=clamp(floor(s/L),0.,u_n-1.),x=s-i*L; float dir=mod(i,2.)<.5?1.:-1.; return vec3((x-L*.5)*dir,1.-(i+.5)*lane,dir); }
void main(){ vec2 p=start(); float px=1.5/u_size.y; lane=2./u_n; R_=lane*.5*1.0; float L=2.*asp+R_*3.4; float all=L*u_n,s=u_go*(all+R_*2.6); vec3 me=at(s); float i=floor(min(s/L,u_n-1.));
  float row=clamp(floor((1.-p.y)/lane),0.,u_n-1.),dr=mod(row,2.)<.5?1.:-1.; float along=p.x*dr+L*.5+row*L; vec2 d=p-me.xy; d.x*=me.z; 
  // tooth marks where the page is still there
  float R=R_*.93,nib=.045*R_; float yy=(1.-p.y)/lane-row; float edge=(s-along); bool mine=row==i; float gone=row<i?1.:0.; if(mine) gone=ss(-px,px,edge);
  float th=.5+.5*cos(T*17.); float mouth=u_bite*(.06+.66*th); float r=length(d),an=abs(atan(d.y,d.x)); float body_=r-R; float wedge=(an-mouth)*r; float disc=max(body_,-wedge*.9);
  vec3 a=Was(p),b=Next(p); vec3 c=mix(a,b,gone); 
  // in the open mouth the page is not eaten yet
  if(mine&&an<mouth&&r<R*1.0&&d.x>0.) c=mix(c,a,ss(px,-px,r-R)*ss(-px,px,(mouth-an)*r)*step(r,R_*1.6));
  // what it is after
  float dx=mod(along,lane*.5)-lane*.25; float eat=along-s-R*.35; if(row>=i&&eat>0.){ float q=length(vec2(dx,(yy-.5)*lane)); float big=.055*lane*(1.+.25*sin(T*6.+along*3.)); float show=u_dots*ss(0.,.05,u_live)*ss(-.1,.6,(u_live*2.6-row*.25-along/all*1.2)+.5); c=mix(c,u_face,ss(px,-px,q-big*show)*step(.01,show)); }
  // the shade under it, the face, and a light on it
  float sh=exp(-max(length(p-me.xy-vec2(.015,-.03))-R,0.)*16.)*.26; c*=1.-sh*ss(-px,px,body_)*(1.-gone*.3); vec3 f=u_face*(1.08-.13*ss(-.1,1.1,length(d/R-vec2(.1,.35))*.8)); f+=.20*ss(.42,.2,length((d/R-vec2(-.18,.52))*vec2(1.,1.7))); f*=1.-.22*ss(-.07,0.,body_/R)*ss(.3,-.6,d.y/R); 
  vec2 ey=d/R-vec2(.16,.50); f=mix(f,vec3(.10,.08,.12),ss(.012,-.012,length(ey)-.105)); f=mix(f,vec3(1.),ss(.012,-.012,length(ey-vec2(.035,.04))-.034)); c=mix(c,f,ss(px,-px,disc));
  // somebody is following
  if(u_pal>.5){ float g=s-R_*2.7; if(g>0.){ vec3 w=at(g); vec2 q=(p-w.xy-vec2(0.,.06*R_*sin(T*6.)))/(R_*.78); q=rot(.28*sin(T*6.+1.)*w.z)*q; q.x*=w.z; float kk=px/(R_*.78);
      // a sleepy crescent, facing where it is going
      float k=max(length(q)-.92,.80-length(q-vec2(.50,.16))); c*=1.-exp(-max(length(q-vec2(-.1,-.12))-.8,0.)*8.)*.14*ss(-kk,kk,k); vec3 h=u_moon*(1.06-.20*ss(.2,-1.,q.y-q.x*.4)); h=mix(h,u_moon*.84,.7*(ss(.03,-.03,length(q-vec2(-.60,-.34))-.12)+ss(.03,-.03,length(q-vec2(-.50,.50))-.08)+ss(.03,-.03,length(q-vec2(-.18,-.70))-.07)));
      vec2 v=q-vec2(-.50,.12); float lid=abs(length(v-vec2(0.,.06))-.13)-.022; lid=max(lid,v.y-.02); h=mix(h,vec3(.16,.13,.32),ss(kk,-kk,lid)); h=mix(h,vec3(1.,.45,.60),.5*ss(.05,-.05,length((q-vec2(-.44,-.12))*vec2(1.,1.4))-.09)); c=mix(c,h,ss(kk,-kk,k)); } }
  o=vec4(c,1.); }`;

export default define({
  id: "chomp",
  name: "Chomp",
  line: "A hungry little circle eats the page lane by lane, with company close behind.",
  seconds: 3.2,
  controls: {
    face: { label: "Chomper", type: "color", value: "#ffcf2e" },
    moon: { label: "Moon", type: "color", value: "#b9b4ff" },
    lanes: { label: "Lanes", min: 2, max: 6, step: 1, value: 3 },
    bite: { label: "Bite", min: 0.3, max: 1.5, step: 0.05, value: 1 },
    dots: { label: "Dots", min: 0, max: 2, step: 0.1, value: 1 },
    pal: { label: "Company", min: 0, max: 1, step: 1, value: 1 },
  },
  make: (gl) => painted(gl, body),
  scene: ({ tools, full, opts, w, h }) => (t, sec, base) => {
    // the same pace all the way: it is not in a hurry, it is eating. a tall page gets more lanes, or the mouth would not fit
    tools({ ...base, u_go: t, u_live: t, u_n: Math.max(Math.round(opts.lanes), Math.min(5, Math.round(h / w / 0.42))), u_face: hex(opts.face), u_moon: hex(opts.moon), u_bite: opts.bite, u_dots: opts.dots, u_pal: Math.round(opts.pal) });
    full.draw();
    return {};
  },
});
