// one stylesheet for every switch. each one takes its colours from the text around it, and its size from --switch-size
const on = (attribute) => (attribute === "class" ? ".dark" : `[${attribute}="dark"]`);

export const css = (attribute) => {
  // one that is told where it belongs does not look at the page
  const D = `:is(:root${on(attribute)} theme-switch:not([within]),theme-switch[within][data-dark])`;
  return `
theme-switch{--s:var(--switch-size,40px);--line:color-mix(in srgb,currentColor 16%,transparent);--soft:color-mix(in srgb,currentColor 7%,transparent);--bg:var(--switch-ground,#fff);--spring:linear(0,.009,.035 2.1%,.141,.281 6.7%,.723 12.9%,.938 16.7%,1.017,1.077,1.121,1.149 24.3%,1.159,1.163,1.161,1.154 29.9%,1.129 32.8%,1.051 39.6%,1.017 43.1%,.991,.977 51%,.974 53.8%,.975 57.1%,.997 69.8%,1.003 76.9%,1.004 83.8%,1);--glide:cubic-bezier(.3,.7,0,1);
  display:inline-block;vertical-align:middle;font-size:calc(var(--s)*.35);line-height:1;letter-spacing:normal;-webkit-tap-highlight-color:transparent}
${D}{--bg:var(--switch-ground,#1d1d20)}
theme-switch[hidden]{display:none}
theme-switch *{box-sizing:border-box}
theme-switch button{all:unset;box-sizing:border-box;position:relative;display:inline-grid;place-items:center;cursor:pointer;touch-action:manipulation;user-select:none;-webkit-user-select:none}
/* never less than a fingertip, however small it is drawn */
theme-switch button::after{content:"";position:absolute;inset:50% auto auto 50%;width:max(100%,44px);height:max(100%,44px);translate:-50% -50%}
theme-switch button:focus-visible,theme-switch input:focus-visible+span{outline:2px solid currentColor;outline-offset:2px}
theme-switch svg{display:block;overflow:visible}
theme-switch input{position:absolute;opacity:0;width:1px;height:1px;margin:0;pointer-events:none}

/* the made objects: a canvas bigger than the button, so that its shadow and its light can fall on the page */
theme-switch .tq-made{all:unset;box-sizing:border-box;position:relative;display:block;width:calc(var(--s)*var(--w));height:calc(var(--s)*var(--h));cursor:pointer;user-select:none;-webkit-user-select:none;touch-action:pan-y}
theme-switch .tq-made canvas{position:absolute;left:calc(var(--s)*var(--ax)*-1);top:calc(var(--s)*var(--ay)*-1);width:calc(var(--s)*(var(--w) + 2*var(--ax)));height:calc(var(--s)*(var(--h) + 2*var(--ay)));pointer-events:none}
theme-switch .tq-made:is(.lever,.rocker,.lamp){touch-action:pan-x}
theme-switch .tq-made:is(button):focus-visible{outline-offset:6px;border-radius:calc(var(--s)*.3)}
/* the words printed beside a lever and under a groove, as on the front of an amplifier. a small one says only where it stands */
theme-switch .tq-made .names{position:absolute;display:flex;justify-content:space-between;font-size:max(11px,calc(var(--s)*.1));line-height:1;pointer-events:none}
theme-switch .tq-made .side{left:calc(100% + var(--s)*.02);top:50%;height:calc(var(--s)*.92);translate:0 -50%;flex-direction:column}
theme-switch .tq-made .under{left:calc(var(--s)*.3);right:calc(var(--s)*.3);top:calc(100% + var(--s)*.16);font-size:max(11px,calc(var(--s)*.14))}
theme-switch .names i{font-style:normal;transition:opacity .25s}
theme-switch:not([data-dark]) .names i+i,theme-switch[data-dark] .names i:first-child{opacity:.45}
theme-switch .tq-made[data-small] .names{inset:0 0 0 auto;height:auto;translate:none;width:calc(var(--s)*1.35);display:grid;align-items:center;font-size:calc(var(--s)*.37)}
theme-switch .tq-made[data-small] .names i{grid-area:1/1}
theme-switch:not([data-dark]) [data-small] .names i+i,theme-switch[data-dark] [data-small] .names i:first-child{opacity:0}
theme-switch .tq-made.mercury:focus-visible{border-radius:99px}
theme-switch .tq-made.glass{display:grid;grid-template-columns:repeat(3,1fr);font-weight:500}
theme-switch .tq-made .lens{position:absolute;left:0;top:0;border-radius:99px;pointer-events:none}
/* where the page cannot be bent: what lies under the words is softened, and the drop has a lighter edge */
theme-switch .tq-made.glass[data-frost]::before{content:"";position:absolute;inset:0;border-radius:99px;pointer-events:none}
theme-switch .tq-made.glass[data-frost]::before,theme-switch .tq-made[data-frost] .lens{-webkit-backdrop-filter:blur(8px) saturate(1.3);backdrop-filter:blur(8px) saturate(1.3)}
theme-switch .tq-made[data-frost] .lens{box-shadow:inset 0 0 0 1px #ffffff80,inset 0 1px 3px #ffffffb3,0 1px 5px #0000002e}
theme-switch .tq-made label{cursor:pointer;display:grid}
theme-switch .tq-made.glass input:focus-visible+span{outline-color:var(--ring,#4c8dff)}
theme-switch .tq-made.glass span{color:transparent;border-radius:99px;margin:calc(var(--s)*.055);overflow:hidden}
theme-switch .tq-made.wheel .grip{position:absolute;inset:0;touch-action:none;cursor:ns-resize}
theme-switch .tq-made.wheel label{position:absolute;inset:0;opacity:0;pointer-events:none}
theme-switch .tq-made.wheel:has(:focus-visible){outline:2px solid currentColor;outline-offset:6px;border-radius:calc(var(--s)*.2)}
theme-switch .tq-made:is(.shutter,.jelly):focus-visible{border-radius:99px}
theme-switch .tq-made.slide:focus-visible{border-radius:99px}
theme-switch .tq-made.flap{font-weight:600;letter-spacing:-.02em}
theme-switch .tq-made.wheel{font-weight:500}
theme-switch .tq-made.dial .grip{position:absolute;left:50%;bottom:0;width:calc(var(--s)*.86);height:calc(var(--s)*.86);translate:-50% calc(var(--s)*-.02);border-radius:50%;touch-action:none;cursor:grab}
theme-switch .tq-made.dial:active .grip{cursor:grabbing}
theme-switch .tq-made.dial label{position:absolute;width:max-content;font-size:max(11px,calc(var(--s)*.105));padding:.6em .8em;opacity:.55;transition:opacity .25s;white-space:nowrap}
theme-switch .tq-made.dial label:hover,theme-switch .tq-made.dial label:has(:checked){opacity:1}
theme-switch .tq-made.dial [data-v=light]{right:calc(50% + var(--s)*.4);top:calc(var(--s)*.33)}
theme-switch .tq-made.dial [data-v=dark]{left:calc(50% + var(--s)*.4);top:calc(var(--s)*.33)}
theme-switch .tq-made.dial [data-v=system]{left:50%;bottom:calc(var(--s)*.9);translate:-50% 0}

theme-switch .tq-made.dial[data-small] .grip{left:calc(var(--s)*.5);width:var(--s);height:var(--s);translate:-50% 0}
theme-switch .tq-made.dial[data-small] label{inset:0 0 0 auto;translate:none;width:calc(var(--s)*1.35);padding:0;align-items:center;font-size:calc(var(--s)*.37);opacity:0;pointer-events:none}
theme-switch .tq-made.dial[data-small] label:has(:checked){opacity:1}
theme-switch .tq-made:is(.rocker,.key){font-weight:600}

/* button: the sun draws its rays in and a moon is bitten out of it */
theme-switch .tq-button{width:var(--s);height:var(--s);border-radius:50%;transition:background .2s,scale .25s var(--glide)}
theme-switch .tq-button:active{scale:.92}
theme-switch .tq-button svg{width:52%;height:52%}
theme-switch .tq-button .disc{transform-origin:12px 12px;scale:.58;transition:scale .55s var(--spring)}
theme-switch .tq-button .bite{translate:11px -11px;transition:translate .5s var(--glide)}
theme-switch .tq-button .rays{transform-origin:12px 12px;transition:rotate .6s var(--spring)}
theme-switch .tq-button .rays line{stroke-dasharray:3;stroke-dashoffset:0;transition:stroke-dashoffset .28s var(--glide) calc(.16s + var(--i)*.022s),opacity .1s calc(.16s + var(--i)*.022s)}
${D} .tq-button .disc{scale:1}
${D} .tq-button .bite{translate:0 0;transition-delay:.06s}
${D} .tq-button .rays{rotate:-60deg}
${D} .tq-button .rays line{stroke-dashoffset:3;opacity:0;transition-delay:calc(var(--i)*.012s),calc(.14s + var(--i)*.012s)}

/* slide: the plain one. the knob stretches a little under the finger */
theme-switch .tq-slide{width:calc(var(--s)*1.7);height:var(--s);border-radius:99px;background:var(--soft);box-shadow:inset 0 0 0 1px var(--line)}
theme-switch .tq-slide .knob{position:absolute;left:calc(var(--s)*.1);top:calc(var(--s)*.1);width:calc(var(--s)*.8);height:calc(var(--s)*.8);border-radius:99px;background:currentColor;display:grid;place-items:center;transition:translate .5s var(--spring),width .22s var(--glide)}
theme-switch .tq-slide:active .knob{width:calc(var(--s)*.95)}
theme-switch .tq-slide svg{width:calc(var(--s)*.44);height:calc(var(--s)*.44);grid-area:1/1;color:var(--bg);transition:scale .4s var(--spring),opacity .2s,rotate .5s var(--glide)}
theme-switch .tq-slide .m{scale:.4;opacity:0;rotate:-70deg}
${D} .tq-slide .knob{translate:calc(var(--s)*.7) 0}
${D} .tq-slide:active .knob{translate:calc(var(--s)*.55) 0}
${D} .tq-slide .s{scale:.4;opacity:0;rotate:70deg}
${D} .tq-slide .m{scale:1;opacity:1;rotate:0deg}

/* word: for a footer or a menu. the letters roll over one by one */
theme-switch .tq-word{display:inline-flex;padding:.35em 0;font-size:var(--switch-text,1rem);line-height:1.2}
theme-switch .tq-word>span{display:inline-grid;overflow:hidden;overflow:clip;overflow-clip-margin:.08em}
theme-switch .tq-word>span>span{grid-area:1/1;display:flex;justify-content:center;white-space:pre}
theme-switch .tq-word i{font-style:normal;transition:translate .5s var(--glide) calc(var(--i)*.03s)}
theme-switch .tq-word .b i{translate:0 125%}
theme-switch .tq-word::before{content:"";position:absolute;left:0;right:0;bottom:.15em;height:1px;background:currentColor;opacity:.35;transition:opacity .2s}
theme-switch .tq-word:hover::before{opacity:1}
${D} .tq-word .a i{translate:0 -125%}
${D} .tq-word .b i{translate:0 0}

/* three: light, dark, or the device */
theme-switch .tq-three{all:unset;box-sizing:border-box;position:relative;display:inline-grid;grid-template-columns:repeat(3,1fr);border-radius:99px;padding:calc(var(--s)*.09);background:var(--soft);box-shadow:inset 0 0 0 1px var(--line);height:var(--s)}
theme-switch .tq-three label{position:relative;display:grid;cursor:pointer;touch-action:manipulation}
theme-switch .tq-three label>span{display:flex;align-items:center;justify-content:center;gap:.45em;min-width:calc(var(--s)*.94);padding:0 .7em;border-radius:99px;opacity:.62;transition:opacity .2s;position:relative}
theme-switch .tq-three label::after{content:"";position:absolute;inset:min(0px,calc((var(--s)*.82 - 44px)/2)) 0}
theme-switch .tq-three label:hover>span{opacity:1}
theme-switch .tq-three svg{width:calc(var(--s)*.42);height:calc(var(--s)*.42)}
theme-switch .tq-three .thumb{position:absolute;inset:calc(var(--s)*.09) auto calc(var(--s)*.09) calc(var(--s)*.09);width:calc((100% - var(--s)*.18)/3);border-radius:99px;background:var(--bg);box-shadow:0 1px 2px #0003,0 0 0 1px var(--line);transition:translate .42s var(--glide)}
theme-switch[data-mode=dark] .tq-three .thumb{translate:100% 0}
theme-switch[data-mode=system] .tq-three .thumb{translate:200% 0}
theme-switch[data-mode=light] .tq-three label:nth-of-type(1)>span,theme-switch[data-mode=dark] .tq-three label:nth-of-type(2)>span,theme-switch[data-mode=system] .tq-three label:nth-of-type(3)>span{opacity:1}

/* menu: one small button, three named choices */
theme-switch .tq-menu{display:inline-block;position:relative}
theme-switch .tq-menu>button{width:var(--s);height:var(--s);border-radius:calc(var(--s)*.26);box-shadow:inset 0 0 0 1px var(--line);transition:background .2s}
theme-switch .tq-menu>button:hover,theme-switch .tq-menu>button[aria-expanded=true]{background:var(--soft)}
theme-switch .tq-menu>button svg{width:46%;height:46%;grid-area:1/1;transition:scale .4s var(--spring),opacity .2s,rotate .45s var(--glide)}
theme-switch .tq-menu .m{scale:.3;opacity:0;rotate:-80deg}
${D} .tq-menu>button .s{scale:.3;opacity:0;rotate:80deg}
${D} .tq-menu>button .m{scale:1;opacity:1;rotate:0deg}
theme-switch [popover]{position:fixed;inset:auto;margin:0;border:0;padding:5px;min-width:168px;border-radius:13px;font-size:14px;color:inherit;background:var(--bg);box-shadow:0 0 0 1px var(--line),0 12px 32px -8px #0000004d;opacity:0;scale:.96;transform-origin:var(--from,top right);transition:opacity .16s,scale .22s var(--glide),overlay .22s allow-discrete,display .22s allow-discrete}
theme-switch [popover]:popover-open{opacity:1;scale:1}
@starting-style{theme-switch [popover]:popover-open{opacity:0;scale:.96}}
theme-switch [popover] button{display:flex;align-items:center;gap:10px;width:100%;height:38px;padding:0 10px;border-radius:9px}
theme-switch [popover] button::after{display:none}
theme-switch [popover] button:hover,theme-switch [popover] button:focus-visible{background:var(--soft)}
theme-switch [popover] button:focus-visible{outline-offset:-2px}
theme-switch [popover] svg{width:17px;height:17px}
theme-switch [popover] .tick{margin-left:auto;opacity:0}
theme-switch [popover] [aria-checked=true] .tick{opacity:1}

@media (prefers-reduced-motion:reduce){theme-switch,theme-switch *,theme-switch *::before{transition:none!important;animation:none!important}}
@media (forced-colors:active){theme-switch button,theme-switch .tq-three{border:1px solid ButtonText}theme-switch .knob,theme-switch .thumb{background:ButtonText!important;forced-color-adjust:none}}
`;
};
