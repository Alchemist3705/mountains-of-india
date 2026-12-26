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
P=json.load(open('data/peaks.json'));C=json.load(open('data/climbing.json'))
EXTRA={'saramati':'Mount Saramati Nagaland','mount-tempu':'Dzukou Valley','shillong-peak':'Shillong Peak view','guru-shikhar':'Guru Shikhar Mount Abu','dhupgarh':'Dhupgarh Pachmarhi','deomali':'Deomali hill Koraput','arma-konda':'Araku valley hills Eastern Ghats','sadbhawna-shikhar':'Vindhya range hills Madhya Pradesh','rimo-i':'Rimo glacier Karakoram','kabru-north':'Kabru peak Sikkim','mamostong-kangri':'Mamostong Kangri','teram-kangri-i':'Teram Kangri Siachen','jongsong-peak':'Jongsong Peak','kangto':'Kangto mountain Arunachal','kolahoi':'Kolahoi peak Kashmir','kun':'Nun Kun massif','nun':'Nun peak Zanskar','reo-purgyil':'Reo Purgyil Nako','deo-tibba':'Deo Tibba','kedarnath':'Kedar Dome Kedarnath peak Gangotri','chaukhamba-i':'Chaukhamba','trisul-i':'Trisul Himalaya','saser-kangri-i':'Saser Kangri','saltoro-kangri':'Saltoro Kangri','panchchuli-ii':'Panchachuli','nanda-devi-east':'Nanda Devi East','pauhunri':'Pauhunri','changabang':'Changabang','shivling':'Shivling peak Tapovan','bhagirathi-i':'Bhagirathi peaks Gangotri','bhagirathi-iii':'Bhagirathi III'}
out=pathlib.Path('photos');out.mkdir(exist_ok=True);meta={}
for p in P:
    s=p['slug'];titles=[]
    for w in [x['url'].split('/wiki/')[1] for x in C[s]['sources'] if 'wikipedia' in x['url']]:
        r=api('en.wikipedia.org',action='query',titles=urllib.parse.unquote(w),prop='pageimages',piprop='name',redirects=1)
        for g in r.get('query',{}).get('pages',[]):
            if g.get('pageimage'): titles.append('File:'+g['pageimage'])
    r=api('commons.wikimedia.org',action='query',list='search',srsearch=EXTRA.get(s,p['name']+' mountain')+' filetype:bitmap',srnamespace=6,srlimit=14)
    titles+=[x['title'] for x in r.get('query',{}).get('search',[])]
    titles=list(dict.fromkeys(t.replace('_',' ') for t in titles))
    r=api('commons.wikimedia.org',action='query',titles='|'.join(titles[:20]),prop='imageinfo',iiprop='url|extmetadata|size|mime',iiurlwidth=500)
    info={x['title']:x['imageinfo'][0] for x in r.get('query',{}).get('pages',[]) if x.get('imageinfo')};keep=[]
    for t in titles:
        i=info.get(t)
        if not i or i['mime'] not in('image/jpeg','image/png') or i['width']<1000 or i['width']<i['height']*.9: continue
        e={k:re.sub(r'\s+',' ',re.sub('<[^>]+>','',str(v.get('value','')))).strip() for k,v in i['extmetadata'].items()};lic=e.get('LicenseShortName','')
        if not re.match(r'(CC BY|CC0|Public domain|PD)',lic) or 'NC' in lic or 'ND' in lic: continue
        if re.search(r'map|locator|logo|flag|stamp|diagram|\bsat',t,re.I): continue
        d=get(i['thumburl']);time.sleep(.4)
        if not d: continue
        n=f'{s}__{len(keep)}.jpg';(out/n).write_bytes(d)
        keep.append(dict(file=n,title=t,page=i['descriptionurl'],w=i['width'],h=i['height'],licence=lic,licenceUrl=e.get('LicenseUrl',''),author=e.get('Artist','')[:120],date=e.get('DateTimeOriginal','')[:40],about=e.get('ImageDescription','')[:260]))
        if len(keep)>=7: break
    meta[s]=keep;print(s,len(keep),flush=True)
(out/'meta.json').write_text(json.dumps(meta,ensure_ascii=False,indent=1))
