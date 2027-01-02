import { hex, painted } from "../core/gl.js";
import { define } from "../core/show.js";

// an old television, in the order a real one does it.
// off: the coils lose their current and the whole picture falls in on itself, height first, width just behind. the same beam lands on less and less glass, so it burns brighter as it shrinks: a slab, a line, a spot. the spot and the glass keep glowing for a while.
// on: nothing opens from a line. the cathode warms, a grey raster fades up, too large and out of focus. the picture rolls once until it catches, then pulls in to size and sharpens.
const body = `uniform vec3 u_glow; uniform float u_lines,u_curve,u_roll,u_bezel,u_win,u_drift,u_snow,u_burn,u_spot,u_ghost;
float box(vec2 p,vec2 b,float r){ vec2 d=abs(p)-b+r; return length(max(d,0.))+min(max(d.x,d.y),0.)-r; }
vec3 look(bool old,vec2 z,float lod){ vec2 uv=toP(z)/u_size; uv=clamp(uv,vec2(.001),vec2(.999)); return old?textureLod(u_old,uv,lod).rgb:textureLod(u_new,uv,lod).rgb; }
// three guns that never quite land on the same spot
vec3 guns(bool old,vec2 z,float lod,float off){ return vec3(look(old,z+vec2(off,0.),lod).r,look(old,z,lod).g,look(old,z-vec2(off,off*.3),lod).b); }
void main(){ vec2 p=start(); float tr=t; float tube=ss(0.,.095,t)*ss(1.,.64,t); bool off=t<.43; if(!off) t=.50+(t-.43)*(.50/.57);
  // step back a little: the page is a picture on a bulging glass, in a dark surround
  float out1=1.+.075*u_bezel*tube; vec2 g=p*out1; vec2 nr=g/vec2(asp,1.); vec2 q=g*(1.+.050*u_curve*tube*dot(nr,nr)); vec2 half0=vec2(asp,1.); float rim=box(q,half0,.10*tube); float glass=ss(.004,-.004,rim); 
  // OFF
  float a=max(t-.10,0.)/.9; float fall=exp(-pow(a*17.,1.8)),side=exp(-pow(max(a-.055,0.)*11.,2.2)); 
  // ON
  float warm=ss(.505,.72,t),size=1.+.16*exp(-max(t-.56,0.)*13.)+.012*sin((t-.70)*60.)*exp(-max(t-.70,0.)*26.)*step(.70,t); float focus=exp(-max(t-.57,0.)*12.);
  float tall=off?max(fall,.0016):size,wide=off?max(side,.0016):size; 
  // as it falls in the sides give way before the middle does
  vec2 z=q/vec2(wide,tall); if(off) z.x*=1.+.05*(1.-fall)*fall*4.*z.y*z.y; 
  float hold=1.; vec3 c; 
  if(off){ float lod=mix(0.,6.,ss(.35,.03,fall)); float aim=(.0035*tube+.010*(1.-fall))*u_drift; c=guns(true,z,lod,aim); }
  else { // the vertical hold slips, and a black bar goes by with it
    float turnT=sat((t-.565)/.165); turnT=1.-pow(1.-turnT,2.6); float slip=(1.-turnT)*2.15*u_roll; float y=z.y+1.08-slip*2.16; y=mod(y,2.16)-1.08; hold=ss(1.,.985,abs(y)); float tear=(vn(vec2(z.y*7.,T*13.))-.5)*.10*focus*exp(-pow((y+1.)*5.,2.))+.004*sin(z.y*40.+T*30.)*focus; vec2 zz=vec2(z.x+tear,slip>.002?y:z.y); c=guns(false,zz,focus*3.4,(.0035*tube+.016*focus)*u_drift); c=mix(vec3(dot(c,vec3(.3,.59,.11))),c,ss(.56,.72,t)); }
  // what is left of the height gets all of the light
  float dense=off?min(1./max(fall,.02),14.):1.,thin=off?min(1./max(side,.03),6.):1.; vec2 e=vec2(asp,1.)*1.;
  float sx=max(.010/wide,.006),sy=.006/max(tall,.02); float inY=off?exp(-pow(max(abs(q.y)-tall+.0035,0.)/.0055,2.)):1.; float inX=off?exp(-pow(max(abs(q.x)-asp*wide+.0035,0.)/.0075,2.)):1.; float in1=mix(1.,inY*inX,step(.10,t)); 
  // the beam is cut once the spot has burnt: it dies away, it is not switched off
  float cut=off?mix(1.,exp(-max(t-.235,0.)*17.),ss(.20,.25,t)):1.; float lum=dot(c,vec3(.3,.59,.11));
  if(off){ float burn=1.-fall; vec3 white=mix(c,mix(vec3(lum),u_glow,.55)*(.55+.45*lum)+u_glow*.22*burn,ss(.62,1.,burn)); c=white*(1.+(dense-1.)*.16*u_burn*(1.+.5*(thin-1.)*.3)); c*=in1*cut*1.0; }
  else { float lag=warm*(1.+.20*exp(-pow((t-.77)*13.,2.))); c=(c+.05*focus*u_glow)*hold*lag+u_glow*.055*focus*ss(.53,.58,t); c*=mix(vec3(1.10,.97,.86),vec3(1.),ss(.60,.82,t)); float snow=hash(vec2(floor(v_uv.x*u_size.x/2.5),floor(v_uv.y*u_size.y/2.)+floor(T*40.)*17.)); c+=u_glow*(snow-.3)*.20*u_snow*focus*ss(.535,.60,t); }
  // lines and the stripes of phosphor. they belong to the glass, not the picture
  float fine=u_lines*tube*ss(.6,1.,u_px); float ln=.5+.5*cos(v_uv.y*u_size.y*TAU/3.); c*=1.-.26*fine*ln*(1.-.55*sat(lum*c.g)); float col=fract(v_uv.x*u_size.x/3.)*3.; vec3 stripe=vec3(ss(1.15,.35,abs(col-.5)),ss(1.15,.35,abs(col-1.5)),ss(1.15,.35,abs(col-2.5))); c*=mix(vec3(1.),.62+stripe*.62,fine*.55);
  // light inside the glass: halo round the line and the spot, and the grey-green glow of a screen that was just lit
  if(off&&t>.10){ vec2 d=max(abs(q)-vec2(asp*wide,tall),0.); float r=length(d); float heat=ss(.55,.04,fall)*cut; c+=u_glow*heat*(exp(-r*30.)*.42+exp(-r*7.)*.10)*(.35+.65*side+.25*ss(.5,.05,side)); float spot=length(q*vec2(1.,1.12)); float s1=ss(.25,.03,side)*exp(-max(t-.25,0.)*13.); c+=mix(u_glow,vec3(1.),.6)*u_spot*s1*(exp(-spot*spot*2600.)*3.2+exp(-spot*26.)*.55+exp(-spot*6.)*.07);
  }
  // the phosphor remembers. the old page stays on the glass, green and fading, until the new one is bright enough to take over
  if(tr>.10){ float seen=off?ss(1.,.0,fall):1.; vec3 gh=look(true,q,1.2+5.*max(tr-.13,0.)); float gl=dot(gh,vec3(.3,.59,.11)); c+=u_ghost*mix(vec3(.42,.80,.64),gh*1.1,.35)*(.02+.98*gl*gl)*mix(1.,.34,ss(.2,.7,dot(look(true,vec2(0.),9.),vec3(.33))))*seen*(.34*exp(-max(tr-.15,0.)*15.)+.11)*(off?1.-.92*in1:1.)*ss(.64,.47,tr); }
  // dark glass is grey, not black, and it shows the window of the room
  vec2 w=turn(-.10,q-vec2(-.50*asp,.56)); w.x+=w.y*.16*w.y; float pane=box(w,vec2(.20*asp,.20),.02); float win=ss(.03,-.03,pane)*(1.-.75*ss(.014,.004,min(abs(w.x),abs(w.y)))); float idle=tube*(1.-.65*sat(lum*(off?in1*cut:warm)*1.4));
  vec3 room=vec3(.034,.039,.038)+vec3(.016,.018,.018)*(1.-length(nr)*.7)+vec3(.060,.068,.078)*u_win*win*(.5+.5*ss(-.3,.3,w.y)); room+=vec3(.05,.055,.06)*ss(.05,.0,abs(rim+.012))*ss(-.2,1.,q.y)*.5; c+=room*idle; c*=mix(1.,1.-.30*pow(dot(nr,nr)*.5,1.6),tube);
  // the surround: soft black plastic that catches the picture's light
  float lit=off?mix(1.,cut*in1,0.)*max(fall,.16*cut):warm; vec3 near1=look(off,clamp(q,-half0*.94,half0*.94),6.); vec3 shell=vec3(.024,.024,.026)*(1.+.5*q.y)+near1*lit*.20*exp(-max(rim,0.)*16.); shell*=mix(.35,1.,ss(.0,.018,rim)); shell+=vec3(.05)*ss(.008,.0,abs(rim-.022))*ss(-.6,1.,q.y);
  c=mix(shell,c,glass); c=mix(off?Was(p):Next(p),c,ss(0.,.05,tube)); o=vec4(max(c,0.),1.); }`;

