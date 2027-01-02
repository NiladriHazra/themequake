import { hex, painted, quad, target } from "../core/gl.js";
import { define } from "../core/show.js";

// every pixel needs to know how far it is from the nearest letter. the answer spreads across the page in ever smaller jumps, for both themes at once
const SEED = `vec3 pic(bool nw,vec2 u,float l){ return nw?textureLod(u_new,u,l).rgb:textureLod(u_old,u,l).rgb; }
vec3 ground(bool nw){ vec3 a=pic(nw,vec2(.004,.5),2.),b=pic(nw,vec2(.996,.5),2.),c=pic(nw,vec2(.5,.996),2.),d=pic(nw,vec2(.5,.004),2.); float A=distance(a,b)+distance(a,c)+distance(a,d),B=distance(b,a)+distance(b,c)+distance(b,d),C=distance(c,a)+distance(c,b)+distance(c,d),E=distance(d,a)+distance(d,b)+distance(d,c); float m=min(min(A,B),min(C,E)); return m==A?a:m==B?b:m==C?c:d; }
float ink(bool nw,vec3 g){ vec2 e=.25/u_size*u_cell; float m=0.; for(int i=0;i<4;i++){ vec2 o=vec2(i%2==0?-1.:1.,i<2?-1.:1.)*e; m=max(m,distance(pic(nw,v_uv+o,0.),g)); } return m; }
void main(){ vec3 A=ground(false),B=ground(true);
  // a picture is anything solid for a good way all round. letters never are
  if(u_solid>.5){ float a=1.,b=1.; for(int i=0;i<16;i++){ float n=float(i); vec2 k=v_uv+vec2(cos(n*.785),sin(n*.785))*(i<8?1.:.5)*u_core/u_size; if(k.x>0.&&k.x<1.&&k.y>0.&&k.y<1.){ a=min(a,distance(pic(false,k,0.),A)); b=min(b,distance(pic(true,k,0.),B)); } } float m=max(a,b); float e=1.,g=1.; for(int i=0;i<24;i++){ float n=float(i); vec2 k=v_uv+vec2(cos(n*.785),sin(n*.785))*u_stem*(1.-.33*float(i/8))/u_size; e=min(e,distance(pic(false,k,0.),A)); g=min(g,distance(pic(true,k,0.),B)); } o=vec4(m>.10?vec2(0.):vec2(9e3),max(e,g)>.62?vec2(0.):vec2(9e3)); return; }
  float in1=texture(u_solids,vec2(v_uv.x,1.-v_uv.y)).x<u_core*1.02?1.:0.; float a=max(ink(false,A),in1),b=max(ink(true,B),in1); o=vec4(a>.34?vec2(0.):vec2(9e3),b>.34?vec2(0.):vec2(9e3)); }`;
const JUMP = `uniform sampler2D u_a; uniform float u_step; void main(){ ivec2 p=ivec2(gl_FragCoord.xy),s=textureSize(u_a,0); vec4 m=vec4(9e3); float A=1e9,B=1e9;
  for(int y=-1;y<=1;y++) for(int x=-1;x<=1;x++){ ivec2 k=ivec2(x,y)*int(u_step),q=p+k; if(q.x<0||q.y<0||q.x>=s.x||q.y>=s.y) continue; vec4 v=texelFetch(u_a,q,0)+vec4(vec2(k),vec2(k)); float a=dot(v.xy,v.xy),b=dot(v.zw,v.zw); if(a<A&&a<4e7){ A=a; m.xy=v.xy; } if(b<B&&b<4e7){ B=b; m.zw=v.zw; } } o=m; }`;
// distances in page pixels. r and g are exact, b and a are softened so the rings turn corners gently
const FAR = `uniform sampler2D u_a; void main(){ vec4 v=texelFetch(u_a,ivec2(gl_FragCoord.xy),0); vec2 d=vec2(length(v.xy),length(v.zw))*u_cell; o=vec4(d,d); }`;
const SOFT = `uniform sampler2D u_a; uniform vec2 u_dir; void main(){ vec2 s=vec2(textureSize(u_a,0)),u=gl_FragCoord.xy/s; vec4 c=texture(u_a,u); vec2 m=vec2(0.); float w=0.; for(int i=-8;i<=8;i++){ float g=exp(-float(i*i)/26.); m+=texture(u_a,u+u_dir*float(i)*1.5/s).zw*g; w+=g; } o=vec4(c.xy,m/w); }`;

