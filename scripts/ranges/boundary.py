import shapefile,json,pyproj
from shapely.geometry import shape,mapping
from shapely.ops import unary_union,transform
D='/tmp/dm/Survey-of-India-Index-Maps/'
def load(n):
    r=shapefile.Reader(D+n,encoding='latin1');print(n,r.shapeTypeName,len(r),[f[0] for f in r.fields][1:],r.bbox)
    t=pyproj.Transformer.from_crs(pyproj.CRS.from_wkt(open(D+n+'.prj').read()),4326,always_xy=True).transform
    return [(list(x.record),transform(t,shape(x.shape.__geo_interface__))) for x in r.iterShapeRecords()]
I=load('IndiaBoundary/IndiaBoundary');S=load('StateBoundary/StateBoundary')
print([(a,g.geom_type,g.bounds) for a,g in I][:4]);print([a for a,g in S])
import pickle;pickle.dump((I,S),open('/tmp/soi.pkl','wb'))
