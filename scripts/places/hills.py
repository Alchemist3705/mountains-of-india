import json,re,math,pickle,numpy as np,cv2,collections,unicodedata,warnings;warnings.filterwarnings('ignore')
from scipy.spatial import cKDTree
import shapely
from shapely.geometry import shape,Point
from shapely import STRtree
try: from indic_transliteration import sanscript
except ImportError: sanscript=None
E=np.load('/tmp/rg/E.npy');ST_=pickle.load(open('/tmp/b.pkl','rb'));soi=ST_[0];shapely.prepare(soi)
O='/tmp/pl/out/'
def el(x,y,r=0):
    i,j=int((38-y)*240),int((x-66)*240)
    if not(0<=i<7920 and 0<=j<7920): return 0
    return float(E[max(0,i-r):i+r+1,max(0,j-r):j+r+1].max())
gj=json.load(open('/home/claude/w/geo/x/india-maps-data-main/geojson/india.geojson'))
print(gj['features'][0]['properties'])
SC={'DEVANAGARI':'DEVANAGARI','BENGALI':'BENGALI','GUJARATI':'GUJARATI','GURMUKHI':'GURMUKHI','ORIYA':'ORIYA','TAMIL':'TAMIL','TELUGU':'TELUGU','KANNADA':'KANNADA','MALAYALAM':'MALAYALAM'}
def script(s):
    for c in s:
        if ord(c)>0x250 and c.isalpha(): return unicodedata.name(c,'?').split()[0]
    return None
def latin(s):
    k=script(s)
    if not k: return s
    if not sanscript or k not in SC: return None
    t=sanscript.transliterate(s,getattr(sanscript,SC[k]),sanscript.IAST)
    t=re.sub(r'a\b','',t) if k in('DEVANAGARI','GUJARATI','GURMUKHI','BENGALI','ORIYA') else t
    for a,b in(('ṃ','n'),('ṅ','n'),('ś','sh'),('ṣ','sh'),('c','ch'),('ṛ','ri'),('chh','chh')): t=t.replace(a,b)
    return ' '.join(w.capitalize() for w in ''.join(c for c in unicodedata.normalize('NFD',t) if unicodedata.category(c)!='Mn').split())
H=[]
bad=re.compile(r'^(peak|hill|hills|unnamed|top|view ?point|sunset point|summit|no name|mountain|point|pt\.? ?\d*|\d+[ .]?\d*m?|[A-Z]?\d+|.{0,2})$',re.I)
for l in open(O+'peaks.ndjson'):
    d=json.loads(l);n=d['n'];m=d.get('m',{});nat=None
    if script(n): nat=n;n=m.get('en') or latin(n)
    else: nat=next((m[k] for k in('hi','mr','gu','pa','bn','as','or','ta','te','kn','ml','ur','ne') if k in m and script(m[k])),None)
    if not n or bad.match(n.strip()): continue
    e=None
    try: e=float(re.sub('[^0-9.]','',d.get('e','').replace(',','')) or 'nan')
    except ValueError: pass
    H.append(dict(id=f"o{d['i']}",n=n.strip(),x=d['x'],y=d['y'],t={'pass':'pass','ridge':'ridge'}.get(d['t'],'peak'),nat=nat,e=e if e==e else None,alt=d.get('a') or d.get('l'),w=d.get('w'),src='o'))
KEEP={'MT':'peak','HLL':'peak','PK':'peak','HLLS':'hills','MTS':'hills','RDGE':'ridge','PASS':'pass','MESA':'peak','SPUR':'ridge'}
for l in open(O+'geonames.tsv'):
    c=l.rstrip('\n').split('\t')
    if c[7] not in KEEP or bad.match(c[1]): continue
    alts=c[3].split(',');nat=next((a for a in alts if script(a) and script(a) not in('CYRILLIC','CJK','HANGUL','KATAKANA','THAI','HIRAGANA')),None)
    H.append(dict(id=f'g{c[0]}',n=c[2] or c[1],x=float(c[5]),y=float(c[4]),t=KEEP[c[7]],nat=nat,e=None,alt=None,w=None,src='g'))
H=[h for h in H if shapely.contains_xy(soi,h['x'],h['y']) or soi.distance(Point(h['x'],h['y']))<.012]
key=lambda s:re.sub(r'(mount|mt|peak|hill|hills|pahar|parvat|parbat|betta|konda|malai|dongar|\W)','',unicodedata.normalize('NFD',s.lower()).encode('ascii','ignore').decode())
T=cKDTree([(h['x'],h['y']) for h in H]);drop=set()
import difflib
for i,h in enumerate(H):
    if i in drop: continue
    for j in T.query_ball_point((h['x'],h['y']),.03):
        if j<=i or j in drop: continue
        g=H[j];a,b=key(h['n']),key(g['n'])
        if a and b and (a==b or difflib.SequenceMatcher(None,a,b).ratio()>.8 or (min(len(a),len(b))>4 and (a in b or b in a))) and (h['t']=='pass')==(g['t']=='pass'):
            drop.add(j);h['nat']=h['nat'] or g['nat']
H=[h for i,h in enumerate(H) if i not in drop];print('hills',len(H),collections.Counter(h['t'] for h in H))
pickle.dump(H,open('/tmp/H.pkl','wb'))
print([h['n'] for h in H[::700]]);print([(h['n'],h['nat']) for h in H if h['nat']][:25])
