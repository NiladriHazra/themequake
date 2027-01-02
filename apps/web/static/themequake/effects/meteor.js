import { HEAD, blend, hex, mix, program, sat, ss } from "../core/gl.js";
import { actor } from "../core/cast.js";
import { define } from "../core/show.js";
import { SPARKS, knock, quake, seeds, wash } from "../core/trail.js";

const HIT = 0.3;
// paper that burns away from where it was hit: scorch, a lit edge, then the other page
const back = `uniform vec3 u_fire; uniform vec2 u_hit,u_sky; uniform float u_dark,u_k,u_char,u_deep,u_far,u_edge,u_cracks,u_wave;
void main(){ vec2 p=v_uv*u_size,d=p-u_hit; float H=u_size.y,r=length(d)/H,an=atan(d.y,d.x); 
  if(u_k<0.){ float near=exp(u_k*7.); vec3 c=was(p); float l=exp(-r*mix(2.,5.,near))*near; vec3 dusk=c*mix(vec3(1.),mix(vec3(1.),u_fire,.45),sat(l*1.1)); o=vec4(dusk+c*mix(u_fire,vec3(1.,.85,.6),l*.6)*l*mix(1.15,.28,dot(c,vec3(.333))),1.); return; }
  float ray=vn(vec2(an*5.+20.,1.))*.5+vn(vec2(an*13.+50.,3.))*.3; float R=(.10+1.18*u_far*pow(sat(u_k/.74),1.15))*ss(0.,.035,u_k)+max(u_k-.74,0.)*2.; float f=fbm(p/H*3.6)*.15+fbm(p/H*13.)*.028+ray*.08; float e=R*(1.+.12*ray)-r-f*min(1.,u_k*3.)*1.2;
  float w=(r-u_k*3.4)*7.,wave=exp(-w*w)*exp(-u_k*3.); vec2 q=p-d/max(length(d),1.)*wave*46.*u_wave*u_unit; vec3 a=was(q),b=next(q);
  // a dark page keeps a scorch mark. on a bright one it would only dirty the words. it closes from its rim inwards as it cools
  float rim=r+(fbm(d/H*9.+3.)*.09-.03)*min(1.,u_k*12.)-.20*min(u_deep,1.4)*(1.-ss(.05,.50,u_k)),shut=(1.-ss(.42,.52,u_k))*u_dark,hole=ss(.006,-.012,rim)*shut,glow=exp(-abs(rim)*70.)*shut*exp(-u_k*3.5); 
  float sc=ss(-.16*u_char,.0,e); a=mix(a,a*vec3(.16,.09,.06),sc*sc); float crack=1.-ss(.0,.05,abs(fbm(p/H*11.+7.)-.5)); a+=u_fire*crack*ss(-.12*u_char,-.01,e)*2.2*u_cracks;
  float on=ss(-.0015,.0015,e),line=exp(-abs(e)*95.)*exp(-u_k*.7),ember=exp(-max(e,0.)*26.)*step(0.,e); float fl=.6+.8*vn(p/H*42.+vec2(0.,u_sec*9.));
  vec3 c=mix(a,b,on); c*=1.-hole*.86; float soft=mix(1.,.30,dot(b,vec3(.333))*ss(-.01,.02,e)); // a bright page needs far less light to look lit
   c+=(u_fire*1.5+.25)*glow; c+=(u_fire*line*3.4*fl+mix(u_fire,vec3(1.,.8,.4),.5)*exp(-abs(e)*300.)*2.6*exp(-u_k*.5)+u_fire*ember*.35*fl*exp(-u_k*1.4))*u_edge*soft; c+=u_fire*hole*ss(.45,.8,fbm(d/H*9.+vec2(u_sec*.5,-u_sec*.3)))*1.4*exp(-u_k*3.);
  c+=c*u_fire*wave*.5; c*=mix(vec3(1.),vec3(.90,.80,.74),(1.-on)*exp(-u_k*3.)*(1.-exp(min(e,0.)*9.))); float smoke=fbm(d/H*3.+vec2(0.,u_sec*1.6))*ss(.7,.0,r-u_k*.5)*exp(-u_k*11.)*ss(0.,.05,u_k); c=mix(c,vec3(.16,.13,.13)+u_fire*.12*exp(-r*6.),smoke*.75); o=vec4(c,1.); }`;
