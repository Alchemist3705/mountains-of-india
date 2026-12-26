"""Draw the India relief map and the white model from real heights and the Survey of India boundary."""
import numpy as np,cv2,pickle
from PIL import Image
E=np.load('/tmp/rg/E.npy');soi,_,old,ST=pickle.load(open('/tmp/b.pkl','rb'))
merc=lambda y:np.log(np.tan(np.pi/4+np.radians(y)/2))
def rings(g,least=0):
    for p in (g.geoms if hasattr(g,'geoms') else [g]):
        if hasattr(p,'exterior') and p.area>=least: yield np.array(p.exterior.coords)
def shade(h,m,z):  # m: metres a pixel
    gy,gx=np.gradient(h);return np.clip(1+( (gx+gy)*z/m)/np.sqrt(1+(gx*gx+gy*gy)*(z/m)**2),0,2)
W,H=3072,3300
lat=np.degrees(2*np.arctan(np.exp(merc(38)-(np.arange(H)+.5)/H*(merc(38)-merc(5))))-np.pi/2)
mx,my=np.meshgrid(((np.arange(W)+.5)/W*33*240-.5).astype('f4'),((38-lat)*240-.5).astype('f4'))
h=cv2.remap(cv2.GaussianBlur(E,(0,0),1.1),mx,my,cv2.INTER_CUBIC);sea=cv2.remap((E==0).astype('f4'),mx,my,cv2.INTER_LINEAR)
sea=(cv2.GaussianBlur(sea,(0,0),1)>.5).astype(np.uint8);n,l,st,_=cv2.connectedComponentsWithStats(sea);sea=np.isin(l,[i for i in range(1,n) if st[i,4]>9000])
px=lambda c:np.round(np.c_[(c[:,0]-66)/33*W,(merc(38)-merc(c[:,1]))/(merc(38)-merc(5))*H]*16).astype(np.int32)
mask=np.zeros((H,W),np.uint8);cv2.fillPoly(mask,[px(c) for c in rings(soi)],255,cv2.LINE_AA,4)
s=.55*shade(h,1190,7)+.45*shade(cv2.GaussianBlur(h,(0,0),3),1190,11)
lv=np.array([0,150,400,900,1600,2600,3800,4900,5700,8000],'f4')
co=np.array([(206,222,180),(214,225,178),(229,226,176),(236,213,155),(222,184,122),(196,150,100),(168,130,100),(182,168,156),(230,233,236),(255,255,255)],'f4')
C=np.stack([np.interp(h,lv,co[:,i]) for i in range(3)],2).astype('f4')*np.clip(1+(s-1)*.62,.42,1.2)[...,None]
O=np.array([238,238,230],'f4')*np.clip(1+(s-1)*.42,.6,1.07)[...,None]
a=(mask/255.)[...,None].astype('f4');oz=cv2.GaussianBlur((sea&(mask<128)).astype('f4'),(0,0),1)[...,None]
C=C*a+O*(1-a);d=cv2.distanceTransform((oz[...,0]>.5).astype(np.uint8),cv2.DIST_L2,5)
C=C*(1-oz)+oz*(np.array([176,214,228],'f4')+np.array([29,18,10],'f4')*np.exp(-d/40)[...,None]);C=C.clip(0,255).astype(np.uint8)
lay=C.copy()
for g in ST.values(): cv2.polylines(lay,[px(c) for c in rings(g,.0005)],True,(110,84,66),2,cv2.LINE_AA,4)
from shapely.ops import unary_union
lad=unary_union([p.buffer(.004) for p in old['Ladakh']]);jk=next(g for k,g in ST.items() if 'JAMMU' in k).buffer(-.12)
q=lad.boundary.intersection(jk)
for x in getattr(q,'geoms',[q]): cv2.polylines(lay,[px(np.array(x.coords))],False,(110,84,66),2,cv2.LINE_AA,4)
C=cv2.addWeighted(lay,.5,C,.5,0);
from shapely.geometry import box
sw=box(87.9,21.2,89.3,22.55);nice=soi.difference(sw).union(soi.intersection(sw).buffer(.05).buffer(-.05))  # close the narrow Sundarbans creeks
for c in rings(nice,.0002):
    small=np.ptp(c[:,0])<3
    cv2.polylines(C,[px(c)],True,(74,42,26),1 if small else 3,cv2.LINE_AA,4)
O_='/home/claude/mountains-of-india/public/map/';Image.fromarray(C).save(O_+'india.jpg',quality=82,progressive=True)
# white model, same frame as before: 66.3 E, 37.9 N sits at (260,260)
W2,H2=2620,2780
mx,my=np.meshgrid((((np.arange(W2)+.5-260)/65.015+.3)*240-.5).astype('f4'),(((np.arange(H2)+.5-260)/70+.1)*240-.5).astype('f4'))
h=cv2.remap(cv2.GaussianBlur(E,(0,0),2),mx,my,cv2.INTER_CUBIC,borderValue=0);p2=lambda c:np.round(np.c_[260+(c[:,0]-66.3)*65.015,260+(37.9-c[:,1])*70]*16).astype(np.int32)
m=np.zeros((H2,W2),np.uint8);cv2.fillPoly(m,[p2(c) for c in rings(soi)],255,cv2.LINE_AA,4);m=m/255.
s=.5*shade(h,1590,9)+.5*shade(cv2.GaussianBlur(h,(0,0),5),1590,16)
edge=cv2.GaussianBlur(m,(0,0),2.2);gy,gx=np.gradient(edge);s=s+(gx+gy)*1.6
low=cv2.GaussianBlur(h,(0,0),14)-h;ao=np.clip(low/1500,0,1)*.22
v=np.clip(.95+(s-1)*.30-ao,.3,1.03);L=np.array([46,62,98],'f4');R=np.array([252,252,253],'f4');t=np.clip((v-.3)/.68,0,1)[...,None];rgb=L+(R-L)*(t**.85)
for g in ST.values():
    lay=rgb.copy();cv2.polylines(lay,[p2(c) for c in rings(g,.0005)],True,(150,160,180),2,cv2.LINE_AA,4);rgb=rgb*.75+lay*.25 if False else np.where((lay!=rgb).any(2,keepdims=True),rgb*.8+lay*.2,rgb)
sh=np.zeros((H2,W2),'f4')
for off,b,o in((14,9,.22),(40,34,.22),(80,70,.12)): sh=np.maximum(sh,0)+cv2.GaussianBlur(np.roll(np.roll(m,off,0),off*2//3,1).astype('f4'),(0,0),b)*o*(1-sh)
A=m+(1-m)*sh;col=(rgb*m[...,None]+np.array([70,84,116],'f4')*((1-m)*sh)[...,None])/np.maximum(A,1e-3)[...,None]
Image.fromarray(np.dstack([col,A*255]).clip(0,255).astype(np.uint8)).save(O_+'relief-white.webp',quality=80,method=5)
i=Image.open(O_+'relief-white.webp').resize((1048,1112));b=Image.new('RGB',i.size,(245,246,250));b.paste(i,(0,0),i)
w=Image.new('RGB',(2090,1112));w.paste(Image.open(O_+'india.jpg').resize((1035,1112)),(0,0));w.paste(b,(1040,0));w.save('/tmp/rg/two.png')
