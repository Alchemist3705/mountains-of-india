"""Raised blocks: heights inside each range, zero outside, as map tiles. Also outlines and measured facts."""
import numpy as np,cv2,json,math,pathlib,shutil,io
from PIL import Image
from shapely.geometry import Polygon,MultiPolygon,mapping
E=np.load('/tmp/rg/E.npy');M=np.load('/tmp/rg/masks.npz');root=pathlib.Path('/home/claude/mountains-of-india');out=root/'public/ranges'
if out.exists(): shutil.rmtree(out)
lat=38-(np.arange(1980)+.5)/60;km2=(111.32/60)**2*np.cos(np.radians(lat))[:,None]
feats=[];meta={}
for k in M.files:
    m=M[k];ys,xs=np.where(m)
    e60=cv2.resize(E,(1980,1980),interpolation=cv2.INTER_AREA);vals=e60[m]
    base=float(np.percentile(vals,1));top=float(E[cv2.resize(m.astype('u1'),(7920,7920),interpolation=cv2.INTER_NEAREST)>0].max())
    b=[66+xs.min()/60-.05,38-(ys.max()+1)/60-.05,66+(xs.max()+1)/60+.05,38-ys.min()/60+.05]
    span=max((b[2]-b[0])*111*math.cos(math.radians((b[1]+b[3])/2)),(b[3]-b[1])*111)*1000
    vex=min(26,span*.042/(top-base));lift=span*.016/vex
    soft=cv2.GaussianBlur(cv2.resize(m.astype('f4'),(7920,7920),interpolation=cv2.INTER_LINEAR),(0,0),1.5)
    Hh=np.where(soft>.5,np.maximum(E-base,0)+lift,0).astype('f4')
    size=0
    for z in range(3,9):
        n=2**z;ty=lambda la:int((1-math.asinh(math.tan(math.radians(la)))/math.pi)/2*n)
        for x in range(int((b[0]+180)/360*n),int((b[2]+180)/360*n)+1):
            for y in range(ty(b[3]),ty(b[1])+1):
                ss=max(1,2**(8-z)//2) if z<8 else 1;q=256*ss
                X=((x+(np.arange(q)+.5)/q)/n*360-180-66)*240-.5
                L=np.degrees(np.arctan(np.sinh(np.pi*(1-2*(y+(np.arange(q)+.5)/q)/n))));Y=(38-L)*240-.5
                mx,my=np.meshgrid(X.astype('f4'),Y.astype('f4'))
                t=cv2.remap(Hh,mx,my,cv2.INTER_LINEAR if z<8 else cv2.INTER_CUBIC,borderValue=0)
                if ss>1:t=cv2.resize(t,(256,256),interpolation=cv2.INTER_AREA)
                t=np.round(np.clip(t,0,None)/2)*2;v=(t+32768).astype('i4')
                p=out/k/str(z)/str(x);p.mkdir(parents=True,exist_ok=True);p=p/f'{y}.webp';Image.fromarray(np.dstack([v>>8,v&255,v*0]).astype('u1')).save(p,lossless=True,exact=True,method=5);size+=p.stat().st_size
    cs,h=cv2.findContours(cv2.resize(cv2.GaussianBlur(cv2.resize(m.astype('f4'),(5940,5940),interpolation=cv2.INTER_LINEAR),(0,0),3),(5940,5940))[:, :].__gt__(.5).astype('u1'),cv2.RETR_CCOMP,cv2.CHAIN_APPROX_NONE)
    pol=[];g=lambda c:[(round(66+(x+.5)/180,4),round(38-(y+.5)/180,4)) for x,y in c[:,0]]
    for i,c in enumerate(cs):
        if h[0][i][3]<0 and len(c)>40: pol.append(Polygon(g(c),[g(cs[j]) for j in range(len(cs)) if h[0][j][3]==i and len(cs[j])>40]).buffer(0).simplify(.012))
    geo=mapping(MultiPolygon([p for q in pol for p in (q.geoms if hasattr(q,'geoms') else [q])]))
    geo=json.loads(json.dumps(geo),parse_float=lambda s:round(float(s),3))
    feats.append(dict(type='Feature',properties=dict(slug=k),geometry=geo))
    meta[k]=dict(bounds=[round(v,3) for v in b],base=round(base),lift=round(lift),vex=round(vex,1),area=int(round((km2*np.ones((1,1980)))[m].sum(),-3)),mean=int(round(float((e60*km2)[m].sum()/(km2*np.ones((1,1980)))[m].sum()),-1)),top=round(top))
    print(k,meta[k],round(size/1e6,1),'MB',len(json.dumps(geo))//1000,'kB')
json.dump(dict(type='FeatureCollection',features=feats),open(root/'data/range-shapes.json','w'),separators=(',',':'))
json.dump(meta,open(root/'data/range-blocks.json','w'),indent=1)
