# Mázas csempe domborművel: magasságtérkép + megvilágítás. python3 tools/badge-render.py <maszkok> <kimenet>
import json,sys,os
import numpy as np
from PIL import Image
from scipy.ndimage import distance_transform_edt as edt, gaussian_filter as gf, zoom
from concurrent.futures import ProcessPoolExecutor
S=1600; src,out=sys.argv[1:3]; here=os.path.dirname(os.path.abspath(__file__)); os.makedirs(out,exist_ok=True)
lin=lambda h:(np.array([int(h[i:i+2],16) for i in (1,3,5)])/255)**2.2
G={'red':dict(base=lin('#c4210f'),edge=lin('#ef6a4a'),deep=lin('#6d0a05'),num=lin('#fbf7f0'),nd=lin('#cfc2b2')),
   'black':dict(base=lin('#1b1e21'),edge=lin('#6c757b'),deep=lin('#050607'),num=lin('#fbf7f0'),nd=lin('#c4bcb0')),
   'white':dict(base=lin('#ece9e3'),edge=lin('#ffffff'),deep=lin('#a7a097'),num=lin('#c4210f'),nd=lin('#6d0a05'))}
def mask(n): return np.asarray(Image.open(f'{src}/{n}.png').convert('L'),float)/255
def dome(m,w,h): # lekerekített élű kiemelkedés
    t=np.clip(edt(m>.5)/w,0,1); return h*np.sqrt(1-(1-t)**2)
def smooth(a,b,x): t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
def render(job):
    lang,d=job; g=G[d['glaze']]; k=f"{lang}-{d['id']}"
    big,small,ring,leaf=(mask(f'{k}-{n}') for n in ('big','small','ring','leaf'))
    y,x=np.mgrid[0:S,0:S]+.5; u,v=x-S/2,y-S/2; r=np.hypot(u,v)
    R=70; half=S/2-28; q=np.maximum(np.abs(u)-half+R,0),np.maximum(np.abs(v)-half+R,0)
    sd=R-np.hypot(*q)-np.where((q[0]==0)&(q[1]==0),0,0); sd=np.minimum(sd,np.minimum(half-np.abs(u),half-np.abs(v)))
    alpha=np.clip(sd+.5,0,1)
    t=np.clip(sd/46,0,1); H=46*np.sqrt(np.clip(1-(1-t)**2,0,1))
    Rb=668
    bowl=np.clip(1-(r/Rb)**2,0,None)
    H=H-np.where(r<Rb,74*(1-(r/Rb)**3)*smooth(Rb,Rb-60,r),0)
    H+=24*np.exp(-((r-Rb)/19)**2)          # perem
    H+=7*np.exp(-((r-522)/5)**2)           # belső gyűrű
    leafm=leaf*(r>Rb+34)
    relief=dome(big,20,30)+dome(small,9,15)+dome(ring,7,11)+dome(leafm,30,24)
    n=np.random.default_rng(7); wob=zoom(n.normal(size=(26,26)),S/26,order=3)[:S,:S]
    H=gf(H+gf(relief,1.7),1.1)+wob*.55     # kézi máz enyhe hullámzása
    gy,gx=np.gradient(H); N=np.dstack([-gx,-gy,np.ones_like(gx)*1.0]); N/=np.linalg.norm(N,axis=2,keepdims=True)
    cav=gf(H,16)-H; ridge=np.clip(-cav/9,0,1); pool=np.clip(cav/9,0,1)
    col=g['base']*(1-ridge[...,None]*.55)+g['edge']*ridge[...,None]*.55
    col=col*(1-pool[...,None]*.75)+g['deep']*pool[...,None]*.75
    pm=gf(np.clip(big+small+ring,0,1),1.0)[...,None]
    e=np.clip(edt(big>.5)/14,0,1)[...,None]; e=np.where((small+ring)[...,None]>.5,.9,e)
    col=col*(1-pm)+(g['num']*(.55+.45*e)+g['nd']*(.45-.45*e))*pm
    L=np.array([-.48,-.62,.62]); L/=np.linalg.norm(L); dif=np.clip(N@L,0,1)
    ao=np.clip(1-np.clip(gf(H,34)-H,0,60)/70,.45,1)
    # vetett árnyék a domborműtől
    sh=np.clip(gf(np.roll(np.clip(relief,0,30),(13,10),(0,1)),7)-relief,0,30)/30
    lit=(.34+.86*dif)*ao*(1-.5*sh)
    rgb=col*lit[...,None]*1.12
    V=np.array([0,0,1.]); Rf=2*N[...,2:3]*N-V
    rx,ry,rz=Rf[...,0],Rf[...,1],Rf[...,2]
    px,py=rx/np.maximum(rz+1,.05),ry/np.maximum(rz+1,.05)   # tükröződő ablak
    win=smooth(-.72,-.66,px)*smooth(-.16,-.22,px)*smooth(-.80,-.74,py)*smooth(-.24,-.30,py)
    bars=1-.85*(np.exp(-((px+.44)/.014)**2)+np.exp(-((py+.52)/.014)**2)).clip(0,1)
    fill=smooth(.35,.75,px)*smooth(.2,.7,py)
    fr=.05+.95*(1-np.clip(N[...,2],0,1))**5
    sheen=np.exp(-((px+py*.8+.12)/.16)**2)*.030
    spec=gf(win*bars,1.0)*.62+fill*.10+fr*.25*np.clip(-ry+.2,0,1)+sheen
    rgb=rgb+spec[...,None]*np.array([1,.985,.96])*(1-.25*(d['glaze']=='white'))
    rgb=rgb*(1+n.normal(size=(S,S,1))*.008)
    a,b,c_,dd,ee=2.2,.03,2.1,.59,.14; z=np.clip(rgb,0,None)*.92
    img=np.clip(z/(1+np.clip(z-.75,0,None)*.6),0,1)**(1/2.2)
    # puha vetett árnyék a csempe alatt, átlátszó háttéren
    P=80; W=S+2*P; A=np.zeros((W,W)); A[P:P+S,P:P+S]=alpha
    s1=gf(np.roll(A,(26,12),(0,1)),24)*.34; T=np.zeros((W,W,3)); T[P:P+S,P:P+S]=img
    oa=A+s1*(1-A); C=np.where(oa[...,None]>0,T*A[...,None]/np.maximum(oa,1e-6)[...,None],0)
    im=Image.fromarray((np.dstack([C,oa])*255+.5).astype('uint8'),'RGBA')
    im.resize((1200,1200),Image.LANCZOS).save(f'{out}/{k}.png'); im.resize((640,640),Image.LANCZOS).save(f'{out}/{k}.webp',quality=88)
if __name__=='__main__':
    jobs=[(l,d) for l,ds in json.load(open(here+'/badges.json')).items() for d in ds]
    with ProcessPoolExecutor(3) as ex: list(ex.map(render,jobs))
