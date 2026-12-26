import json,math,pickle,re,numpy as np,cv2,collections,pathlib,shutil,shapely,difflib,unicodedata,warnings;warnings.filterwarnings('ignore')
from scipy.spatial import cKDTree
from scipy import ndimage as nd
from shapely import STRtree
from shapely.geometry import shape,Point,LineString,Polygon,MultiPolygon,mapping
exec(open('/tmp/subs.py').read());exec(open('/tmp/hills.py').read().split("H=[]")[0].split("print(gj")[0]);src=open('/tmp/hills.py').read();exec(src[src.index("SC={"):src.index("H=[]")])
root=pathlib.Path('/home/claude/mountains-of-india');out=root/'public/local'
if out.exists(): shutil.rmtree(out)
for d in('h','v','s'): (out/d).mkdir(parents=True)
H=pickle.load(open('/tmp/H.pkl','rb'));Z=np.load('/tmp/heights.npz');Zz,Zl=Z['z'],Z['low'];nH=len(H)
for i,h in enumerate(H): h['m0'],h['l0']=int(Zz[i]),int(Zl[i])
junk=re.compile(r'(pedal|h\.p\.|petrol|temple$|mandir$|\bpoint$|view|resort|\btower|helipad|school|garden|\bpark\b|trek|camp$|\bfort \d)',re.I);H=[h for h in H if not junk.search(h['n'])]
for h in H:
    if h['t']!='pass' and re.search(r'\brange$',h['n'],re.I): h['t']='ridge';M=np.load('/tmp/rg/masks.npz');n=60
subs=[dict(zip(('slug','name','parent','states','crest','text','facts'),l.split('|'))) for l in S.strip().splitlines()]
for s in subs: s['crest']=[[float(v) for v in p.split(',')] for p in s['crest'].split(';')];s['facts']=s['facts'].split('/');s['states']=s['states']
C=math.cos(math.radians(23));km=lambda a,b:math.hypot((a[0]-b[0])*111.32*math.cos(math.radians((a[1]+b[1])/2)),(a[1]-b[1])*110.57)
DIR=['north','north-east','east','south-east','south','south-west','west','north-west']
way=lambda a,b:DIR[round((math.degrees(math.atan2((b[0]-a[0])*math.cos(math.radians(a[1])),b[1]-a[1]))%360)/45)%8]
s_states=lambda s:[x.strip() for x in s['states'].split(',')]+(['Andaman and Nicobar Islands','Andaman & Nicobar Islands','Andaman & Nicobar'] if 'Andaman' in s['states'] else [])+(['Orissa'] if 'Odisha' in s['states'] else [])
# ---- sub-range areas on a 60 px/degree grid
e60=cv2.resize(E,(1980,1980),interpolation=cv2.INTER_AREA);rel=cv2.GaussianBlur(cv2.dilate(e60,np.ones((9,9)))-cv2.erode(e60,np.ones((9,9))),(0,0),4)
india=np.zeros((1980,1980),np.uint8)
for p in soi.geoms: c=np.array(p.exterior.coords);cv2.fillPoly(india,[np.round(np.c_[(c[:,0]-66)*n,(38-c[:,1])*n]).astype(np.int32)],1)
india=india.astype(bool);dist=[]
for s in subs:
    m=np.ones((1980,1980),np.uint8);pts=np.round([[(x-66)*n,(38-y)*n] for x,y in s['crest']]).astype(np.int32);cv2.polylines(m,[pts],False,0,2);dist.append(cv2.distanceTransform(m,cv2.DIST_L2,5)/n)
dist=np.array(dist,'f4');area={};lab=np.full((1980,1980),-1,np.int16);union=np.any([M[k] for k in M.files],0)
# Peninsular hills: a range keeps to its own states where it can, and does not reach far from its crest line
stn=[f['properties']['st_nm'] for f in gj['features'] if f['properties'].get('district')];sid=sorted(set(stn));sm=np.full((1980,1980),-1,np.int16)
for f in [f for f in gj['features'] if f['properties'].get('district')]:
    g=shape(f['geometry']).buffer(0)
    for p in (g.geoms if hasattr(g,'geoms') else [g]): c=np.array(p.exterior.coords);cv2.fillPoly(sm,[np.round(np.c_[(c[:,0]-66)*n,(38-c[:,1])*n]).astype(np.int32)],sid.index(f['properties']['st_nm']))
high=['karakoram','western-himalaya','eastern-himalaya','patkai','khasi'];pen=[i for i,s in enumerate(subs) if s['parent'] not in high];far=dist # changed in place to save memory
for i in pen:
    ok=[k for k,x in enumerate(sid) if x in s_states(subs[i])];far[i]+=np.where(np.isin(sm,ok)|(sm<0),0,.3)
