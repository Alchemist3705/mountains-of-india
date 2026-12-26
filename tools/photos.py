"""Find freely licensed photographs of each peak on Wikimedia Commons. Saves small copies and full credit details for review."""
import json,re,time,urllib.parse,urllib.request,pathlib
UA={'User-Agent':'MountainsOfIndia/1.0 (https://github.com/Alchemist3705/mountains-of-india)'}
def get(u):
    for k in range(5):
        try: return urllib.request.urlopen(urllib.request.Request(u,headers=UA),timeout=60).read()
        except Exception as e: err=e;time.sleep(3*2**k)
    print('FAILED',u[:120],err);return None
def api(host,**q):
    r=get(f'https://{host}/w/api.php?'+urllib.parse.urlencode(dict(format='json',formatversion=2,**q)));return json.loads(r) if r else {}

Q={'nanda-devi':['Nanda Devi peak','Nanda Devi Auli'],'nanda-devi-east':['Nanda Devi East Sunanda','Nanda Devi Munsiyari'],'saltoro-kangri':['Saltoro Kangri','Siachen Glacier'],'mamostong-kangri':['Mamostong Kangri','Nubra Valley Karakoram'],'teram-kangri-i':['Teram Kangri'],'jongsong-peak':['Jongsong','Lachen North Sikkim mountain'],'nun':['Nun Kun','Nun peak Suru valley'],'kun':['Kun peak Ladakh','Nun Kun Suru'],'pauhunri':['Pauhunri','Gurudongmar Lake'],'trisul-i':['Trisul peak','Trishul Kausani'],'satopanth':['Satopanth','Satopanth peak Gangotri','Vasuki Tal'],'dunagiri':['Dunagiri peak'],'kangto':['Gorichen','Kameng Himalaya Tawang mountains'],'kedarnath':['Kedar Dome','Kedarnath peak','Kedarnath mountain range'],'panchchuli-ii':['Panchchuli peaks','Panchachuli Munsiyari'],'reo-purgyil':['Nako lake Kinnaur','Leo Pargial'],'saramati':['Saramati','Naga hills Kiphire'],'sandakphu':['Sandakphu','Singalila Ridge'],'mount-tempu':['Dzukou valley','Dzukou'],'shillong-peak':['Shillong Peak','Shillong view point'],'guru-shikhar':['Guru Shikhar','Mount Abu hills'],'mullayyanagiri':['Mullayanagiri','Mullayyanagiri'],'doddabetta':['Doddabetta','Nilgiri hills Ooty'],'deomali':['Deomali','Deomali Koraput'],'arma-konda':['Araku Valley','Eastern Ghats Visakhapatnam'],'deo-tibba':['Deo Tibba','Deotibba','Hampta Pass Indrasan'],'siniolchu':['Siniolchu','Siniolchu Sella','Zemu glacier'],'kolahoi':['Kolahoi glacier'],'changabang':['Bagini glacier'],'thalay-sagar':['Kedartal'],'kalsubai':['Kalsubai'],
'x-history':['Vittorio Sella Kangchenjunga','Vittorio Sella Himalaya 1899','Himalayan Mountaineering Institute Darjeeling','Nehru Institute of Mountaineering Uttarkashi','Kangchenjunga 1905 expedition','Kamet 1931','Trisul 1907 Longstaff','Freshfield Round Kangchenjunga','Workman Nun Kun 1906','Nanda Devi 1883','Schlagintweit Himalaya','Tapovan base camp','mountaineering camp Garhwal','expedition base camp Himalaya India tents']}
out=pathlib.Path('photos');out.mkdir(exist_ok=True);meta={}
def details(titles,width):
    r=api('commons.wikimedia.org',action='query',titles='|'.join(titles),prop='imageinfo',iiprop='url|extmetadata|size|mime',iiurlwidth=width);time.sleep(1)
    return {x['title']:x['imageinfo'][0] for x in r.get('query',{}).get('pages',[]) if x.get('imageinfo')}
def record(t,i,n):
    e={k:re.sub(r'\s+',' ',re.sub('<[^>]+>','',str(v.get('value','')))).strip() for k,v in i['extmetadata'].items()}
    return dict(file=n,title=t,page=i['descriptionurl'],w=i['thumbwidth'],h=i['thumbheight'],licence=e.get('LicenseShortName',''),licenceUrl=e.get('LicenseUrl',''),author=e.get('Artist','')[:120],date=e.get('DateTimeOriginal','')[:40],about=e.get('ImageDescription','')[:300])
picked=json.load(open('tools/picked.json'));meta['picked']=[]
for a in range(0,len(picked),20):
    info=details(picked[a:a+20],1400)
    for t in picked[a:a+20]:
        d=get(info[t]['thumburl']) if t in info else None;time.sleep(1)
        if d: n=f'picked__{len(meta["picked"])}.jpg';(out/n).write_bytes(d);meta['picked'].append(record(t,info[t],n))
        else: print('MISSING',t)
for s,qs in Q.items():
    titles=[]
    for q in qs:
        r=api('commons.wikimedia.org',action='query',list='search',srsearch=q,srnamespace=6,srlimit=20 if len(qs)<4 else 10);titles+=[x['title'] for x in r.get('query',{}).get('search',[])];time.sleep(1)
    titles=[t for t in dict.fromkeys(titles) if t not in picked and re.search(r'[.](jpe?g|png)$',t,re.I)][:48];info={}
    for a in range(0,len(titles),24): info.update(details(titles[a:a+24],1280))
    keep=[];most=14 if s=='x-history' else 6
    for t in titles:
        i=info.get(t)
        if not i or i['width']<900 or i['width']<i['height']*.9: continue
        lic=i['extmetadata'].get('LicenseShortName',{}).get('value','')
        if not re.match(r'(CC BY|CC0|Public domain|PD)',lic) or 'NC' in lic or 'ND' in lic: continue
        if re.search(r'map|locator|logo|flag|stamp|diagram|ISS0|butterfly|bird|flower|temple|stupa|Lepidopt|portrait',t,re.I): continue
        d=get(i['thumburl']);time.sleep(1)
        if d: n=f'{s}__{len(keep)}.jpg';(out/n).write_bytes(d);keep.append(record(t,i,n))
        if len(keep)>=most: break
    meta[s]=keep;print(s,len(titles),len(keep),flush=True)
(out/'meta.json').write_text(json.dumps(meta,ensure_ascii=False,indent=1))
