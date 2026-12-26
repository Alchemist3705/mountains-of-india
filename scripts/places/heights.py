"""Highest ground within about 350 m of each hill, from full-detail Copernicus GLO-30. Settlements and passes: the ground at the spot."""
import lzma,collections,concurrent.futures as cf,numpy as np,rasterio
P=[tuple(map(float,l.split(','))) for l in lzma.open('tools/points.csv.xz','rt')];by=collections.defaultdict(list)
for i,(x,y,k) in enumerate(P): by[int(y),int(x)].append(i)
out=np.zeros(len(P),'int32');low=np.zeros(len(P),'int32')
def cell(c):
    la,lo=c;res=[];n=f'Copernicus_DSM_COG_10_N{la:02d}_00_E{lo:03d}_00_DEM'
    for k in range(4):
        try:
            with rasterio.open(f'/vsicurl/https://copernicus-dem-30m.s3.amazonaws.com/{n}/{n}.tif') as d: a=d.read(1);t=d.transform
            break
        except rasterio.errors.RasterioIOError as e: a=None
    if a is None: return c,None
    for i in by[c]:
        x,y,k=P[i];r,q=int((t.f-y)/-t.e),int((x-t.c)/t.a);R=12 if k==1 else (3 if k==0 else 0)
        w=a[max(0,r-R):r+R+1,max(0,q-R):q+R+1];z=int(round(float(w.max() if k==1 else np.median(w)))) if w.size else 0
        g=a[max(0,r-160):r+161:4,max(0,q-160):q+161:4] if k!=2 else w
        res.append((i,z,int(round(float(np.percentile(g,3)))) if g.size else 0))
    return c,res
bad=[]
with rasterio.Env(GDAL_DISABLE_READDIR_ON_OPEN='EMPTY_DIR',GDAL_HTTP_MAX_RETRY='3',GDAL_CACHEMAX=256):
    with cf.ThreadPoolExecutor(6) as ex:
        for c,r in ex.map(cell,list(by)):
            if r is None: bad.append(c);continue
            for i,z,l in r: out[i]=z;low[i]=l
print('cells',len(by),'missing',bad);np.savez_compressed('heights.npz',z=out,low=low)
