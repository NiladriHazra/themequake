import { hex, mix, quad, sat, ss } from "../core/gl.js";
import { define } from "../core/show.js";
import { knock } from "../core/trail.js";

// light really is bent here: every ray near the hole is walked through curved space, so the disc folds over the top by itself
const F = `uniform vec3 u_tint,u_ink,u_ground; uniform vec2 u_at; uniform float u_R,u_eat,u_swirl,u_tilt,u_glow,u_lens,u_wide,u_star,u_born,u_pin,u_far,u_spin,u_ring,u_stars,u_unwind,u_life,u_wake;
vec3 disc(vec3 q,vec3 v,mat3 M,inout float a){ float r=length(q),in_=2.3,out_=in_+u_wide; if(r<in_||r>out_) return vec3(0.); vec3 l=q*M; float th=atan(l.z,l.x),w=(r-in_)/u_wide;
  float sp=u_sec*u_spin*7./pow(r,1.5)*2.2,s=th+sp; float n=fbm(vec2(r*3.6,1.)+vec2(cos(s),sin(s))*2.2)*.6+vn(vec2(r*17.,s*1.6))*.25+vn(vec2(r*42.,s*2.+9.))*.15;
  float d=ss(0.,.08,w)*pow(1.-w,1.5)*(.25+1.5*n*n*2.); vec3 go=normalize(M*vec3(-l.z,0.,l.x)); float dop=pow(1./(1.-dot(go,v)*-.52/sqrt(r*.42)),3.);
  vec3 c=mix(u_tint,vec3(1.,.97,.92),sat(.75-w*1.5)*.85); c=mix(c,u_tint*vec3(1.,.5,.32),ss(.3,1.,w)); a=sat(d*1.6); return c*d*dop*2.8*u_glow; }
vec3 stars(vec2 p){ vec2 g=p/(17.*u_unit),i=floor(g),h=hash2(i); float d=length(fract(g)-.2-.6*h); return vec3(.8,.88,1.)*step(.9,hash(i+3.))*exp(-d*d*90.)*(.4+hash(i+9.)*1.4); }
// the page as it falls in. what is at r now started further out, and turned on the way
vec3 fall(vec2 p){ vec2 d=p-u_at; float r=length(d),H=u_size.y,K=u_eat*H,r0=sqrt(r*r+K*K),a=u_swirl*(K/H)*(.35*H/(r+.12*H)); vec2 s=u_at+rot(-a)*(d/max(r,.001)*r0);
  vec2 e=min(s,u_size-s); // the corners are drawn out first, and the rim thins into the stream
  float soft=ss(.18,1.15,u_eat),rad=min(u_size.x,u_size.y)*.42*soft; vec2 w2=max(vec2(rad)-e,0.); float ed=min(min(e.x,e.y),rad-length(w2)+max(min(e.x,e.y)-rad,0.)); vec2 way=s-u_at; way/=max(length(way),1.); ed-=H*.05*soft*soft*vn(way*5.); float in_=ss(-1.,1.+H*.13*soft*soft,ed); vec3 sky=vec3(.008,.009,.014)+stars(p)*u_stars,n=sky;
  // and what comes back out: the whole other page, squeezed into a ball that unrolls until it is flat again
  if(u_born>0.){ float Rf=u_born*u_far,left=1.-u_born,x=r/Rf; if(x<1.){ vec2 g=u_at+rot(left*left*left*3.2*u_unwind*(1.-x*.6))*(d/max(r,.001))*u_far*pow(max(x,1e-4),mix(2.1,1.,u_born)*1.); vec2 z=min(g,u_size-g); float there=ss(-2.,2.,min(z.x,z.y)),on=ss(1.,1.-.012*ss(0.,.1,left)-1e-4,x); float round_=sqrt(max(1.-x*x,0.)); vec3 b=mix(u_ground,next(g),there); b*=mix(1.,.35+.75*round_,min(left*2.2,1.)); b+=u_tint*pow(1.-round_,3.)*1.2*min(left*2.,1.); b*=u_wake*(1.-.30*step(.4,dot(u_ground,vec3(.33)))*ss(0.,.45,left)); n=mix(sky,b,on); } float rim=(r-Rf)/H; n+=mix(u_tint,vec3(1.),.55)*exp(-abs(rim)*mix(90.,30.,u_born))*min(left*2.6,1.)*1.7*(1.-u_life); }
  n+=mix(u_tint,vec3(1.),.6)*u_pin*(.00022/(r*r/(H*H)+.00006)+.012*exp(-abs(d.y)/H*260.)*exp(-abs(d.x)/H*3.2)*60.*.5);
  n=mix(next(p),n,max(u_star,step(1e-4,u_born)));
  vec3 o=was(s); float st=(r0-r)/H; o*=1.-.55*sat(st*1.2); o+=u_tint*.35*sat(st*st*2.)*exp(-r/H*5.); float red=soft*ss(H*.34,0.,ed); o=mix(o,o*mix(vec3(1.),u_tint,.8)*.75+u_tint*.10,red);
  float sh=ss(-46.*u_unit,0.,min(e.x,e.y))*(1.-in_); n*=1.-.35*sh*step(.001,K)*step(u_born,0.); if(u_born>0.) return n; return mix(n,o,in_); }
void main(){ vec2 p=v_uv*u_size; if(u_R<.5){ o=vec4(fall(p),1.); return; }
  vec2 b=(p-u_at)/u_R; float B=length(b); vec3 glow=vec3(0.); float T=1.; vec2 q=p; bool in_=false;
  if(B<9.){ vec3 x=vec3(b,9.),v=vec3(0.,0.,-1.); mat3 M=spin2(u_tilt); vec3 N=M*vec3(0,1,0); float h2=dot(cross(x,v),cross(x,v)); float side=dot(x,N);
    for(int i=0;i<80;i++){ float r2=dot(x,x),r=sqrt(r2); if(r<1.02){ in_=true; break; } if(x.z<-9.) break; float dt=clamp(r*.16,.05,.9); v+=-1.5*h2*x/(r2*r2*r)*dt*u_lens; vec3 y=x+v*dt; float s=dot(y,N);
      if(s*side<0.){ float a=0.; vec3 c=disc(mix(x,y,side/(side-s)),normalize(v),M,a); glow+=T*c; T*=1.-a*.85; } side=s; x=y; }
    if(!in_&&v.z<0.) x-=v*((x.z+9.)/v.z); vec2 far=(x.xy-b)*u_R*.55; q=p+far*(1.-ss(6.5,9.,B)); }
  float ph=exp(-pow((B-2.62)*13.,2.)); // the other page is already inside the black. the ring of gas thins out around it as it grows
  if(u_born>0.) q=p; vec3 c=in_&&u_born<=0.?vec3(0.):fall(q); float dk=1.-.75*exp(-max(B-2.6,0.)*.55)*ss(0.,30.*u_unit,u_R)*u_life; c*=u_born>0.?1.:dk; c=c*mix(1.,T,u_life)+glow*u_life; c+=mix(u_tint,vec3(1.),.7)*ph*1.1*u_ring*u_glow*mix(1.,T,u_life)*u_life;
  o=vec4(c,1.); }`;

