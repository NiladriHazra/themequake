# painted worlds for the pages: python paint.py <paintings> <cutouts> <out>     needs numpy, scipy and pillow
# the paintings are Niladri's own four (a launch, b tower, c landing, d engines) and are not in this repository. cutouts come from set.py --cut 1
# every page gets two pictures: all of it, and only what stands in front of the word
import sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from scipy.ndimage import uniform_filter as box, gaussian_filter as G
SRC,CUT,OUT=sys.argv[1:4]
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

# the launch by day
p=load('a',0,60); save('page-turner-day.png',p)
d=(230-60)/1944
cool=p[...,2]-p[...,0]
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
strokes=(raw/G(raw,40)-1)          # the brushwork of an empty sky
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
def thing(f,h,cx,bottom,fabric,lift):
    i=Image.open(f).convert('RGBA'); i=i.crop(i.getbbox()); k=h*H/i.height; i=i.resize((int(i.width*k),int(h*H)),Image.LANCZOS)
    a=np.zeros((H,W,4),np.float32); o=Image.new('RGBA',(W,H)); o.paste(i,(int(cx*W-i.width/2),int(bottom*H-i.height))); a=np.asarray(o,np.float32)/255
    p,m=a[...,:3],a[...,3]; l=p@L; sat=p.max(2)-p.min(2)
    cloth=soft(ss(.30,.50,l)*(1-ss(.30,.48,sat)),3)[...,None]
    p=p*(1-cloth)+ramp(np.clip(l*lift,0,1),fabric)*cloth
    fill=p.copy(); k=G(m,8)[...,None]; fill=np.where(m[...,None]>.5,p,np.dstack([G(p[...,i]*m,8) for i in range(3)])/np.maximum(k,1e-3))
    p=kuwahara(fill,4); p=p*(1+strokes[...,None]*.45)
    return p,m
for when,sky,cl,cl2,fab,lift in [
  ('day',['#ff4f57','#ff7a55','#ffb766'],['#d9434f','#ff9a70','#ffe3b8','#fff6e2'],['#f0605a','#ffae7c','#ffe9c6'],['#02231f','#0a6b56','#26b98c','#c6ffe0'],.95),
  ('night',['#150b3d','#2a1266','#6b1f7a'],['#1d0c48','#6a2385','#ff6f6a','#ffd0a0'],['#1a0d48','#4a1c80','#c94a8c'],['#01100f','#04443f','#1a9a82','#8affda'],1.25)]:
    g=yy; p=ramp(np.clip(g*1.15+strokes*.5,0,1),sky); p*=(1+strokes*.9)[...,None]
    dump=np.zeros((H,W),np.float32)
    put(p,dump,cloud(0,880,1500,1360,False,(.62,.62)),(-.06,.22),cl2)
    put(p,dump,cloud(0,880,1500,1360,True,(.66,.66)),(.46,.16),cl2)
    front=p.copy(); m=np.zeros((H,W),np.float32)
    t,a=thing(f'{CUT}/nine-lives-{when}.png',.80,.50,1.04,fab,lift)
    sh=G(np.roll(a,(30,-24),(0,1)),26)[...,None]*.35; 
    front=front*(1-a[...,None])+t*a[...,None]; m=np.maximum(m,a)
    put(front,m,cloud(0,880,1500,1360,False,(.60,.52)),(-.05,.62),cl); put(front,m,cloud(0,880,1500,1360,True,(.62,.56)),(.47,.60),cl)
    put(front,m,cloud(200,1100,1500,1140,False,(.66,.52),mid=True),(.17,.66),cl)
    glow=np.exp(-(((xx-.5)*1.78)**2+(yy-.55)**2)/.10)[...,None]; p=p+(hx('#ffe9b0' if when=='day' else '#ff5f8a')-p)*glow*(.45 if when=='day' else .28)
    save(f'nine-lives-{when}.png',p); save(f'nine-lives-{when}-front.png',front,m)
