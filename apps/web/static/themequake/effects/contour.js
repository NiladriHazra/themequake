import { hex, painted } from "../core/gl.js";
import { define } from "../core/show.js";

// a landscape cut from stacked card. each sheet grows a little behind the one below it and drops its shadow there
const body = `uniform vec3 u_low,u_high; uniform float u_wild,u_far,u_n,u_gap,u_fine,u_shade,u_edge,u_grain; uniform vec2 u_sun,u_at;
float land(vec2 p){ p=p*u_fine+u_at; vec2 w=vec2(vn(p*1.3+4.),vn(p*1.3+9.)); return fbm4(p*1.25+w*.7+2.); }
void main(){ vec2 p=start(); float px=2./u_size.y; float gap=u_gap; float e=.085+.70*mix(t,t*t*(3.-2.*t),.4); float A=1.15*u_wild; float top=(u_n-1.)*gap; float run=e*(.63+1.00+.62+A*.55+.08)-A*.28-.06+(top-.63)*(e-.085)/.70; 
  mat2 turn=mat2(u_sun.x,u_sun.y,-u_sun.y,u_sun.x); vec2 so=turn*vec2(-.022,.034); float f=run-length(p-O)/u_far*1.00+A*(land(p)-.5)-.0,f2=run-length(p+so-O)/u_far+A*(land(p+so)-.5); float gx=run-length(p+vec2(.004,0.)-O)/u_far+A*(land(p+vec2(.004,0.))-.5)-f,gy=run-length(p+vec2(0.,.004)-O)/u_far+A*(land(p+vec2(0.,.004))-.5)-f; vec2 g=vec2(gx,gy)/.004; float G=max(length(g),.25); vec2 N2=-g/G; float lit=dot(N2,turn*normalize(vec2(-.5,.8))); vec3 c=Was(p); float grain=fbm(p*40.)-.5; 
  for(int j=0;j<12;j++){ float n=float(j); if(n>u_n-.5) break; bool last=n>u_n-1.5; float h=f-n*gap,hs=f2-n*gap; c*=1.-.50*u_shade*ss(-.004,.070,hs)*(1.-ss(.0,.09,h))*step(-.5,h); float m=ss(-.5,.5,h/G/px); vec3 card=last?Next(p):mix(u_low,u_high,pow(n/(u_n-2.),.9))*(1.+.10*u_grain*grain); float edge=exp(-max(h,0.)/G/(px*1.8)); card+=(lit>0.?vec3(1.):vec3(0.)-card*.0)*edge*lit*.30*u_edge*(last?ss(1.,.9,t):1.); card*=1.-.22*u_edge*edge*sat(-lit); c=mix(c,card,m); }
  o=vec4(mix(c,Next(p),ss(.97,1.,t)),1.); if(t<=0.) o.rgb=Was(p); }`;

export default define({
  id: "contour",
  name: "Contour",
  line: "Sheets of cut paper rise like a map, and the top one is the other theme.",
  seconds: 2.3,
  moments: [[0, "First sheets"], [0.3, "Rises"], [0.66, "New theme on top"]],
  controls: {
    low: { group: "Paper", label: "Lowest sheet", hint: "The colour at the bottom. The sheets in between blend from one to the other.", at: 0.44, type: "color", value: "#123f5c" },
    high: { group: "Paper", label: "Highest sheet", hint: "The colour just under your new page.", at: 0.44, type: "color", value: "#f4b26b" },
    sheets: { group: "Paper", label: "Sheets", hint: "How many sheets are stacked up, with your new page on top.", at: 0.44, ends: ["3 sheets", "12 sheets"], unit: "sheets", min: 3, max: 12, step: 1, value: 7 },
    grain: { group: "Paper", label: "Paper grain", hint: "How rough the card looks up close.", at: 0.44, near: 2.6, eye: [0.5, 0.5], ends: ["Smooth", "Rough"], min: 0, max: 5, step: 0.1, value: 1 },
    wild: { group: "Land", label: "Hills", hint: "How far the edges wander from a plain circle.", at: 0.44, ends: ["Almost round", "Wild"], min: 0.2, max: 1.8, step: 0.05, value: 1 },
    fine: { group: "Land", label: "Detail", hint: "A few big hills, or many small ones.", at: 0.44, ends: ["Big and calm", "Small and busy"], min: 0.5, max: 2.5, step: 0.05, value: 1 },
    step: { group: "Land", label: "Steepness", hint: "How much of each sheet shows before the next one starts.", at: 0.44, ends: ["Steep", "Gentle"], min: 0.05, max: 0.16, step: 0.005, value: 0.105 },
    place: { group: "Land", label: "Map", hint: "Where the land comes from. Shuffle until you like the shapes.", at: 0.44, type: "seed", min: 0, max: 99, step: 1, value: 0 },
    sun: { group: "Light", label: "Light from", hint: "Turns the lamp around the paper, so the shadows fall another way.", at: 0.44, near: 1.8, eye: [0.5, 0.5], ends: ["One side", "The other side"], unit: "°", min: -90, max: 90, step: 5, value: 0 },
    shade: { group: "Light", label: "Shadows", hint: "How dark the shadow under each sheet is.", at: 0.44, near: 2.4, eye: [0.4, 0.5], ends: ["Flat", "Deep"], min: 0, max: 1.8, step: 0.05, value: 1 },
    edge: { group: "Light", label: "Cut edge", hint: "How much light catches the edge of each sheet.", at: 0.44, near: 2.6, eye: [0.5, 0.5], ends: ["None", "Crisp"], min: 0, max: 3, step: 0.05, value: 1 },
  },
  make: (gl) => painted(gl, body),
  scene: ({ tools, full, opts, reach, h }) => (t, sec, base) => {
    const a = (-opts.sun * Math.PI) / 180;
    tools({ ...base, u_low: hex(opts.low), u_high: hex(opts.high), u_wild: opts.wild, u_n: opts.sheets, u_gap: opts.step, u_fine: opts.fine, u_shade: opts.shade, u_edge: opts.edge, u_grain: opts.grain, u_sun: [Math.cos(a), Math.sin(a)], u_at: [opts.place * 3.7, opts.place * 2.3], u_far: (reach / h) * 2 + 0.12 });
    full.draw();
  },
});
