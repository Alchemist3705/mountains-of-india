import numpy as np,cv2,json,pickle
from PIL import Image
from scipy import ndimage as nd
from shapely.geometry import shape,Polygon
Image.MAX_IMAGE_PIXELS=None
a=np.asarray(Image.open('/tmp/elev.webp')).astype(np.int32);E=((a[...,0]<<8)+a[...,1]).astype(np.float32)*2;np.save('/tmp/rg/E.npy',E)
n=60  # px per degree working grid
e=cv2.resize(E,(33*n,33*n),interpolation=cv2.INTER_AREA)
soi,_,old,ST=pickle.load(open('/tmp/b.pkl','rb'))
def fill(g):
    m=np.zeros(e.shape,np.uint8)
    for p in (g.geoms if hasattr(g,'geoms') else [g]):
        if hasattr(p,'exterior'): c=np.array(p.exterior.coords);cv2.fillPoly(m,[np.round(np.c_[(c[:,0]-66)*n,(38-c[:,1])*n]).astype(np.int32)],1)
    return m.astype(bool)
india=fill(soi)
rel=cv2.GaussianBlur(cv2.dilate(e,np.ones((9,9)))-cv2.erode(e,np.ones((9,9))),(0,0),5)  # relief within about 8 km
NE={f['properties']['NAME']:shape(f['geometry']) for f in json.load(open('/tmp/ne/ne_10m_geography_regions_polys.geojson'))['features'] if f['properties']['FEATURECLA']=='Range/mtn'}
lat=38-(np.arange(33*n)+.5)/n;lon=66+(np.arange(33*n)+.5)/n;LON,LAT=np.meshgrid(lon,lat)
P=lambda *p:fill(Polygon(p))
def grow(name,deg): return fill(NE[name].buffer(deg))
# south-west limit of the Karakoram: the Shyok and then the Indus
from skimage.graph import route_through_array
pts=[(72.6,36.25),(73.35,36.2),(74.3,35.92),(74.62,35.75),(75.55,35.32),(76.1,35.2),(76.9,34.85),(77.55,34.6),(78.15,34.05),(78.6,34.0),(79.3,33.7)]
ij=lambda q:(int((38-q[1])*n),int((q[0]-66)*n));way=[]
for q,w in zip(pts,pts[1:]): way+=route_through_array(np.exp(e/600.)+1,ij(q),ij(w),fully_connected=True)[0]
way=[(66+j/n,38-i/n) for i,j in way]
kara=P((71,38),(71,36.3),*way,(81,33.7),(81,38))
R={}
R['karakoram']=kara&(e>2200)
R['western-himalaya']=(LON<81.2)&(LAT>28.4)&~kara&(e>900)&(rel>250)|((LON<81.2)&(LAT>28.4)&~kara&(e>3000))|(P((74,34.9),(75.5,33.4),(75.2,33.2),(73.9,34.3))) 
patk=P((92.1,21.5),(94,21.5),(95,24.5),(95.6,26.3),(97.6,26.9),(97.6,27.75),(96.6,27.75),(95.9,27.35),(95.0,27.0),(94.0,26.3),(93.4,25.95),(92.95,25.55),(92.75,24.9),(92.4,24.2),(92.1,23.7))
R['eastern-himalaya']=(LON>87.9)&(LAT>26.5)&~patk&(e>350)&~P((92,26.5),(94.2,26.9),(94.2,26.4),(92,26))
R['patkai']=patk&(rel>170)
R['khasi']=P((89.7,25.0),(92.9,25.0),(92.95,25.6),(92.6,26.15),(89.7,26.15))&(e>130)&(rel>90)
R['aravalli']=(grow('Arvalli Ra.',.45)|P((71.9,24.2),(73.2,23.6),(74.3,24.2),(74.9,26.2),(76.8,27.6),(77.4,28.7),(76.8,28.6),(75.2,27.6),(73.5,26.3)))&(rel>85)
R['vindhya']=((grow('Vindhya Range',.25)&~((LAT<22.05)&(LON<75.6)))|P((79.5,23.3),(81.5,24.0),(83.9,24.6),(83.9,25.1),(82,24.95),(80,24.8),(79.0,24.0)))&(rel>75)
R['satpura']=(grow('Satpura Range',.3)|P((73.2,21.35),(74.9,21.35),(74.9,22.0),(73.5,21.95))|P((79.8,21.7),(81.6,22.4),(82.0,22.95),(81.4,23.15),(79.8,23.1)))&(rel>95)&~((LAT>22.55)&(LON<77))
R['western-ghats']=(grow('WESTERN GHATS',.35)|grow('Southern Ghats',.15))&(LON<77.7)&(rel>150)
R['eastern-ghats']=grow('EASTERN GHATS',.45)&(rel>130)&~P((77,21.5),(80.2,17.2),(81.2,18.5),(82.4,19.9),(83.4,21.5))
out={}
used=np.zeros(e.shape,bool)
for k in ['karakoram','western-himalaya','eastern-himalaya','khasi','patkai','satpura','vindhya','aravalli','western-ghats','eastern-ghats']:
    m=(R[k]&india&~used).astype(np.float32);s=5 if k in('western-himalaya','eastern-himalaya','karakoram') else 6
    m=cv2.GaussianBlur(m,(0,0),s)/np.maximum(cv2.GaussianBlur((india).astype(np.float32),(0,0),s),.05)>(.42 if k in('vindhya','aravalli','eastern-ghats') else .5)
    m&=india;l,c=nd.label(m);sz=nd.sum(m,l,range(1,c+1));m=np.isin(l,[i+1 for i in range(c) if sz[i]>max(sz.max()*.02,60)])
    m=nd.binary_fill_holes(m)&india&~used;used|=m;out[k]=m;ys,xs=np.where(m);print(k,m.sum(),'lon',lon[xs.min()],lon[xs.max()],'lat',lat[ys.max()],lat[ys.min()],'parts',nd.label(m)[1])
np.savez_compressed('/tmp/rg/masks.npz',**out)
peaks=json.load(open('/home/claude/mountains-of-india/data/peaks.json'))
for p in peaks:
    if not out[p['range']][int((38-p['lat'])*n),int((p['lon']-66)*n)]: print('OUTSIDE',p['slug'],p['range'])
g=np.clip(120+(np.roll(e,(1,1),(0,1))-e)*.25,0,255);im=np.dstack([g]*3)*.6+90;im[~india]=im[~india]*.5+110
col=[(200,60,50),(50,120,200),(120,60,180),(230,150,20),(30,140,90),(210,60,150),(90,90,30),(230,100,40),(20,150,160),(140,90,50)]
for (k,m),c in zip(out.items(),col): im[m]=im[m]*.5+np.array(c)*.5
Image.fromarray(np.clip(im,0,255).astype('uint8')).crop((60,0,1950,1860)).save('/tmp/rg/m.png')