for par in high:
    ix=[i for i,s in enumerate(subs) if s['parent']==par];d=dist[ix];b=d.argmin(0);near=d.min(0);del d
    ok=(M[par]&(near<1.1))|(india&~union&(near<.22)&(rel>90)&(lab<0))
    for k,i in enumerate(ix): lab[ok&(b==k)&(lab<0)]=i
hm=np.any([M[k] for k in high if k in M.files],0);b=np.zeros((1980,1980),np.int16);near=np.full((1980,1980),9,'f4')
for k,i in enumerate(pen): u=far[i]<near;near[u]=far[i][u];b[u]=k
for k,i in enumerate(pen):
    par=subs[i]['parent'];own=(M[par]&(near<.6)) if par!='other' else np.zeros_like(india);lab[(own|(india&(near<.42)&(rel>55)))&~hm&(b==k)&(lab<0)&india]=i
feats=[]
for i,s in enumerate(subs):
    m=cv2.GaussianBlur((lab==i).astype('f4'),(0,0),2.5)>.45;m&=india;l,c=nd.label(m);sz=nd.sum(m,l,range(1,c+1)) if c else []
    m=np.isin(l,[k+1 for k in range(c) if sz[k]>max(max(sz)*.05,25)]) if c else m
    if not m.any(): print('EMPTY',s['slug']);m=dist[i]<.12
    ys,xs=np.where(m);w=(111.32/60)**2*np.cos(np.radians(38-ys/60));s['area']=int(round(w.sum(),-2));s['mean']=int(round(float((e60[m]*w).sum()/w.sum()),-1))
    s['bounds']=[round(66+xs.min()/60-.05,2),round(38-ys.max()/60-.05,2),round(66+xs.max()/60+.05,2),round(38-ys.min()/60+.05,2)]
    big=cv2.resize(m.astype('f4'),None,fx=3,fy=3,interpolation=cv2.INTER_LINEAR);big=(cv2.GaussianBlur(big,(0,0),3)>.5).astype('u1');cs,h=cv2.findContours(big,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE);ps=[]
    for c in cs:
        if len(c)>30:
            g=Polygon([(66+(x+.5)/180,38-(y+.5)/180) for x,y in c[:,0]]).buffer(0).simplify(.012);ps+=[q for q in (g.geoms if hasattr(g,'geoms') else [g]) if q.area>.0005]
    lp=max(ps,key=lambda q:q.area).representative_point();mid=LineString(s['crest']).interpolate(.5,normalized=True);s['label']=[round(mid.x,3),round(mid.y,3)]
    feats.append(dict(type='Feature',properties=dict(slug=s['slug'],parent=s['parent']),geometry=json.loads(json.dumps(mapping(MultiPolygon(ps))),parse_float=lambda v:round(float(v),3))))
json.dump(dict(type='FeatureCollection',features=feats),open(root/'public/local/areas.json','w'),separators=(',',':'))
# ---- settlements
def okname(a,b,c):
    if a and not script(a): return a
    if b and not script(b): return b
    return latin(a) if a else None
INDIC={'DEVANAGARI','BENGALI','GUJARATI','GURMUKHI','ORIYA','TAMIL','TELUGU','KANNADA','MALAYALAM','ARABIC','TIBETAN','MEETEI','OL'}
V=[]
for vi,l in enumerate(open(O+'villages.tsv')):
    t,a,b,c,x,y=l.rstrip('\n').split('\t');x,y=float(x),float(y);nm=okname(a,b,c)
    if nm and len(nm)>1: V.append((t,nm.strip()[:40],x,y,a if script(a) in INDIC else (c if script(c) in INDIC else ''),int(Zz[nH+vi])))
inside=shapely.contains_xy(soi,[v[2] for v in V],[v[3] for v in V]);V=[v for v,k in zip(V,inside) if k];print('settlements',len(V))
xy=lambda P:np.array([(x*C,y) for x,y in P]);VT=cKDTree(xy([(v[2],v[3]) for v in V]));towns=[v for v in V if v[0] in'cT'];TT=cKDTree(xy([(v[2],v[3]) for v in towns]))
D=[(f['properties'].get('district') or f['properties'].get('dt_nm') or '',f['properties']['st_nm'],shape(f['geometry']).buffer(0)) for f in gj['features'] if f['properties'].get('district')];DT=STRtree([d[2] for d in D])
def where(P):
    r=[None]*len(P);a=DT.query_nearest([Point(p) for p in P],all_matches=False)
    for i,j in zip(*a): r[i]=int(j)
    return r