export default define({
  id: "event-horizon",
  name: "Event Horizon",
  line: "A black hole swallows your page, draws itself in, and opens again with the other one inside.",
  seconds: 3.8,
  // it never just hangs there, and the new page takes its time to unroll
  beats: [[0, 0], [0.33, 0.43], [0.49, 0.575], [0.565, 0.7], [1, 0.985]],
  moments: [[0, "Open"], [0.2, "Swallow"], [0.5, "Draws in"], [0.57, "Other side"]],
  controls: {
    size: { group: "Black hole", label: "Size", hint: "How big the hole grows.", at: 0.36, ends: ["Pinhole", "Giant"], min: 0.4, max: 1.8, step: 0.05, value: 1 },
    lens: { group: "Black hole", label: "Bend light", hint: "How far light curves around the hole. Above 1 the ring folds over the top.", at: 0.36, near: 1.6, eye: [0.5, 0.48], ends: ["Almost straight", "Strongly bent"], min: 0.3, max: 1.4, step: 0.05, value: 1 },
    swirl: { group: "Black hole", label: "Swirl", hint: "How much your page twists as it is pulled in.", at: 0.28, ends: ["Straight in", "Like a drain"], unit: "×", min: 0, max: 3, step: 0.05, value: 1.1 },
    disc: { group: "Ring", label: "Colour", hint: "The colour of the hot gas around the hole.", at: 0.36, type: "color", value: "#ff8a3c" },
    wide: { group: "Ring", label: "Width", hint: "How far the ring of gas reaches.", at: 0.36, ends: ["Thin ring", "Wide disc"], unit: "×", min: 1.5, max: 8, step: 0.1, value: 4.6 },
    tilt: { group: "Ring", label: "Tilt", hint: "Whether you look at the ring from the side or from above.", at: 0.36, ends: ["From the side", "From above"], unit: "°", min: 2, max: 60, step: 1, value: 13 },
    roll: { group: "Ring", label: "Lean", hint: "How far the ring leans to one side.", at: 0.36, ends: ["To the right", "To the left"], unit: "°", min: -60, max: 60, step: 1, value: -18 },
    spin: { group: "Ring", label: "Turning speed", hint: "How fast the gas goes round. Press play to see it.", at: 0.36, move: [0.3, 0.55], near: 1, ends: ["Still", "Racing"], min: 0, max: 4, step: 0.05, value: 1 },
    ring: { group: "Ring", label: "Inner ring", hint: "The thin bright circle right at the edge of the black.", at: 0.36, near: 2.4, eye: [0.5, 0.48], ends: ["None", "Blazing"], min: 0, max: 3, step: 0.05, value: 1 },
    glow: { group: "Light", label: "Glow", hint: "How bright everything burns.", at: 0.36, ends: ["Dim embers", "Blinding"], min: 0.2, max: 2, step: 0.05, value: 1 },
    stars: { group: "Light", label: "Stars", hint: "The stars you see where your page used to be.", at: 0.42, near: 1.5, eye: [0.25, 0.3], ends: ["Empty space", "Full of stars"], min: 0, max: 4, step: 0.1, value: 1 },
    flash: { group: "Light", label: "Flash", hint: "A burst of light as the other page breaks through.", at: 0.575, ends: ["None", "Huge"], min: 0, max: 3, step: 0.05, value: 1 },
    unwind: { group: "Other side", label: "Unwind", hint: "How much the new page turns as it opens up.", at: 0.68, ends: ["Opens straight", "Spins open"], min: 0, max: 2.5, step: 0.05, value: 1 },
  },
  make: (gl) => ({
    hole: quad(gl, `uniform float u_roll; mat3 spin2(float a){ float c=cos(a),s=sin(a),C=cos(u_roll),S=sin(u_roll); return mat3(C,S,0.,-S,C,0.,0.,0.,1.)*mat3(1.,0.,0.,0.,c,s,0.,-s,c); }
${F}`),
  }),
  scene({ tools, full, w, h, ox, oy, opts }) {
    const c = [w / 2, h * 0.48];
    return (t, sec, base) => {
      const move = ss(0.05, 0.42, t);
      const at = [ox + (c[0] - ox) * move, oy + (c[1] - oy) * move];
      const grow = ss(0, 0.4, t);
      // one last gulp, then it falls in on itself
      const shut = sat((t - 0.595) / 0.11), gone = shut * shut * (3 - 2 * shut) * 0.66;
      const hole = Math.min(h, w * 1.1) * 0.066 * opts.size * (0.12 * sat(t * 30) + 0.88 * grow) * (1 - gone) * (1 + 0.16 * Math.sin(sat((t - 0.535) / 0.1) * Math.PI) ** 2);
      const e = sat((t - 0.04) / 0.6);
      // the last of the page is still going round when the hole shuts
      const eat = (e ** 2.5 * 1.03 * Math.hypot(Math.max(at[0], w - at[0]), Math.max(at[1], h - at[1]))) / h;
      const b0 = sat((t - 0.69) / 0.285), b = (b0 * b0 * 1.16) / (b0 + 0.16), curve = mix(b * b * (3 - 2 * b), 1 - (1 - b) ** 3, 0.55);
      const pin = 0.3 * Math.exp(-(((t - 0.71) / 0.03) ** 2));
      const far = Math.hypot(Math.max(at[0], w - at[0]), Math.max(at[1], h - at[1])) * 1.01;
      // the page grows out of the hole itself: same place, same size, same ring
      const seed = (2.6 * hole) / far, born = b0 > 0 ? seed + (1 - seed) * curve : 0;
      const life = 1 - ss(0.02, 0.3, curve), R = b0 > 0 ? (life > 0 ? (born * far) / 2.6 : 0) : hole;
      tools.hole({ ...base, u_tint: hex(opts.disc), u_at: at, u_R: R, u_eat: eat, u_swirl: opts.swirl * 1.6, u_tilt: (opts.tilt * Math.PI) / 180, u_roll: (opts.roll * Math.PI) / 180, u_glow: opts.glow, u_lens: opts.lens, u_wide: opts.wide, u_star: ss(0.08, 0.34, t), u_born: born, // past its own strength it bursts out over the page that is opening
        u_pin: pin * (opts.flash + Math.max(opts.flash - 1, 0) * 12), u_far: far, u_spin: opts.spin, u_ring: opts.ring, u_stars: opts.stars, u_unwind: opts.unwind, u_life: life, u_wake: ss(0, 0.07, curve) });
      full.draw();
      return { bloom: 0.55 * opts.glow * (1 - born * born) * (base.u_dark ? 1 : 1 - 0.7 * ss(0, 0.12, curve)), split: 0.01 * grow * (1 - gone) + 0.012 * knock(b0, 45, 6), from: [at[0] / w, at[1] / h] };
    };
  },
});
