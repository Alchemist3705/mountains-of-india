import json,osmium
from osmium import FileProcessor
W=[json.loads(l) for l in open('ranges.ndjson')];need={i for w in W for i in w.get('nodes',[])};at={}
for o in FileProcessor('india.osm.pbf',osmium.osm.NODE):
    if o.id in need: at[o.id]=(round(o.location.lon,4),round(o.location.lat,4))
with open('ranges.ndjson','w') as f:
    for w in W:
        if 'nodes' in w: w['c']=[at[i] for i in w.pop('nodes') if i in at]
        f.write(json.dumps(w,ensure_ascii=False)+'\n')
print(len(W),len(at))
