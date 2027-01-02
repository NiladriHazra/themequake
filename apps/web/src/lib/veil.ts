// what somebody sees first. the page is there from the start, and a sheet in the colour of the other theme lies over it. on it a seismograph
// writes its line, and the line gets more and more uneasy until everything is there for what follows (see quake.ts).
// this part stands in the page as it is sent, as text, so it is drawn with the very first picture and waits for nothing

/** Where the line is, off its middle, at a place along it (page pixels) and a time (seconds). The same words are used in the shader. */
export const WAVE = `float wave(float x,float t){ float u=min(t,1.8),e=.22+.78*pow(abs(sin(x*.0061-t*1.9)),3.)+1.5*pow(abs(sin(x*.0027+t*2.3)),22.),g=1.6+8.*u*u;
  return g*e*(sin(x*.043-t*19.)+.7*sin(x*.097+t*27.)+.45*sin(x*.19-t*41.)); }`;
/** Seconds the line needs to get across. */
export const WRITE = 0.85;
/** How thick it is, half of it, in page pixels. */
export const THICK = 2.3;

export type Veil = { el: HTMLElement; t: number; up: boolean; take: (skip: (x: number, y: number) => void) => number; done: () => void };
declare global {
  interface Window {
    veil?: Veil;
  }
}

// it opens along the line: after a while with nothing to follow, or at once for somebody who wants to get on
export const VEIL = `(()=>{
const d=document.documentElement,el=document.querySelector(".veil"),c=el&&el.firstElementChild,g=c&&c.getContext("2d");
const nav=performance.getEntriesByType("navigation")[0];
if(!g||location.hash||scrollY>0||matchMedia("(prefers-reduced-motion: reduce)").matches||(nav&&nav.type==="back_forward")||(navigator.connection&&navigator.connection.saveData))return;
d.classList.add("veiled");
const ground=getComputedStyle(el).backgroundColor,keys=["pointerdown","keydown","wheel","touchmove","scroll"];
let last=0,gone=-1,skip=null,frame=0,over=false;
const v=window.veil={el,t:0,up:true,take(f){skip=f;cancelAnimationFrame(frame);return v.t},done(){if(over)return;over=true;v.up=false;cancelAnimationFrame(frame);d.classList.remove("veiled");keys.forEach(k=>removeEventListener(k,away,true))}};
const away=e=>{if(e.type==="scroll"&&scrollY<2)return;
if(skip){const f=skip;skip=()=>{};f(e.clientX??-1,e.clientY??-1)}else open()};
const open=()=>{if(gone<0){gone=0;v.up=false;el.style.background="none";el.style.pointerEvents="none"}};
keys.forEach(k=>addEventListener(k,away,{capture:true,passive:true}));
const wave=(x,t)=>{const u=Math.min(t,1.8),e=.22+.78*Math.abs(Math.sin(x*.0061-t*1.9))**3+1.5*Math.abs(Math.sin(x*.0027+t*2.3))**22,a=1.6+8*u*u;
return a*e*(Math.sin(x*.043-t*19)+.7*Math.sin(x*.097+t*27)+.45*Math.sin(x*.19-t*41))};
const draw=now=>{frame=0;
const s=last?Math.max(0,Math.min((now-last)/1000,.1)):0;last=now;v.t+=s;
const w=el.clientWidth,h=el.clientHeight,r=Math.min(devicePixelRatio||1,2);
if(c.width!==Math.round(w*r)||c.height!==Math.round(h*r)){c.width=Math.round(w*r);c.height=Math.round(h*r)}
g.setTransform(r,0,0,r,0,0);g.clearRect(0,0,w,h);
if(gone<0&&v.t>3)open();
if(gone>=0){gone+=s;const k=Math.min(gone/.5,1),by=k*k*(.4+.6*k)*(h*.5+40);g.fillStyle=ground;
if(k>=1)return v.done();
for(const u of[-1,1]){g.beginPath();g.moveTo(0,h/2+u*(h/2+60));for(let x=0;x<=w+6;x+=6)g.lineTo(x,h/2+u*by+wave(x,v.t)*(1+k*3));g.lineTo(w,h/2+u*(h/2+60));g.fill()}}
const e=1-(1-Math.min(v.t/${WRITE},1))**2.2,to=e*w*1.02;
const ink=g.createLinearGradient(0,0,w,0);[["#ff8a5c",0],["#f2609f",.3],["#9a6bff",.6],["#5f8dff",1]].forEach(([q,a])=>ink.addColorStop(a,q));
g.strokeStyle=ink;g.lineWidth=${THICK * 2};g.lineJoin=g.lineCap="round";g.globalAlpha=gone<0?1:Math.max(0,1-gone*5);
g.beginPath();for(let x=-4;x<=to;x+=2)g.lineTo(x,h/2+wave(x,v.t));g.stroke();
if(e<1){g.beginPath();const y=h/2+wave(to,v.t),glow=g.createRadialGradient(to,y,0,to,y,46);glow.addColorStop(0,"#ff9a6a88");glow.addColorStop(1,"#f2609f00");g.fillStyle=glow;g.fillRect(to-46,y-46,92,92);g.beginPath();g.arc(to,y,${THICK * 2.2},0,7);g.fillStyle=ink;g.fill()}
g.globalAlpha=1;
frame=requestAnimationFrame(draw)};
draw(performance.now())})()`;