// the tail: long smooth tongues of fire, pulled off the rock by the air and thinning to nothing
const tail = `uniform vec3 u_fire; uniform vec2 u_at,u_dir; uniform float u_r,u_tail,u_dim,u_glow;
void main(){ vec2 p=v_uv*u_size-u_at; float x=dot(p,u_dir)/u_r,y=dot(p,vec2(-u_dir.y,u_dir.x))/u_r,L=u_tail; float k=sat(x/L);
  // it sways, more the further back it is
  float Y=y+(vn(vec2(x*.32-u_sec*3.2,3.))-.5)*1.5*k+(vn(vec2(x*.9-u_sec*6.,8.))-.5)*.35*k; float wd=mix(1.22,.05,pow(k,.62)),e=abs(Y)/max(wd,.02);
  // tongues are long the way it flies and narrow across, and they slide back without flickering
  float n=vn(vec2(x*.38-u_sec*4.6,Y*3.1))*.6+vn(vec2(x*.8-u_sec*8.,Y*6.3+4.))*.4; float f=ss(1.25,.0,e+(n-.5)*(.5+1.3*k)); if(x<0.) f*=ss(1.32,.82,length(vec2(x,y))); f*=(1.-k)*(1.-k*.4);
  f*=step(x,L); float core=ss(.75,.0,e+.35*(n-.5))*pow(1.-k,2.6); vec3 c=mix(u_fire*vec3(.85,.20,.10),u_fire,ss(.05,.6,f)); c=mix(c,mix(u_fire,vec3(1.,.86,.5),.75),ss(.15,.75,core)); c=mix(c,vec3(1.,.97,.88),ss(.6,1.,core));
  // the air is pushed up into a bright bow in front of it
  float r=length(vec2(x,y)),bow=exp(-pow((r-1.20)*5.5,2.))*ss(.25,-.9,x/max(r,.01)); float halo=exp(-length(vec2(x<0.?x:x*.30,y))*1.25)*.42;
  o=vec4((c*f*1.9+(u_fire*halo+mix(u_fire,vec3(1.),.45)*bow*1.1)*u_glow)*u_dim,(f*.8+bow*.2)*u_dim); }`;
const spark = `in vec2 v_c; in float v_heat; flat in vec4 v_r; out vec4 o; uniform vec3 u_fire; void main(){ float d=dot(v_c,v_c); if(d>1.) discard; float a=(1.-d)*(1.-d)*ss(0.,.3,v_heat); o=vec4(mix(u_fire*vec3(1.,.4,.2),vec3(1.,.86,.55),v_heat*v_heat)*a*4.*v_heat,a*.3); }`;

// stone on the outside, still burning in the cracks
const MOLTEN = `float crack=abs(n3(v_rest*4.2)-.5)+.5*abs(n3(v_rest*11.)-.5); float ember=exp(-crack*15.); b.rgb*=mix(.32,.12,ember); own=u_hot*u_hot*ember*9.; `;

