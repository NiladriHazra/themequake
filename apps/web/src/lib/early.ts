// what is pressed on a switch before it is alive, or while it comes alive under the finger, is kept and done once.
// it stands in the page as it is sent, as text, so that it listens before any other script is there
/** Kept here: the card that was pressed, and the choice that was pressed on it. Each `Look` takes its own. */
// a browser sends no click when what was pressed is gone by the time it is let go, or, after a touch, sends it to what stands there now. so a
// release waits a moment for a click of the browser's own, and is played only if none comes
export const EARLY = `if(!window.early){
let down=null,wait=0,did=null;
const all=window.early=new Map,on=(k,f)=>addEventListener(k,f,true);
const find=t=>{const b=t.closest?.(".wait,theme-switch:not(:defined)"),card=b&&b.closest("article");return card?{card,t,v:t.closest("[data-v]")?.dataset.v}:null};
const play=d=>{all.set(d.card,d.v);dispatchEvent(new Event("early"))};
on("click",e=>{
const d=find(e.target);
if(d)all.set(d.card,d.v);
else if(e.isTrusted&&did&&did.card.contains(e.target)&&e.target.closest(".tq-made")){
if(wait)clearTimeout(wait),wait=0;else if(did.touch&&performance.now()-did.at<500)e.preventDefault(),e.stopImmediatePropagation();
did=null}});
on("pointerdown",e=>{down=e.button?null:find(e.target)});
on("pointercancel",()=>{down=null});
on("pointerup",e=>{
const d=down;down=null;
if(!d||d.t.isConnected)return;
const t=document.elementFromPoint(e.clientX,e.clientY),b=t&&t.closest(".wait,.tq-made");
if(!b||!d.card.contains(b)||t.closest("[data-v]")?.dataset.v!==d.v)return;
did=d;d.touch=e.pointerType!=="mouse";
wait=setTimeout(()=>{wait=0;d.at=performance.now();play(d)},d.touch?80:0)});
on("keydown",e=>{if(e.key===" ")down=find(e.target)});
on("keyup",e=>{if(e.key===" "){const d=down;down=null;if(d&&!d.t.isConnected)play(d)}})}`;

/** The same for somebody who came here by a link, where no page was sent. */
export function listen() {
  if (window.early) return;
  const s = document.createElement("script");
  s.textContent = EARLY;
  document.head.append(s);
}