const BODY = `uniform sampler2D u_field,u_solids; uniform float u_core; uniform vec3 u_letter,u_line; uniform float u_band,u_flow,u_fat,u_jelly,u_run,u_hue,u_vivid,u_rim,u_pen,u_worn,u_duo;
float io(float k){ k=sat(k); return k*k*k*(k*(k*6.-15.)+10.); }
vec3 paint(float i){ i=mod(i,7.); return i<1.?vec3(.97,.71,.17):i<2.?vec3(.92,.33,.53):i<3.?vec3(.11,.59,.57):i<4.?vec3(.94,.42,.13):i<5.?vec3(.49,.22,.58):i<6.?vec3(.96,.88,.72):vec3(.86,.23,.13); }
vec3 mate(float i){ i=mod(i,7.); return i<1.?vec3(.95,.53,.13):i<2.?vec3(.77,.20,.52):i<3.?vec3(.13,.38,.60):i<4.?vec3(.88,.24,.13):i<5.?vec3(.76,.22,.55):i<6.?vec3(.96,.76,.45):vec3(.80,.18,.42); }
// the same paints, turned round the colour wheel and with more or less colour in them
vec3 mixed(vec3 c){ if(u_hue!=0.){ float a=u_hue*TAU; vec3 k=vec3(.57735); c=c*cos(a)+cross(k,c)*sin(a)+k*dot(k,c)*(1.-cos(a)); } if(u_vivid!=1.) c=mix(vec3(dot(c,vec3(.3,.59,.11))),c,u_vivid); return clamp(c,0.,1.); }
float ch; float sm(vec2 p){ return vn(p)*.72+vn(p*1.9+5.)*.28; }
float far(vec2 q){ vec4 f=texture(u_field,vec2(q.x,u_size.y-q.y)/u_size); float a=mix(f.x,f.z,ss(3.,26.,f.x)*.9),b=mix(f.y,f.w,ss(3.,26.,f.y)*.9); return mix(a,b,ch); }
float hard(vec2 q){ vec4 f=texture(u_field,vec2(q.x,u_size.y-q.y)/u_size); return mix(f.x,f.y,ch); }
void main(){ start(); vec2 P=v_uv*u_size; float U=u_unit; ch=ss(.40,.60,t); 
  float env=io(t/.15)*io((1.-t)/.40); float d0=far(P); // the new theme comes across the whole poster as one wet edge: pictures, bands and all
  
  // the paint is wet: the further from a letter, the more it has run
  vec2 n=P/(210.*U); vec2 w=vec2(sm(n+vec2(T*.22,3.)),sm(n+vec2(8.,-T*.19)))-.5; vec2 w2=vec2(sm(n*.8+w*1.9+T*.10),sm(n*.8+w*1.9+vec2(5.,2.)-T*.09))-.5; float run=ss(4.,150.,d0/U)*u_flow; float d=far(P+(w*120.+w2*170.)*U*run); d=mix(d0,d,ss(0.,30.,d0/U)); d+=(w2.x*80.+w.y*34.)*U*run; d=max(d,0.);
  float K=.26*u_size.y; float g1=io((t-.03)/.47)*.985,g2=io((1.-t-.015)/.56)*.985; float R1=K*g1/(1.-g1),R2=K*g2/(1.-g2); float R=min(R1,R2)-11.*U; 
  vec3 page=t<.5?Was(toU(P)):Next(toU(P)); vec3 c=page; float px=1./u_px; 
  // rings
  float bw=30.*U*u_band; float x=(d-T*104.*u_run*U)/bw; x+=.30*sin(x*1.9+w2.x*5.); vec2 gx=vec2(dFdx(x),dFdy(x)); float G=max(length(gx)*u_px,.35/bw); float i=floor(x),f=fract(x); vec3 a=mixed(paint(i*3.+700.)),b=mixed(mate(i*3.+700.)); float grain=vn(P*1.9)*.6+vn(P*.75)*.4; vec3 ring=mix(a,b,ss(.15,1.,f+.30*(grain-.5))); ring*=1.+.13*(ss(.0,.3,f)-1.)*1.; 
  float pen=(1.25+.9*vn(P/(26.*U)))*U*u_pen; float edge=min(f,1.-f)/G; ring=mix(mix(u_line,ring,ss(pen-.6*px,pen+.6*px,edge)),ring,ss(26.*U,12.*U,d0)); 
  // old poster ink: thin in places, and never quite flat
  ring*=1.-(.10*(fbm(P/(7.*U))-.5)+.05*grain)*u_worn; ring=mix(ring,vec3(.96,.88,.72),.16*u_worn*ss(.66,.80,fbm(P/(3.1*U)+9.))); 
  float on=ss(0.,.012,env); float fr=(P.y/u_size.y*.55+P.x/u_size.x*.45); float wet=(t-.30)*2.5-fr+.30*w.x+.26*w2.y; float cp=ss(-.006,.006,wet); float night=D>.5?cp:1.-cp; ring*=mix(vec3(1.07,1.06,1.03),vec3(.66,.60,.76),night); float in1=ss(-.7*px,.7*px,R-d)*on; c=mix(c,ring,in1); c=mix(c,u_line,ss(3.4*U+.7*px,3.4*U-.7*px,abs(R-d))*ss(0.,7.*U,R)*step(d,R+4.*U)*on); 
  // the letters: fat, dark-edged, and a little like jelly
  float free=ss(u_core*1.2,u_core*1.2+46.*U,texture(u_solids,vec2(P.x,u_size.y-P.y)/u_size).x); vec2 j=vec2(sin(P.y/(38.*U)+T*4.),cos(P.x/(44.*U)+T*3.6))*2.*U*env+vec2(sin(P.y/(70.*U)+T*2.1)*5.,sin(P.x/(118.*U)-T*2.6)*8.)*U*env*free; j*=u_jelly; float dl=far(P+j); float big=ss(27.*U,15.*U,texture(u_solids,vec2(P.x,u_size.y-P.y)/u_size).y)*free; float r=(mix(5.,12.5+2.5*sin(P.x/(61.*U)+T*1.3),big)+.9*sin(T*5.+P.x/(90.*U)))*U*env*u_fat; float rim=r+(3.6+1.4*sin(T*3.+P.x/(160.*U)))*U*env*u_rim; 
  float sd=texture(u_solids,vec2(P.x,u_size.y-P.y)/u_size).x-u_core; float blk=ss(.7*px,-.7*px,sd); 
  c=mix(c,u_line,ss(rim+.7*px,rim-.7*px,dl)*ss(.04,.30,env)); float e=3.*U; vec2 gr=vec2(far(P+j+vec2(e,0.))-far(P+j-vec2(e,0.)),far(P+j+vec2(0.,e))-far(P+j-vec2(0.,e)))/(2.*e); float hh=sat(dl/max(r,.01)); float gs=2.6*U; vec2 gw2=vec2(hard(P+j+vec2(gs,0.))-hard(P+j-vec2(gs,0.)),hard(P+j+vec2(0.,gs))-hard(P+j-vec2(0.,gs)))/(2.*gs); float seam=ss(.80,.50,length(gw2))*ss(1.2*U,2.4*U,hard(P+j))*big*ss(.10,.45,env); vec3 N=normalize(vec3(gr*hh*hh*1.5,1.)); float low=ss(.25,.95,fract(P.y/(128.*U)+.12)); float ln=.5+.5*sin(P.x/(150.*U)+P.y/(44.*U)-T*2.2); vec3 jel=mix(mix(u_letter,vec3(1.,.45,.16),.25),vec3(1.,.62,.20),ss(.2,.8,ln)); jel=mix(jel,vec3(1.,.93,.72),.35*ss(.55,.1,hh)); jel*=.90+.34*dot(N.xy,normalize(vec2(-.5,-.85)))*hh; jel+=pow(sat(dot(N,normalize(vec3(-.42,-.62,.66)))),26.)*.55*ss(.2,.8,hh); jel*=1.-.07*grain; 
  // a picture is not a letter. it keeps its shape and takes the poster's colours
  float lip=ss(-.004,.002,wet+.052)*ss(.004,-.002,wet)*ss(.24,.32,t)*ss(.84,.76,t); vec3 pic=mix(Was(toU(P)),Next(toU(P)),cp); float L=dot(pic,vec3(.3,.59,.11)); vec3 duo=L<.5?mix(mix(u_line,vec3(.49,.22,.58),ss(0.,.28,L)),vec3(.92,.33,.53),ss(.22,.5,L)):mix(vec3(.94,.42,.13),vec3(.97,.80,.35),ss(.5,.95,L)); float st=abs(fract(L*5.+.12*(grain-.5))-.5); duo*=1.-.25*ss(.47,.5,st); duo=mix(duo,mix(vec3(.11,.59,.57),vec3(.96,.88,.72),ss(-.045,-.008,wet+.02*(grain-.5))),lip); duo=mix(duo,u_line,(ss(.008,.004,abs(wet+.052))+ss(.007,.004,abs(wet)))*ss(.24,.32,t)*ss(.84,.76,t)); float a0=(t-.085)*6.6-fr+.22*w.x+.2*w2.y,a1=(t-.80)*6.9-fr+.22*w2.x+.2*w.y; float f0=1./max(fwidth(a0)*u_px,1e-5),f1=1./max(fwidth(a1)*u_px,1e-5); float dry=ss(-.006,.006,a0)*ss(.006,-.006,a1); duo=mix(duo,u_line,max(ss(2.6*U,1.6*U,abs(a0)*f0),ss(2.6*U,1.6*U,abs(a1)*f1))); dry=max(dry,max(ss(2.6*U,1.6*U,abs(a0)*f0),ss(2.6*U,1.6*U,abs(a1)*f1))*step(.02,t)*step(t,.98)); jel=mix(jel,mix(pic,duo,u_duo*dry),blk); 
  // the letter as it was set stays printed inside the fat one, so small text can still be read
  vec2 q=toU(P+j); vec3 gw=textureLod(u_old,vec2(.004,.5),3.).rgb,gn=textureLod(u_new,vec2(.004,.5),3.).rgb; float core=mix(ss(.22,.75,distance(Was(q),gw)),ss(.22,.75,distance(Next(q),gn)),ch)*(1.-blk); jel=mix(jel,mix(page,mix(u_line,vec3(1.,.95,.80),big),ss(.05,.5,env)),core*mix(1.,mix(.86,1.,big),ss(0.,.8,env))); jel=mix(jel,u_line,seam*(1.-blk));
  c=mix(c,jel,ss(r+.7*px,r-.7*px,dl)*on*step(.0001,env)); o=vec4(c,1.); }`;

