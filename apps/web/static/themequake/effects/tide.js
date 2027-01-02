import { hex, painted } from "../core/gl.js";
import { define } from "../core/show.js";

// one wave on a beach. it runs up quickly, slows, and slides back thin, and the sand it leaves is shiny for a moment
const body = `uniform vec3 u_sea; uniform float u_foam,u_swell,u_tint,u_net,u_bend,u_lace,u_wet;
// the line of the water, as far up the page as it has come. it goes up once and comes down once
float shore(float x,float s){ float up=1.-pow(1.-sat(t/.44),2.0),down=pow(sat((t-.345)/.60),1.40); float y=mix(-1.30,1.42,up)-2.75*down; float live=u_swell; return y+live*(.10*sin(x*1.7+s+T*.9)+.055*sin(x*3.9-T*1.3+s*2.)+.10*(vn(vec2(x*2.2+s,T*.5))-.5)); }
float lace(vec2 q){ vec2 i=floor(q),f=fract(q); float a=9.,b=9.; for(int y=-1;y<=1;y++) for(int x=-1;x<=1;x++){ vec2 c=vec2(x,y); vec2 h=hash2(i+c); float d=length(c+.5+.42*sin(h*TAU+T*1.1)-f); if(d<a){ b=a; a=d; } else b=min(b,d); } return b-a; }
// light on the sea floor: a soft moving net
float net(vec2 p){ vec2 q=mod(p*2.3,TAU)-250.,i=q; float c=1.; for(int n=0;n<4;n++){ float s=T*.9*(1.-3.5/float(n+1)); i=q+vec2(cos(s-i.x)+sin(s+i.y),sin(s-i.y)+cos(s+i.x)); c+=1./length(vec2(q.x/(sin(i.x+s)/.005),q.y/(cos(i.y+s)/.005))); } c=1.17-pow(c/4.,1.4); return sat(pow(abs(c),8.)); }
void main(){ vec2 p=start(); float y=shore(p.x,0.); float d=y-p.y; float px=2./u_size.y; float in1=ss(-px,px*2.,d); float back=ss(.32,.39,t); float up1=1.-back; float bright=mix(D,1.-D,back); // is the page under it a light one
  // ripples bend the page under the water, most where it is deep
  float deep=sat(d/1.1); vec2 w=p*vec2(3.2,5.)+vec2(T*.25,-T*.9); float e=.05; vec2 n=vec2(fbm4(w+vec2(e,0.))-fbm4(w-vec2(e,0.)),fbm4(w+vec2(0.,e))-fbm4(w-vec2(0.,e)))/(2.*e); vec2 at=p+n*.011*in1*(.3+deep)*u_swell*u_bend;
  float turned=up1>0.?ss(.02,.42,d):1.; turned=mix(turned,1.,back); bright=mix(bright,1.-D,turned*in1); vec3 a=Was(at),b=Next(at); vec3 c=mix(mix(Was(p),Next(p),back),mix(a,b,turned),in1);
  float cau=net(p+n*.05); float thick=mix(1.,.62,back); vec3 col=mix(c,u_sea*(.35+.75*dot(c,vec3(.33)))+c*.12,min(sat(deep*1.25)*.72*thick*u_tint,1.)*(1.-bright)); col=mix(col,c*mix(vec3(1.),mix(u_sea/max(max(u_sea.r,u_sea.g),u_sea.b),vec3(.80,.87,.87),.80),min(sat(.25+deep*.9)*u_tint,1.)),bright); col+=mix(u_sea*.55+vec3(.16,.2,.2),vec3(.34,.36,.34),bright)*u_net*cau*ss(.02,.3,d)*(.4+.6*deep)*(1.-.45*bright); col+=vec3(.9,.97,1.)*pow(sat(.5+n.y*.55+n.x*.3),9.)*.10; c=mix(c,col,in1);
  // foam: a bright lip, torn lace behind it
  float torn=fbm(p*vec2(6.,9.)+vec2(0.,-T*.5)); // going out it is only a thread of bubbles on a film of water
  float lip=exp(-abs(d-mix(.012,.006,back))*mix(60.-26.*torn,150.-70.*torn,back))*in1; float trail=ss(mix(.62,.26,back),mix(.05,.0,back),d)*mix(1.,.72,back)*in1*ss(.30,.02,lace(p*vec2(3.6,5.2)/u_lace+.9*vec2(vn(p*3.+T*.3),vn(p*3.+9.))+n*.3))*ss(.30,.66,torn+.22*ss(.5,0.,d)); float f=sat((lip*1.2+trail*.85)*u_foam); c*=1.-bright*in1*mix(.30,.13,back)*exp(-abs(d-mix(.10,.035,back))*mix(11.,42.,back))*min(u_foam,1.); // foam has a body: on a light page you see it by its grey side and the shade under it
  c=mix(c,mix(vec3(.97,.99,1.)*(.86+.14*torn),mix(vec3(.66,.76,.79),vec3(1.),ss(.35,.95,f)*(.55+.45*torn)),bright),sat(f*(1.+.5*bright))); c*=1.-mix(.30,.13,back)*exp(-max(-d,0.)*mix(26.,90.,back))*(1.-in1)*max(up1,bright);
  // wet sand: a darker sheen that dries from the top down
  float wet=(1.-in1)*back*exp(-max(-d,0.)*mix(1.5,5.5+9.*vn(vec2(p.x*3.1,p.y*1.3+4.)),bright))*ss(1.,.82,t); c=mix(c,c*mix(.72,.88,bright)+u_sea*mix(.07,.05,bright),min(wet*.8*u_wet,1.)); c+=vec3(.85,.95,1.)*pow(sat(1.-abs(fract(p.y*.5+vn(p*2.)*.3)-.5)*2.),6.)*.07*wet*u_wet; c=mix(c,Next(p),ss(.965,1.,t)); o=vec4(c,1.); }`;

