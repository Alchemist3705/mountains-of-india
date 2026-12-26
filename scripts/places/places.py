"""Every named peak, hill, ridge, pass and settlement in India from OpenStreetMap, cut down to small text files."""
import osmium,json,sys,collections
from osmium import FileProcessor
from osmium.filter import KeyFilter
KEEP_LANG=('hi','mr','gu','pa','bn','as','or','ta','te','kn','ml','ur','ne','kok','mni','lus','bo','sat','doi','ks','sd','sa','en')
pk=open('peaks.ndjson','w');vl=open('villages.tsv','w');rg=open('ranges.ndjson','w');n=collections.Counter()
def names(t): return {k[5:]:v for k,v in ((x.k,x.v) for x in t) if k.startswith('name:') and k[5:] in KEEP_LANG}
for o in FileProcessor('india.osm.pbf').with_filter(KeyFilter('natural','place','mountain_pass')):
    t=o.tags;nm=t.get('name') or t.get('name:en')
    if not nm: continue
    nat=t.get('natural')
    if o.is_node():
        if nat in('peak','volcano','hill','ridge','saddle') or t.get('mountain_pass')=='yes':
            d=dict(i=o.id,t='pass' if (nat=='saddle' or t.get('mountain_pass')) else nat,n=nm,x=round(o.location.lon,5),y=round(o.location.lat,5))
            if t.get('ele'): d['e']=t.get('ele')
            for k,a in(('alt_name','a'),('loc_name','l'),('wikipedia','w'),('wikidata','q'),('prominence','p'),('description','d')):
                if t.get(k): d[a]=t.get(k)[:200]
            m=names(t)
            if m: d['m']=m
            pk.write(json.dumps(d,ensure_ascii=False)+'\n');n[d['t']]+=1
        elif t.get('place') in('city','town','village','hamlet'):
            p=t.get('place')
            if p=='hamlet' and not any(c in nm for c in ' ') and len(nm)<3: continue
            en=t.get('name:en') or '';loc=next((v for k,v in names(t).items() if k!='en'),'')
            vl.write('\t'.join([p[0] if p!='town' else 'T',nm.replace('\t',' '),en.replace('\t',' '),loc.replace('\t',' '),f'{o.location.lon:.4f}',f'{o.location.lat:.4f}'])+'\n');n[p]+=1
    elif nat in('mountain_range','ridge','hill','peak','plateau','massif') or t.get('place')=='mountain_range':
        d=dict(i=o.id,k='w' if o.is_way() else 'r',t=nat,n=nm,m=names(t))
        if t.get('wikipedia'): d['w']=t.get('wikipedia')
        if o.is_way(): d['nodes']=[x.ref for x in o.nodes]
        rg.write(json.dumps(d,ensure_ascii=False)+'\n');n['line '+str(nat)]+=1
print(n)