export default define({
  id: "poster",
  name: "Poster",
  line: "The letters swell, and inked bands of colour pour out of them until the page is a poster.",
  seconds: 3,
  moments: [[0, "Swells"], [0.18, "Floods the page"], [0.7, "Settles"]],
  controls: {
    letters: { group: "Letters", label: "Colour", hint: "The colour the letters swell up in.", at: 0.5, near: 1.5, eye: [0.33, 0.55], type: "color", value: "#f0441c" },
    fat: { group: "Letters", label: "Swelling", hint: "How fat the letters get.", at: 0.5, near: 1.5, eye: [0.33, 0.55], ends: ["Barely", "Bursting"], min: 0.2, max: 1.6, step: 0.05, value: 1 },
    jelly: { group: "Letters", label: "Wobble", hint: "How much the letters shake like jelly.", at: 0.5, near: 1.5, eye: [0.33, 0.55], move: [0.35, 0.62], ends: ["Still", "Like jelly"], min: 0, max: 2.5, step: 0.05, value: 1 },
    band: { group: "Bands", label: "Width", hint: "How wide each band of colour is.", at: 0.5, ends: ["Thin", "Broad"], min: 0.5, max: 2.2, step: 0.05, value: 1, unit: "×" },
    run: { group: "Bands", label: "Running out", hint: "How fast the bands stream away from the letters.", at: 0.5, move: [0.35, 0.62], ends: ["They stand", "They stream"], min: 0, max: 2.5, step: 0.05, value: 1 },
    flow: { group: "Bands", label: "How wet", hint: "How much the paint runs before it dries.", at: 0.5, ends: ["Neat rings", "Runny paint"], min: 0, max: 1.8, step: 0.05, value: 1 },
    hue: { group: "Bands", label: "Colour shift", hint: "Turns all the band colours round the colour wheel together.", at: 0.5, ends: ["One way", "The other way"], unit: "°", min: -150, max: 150, step: 5, value: 0 },
    vivid: { group: "Bands", label: "Colour strength", hint: "How strong the band colours are.", at: 0.5, ends: ["Grey", "Loud"], unit: "%", min: 0, max: 1.4, step: 0.05, value: 1 },
    ink: { group: "Ink", label: "Ink", hint: "The dark colour of the lines and outlines.", at: 0.5, near: 1.5, type: "color", value: "#1e1412" },
    rim: { group: "Ink", label: "Outline", hint: "How thick the dark edge round the letters is.", at: 0.5, near: 1.8, eye: [0.33, 0.55], ends: ["None", "Thick"], min: 0, max: 2.5, step: 0.05, value: 1 },
    pen: { group: "Ink", label: "Lines", hint: "How thick the lines between the bands are.", at: 0.5, near: 1.8, eye: [0.33, 0.55], ends: ["None", "Thick"], min: 0, max: 3, step: 0.05, value: 1 },
    worn: { group: "Ink", label: "Worn print", hint: "How patchy the ink is, like an old poster.", at: 0.5, near: 2.6, eye: [0.33, 0.25], ends: ["Fresh", "Old and patchy"], min: 0, max: 4, step: 0.1, value: 1 },
    duo: { group: "Pictures", label: "Poster pictures", hint: "How far your pictures take on the poster's colours.", at: 0.45, ends: ["As they are", "Poster colours"], unit: "%", min: 0, max: 1, step: 0.05, value: 1 },
  },
  make: (gl) => ({ seed: quad(gl, `uniform float u_cell,u_solid,u_core,u_stem; uniform sampler2D u_solids; ${SEED}`), jump: quad(gl, JUMP), far: quad(gl, `uniform float u_cell; ${FAR}`), soft: quad(gl, SOFT), poster: painted(gl, BODY) }),
  scene({ gl, tools, full, mesh, w, h, opts }) {
    const cell = Math.max(1, Math.max(w, h) / 1100);
    const W = Math.round(w / cell);
    const H = Math.round(h / cell);
    const core = Math.min(14, Math.min(w, h) / 40);
    let field = null;
    let solids = null;
    // the fields belong to this scene, so they go when the scene's own things go
    const keep = mesh([2]);
    const free = keep.free;
    keep.free = () => (field?.free(), solids?.free(), free());
    const measure = (base) => {
      const was = [gl.getParameter(gl.FRAMEBUFFER_BINDING), gl.getParameter(gl.VIEWPORT)];
      const spread = (seed, soft) => {
        let [a, b] = [target(gl, W, H), target(gl, W, H)];
        const pass = (tool, u) => {
          gl.bindFramebuffer(gl.FRAMEBUFFER, b.fbo);
          gl.viewport(0, 0, W, H);
          tool({ ...base, u_cell: cell, u_core: core, u_stem: 1.9, u_a: a.tex, ...u });
          full.draw();
          [a, b] = [b, a];
        };
        pass(tools.seed, seed);
        for (let s = 2 ** Math.ceil(Math.log2(Math.max(W, H))) / 2; s >= 1; s /= 2) pass(tools.jump, { u_step: s });
        pass(tools.jump, { u_step: 1 });
        pass(tools.far);
        if (soft) [[1, 0], [0, 1]].forEach((u_dir) => pass(tools.soft, { u_dir }));
        b.free();
        return a;
      };
      solids = spread({ u_solid: 1 });
      field = spread({ u_solid: 0, u_solids: solids.tex }, true);
      gl.bindFramebuffer(gl.FRAMEBUFFER, was[0]);
      gl.viewport(...was[1]);
    };
    return (t, sec, base) => {
      if (!field) measure(base);
      tools.poster({ ...base, u_field: field.tex, u_solids: solids.tex, u_core: core, u_letter: hex(opts.letters), u_line: hex(opts.ink), u_band: opts.band, u_flow: opts.flow, u_fat: opts.fat, u_jelly: opts.jelly, u_run: opts.run, u_hue: opts.hue / 360, u_vivid: opts.vivid, u_rim: opts.rim, u_pen: opts.pen, u_worn: opts.worn, u_duo: opts.duo });
      full.draw();
    };
  },
});
