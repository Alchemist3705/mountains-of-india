"""One grid of heights for India, from the small overviews of Copernicus GLO-90 files."""
import concurrent.futures as cf, numpy as np, rasterio
from PIL import Image
from rasterio.enums import Resampling
N=240; W,E,S,T=66,99,5,38  # pixels a degree
out=np.zeros(((T-S)*N,(E-W)*N),'float32')
def cell(a):
    la,lo=a; n=f'Copernicus_DSM_COG_30_N{la:02d}_00_E{lo:03d}_00_DEM'
    for k in range(4):
        try:
            with rasterio.open(f'/vsicurl/https://copernicus-dem-90m.s3.amazonaws.com/{n}/{n}.tif') as d: return a,d.read(1,out_shape=(N,N),resampling=Resampling.average)
        except rasterio.errors.RasterioIOError as e:
            if '404' in str(e) or 'does not exist' in str(e): return a,None
    return a,'failed'
bad=0;sea=0
with rasterio.Env(GDAL_DISABLE_READDIR_ON_OPEN='EMPTY_DIR',CPL_VSIL_CURL_ALLOWED_EXTENSIONS='.tif',GDAL_HTTP_MAX_RETRY='3'):
    with cf.ThreadPoolExecutor(16) as ex:
        for (la,lo),h in ex.map(cell,[(a,o) for a in range(S,T) for o in range(W,E)]):
            if h is None: sea+=1
            elif isinstance(h,str): bad+=1; print('FAILED',la,lo)
            else: out[(T-1-la)*N:(T-la)*N,(lo-W)*N:(lo-W+1)*N]=h
print('sea',sea,'failed',bad,'max',out.max(),'min',out.min())
v=np.clip(np.round(out/2),0,65535).astype('uint16')  # 2 m steps
Image.fromarray(np.dstack([v>>8,v&255,v*0]).astype('uint8')).save('elevation.webp',lossless=True,method=4)