# ---- hills
peaks=json.load(open(root/'data/peaks.json'));PT=cKDTree(xy([(p['lon'],p['lat']) for p in peaks]));mn=cv2.erode(cv2.resize(E,(3960,3960),interpolation=cv2.INTER_AREA),cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(11,11)))
dd=where([(h['x'],h['y']) for h in H]);K=lambda s:re.sub('[^a-z]','',unicodedata.normalize('NFD',s.lower()).encode('ascii','ignore').decode())
taken=set();penset=set(pen)
for h,d in zip(H,dd):
    g=h['m0'] or el(h['x'],h['y'],2);h['m']=round(g)
    good=h['e'] and abs(h['e']-g)<max(120,g*.12);h['h']=round(h['e'] if good else g);h['hs']=1 if good else 0
    lo=h['l0'] or mn[min(3959,int((38-h['y'])*120)),min(3959,int((h['x']-66)*120))];h['rise']=max(0,round(h['h']-float(lo)));h['d']=d
    i,j=min(1979,int((38-h['y'])*60)),min(1979,int((h['x']-66)*60));k=lab[i,j]
    if k<0:
        k=int(far[:,i,j].argmin());k=k if far[k,i,j]<.3 else -1
    if k in penset and d is not None and D[d][1] not in s_states(subs[k]): # a hill belongs to a range of its own state when one is close
        o=[q for q in pen if D[d][1] in s_states(subs[q])];q=min(o,key=lambda q:far[q,i,j]) if o else k;k=q if far[q,i,j]<.45 else k
    h['s']=int(k);h['p']=None
    q,ix=PT.query((h['x']*C,h['y']),k=3)
    for dq,iq in zip(q,ix):
        p=peaks[iq]
        if dq<.03 and p['slug'] not in taken and (difflib.SequenceMatcher(None,K(p['name']),K(h['n'])).ratio()>.72): h['p']=p['slug'];h['n']=p['name'];h['h']=p['height'];taken.add(p['slug']);break
    if h['nat'] and script(h['nat']) not in INDIC: h['nat']=None
print('matched famous',len(taken),'missing',[p['slug'] for p in peaks if p['slug'] not in taken])
rk=[p['range'] for p in peaks]
for p in peaks:
    if p['slug'] not in taken:
        i,j=int((38-p['lat'])*60),int((p['lon']-66)*60);H.append(dict(id='p-'+p['slug'],n=p['name'],x=p['lon'],y=p['lat'],t='peak',nat=None,alt=None,w=None,h=p['height'],hs=1,m=0,rise=1500,d=where([(p['lon'],p['lat'])])[0],s=int(dist[:,i,j].argmin()),p=p['slug']))
H=[h for h in H if h['h']>0 or h['p']]
order=sorted(range(len(H)),key=lambda i:-H[i]['h']);HX=xy([(h['x'],h['y']) for h in H]);HT=cKDTree(HX);hh=np.array([h['h'] for h in H])
for i,h in enumerate(H):
    h['iso']=60.;k=16
    while True:
        q,ix=HT.query(HX[i],k=min(k,len(H)));up=[(a,b) for a,b in zip(q,ix) if hh[b]>h['h'] and b!=i]
        if up or k>=2048: break
        k*=4
    if up: h['up']=int(up[0][1]);h['iso']=max(.2,up[0][0]*111)
    h['score']=max(h['rise'],20)**.75*min(h['iso'],80)**.45*(1.6 if h['w'] else 1)*(1.35 if h['nat'] else 1)*({'pass':.35,'ridge':.5}.get(h['t'],1))+(1e6 if h['p'] else 0)
# how far in you must zoom before a hill shows: keep names apart on screen
grid=collections.defaultdict(list)
for i in sorted(range(len(H)),key=lambda i:-H[i]['score']):
    h=H[i];z=6
    while z<12:
        r=95*360/(512*2**z);c=(int(h['x']/r),int(h['y']/r))
        if not any(abs(h['x']-a)<r and abs(h['y']-b)<r*.45 for u in(-1,0,1) for v in(-1,0,1) for a,b in grid[z,c[0]+u,c[1]+v]): break
        z+=1
    h['z']=z
    for y in range(z,12): r=95*360/(512*2**y);grid[y,int(h['x']/r),int(h['y']/r)].append((h['x'],h['y']))