export default define({
  id: "meteor",
  name: "Meteor",
  line: "A rock falls right across your page, lands by your switch, and the page burns away from it.",
  seconds: 2.9,
  beats: [[0, 0.03], [0.29, 0.3], [0.38, 0.365], [1, 0.87]],
  moments: [[0, "Falls"], [0.29, "Hits"], [0.42, "Burns away"]],
  controls: {
    fire: { group: "Rock", label: "Fire colour", hint: "The colour of the flames, the sparks and the burning edge.", at: 0.45, type: "color", value: "#ff7a1c" },
    size: { group: "Rock", label: "Size", hint: "How big the rock is.", at: 0.22, ends: ["Pebble", "Boulder"], min: 0.5, max: 2, step: 0.05, value: 1 },
    tail: { group: "Rock", label: "Tail", hint: "How long the fire behind it is.", at: 0.22, ends: ["Short", "Long"], min: 2, max: 16, step: 0.5, value: 9 },
    glow: { group: "Rock", label: "Glow", hint: "The bright air around the rock.", at: 0.22, near: 2, eye: [0.6, 0.3], ends: ["None", "Blinding"], min: 0, max: 2.5, step: 0.05, value: 1 },
    molten: { group: "Rock", label: "Molten cracks", hint: "How bright the rock burns inside its cracks.", at: 0.22, near: 3.4, eye: [0.6, 0.24], ends: ["Cold stone", "Lava"], min: 0, max: 2, step: 0.05, value: 1 },
    spin: { group: "Rock", label: "Spin", hint: "How fast the rock turns as it falls.", at: 0.2, near: 1.8, eye: [0.62, 0.25], move: [0.1, 0.27], ends: ["Still", "Tumbling"], min: 0, max: 3, step: 0.05, value: 1 },
    side: { group: "Rock", label: "Comes from", hint: "The side it falls in from.", at: 0.22, type: "choice", choices: ["far side", "button side"], value: "far side" },
    slant: { group: "Rock", label: "Slant", hint: "How far it comes in sideways.", at: 0.2, ends: ["Straight down", "Slanting"], min: 0, max: 1.6, step: 0.05, value: 1 },
    sparks: { group: "Blow", label: "Sparks", hint: "How many sparks fly up.", at: 0.36, ends: ["None", "A shower"], min: 0, max: 900, step: 20, value: 460 },
    throw: { group: "Blow", label: "Reach of sparks", hint: "How far the sparks are thrown.", at: 0.42, needs: { sparks: 20 }, ends: ["Close", "Far"], min: 0.3, max: 2, step: 0.05, value: 1 },
    wave: { group: "Blow", label: "Shock wave", hint: "How much your page bends as the blow runs through it.", at: 0.44, ends: ["None", "Strong"], min: 0, max: 2.5, step: 0.05, value: 1 },
    flash: { group: "Blow", label: "Flash", hint: "How bright the moment it hits is.", at: 0.3, ends: ["None", "Blinding"], min: 0, max: 2, step: 0.05, value: 1 },
    shake: { group: "Blow", label: "Shake", hint: "How hard your page shakes.", at: 0.31, move: [0.27, 0.42], ends: ["Still", "Hard"], min: 0, max: 2, step: 0.05, value: 1 },
    burn: { group: "Fire", label: "Scorch", hint: "How wide the page turns brown ahead of the fire.", at: 0.5, near: 2, eye: [0.45, 0.5], ends: ["A thin line", "Wide"], min: 0.3, max: 2, step: 0.05, value: 1 },
    cracks: { group: "Fire", label: "Glowing cracks", hint: "The cracks that light up just ahead of the fire.", at: 0.44, near: 2.6, eye: [0.66, 0.47], ends: ["None", "Bright"], min: 0, max: 2.5, step: 0.05, value: 1 },
    edge: { group: "Fire", label: "Burning edge", hint: "How bright the edge of the fire is.", at: 0.5, ends: ["Only a scorch", "Blazing"], min: 0, max: 2, step: 0.05, value: 1 },
  },
  cast: ["rock"],
  make: (gl) => ({ back: wash(gl, back), tail: wash(gl, tail), spark: program(gl, HEAD + SPARKS, HEAD + spark), rock: actor(gl, "rock", { surface: MOLTEN }) }),
  scene({ gl, tools, full, mesh, w, h, ox, oy, unit, opts }) {
    const bits = mesh([4], { each: true }).fill(seeds(Math.round(opts.sparks) || 1));
    const side = (ox > w * 0.5) === (opts.side === "far side") ? -1 : 1;
    // well inside the page, so the blow itself is never lost off an edge
    const hit = [sat(ox, w * 0.24, w * 0.76), sat(oy, h * 0.42, h * 0.68)];
    const start = [hit[0] + side * Math.min(w * 0.6, h * 0.95) * opts.slant, hit[1] - h * 0.6];
    const far = Math.max(...[[0, 0], [w, 0], [0, h], [w, h]].map(([x, y]) => Math.hypot(x - hit[0], y - hit[1]))) / h;
    return (t, sec, base) => {
      const k = (t - HIT) * 1.35;
      const a = sat(t / HIT);
      const e = mix(a, a * a, 0.62);
      const fire = hex(opts.fire);
      const size = mix(0.17, 0.115, e) * h * opts.size * Math.min(1, (w / h) * 1.1);
      const x = mix(start[0], hit[0], e), y = mix(start[1], hit[1], e), z = mix(0.6, 0.12, e);
      const u = { ...base, u_fire: fire, u_hit: hit, u_far: far, u_k: k, u_char: opts.burn, u_deep: opts.size, u_edge: opts.edge, u_cracks: opts.cracks, u_wave: opts.wave, u_glow: opts.glow };
      tools.back(u);
      full.draw();
      const near = 5 / (5 - z);
      const at = [w / 2 + (x - w / 2) * near, h / 2 + (y - h / 2) * near];
      if (k < 0.05) {
        const d = Math.hypot(start[0] - hit[0], start[1] - hit[1]), dir = [(start[0] - hit[0]) / d, (start[1] - hit[1]) / d];
        blend(gl, "over");
        const dim = k > 0 ? 1 - k / 0.05 : 1;
        tools.tail({ ...u, u_at: at, u_dir: dir, u_r: size * near, u_tail: opts.tail, u_dim: dim });
        full.draw();
        if (k < 0) tools.rock(base, { x, y, z, size, yaw: a * 4.4 * side * opts.spin, pitch: a * 2.9 * opts.spin, roll: 0.6, over: { u_hot: fire.map((v) => v * opts.molten) }, rim: fire.map((v) => v * 1.7), shadow: 0 });
      }
      if (k > 0 && k < 0.75 && opts.sparks) {
        blend(gl, "add");
        for (const [push, speed, big, life] of [[[-side * 0.5, -0.5], 3.4, 3.4, 0.55], [[0, -1.1], 1.9, 2.2, 0.75]]) {
          tools.spark({ ...u, u_at: hit, u_throw: speed * opts.throw, u_fall: 2.2, u_big: big, u_life: life, u_push: push });
          bits.draw();
        }
      }
      const s = knock(k, 200, 9) * 0.022 * opts.shake;
      const f = knock(k, 50, 22) * 1.05;
      return { bloom: mix(0.34, 0.7, base.u_dark), split: 0.015 * knock(k, 200, 7), from: [hit[0] / w, hit[1] / h], shake: quake(sec, s), flash: fire.map((v) => (0.45 + 0.55 * v) * f * mix(0.35, 0.6, base.u_dark) * opts.flash) };
    };
  },
});
