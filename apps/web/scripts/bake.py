# saves the still of every tile, drawn by the same code that brings it to life.
# run from apps/web with the dev server on 5174: python3 scripts/bake.py [ids...]
import sys, base64, os
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b = p.chromium.launch(args=["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"])
    os.makedirs("static/stills", exist_ok=True)
    g = b.new_page(); g.on("pageerror", lambda e: print("ERR", str(e)[:800]))
    g.goto("http://localhost:5174/robots.txt")
    ids = sys.argv[1:] or g.evaluate("async () => (await import('/src/lib/effects.ts')).effects.map((e) => e.id)")
    for i in ids:
        for night, end in ((0, ""), (1, "-night")):
            u = g.evaluate("""async ([id, night]) => { const { paintTile } = await import('/src/lib/alive.ts'); const c = document.createElement('canvas'); c.width = 1040; c.height = 585; await paintTile(id, c, { sec: 0, hand: [0, 0], on: 0, night }); return c.toDataURL('image/webp', .82) }""", [i, night])
            open(f"static/stills/{i}{end}.webp", "wb").write(base64.b64decode(u.split(",")[1]))
        print(i, flush=True)
    b.close()
