import { hex, painted } from "../core/gl.js";
import { define } from "../core/show.js";

// the page as a sign. the small copies of the page that the graphics card keeps anyway are the glow, so it costs almost nothing
const body = `uniform vec3 u_tube,u_two; uniform float u_glow,u_far,u_flick,u_fat,u_bands,u_blend,u_room,u_wall,u_strike,u_spread,u_buzz;
float lum(vec3 c){ return dot(c,vec3(.34,.5,.16)); }
float oldL(vec2 uv,float l){ return lum(textureLod(u_old,uv,l).rgb); } float newL(vec2 uv,float l){ return lum(textureLod(u_new,uv,l).rgb); }
float line(vec2 uv,vec2 e,float l,float k){ vec2 x=vec2(e.x,0.),y=vec2(0.,e.y); float a=length(vec2(oldL(uv+x,l)-oldL(uv-x,l),oldL(uv+y,l)-oldL(uv-y,l))),b=length(vec2(newL(uv+x,l)-newL(uv-x,l),newL(uv+y,l)-newL(uv-y,l))); return mix(a,b,k); }
void main(){ vec2 p=start(); vec2 uv=clamp(v_uv,.002,.998); float r=length(p-O)/u_far; float k=ss(.46,.62,t);
  float off=ss(0.,.22,t-r*.10),back=ss(.64,.97,t-r*.03+.03*r); float dark=off*(1.-back); vec2 one=1./u_size;
  float core=sat(line(uv,one*1.1*u_fat,log2(max(u_fat,1.)),k)*1.9),near=line(uv,one*3.,2.2,k)*1.5,far=line(uv,one*10.,4.2,k)*1.25,room=line(uv,one*34.,6.,k);
  // the gas catches outwards from the button. it stutters once, all together
  float lit=ss(0.,.10,t-.04-r*u_spread); float tw=t-.16*vn(p*1.7+4.)+.05; float fl=1.-u_flick*(ss(0.,.016,tw-.44)*ss(.50,.475,tw)+.5*ss(0.,.014,tw-.52)*ss(.56,.54,tw)); float strike=exp(-abs(t-.04-r*u_spread-.03)*46.)*step(.02,t)*u_strike;
  float pw=lit*fl*ss(.99,.72,t)*(1.-u_buzz*.75*step(.45,vn(vec2(T*34.,3.)))*vn(vec2(T*90.,8.))); float which=ss(-u_blend,u_blend,sin((p.x*1.1-p.y*1.5)*u_bands+.6)); vec3 g=mix(u_tube,u_two,which);
  vec3 wall=mix(Was(p),Next(p),k); float w=lum(wall); wall=mix(vec3(w),wall,.4)*.085*u_wall+.014; wall+=g*room*.16*u_room*pw*u_glow;
  vec3 sign=wall+g*(near*1.35+far*1.05)*pw*u_glow+(g*1.1+vec3(.95))*core*pw*1.5+g*core*strike*2.; sign+=vec3(.10)*core*(1.-pw);
  vec3 c=mix(Was(p),sign,off); c=mix(c,Next(p),back); c+=g*(near*.5+core*.5)*pw*back*(1.-back)*1.4; o=vec4(c,1.); }`;

export default define({
  id: "neon",
  name: "Neon",
  line: "The outlines of the page light up as neon tubes, flicker once and hold.",
  seconds: 2.2,
  moments: [[0, "Lights out"], [0.14, "Catch"], [0.45, "Flicker"], [0.64, "Day breaks"]],
  controls: {
    tube: { group: "Tubes", label: "First colour", hint: "The colour of one half of the tubes.", at: 0.4, type: "color", value: "#ff3d81" },
    second: { group: "Tubes", label: "Second colour", hint: "The colour of the other half. Make both the same for a one-colour sign.", at: 0.4, type: "color", value: "#31d7ff" },
    thick: { group: "Tubes", label: "Thickness", hint: "How thick the glass tubes are.", at: 0.4, near: 2, eye: [0.3, 0.5], ends: ["Hairline", "Fat tubes"], min: 0.5, max: 3.5, step: 0.1, value: 1 },
    bands: { group: "Tubes", label: "Colour changes", hint: "How often one colour gives way to the other across the page.", at: 0.4, ends: ["Once", "Many times"], min: 0.3, max: 5, step: 0.1, value: 1 },
    blend: { group: "Tubes", label: "Colour blend", hint: "Whether the two colours meet sharply or melt together.", at: 0.4, ends: ["Sharp", "Melted"], unit: "%", min: 0.02, max: 1.4, step: 0.02, value: 0.35 },
    glow: { group: "Light", label: "Glow", hint: "How bright the tubes shine around themselves.", at: 0.4, ends: ["Dim", "Blazing"], min: 0.2, max: 2, step: 0.05, value: 1 },
    room: { group: "Light", label: "Light on the wall", hint: "How much coloured light falls on the wall behind.", at: 0.62, ends: ["Dark wall", "Bathed in light"], min: 0, max: 12, step: 0.1, value: 1 },
    wall: { group: "Light", label: "See the page", hint: "How much of your page you still see behind the tubes.", at: 0.4, ends: ["Only tubes", "Page shows"], min: 0, max: 5, step: 0.1, value: 1 },
    flicker: { group: "Switching on", label: "Flicker", hint: "How hard it stutters, once, before it holds.", at: 0.472, move: [0.4, 0.62], ends: ["Steady", "Almost off"], unit: "%", min: 0, max: 1, step: 0.05, value: 0.6 },
    strike: { group: "Switching on", label: "Spark", hint: "The bright edge that runs along as the tubes catch.", at: 0.28, move: [0.08, 0.32], ends: ["None", "Welding bright"], min: 0, max: 4, step: 0.1, value: 1 },
    spread: { group: "Switching on", label: "Spreads", hint: "Whether all tubes light at once or one after another from the button.", at: 0.22, ends: ["All at once", "One by one"], unit: "%", min: 0, max: 0.32, step: 0.01, value: 0.2 },
    buzz: { group: "Switching on", label: "Buzz", hint: "A nervous shimmer while it is on, like an old sign.", at: 0.6, move: [0.5, 0.7], ends: ["Calm", "Faulty"], unit: "%", min: 0, max: 1, step: 0.05, value: 0 },
  },
  make: (gl) => painted(gl, body),
  scene: ({ tools, full, opts, reach, h }) => (t, sec, base) => {
    tools({ ...base, u_tube: hex(opts.tube), u_two: hex(opts.second), u_glow: opts.glow, u_flick: opts.flicker, u_fat: opts.thick, u_bands: opts.bands, u_blend: opts.blend, u_room: opts.room, u_wall: opts.wall, u_strike: opts.strike, u_spread: opts.spread, u_buzz: opts.buzz, u_far: (reach / h) * 2 + 0.12 });
    full.draw();
    return { bloom: 0.7 * opts.glow };
  },
});