print('by zoom',sorted(collections.Counter(h['z'] for h in H).items()))
ty={'peak':0,'hills':1,'ridge':2,'pass':3}
json.dump(dict(subs=[s['slug'] for s in subs],hills=[[h['id'],h['n'],round(h['x'],4),round(h['y'],4),h['h'],ty[h['t']],h['z'],h['s'],h['p'] or 0] for h in sorted(H,key=lambda h:-h['score'])]),open(out/'hills.json','w'),ensure_ascii=False,separators=(',',':'))
cell=lambda x,y:f'{int(y)}_{int(x)}';box=collections.defaultdict(dict);per=collections.defaultdict(list)
for h in H:
    a=(h['x'],h['y']);q,ix=VT.query((a[0]*C,a[1]),k=6);near=[];seen=set()
    for i in ix:
        v=V[i]
        if v[1] in seen: continue
        seen.add(v[1]);r=dict(n=v[1],k=round(km(a,v[2:4]),1),d=way(a,v[2:4]));near.append([r['n'],r['k'],r['d'],v[4],v[5]])
    t=towns[TT.query((a[0]*C,a[1]))[1]];up=H[h['up']] if 'up' in h else None;dis=D[h['d']] if h['d'] is not None else ('','')
    box[cell(*a)][h['id']]=dict(near=near[:5],town=[t[1],round(km(a,t[2:4])),way(t[2:4],a)],dis=dis[0],st=dis[1],rise=h['rise'],m=h['m'],hs=h['hs'],**({'nat':h['nat']} if h['nat'] else {}),**({'alt':h['alt']} if h['alt'] else {}),**({'w':h['w']} if h['w'] else {}),**({'up':[up['id'],up['n'],round(km(a,(up['x'],up['y']))),way(a,(up['x'],up['y'])),up['h']]} if up else {}))
    per[h['s']].append(h)
for k,v in box.items(): json.dump(v,open(out/'h'/f'{k}.json','w'),ensure_ascii=False,separators=(',',':'))
cells=collections.defaultdict(list);find=collections.defaultdict(list);vd=where([(v[2],v[3]) for v in V]);dn=[f'{a}, {b}' for a,b,_ in D]
for v,d in zip(V,vd):
    cells[cell(v[2],v[3])].append([v[1],round(v[2],4),round(v[3],4),'cTvh'.index(v[0]),v[4]]);k=K(v[1])[:3]
    if len(k)==3: find[k].append([v[1],round(v[2],3),round(v[3],3),'cTvh'.index(v[0]),d])
for k,v in cells.items(): json.dump(sorted(v,key=lambda a:a[3]),open(out/'v'/f'{k}.json','w'),ensure_ascii=False,separators=(',',':'))
for k,v in find.items(): json.dump(sorted(v,key=lambda a:(a[3],len(a[0]))),open(out/'s'/f'{k}.json','w'),ensure_ascii=False,separators=(',',':'))
json.dump(dn,open(out/'districts.json','w'),ensure_ascii=False,separators=(',',':'))
for i,s in enumerate(subs):
    L=[h for h in per[i] if h['t'] in('peak','hills')];s['count']=len(per[i]);s['top']=[[h['id'],h['n'],h['h'],h['p'] or 0,round(h['x'],4),round(h['y'],4)] for h in sorted(L,key=lambda h:-h['h'])[:12]];s['passes']=[[h['id'],h['n'],h['h']] for h in sorted([h for h in per[i] if h['t']=='pass'],key=lambda h:-h['score'])[:8]]
    s['districts']=[D[d][0] for d,_ in collections.Counter(h['d'] for h in per[i] if h['d'] is not None).most_common(8)]
json.dump(subs,open(root/'data/subranges.json','w'),ensure_ascii=False,indent=1)
from shapely import simplify
line=lambda g,t:json.loads(json.dumps(mapping(simplify(g.boundary,t))),parse_float=lambda v:round(float(v),4))
json.dump(dict(type='FeatureCollection',features=[dict(type='Feature',properties=dict(k=1),geometry=line(MultiPolygon([p for p in soi.geoms if p.area>.00003]),.0025))]+[dict(type='Feature',properties=dict(k=2),geometry=line(g,.004)) for g in ST_[3].values()]),open(out/'borders.json','w'),separators=(',',':'))
import subprocess;print(subprocess.run(f'du -sh {out} {out}/*; ls -S {out}/s | head -3; ls -laS {out}/s | sed -n 2,4p; ls -laS {out}/v | sed -n 2,4p; ls {out}/s | wc -l; ls {out}/v | wc -l',shell=True,capture_output=True,text=True).stdout)
print([(s['name'],s['count'],s['top'][0][1:3] if s['top'] else None) for s in subs])
