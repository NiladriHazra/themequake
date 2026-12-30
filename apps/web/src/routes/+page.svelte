<script lang="ts">
 import {onMount} from 'svelte';
 import {page} from '$app/state';
 const names=['Ink Bloom','Long Cat','Solar Eclipse','Riptide','Warp Drive','Murmuration'];
 const ids=['ink','cat','eclipse','tide','vortex','flock'];
 const times=[1620,2480,1440,1550,1300,1760];
 const url=$derived(page.url.origin+'/');
 let dark=$state(false), speed=$state(1), busy=$state(false),selected=$state(0),copied=$state(false),dialog:HTMLDialogElement;
 let duration=$derived(Math.round(times[selected]!/speed));
 let snippet=$derived(`<button id="theme">Switch theme</button>
<style>
  html { background: #faf9f4; color: #151515 }
  html[data-theme="dark"] {
    background: #151515; color: #faf9f4;
  }
</style>
<script type="module">
  import { switchTheme } from '/afterdark/index.js';

  document.querySelector('#theme').onclick = () =>
    switchTheme({
      effect: '${ids[selected]}',
      duration: ${duration}
    });
<\/script>`);
 function set(d:boolean){dark=d;document.documentElement.dataset.theme=d?'dark':'light';try{localStorage.setItem('ad-theme',d?'dark':'light')}catch{}}
 onMount(()=>{try{set(localStorage.getItem('ad-theme')==='dark')}catch{}});
 function docs(i:number){selected=i;copied=false;dialog.showModal()}
 async function play(i:number,e:MouseEvent){
 if(busy)return;selected=i;busy=true;const d=!dark;
 try{const path='/afterdark/index.js'; const {switchTheme}=await import(/* @vite-ignore */path);
 await switchTheme({dark:d,effect:ids[i],duration:Math.round(times[i]!/speed),origin:e.detail?[e.clientX/innerWidth,e.clientY/innerHeight]:[.5,.5],apply:set})}catch{set(d)}finally{busy=false}}
 async function copy(){try{await navigator.clipboard.writeText(snippet);copied=true}catch{const range=document.createRange();range.selectNodeContents(dialog.querySelector('code')!);getSelection()?.removeAllRanges();getSelection()?.addRange(range)}}
</script>
<svelte:head>
 <title>Afterdark | Theme switchers</title>
 <meta name="description" content="Try six full-page light and dark transitions, from ink blooms to an impossibly long cat. Download the dependency-free Rust, WebAssembly and WebGL library."/>
 <link rel="canonical" href={url}/><meta property="og:type" content="website"/><meta property="og:title" content="Afterdark | Theme switchers"/><meta property="og:description" content="Six playful theme transitions for the web."/><meta property="og:url" content={url}/><meta property="og:image" content={url+'cover.webp'}/><meta name="twitter:card" content="summary_large_image"/><meta name="twitter:title" content="Afterdark | Theme switchers"/><meta name="twitter:description" content="Six playful theme transitions for the web."/><meta name="twitter:image" content={url+'cover.webp'}/>
 {@html `<script type="application/ld+json">${JSON.stringify({'@context':'https://schema.org','@type':'WebSite',name:'Afterdark',url})}</script>`}
</svelte:head>
{#snippet icon(name:string,size=20)}
<svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
 {#if name==='download'}<path d="M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5"/>
 {:else if name==='code'}<path d="m7 7-5 5 5 5m10-10 5 5-5 5M14 4l-4 16"/>
 {:else if name==='moon'}<path d="M20.7 14A9 9 0 0 1 10 3.3 9 9 0 1 0 20.7 14Z"/>
 {:else if name==='sun'}<circle cx="12" cy="12" r="4"/><path d="M12 1v2m0 18v2M1 12h2m18 0h2M4 4l1.5 1.5m13 13L20 20M4 20l1.5-1.5m13-13L20 4"/>
 {:else if name==='speed'}<path d="M4 19a10 10 0 1 1 16 0H4Zm8-5 5-6M5 13h1m1-5 1 1m4-3v1"/><circle cx="12" cy="14" r="1"/>
 {:else if name==='down'}<path d="m6 9 6 6 6-6"/>
 {:else if name==='close'}<path d="M6 6l12 12M6 18 18 6"/>
 {:else if name==='play'}<path fill="currentColor" stroke-width="2" d="M7 4.5v15l12-7.5Z"/>
 {:else}<rect x="8" y="8" width="13" height="13" rx="3"/><path d="M15 5V3H3v12h2"/>{/if}
</svg>
{/snippet}
<header><nav>
 <div class="brand"><svg viewBox="0 0 40 40" width="35" height="35" fill="currentColor" aria-hidden="true"><path d="M20 3a17 17 0 0 0 0 34Z"/>{#each Array(11) as _,i}<path d="M21 18.4H39V21.6H21Z" transform={'rotate('+(i-5)*16+' 20 20)'}/>{/each}</svg>Afterdark</div>
 <button class="how" onclick={()=>docs(selected)}>How to use</button>
 <a class="pill" href="/afterdark.zip" download>{@render icon('download',17)} Download</a>
 <button class="mode" onclick={e=>play(selected,e)} aria-label={'Switch to '+(dark?'light':'dark')+' mode'}>{@render icon(dark?'sun':'moon',21)}</button>
</nav></header>
<main>
 <section><div><h1>Theme switchers<span>.</span></h1><p>Click a preview to switch the entire page between light and dark.</p></div>
 <label>{@render icon('speed',18)} {speed}× speed {@render icon('down',14)}<select aria-label="Animation speed" bind:value={speed}>{#each [.25,.5,1,1.5,2] as rate}<option value={rate}>{rate}× speed</option>{/each}</select></label></section>
 <div class="gallery">
 {#each names as name,i}
 <article>
 <button class="preview" aria-label={'Play '+name} onclick={e=>play(i,e)}><img src={'/'+i+'.webp'} alt="" width="840" height="560"/><span class="play">{@render icon('play',17)}</span></button>
 <div class="caption"><button class="title" onclick={e=>play(i,e)}><small>0{i+1}</small>{name}</button><button class="code" title="View code" aria-label={'Code for '+name} onclick={()=>docs(i)}>{@render icon('code',20)}</button></div>
 </article>
 {/each}
 </div>
 <footer>Afterdark <span>Rust / Wasm / WebGL</span></footer>
</main>
<dialog bind:this={dialog}>
 <div class="caption"><h2>{names[selected]}</h2><button aria-label="Close" onclick={()=>dialog.close()}>{@render icon('close')}</button></div>
 <p>Unzip the download into your public directory so <b>/afterdark/index.js</b> is served. Paste this into your HTML.</p>
 <pre><code>{snippet}</code></pre>
 <div class="caption"><a href="/afterdark.zip" download>{@render icon('download',17)} Download library</a><button class="pill" onclick={copy}>{@render icon('copy',16)} {copied?'Copied':'Copy code'}</button></div>
</dialog>