export default define({
  id: "tide",
  name: "Tide",
  line: "A wave slides up the page like a beach and leaves the new theme wet behind it.",
  seconds: 2.6,
  moments: [[0, "Runs up"], [0.28, "Under water"], [0.42, "Slides back"], [0.82, "Dries"]],
  controls: {
    sea: { group: "Water", label: "Water colour", hint: "The colour of the sea.", at: 0.34, type: "color", value: "#1f8f9c" },
    deep: { group: "Water", label: "Strength of colour", hint: "How much of your page the water hides.", at: 0.34, ends: ["Clear", "Deep sea"], min: 0, max: 1.4, step: 0.05, value: 1 },
    net: { group: "Water", label: "Dancing light", hint: "The moving net of sunlight on the sea floor.", at: 0.34, near: 1.6, eye: [0.35, 0.4], ends: ["None", "Bright"], min: 0, max: 3, step: 0.05, value: 1 },
    bend: { group: "Water", label: "Bends the page", hint: "How much your page wobbles under the water.", at: 0.3, near: 1.8, eye: [0.25, 0.5], ends: ["Still", "Wobbly"], min: 0, max: 3, step: 0.1, value: 1 },
    foam: { group: "Foam", label: "Foam", hint: "How much white foam the wave carries.", at: 0.62, ends: ["None", "Lots"], min: 0, max: 2, step: 0.05, value: 1 },
    lace: { group: "Foam", label: "Size of the holes", hint: "How big the holes in the foam are.", at: 0.62, near: 2, eye: [0.5, 0.3], ends: ["Fine lace", "Wide open"], min: 0.4, max: 2.5, step: 0.05, value: 1 },
    swell: { group: "Wave", label: "Uneven edge", hint: "How much the edge of the wave goes in and out.", at: 0.16, ends: ["Almost straight", "Wild"], min: 0.3, max: 2, step: 0.05, value: 1 },
    wet: { group: "Wave", label: "Wet sand", hint: "How dark and shiny the page stays where the water has been.", at: 0.82, ends: ["Dry at once", "Soaked"], min: 0, max: 2, step: 0.05, value: 1 },
  },
  make: (gl) => painted(gl, body),
  scene: ({ tools, full, opts }) => (t, sec, base) => {
    tools({ ...base, u_sea: hex(opts.sea), u_foam: opts.foam, u_swell: opts.swell, u_tint: opts.deep, u_net: opts.net, u_bend: opts.bend, u_lace: opts.lace, u_wet: opts.wet });
    full.draw();
  },
});
