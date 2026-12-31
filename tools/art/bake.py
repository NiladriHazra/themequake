"""draws the day and the night picture of every effect. from tools/art, dev server on 5174: python3 bake.py [ids]"""
import sys,base64,os,json
from playwright.sync_api import sync_playwright
OUT=os.path.join(os.path.dirname(os.path.abspath(__file__)),"../../apps/web/static/lab/v");os.makedirs(OUT,exist_ok=True)
src=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),"worlds.js")).read().replace("export const world","const world")+"\nreturn {world,worlds};"
with sync_playwright() as p:
    b=p.chromium.launch(args=["--use-angle=swiftshader","--enable-unsafe-swiftshader","--ignore-gpu-blocklist"]);g=b.new_page()
    g.on("pageerror",lambda e:print("ERR",str(e)[:600]));g.on("console",lambda m:print(m.text[:900]) if m.type=="error" else None)
    g.goto("http://localhost:5174/robots.txt")
    ids=sys.argv[1:] or g.evaluate("s=>Object.keys(new Function(s)().worlds)",src)
    for i in ids:
        for n,e in((0,"day"),(1,"night")):
            try:u=g.evaluate("""async([s,id,n])=>{const G=await import('/static/themequake/core/gl.js');const c=document.createElement('canvas');c.width=1920;c.height=1080;const l=c.getContext('webgl2',{preserveDrawingBuffer:true});
const put=G.program(l,G.FULL,G.HEAD+new Function(s)().world(id));const f=G.mesh(l,[2]).fill(new Float32Array([-1,-1,3,-1,-1,3]));l.viewport(0,0,1920,1080);put({u_size:[1920,1080],u_sec:0,u_hand:[0,0],u_on:0,u_night:n,u_open:0,u_seed:3});f.draw();return c.toDataURL('image/jpeg',.94)}""",[src,i,n])
            except Exception as x:print(i,str(x)[:900]);break
            open(f"{OUT}/{i}-{e}.jpg","wb").write(base64.b64decode(u.split(",")[1]))
    b.close()
