# bakes the strips and stills from the effects themselves. run from apps/web with the dev server on 5174
import sys,base64
from playwright.sync_api import sync_playwright
only=sys.argv[1:] 
JS='''async([id,W,H,y0,h0,k,n])=>{
 const {effects}=await import('/src/lib/effects.ts');const {sample,film}=await import('/src/lib/films.ts');
 const e=effects.find(x=>x.id===id);
 const on=await sample(e.page,W,H,k);const f=await film(e.fx(),on,true);
 const out=document.createElement('canvas');out.width=W*k;out.height=h0*k;const o=out.getContext('2d');
 const c=document.createElement('canvas').getContext('2d');
 for(let i=0;i<n;i++){const t=(i+.5)/n;f(t);c.clearRect?.(0,0,9999,9999);f.onto(c);const x=Math.round(i*W*k/n),x2=Math.round((i+1)*W*k/n);o.drawImage(c.canvas,x,y0*k,x2-x,h0*k,x,0,x2-x,h0*k)}
 const s=document.createElement('canvas');s.width=W*k;s.height=H*k;f(e.best);f.onto(s.getContext('2d'));
 const st=document.createElement('canvas');st.width=960;st.height=600;st.getContext('2d').drawImage(s,0,0,960,600);
 return [out.toDataURL('image/webp',.82),st.toDataURL('image/webp',.8)]}'''
with sync_playwright() as p:
    b=p.chromium.launch(args=["--use-angle=swiftshader","--enable-unsafe-swiftshader","--ignore-gpu-blocklist"])
    g=b.new_page(viewport={"width":800,"height":600});g.goto("http://localhost:5174/");g.wait_for_timeout(3000)
    ids=only or ["hammerfall","zip","symbiote","event-horizon","night-shift","tablecloth","nine-lives","downpour","heat-vision","deadweight","liquid-eclipse","departures"]
    for i in ids:
        g.goto("http://localhost:5174/404x");g.wait_for_timeout(1500)
        r=g.evaluate(JS,[i,1280,800,110,330,1.5,64])
        for d,x in zip(("strips","stills"),r): open(f"static/{d}/{i}.webp","wb").write(base64.b64decode(x.split(",")[1]))
        print(i,flush=True)
    b.close()