export default define({
  id: "power-cycle",
  name: "Power Cycle",
  line: "An old television goes off and comes back. The picture falls to a line, a spot, an afterglow, then warms up, rolls once and catches.",
  seconds: 2.7,
  // the page is taken into the glass gently, then the switch goes
  beats: [[0, 0], [0.07, 0.022], [0.15, 0.1], [0.275, 0.168], [0.35, 0.33], [0.4, 0.5], [1, 1]],
  moments: [[0, "Switch off"], [0.31, "Afterglow"], [0.41, "Warm up"], [0.49, "Roll"], [0.7, "Settle"]],
  controls: {
    glow: { group: "Tube", label: "Glow colour", hint: "The colour of the beam, the spot and the static.", at: 0.24, type: "color", value: "#d6e6ff" },
    curve: { group: "Tube", label: "Bulge", hint: "How round the glass is.", at: 0.14, ends: ["Flat", "Very round"], min: 0, max: 2, step: 0.05, value: 1 },
    bezel: { group: "Tube", label: "Frame", hint: "How much of the black frame around the glass you see.", at: 0.14, ends: ["Just a hint", "Wide"], min: 0, max: 2.5, step: 0.05, value: 1 },
    window: { group: "Tube", label: "Window reflection", hint: "The window of the room, mirrored in the dark glass.", at: 0.375, ends: ["None", "Bright day"], min: 0, max: 4, step: 0.1, value: 1 },
    lines: { group: "Picture", label: "Scan lines", hint: "The fine lines and dots of an old screen.", at: 0.14, near: 3, eye: [0.35, 0.5], ends: ["None", "Coarse"], min: 0, max: 2, step: 0.05, value: 1 },
    drift: { group: "Picture", label: "Colour drift", hint: "Red, green and blue that do not quite meet.", at: 0.56, near: 2.4, eye: [0.3, 0.5], ends: ["Perfect", "Needs repair"], min: 0, max: 4, step: 0.1, value: 1 },
    snow: { group: "Picture", label: "Static", hint: "The noise before the picture catches.", at: 0.47, ends: ["Quiet", "Snowstorm"], min: 0, max: 4, step: 0.1, value: 1 },
    roll: { group: "Picture", label: "Picture rolls", hint: "How often the picture rolls past before it holds.", at: 0.5, move: [0.42, 0.68], ends: ["Steady", "Rolls twice as far"], min: 0, max: 2, step: 0.05, value: 1 },
    burn: { group: "Switching off", label: "Brightness of the line", hint: "How hard the picture burns as it falls into a line.", at: 0.27, ends: ["Soft", "Searing"], min: 0, max: 2.5, step: 0.05, value: 1 },
    spot: { group: "Switching off", label: "Last spot", hint: "The dot that stays in the middle after the picture is gone.", at: 0.325, near: 2, eye: [0.5, 0.5], ends: ["None", "Long and bright"], min: 0, max: 3, step: 0.05, value: 1 },
    ghost: { group: "Switching off", label: "Afterglow", hint: "How long the old page stays on the glass, green and fading.", at: 0.315, ends: ["Gone at once", "Lingers"], min: 0, max: 3, step: 0.05, value: 1 },
  },
  make: (gl) => painted(gl, body),
  scene: ({ tools, full, opts }) => (t, sec, base) => {
    tools({ ...base, u_glow: hex(opts.glow), u_lines: opts.lines, u_curve: opts.curve, u_roll: opts.roll, u_bezel: opts.bezel, u_win: opts.window, u_drift: opts.drift, u_snow: opts.snow, u_burn: opts.burn, u_spot: opts.spot, u_ghost: opts.ghost });
    full.draw();
    return { bloom: 0.45 };
  },
});
