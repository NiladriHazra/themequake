# painted worlds for the pages: python paint.py <paintings> <cutouts> <out> <pages.json> [ids]     needs numpy, scipy and pillow
# the paintings are Niladri's own four (a launch, b tower, c landing, d engines) and are not in this repository. cutouts come from set.py --cut 1
# every page gets two pictures: all of it, and only what stands in front of the word
import json, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from scipy.ndimage import uniform_filter as box, gaussian_filter as G
SRC,CUT,OUT,LIST,*IDS=sys.argv[1:]
W,H=1920,1080
def load(k,x=0,y=0,w=3456):
    return np.asarray(Image.open(f'{SRC}/{k}.png').convert('RGB').crop((x,y,x+w,y+w*9//16)).resize((W,H),Image.LANCZOS),np.float32)/255
def ss(a,b,x):
    t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
def soft(m,r): return np.asarray(Image.fromarray((np.clip(m,0,1)*255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(r)),np.float32)/255
def save(n,rgb,a=None):
    q=(np.clip(rgb,0,1)*255+.5).astype(np.uint8)
    if a is not None: q=np.dstack([q,(np.clip(a,0,1)*255+.5).astype(np.uint8)])
    Image.fromarray(q).save(f'{OUT}/{n}')
yy,xx=np.mgrid[0:H,0:W].astype(np.float32); yy/=H; xx/=W

def poly(pts,r=2):
    i=Image.new('L',(W,H));ImageDraw.Draw(i).polygon([(x*W,y*H) for x,y in pts],fill=255);return soft(np.asarray(i,np.float32)/255,r)
L=np.array([.3,.55,.15],np.float32)

def rockets():
    # the launch by day
    p=load('a',0,60)
    # the deep blue of it becomes the blue of a morning
    blue=soft(ss(.0,.10,p[...,2]-p[...,0]),2)*(1-ss(.35,.75,p@L)); k=np.clip((p@L)/.30,0,1.3)[...,None]; g=yy[...,None]
    dawn=(np.array([.42,.68,.92])*(1-g)+np.array([.80,.88,.93])*g)*(.80+.24*k)
    was=p; p=mix(p,np.clip(dawn,0,1),blue[...,None]*.92); save('page-turner-day.png',p)
    d=(230-60)/1944
    cool=was[...,2]-was[...,0]
    m=soft(1-ss(.02,.13,cool),1)
    col=np.maximum(np.maximum(ss(.465,.475,xx)*(1-ss(.56,.60,xx)),np.maximum(ss(.268,.274,xx)*(1-ss(.303,.308,xx))*ss(.46,.475,yy),ss(.288,.290,xx)*(1-ss(.302,.304,xx))*ss(.32,.33,yy))),ss(.622,.628,xx)*(1-ss(.702,.708,xx)))
    col=np.maximum(col,poly([(.69,.28+d),(.78,.285+d),(.78,.33+d),(.69,.33+d)]))
    m*=np.maximum(col,ss(.58+d,.68+d,yy)); save('page-turner-day-front.png',p,m)
    p=load('b',0,120); save('page-turner-night.png',p)
    lum=p@L; warm=p[...,0]-p[...,2]
    iron=(1-ss(.10,.19,-warm))*ss(.31,.33,xx)*(1-ss(.735,.745,xx))*(1-ss(.9,1,yy))
    m=soft(np.maximum(np.maximum(ss(.24,.42,lum),ss(-.10,.02,warm)*ss(.02,.06,lum)),iron),1)
    save('page-turner-night-front.png',p,m)
    # the landing burn. by day the same sky is lit
    p=load('c',0,120); lum=p@L; warm=p[...,0]-p[...,1]
    m=np.maximum(ss(-.06,.03,warm),poly([(.25,0),(.41,0),(.50,.29),(.35,.44)])); m=soft(m,1)
    save('power-cycle-night.png',p); save('power-cycle-night-front.png',p,m)
    sky=np.clip(lum/.28,0,1.6)[...,None]; top=np.array([.10,.62,.66]);low=np.array([.55,.90,.80])
    g=(1-yy)[...,None]; tint=top*g+low*(1-g); day=tint*(.62+.42*sky)
    halo=soft(m,60)[...,None]; day=day+(np.array([1,.86,.62])-day)*halo*.55
    q=day*(1-m[...,None])+np.clip(p*1.12+.02,0,1)*m[...,None]
    save('power-cycle-day.png',q); save('power-cycle-day-front.png',q,m)

# a world for any object: a sky, clouds behind it, the object in paint, clouds in front
mix=lambda a,b,k:a+(b-a)*k
hx=lambda h:np.array([int(h[i:i+2],16)/255 for i in (1,3,5)],np.float32)
def ramp(x,stops):
    k=np.linspace(0,1,len(stops)); c=np.array([hx(s) for s in stops]); return np.dstack([np.interp(x,k,c[:,i]) for i in range(3)]).astype(np.float32)
# brush: where the paint is even, its strokes are taken on
def kuwahara(p,r):
    l=p@L; best=None
    for dy in(-r,r):
        for dx in(-r,r):
            f=lambda a:np.roll(box(a,2*r+1),(dy,dx),(0,1))
            m=f(l); v=f(l*l)-m*m; c=np.dstack([f(p[...,i]) for i in range(3)])
            if best is None: best,out=v.copy(),c
            else: k=v<best; best=np.where(k,v,best); out=np.where(k[...,None],c,out)
    return out
raw=np.asarray(Image.open(f'{SRC}/c.png').convert('RGB').crop((2150,40,3240,653)).resize((W,H),Image.LANCZOS),np.float32)/255@L
brush=strokes=np.clip(raw/G(raw,14)-1,-.16,.16)*.8          # the brushwork of an empty sky
def cloud(x,y,w,h,flip=False,size=(1,1),key=(.20,.40),mid=False):
    i=Image.open(f'{SRC}/b.png').convert('RGB').crop((x,y,x+w,y+h)).resize((int(W*size[0]),int(H*size[1])),Image.LANCZOS)
    if flip:i=i.transpose(Image.FLIP_LEFT_RIGHT)
    l=np.asarray(i,np.float32)/255@L; a=ss(*key,l); e=np.linspace(0,1,l.shape[1]); e=e[::-1] if flip else e
    if mid: a=a*ss(0,.35,np.linspace(0,1,l.shape[0]))[:,None]
    return l,a*((1-ss(.80,1,e))*(ss(0,.18,e) if mid else 1))[None]
def put(base,mask,c,at,stops,gain=(.2,.75)):
    l,a=c; h,w=l.shape; X,Y=int(at[0]*W),int(at[1]*H); x0,y0=max(X,0),max(Y,0); x1,y1=min(X+w,W),min(Y+h,H)
    s=(slice(y0,y1),slice(x0,x1)); q=(slice(y0-Y,y1-Y),slice(x0-X,x1-X))
    col=ramp(np.clip((l[q]-gain[0])/(gain[1]-gain[0]),0,1),stops); k=a[q][...,None]
    base[s]=base[s]*(1-k)+col*k; mask[s]=1-(1-mask[s])*(1-a[q])
def thing(f,h,cx,bottom,fabric=None,lift=1,wide=.9):
    i=Image.open(f).convert('RGBA'); i=i.crop(i.getbbox()); k=min(h*H/i.height,wide*W/i.width); i=i.resize((int(i.width*k),int(i.height*k)),Image.LANCZOS)
    a=np.zeros((H,W,4),np.float32); o=Image.new('RGBA',(W,H)); o.paste(i,(int(cx*W-i.width/2),int(bottom*H-i.height))); a=np.asarray(o,np.float32)/255
    p,m=a[...,:3],a[...,3]; l=p@L; sat=p.max(2)-p.min(2)
    if fabric: cloth=soft(ss(.30,.50,l)*(1-ss(.30,.48,sat)),3)[...,None]
    p=p*(1-cloth)+ramp(np.clip(l*lift,0,1),fabric)*cloth if fabric else p*lift
    fill=p.copy(); k=G(m,8)[...,None]; fill=np.where(m[...,None]>.5,p,np.dstack([G(p[...,i]*m,8) for i in range(3)])/np.maximum(k,1e-3))
    p=mix(fill,kuwahara(fill,3),.7); p=p*(1+strokes[...,None]*.45)
    return p,m
hexed=lambda c:'#'+''.join(f'{int(round(float(v)*255)):02x}' for v in np.clip(c,0,1))
def grey(k,x,y,w,h,size):
    return np.asarray(Image.open(f'{SRC}/{k}.png').convert('RGB').crop((x,y,x+w,y+h)).resize(size,Image.LANCZOS),np.float32)/255@L
# every colour of a world comes from its two: the sky, and the light in it
def palette(p,day):
    c,r=hx(p['day' if day else 'night']),hx(p.get('sun','#ffdca8') if day else p['rim']); w=hx('#fffaf0')
    if day:
        deep=c*hx('#d8ccd8')
        return dict(sky=[deep,c,mix(c,r,.62)],far=[mix(c,deep,.3),mix(c,r,.62),mix(r,w,.45)],near=[c*hx('#c4b0c4'),mix(c,r,.58),mix(r,w,.5),w],light=mix(r,w,.35),glow=.5)
    # a cold light gets a warm one under it, like the smoke of a launch at night
    e=hx(p.get('ember','#ff8a5c')); e=e if r[2]>r[0] else r
    return dict(sky=[c*.62,c,mix(c,mix(r,e,.35),.36)],far=[c*.9,mix(c,r,.36),mix(mix(c,r,.6),e,.45)],near=[c*.7,mix(mix(c,r,.45),e,.12),mix(r,e,.78),mix(e,hx('#ffe9c8'),.62)],light=mix(r,hx('#fff0dc'),.25),glow=.34)
def lay(base,m,col,a):
    k=a[...,None]; base[:]=base*(1-k)+col*k; m[:]=1-(1-m)*(1-a)
def waves(seed,y0,C,sun):
    """water seen from just above it. the strokes are clouds pressed flat, and the light lies on it in a path"""
    g=grey('b',0,880,1900,1300,(W*2,H)); r=np.random.default_rng(seed); dy=np.clip((yy-y0)/(1-y0),0,1)
    near=1/(.06+dy); u=((xx-.5)*near*.55*W+W*(.9+r.random()*.3)).astype(int)%(W*2-2); v=(np.log(near)*.33*H+r.random()*300).astype(int)%(H-2)
    l=g[v,u]; l=(l-l.mean())/l.std()*.17+.42
    path=np.exp(-((xx-sun)/(.05+.20*dy))**2); l=l+path*(.34+.5*np.maximum(l-.42,0)*2.4)-.10*(1-path)
    return ramp(np.clip(l,0,1),C['near']),ss(0,.004,yy-y0)
def hills(seed,C,n=4,low=.52):
    r=np.random.default_rng(seed); out=[]
    for i in range(n):
        f=i/(n-1); x=xx[0]*1.78; y=low+.36*f+sum(a*np.sin(x*q+r.random()*9) for a,q in((.05,1.7+f),(.024,4.3),(.010,9.1+f*4)))
        d=yy-y[None]; lit=np.exp(-np.maximum(d,0)/.045)*.55+.30*(1-f)+.10; col=ramp(np.clip(lit+strokes*.8,0,1),C['near']); out.append((col,ss(0,.003,d)))
    return out
def world(p,day):
    global strokes; strokes=brush*(.4 if day else .8)     # a bright sky shows every stroke
    C={k:[hexed(c) for c in v] if isinstance(v,list) else v for k,v in palette(p,day).items()}; seed=sum(map(ord,p['id'])); r=np.random.default_rng(seed); kind=p.get('world','clouds'); sun=p.get('sunAt',[.5,.5])
    base=ramp(np.clip(yy*1.1+strokes*.5,0,1),C['sky'])*(1+strokes*.8)[...,None]; dump=np.zeros((H,W),np.float32); d=np.hypot((xx-sun[0])*1.78,yy-sun[1])
    flip=bool(seed%2); big=(0,880,1500,1360)
    if kind in('sun','sea','hills'):
        a=np.arctan2(yy-sun[1],(xx-sun[0])*1.78); ray=.5+.5*np.sin(a*18+.25*np.sin(a*5)); base=mix(base,hx(C['far'][1]),(ss(.35,.65,ray+strokes)*.30*np.exp(-d*1.2))[...,None])
    base=mix(base,C['light'],(np.exp(-d*d/.13)*C['glow'])[...,None])
    if kind!='clouds':
        disc=ss(.004,0,d-p.get('disc',.27)+strokes*.012); base=mix(base,np.clip(np.asarray(C['light'])*(1.04+strokes[...,None]*.5),0,1),disc[...,None]*.92)
    front=base.copy(); m=np.zeros((H,W),np.float32)
    def both(c,at,st):
        put(base,dump,c,at,C[st])
    if kind=='clouds':
        both(cloud(*big,flip,(.62,.62)),(.44 if flip else -.06,.20),'far'); both(cloud(*big,not flip,(.66,.66)),(-.08 if flip else .46,.15),'far')
    elif kind=='plume': both(cloud(*big,flip,(.5,.4)),(.55 if flip else -.05,.44),'far'); both(cloud(*big,not flip,(.5,.44)),(-.05 if flip else .55,.40),'far')
    elif kind=='sea':
        both(cloud(*big,flip,(.5,.30)),(.55 if flip else -.05,.36),'far'); both(cloud(*big,not flip,(.44,.24)),(-.04 if flip else .60,.40),'far')
        col,a=waves(seed,.60,C,sun[0]); lay(base,dump,col,a)
    hs=hills(seed,C) if kind=='hills' else []
    for col,a in hs[:2]: lay(base,dump,col,a)
    front[:]=base
    h,cx,bottom=p.get('at',[.8,.5,1.02]); t,a=thing(f"{CUT}/{p['id']}-{'day' if day else 'night'}.png",h,cx,bottom,None,p.get('lift',1.0),p.get('wide',.62))
    # the light of the world comes up onto it from below, so white things keep their form
    low=ss(bottom-h,bottom,yy)[...,None]; t=t*mix(np.float32(1),np.clip(mix(hx(C['near'][1]),hx('#ffffff'),.25),0,1),low*(.75 if day else .35))
    if kind=='plume':
        g=grey('d',820,1290,1760,950,(int(W*p.get('jet',.34)),int(H*.62))); gh,gw=g.shape; ex=np.linspace(-1,1,gw)[None]; ey=np.linspace(0,1,gh)[:,None]
        al=ss(1,.55,np.abs(ex)/(.62+.38*ey))*ss(0,.10,ey)*ss(.12,.42,g); put(front,m,(np.clip(g*1.05+np.exp(-(ex/.35)**2)*(1-ey)*.5,0,1),al),(cx-gw/W/2,bottom-.06),[C['near'][1],hexed(mix(hx(C['near'][2]),hx('#ff9a4a'),.35)),'#ffd58a','#fffdf2'],(.2,.85))
    lay(front,m,t,a)
    for col,b in hs[2:3]: lay(front,m,col,b) if p.get('sunk') else None
    if kind in('clouds','plume'):
        put(front,m,cloud(*big,flip,(.60,.52)),(.47 if flip else -.05,.62),C['near']); put(front,m,cloud(*big,not flip,(.62,.56)),(-.05 if flip else .47,.60),C['near'])
        put(front,m,cloud(200,1100,1500,1140,flip,(.66,.52),mid=True),(.17,.66 if kind=='clouds' else .86),C['near'])
    elif kind=='sea':
        col,_=waves(seed+5,.60,C,sun[0]); y=p.get('water',.84); lay(front,m,col,ss(-.012,.018,yy-y-.012*np.sin(xx*38+seed)-.008*np.sin(xx*91)+strokes*.02))
    elif kind=='hills':
        for col,b in hs[3:]: lay(front,m,col,b)
    elif kind=='sun': put(front,m,cloud(*big,flip,(.60,.40)),(.47 if flip else -.05,.74),C['near']); put(front,m,cloud(*big,not flip,(.62,.42)),(-.05 if flip else .47,.73),C['near'])
    w='day' if day else 'night'; save(f"{p['id']}-{w}.png",base); save(f"{p['id']}-{w}-front.png",front,m)
if __name__=='__main__':
    pages=json.load(open(LIST))
    if 'rockets' in IDS or not IDS: rockets()
    for id in IDS or pages:
        if id in pages and 'word' in pages[id]: [world(pages[id],d) for d in (True,False)]
