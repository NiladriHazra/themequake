// one stylesheet for every switch. each one takes its colours from the text around it, and its size from --switch-size
const on = (attribute) => (attribute === "class" ? ".dark" : `[${attribute}="dark"]`);

export const css = (attribute) => {
  const D = `:root${on(attribute)} theme-switch`;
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

/* eclipse: the moon slides across the sun and leaves the ring lit */
theme-switch .tq-eclipse{width:var(--s);height:var(--s);border-radius:50%;transition:scale .25s var(--glide)}
theme-switch .tq-eclipse:active{scale:.92}
theme-switch .tq-eclipse svg{width:62%;height:62%}
theme-switch .tq-eclipse .moon{translate:22px -14px;transition:translate .7s cubic-bezier(.5,0,.1,1)}
theme-switch .tq-eclipse .ring{transform-origin:12px 12px;transition:opacity .25s .3s,scale .6s var(--spring) .28s,rotate .7s var(--glide)}
${D} .tq-eclipse .moon{translate:.7px -.5px}
${D} .tq-eclipse .ring{scale:.78;opacity:0;rotate:40deg;transition-delay:.12s}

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

/* sky: a small window. clouds sink, stars come out, and the sun passes behind the moon */
theme-switch .tq-sky{width:calc(var(--s)*2.1);height:var(--s);border-radius:99px;overflow:hidden;isolation:isolate;background:linear-gradient(#3f8fd8,#8cc6f2);box-shadow:inset 0 0 0 1px #0000001f}
theme-switch .tq-sky::before{content:"";position:absolute;inset:0;background:linear-gradient(#0b1030,#2b2f63);opacity:0;transition:opacity .6s}
theme-switch .tq-sky::after{z-index:5;border-radius:99px;box-shadow:inset 0 .09em .2em #0000004d,inset 0 -.05em .1em #ffffff47;inset:0;width:auto;height:auto;translate:none}
theme-switch .tq-sky .stars,theme-switch .tq-sky .clouds{position:absolute;inset:0;width:100%;height:100%;transition:translate .7s var(--glide),opacity .4s}
theme-switch .tq-sky .stars{translate:0 -70%;opacity:0}
theme-switch .tq-sky .stars path{transform-box:fill-box;transform-origin:center;animation:tq-star 2.6s ease-in-out infinite alternate;animation-delay:calc(var(--i)*-.55s)}
theme-switch .tq-sky .clouds .far{opacity:.55}
theme-switch .tq-sky .orb{position:absolute;left:calc(var(--s)*.1);top:calc(var(--s)*.1);width:calc(var(--s)*.8);height:calc(var(--s)*.8);border-radius:50%;overflow:hidden;background:radial-gradient(circle at 35% 30%,#ffe9a0,#ffc531 60%,#f2a71b);box-shadow:0 .1em .35em #0006,0 0 0 calc(var(--s)*.16) #ffffff1f,0 0 0 calc(var(--s)*.36) #ffffff17;transition:translate .6s var(--glide);z-index:2}
theme-switch .tq-sky .orb svg{position:absolute;inset:0;width:100%;height:100%;translate:102% 0;transition:translate .6s var(--glide)}
theme-switch .tq-sky:hover .orb{translate:calc(var(--s)*.05) 0}
${D} .tq-sky::before{opacity:1}
${D} .tq-sky .stars{translate:0 0;opacity:1}
${D} .tq-sky .clouds{translate:0 90%;opacity:0}
${D} .tq-sky .orb{translate:calc(var(--s)*1.1) 0}
${D} .tq-sky:hover .orb{translate:calc(var(--s)*1.05) 0}
${D} .tq-sky .orb svg{translate:0 0}
@keyframes tq-star{from{scale:.7;opacity:.6}to{scale:1;opacity:1}}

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

/* cards: for a settings page. each one is a picture of what you will get */
theme-switch[look=cards]{display:block;font-size:14px}
theme-switch .tq-cards{all:unset;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px}
theme-switch .tq-cards label{cursor:pointer;display:grid;gap:10px;touch-action:manipulation;position:relative}
theme-switch .tq-cards .pic{display:block;border-radius:12px;box-shadow:0 0 0 1px var(--line);overflow:hidden;aspect-ratio:16/10;transition:box-shadow .2s;position:relative}
theme-switch .tq-cards label:hover .pic{box-shadow:0 0 0 1px color-mix(in srgb,currentColor 45%,transparent)}
theme-switch .tq-cards svg{width:100%;height:100%}
theme-switch .tq-cards .name{display:flex;align-items:center;gap:8px}
theme-switch .tq-cards .name::before{content:"";flex:none;width:16px;height:16px;border-radius:50%;box-shadow:inset 0 0 0 1.5px color-mix(in srgb,currentColor 45%,transparent);transition:box-shadow .22s var(--glide)}
theme-switch[data-mode=light] .tq-cards label:nth-of-type(1) .pic,theme-switch[data-mode=dark] .tq-cards label:nth-of-type(2) .pic,theme-switch[data-mode=system] .tq-cards label:nth-of-type(3) .pic{box-shadow:0 0 0 2px currentColor}
theme-switch[data-mode=light] .tq-cards label:nth-of-type(1) .name::before,theme-switch[data-mode=dark] .tq-cards label:nth-of-type(2) .name::before,theme-switch[data-mode=system] .tq-cards label:nth-of-type(3) .name::before{box-shadow:inset 0 0 0 5px currentColor}

@media (prefers-reduced-motion:reduce){theme-switch,theme-switch *,theme-switch *::before{transition:none!important;animation:none!important}}
@media (forced-colors:active){theme-switch button,theme-switch .tq-three,theme-switch .pic{border:1px solid ButtonText}theme-switch .knob,theme-switch .thumb{background:ButtonText!important;forced-color-adjust:none}}
`;
};
