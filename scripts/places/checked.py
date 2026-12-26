"""Corrections to data/subranges.json after reading reference pages on 26 December 2026. Run after join.py."""
import json,pathlib
R=pathlib.Path(__file__).resolve().parents[2]
# Old outsiders' names, replaced everywhere, web addresses included
NEW={'dafla-miri':'subansiri-hills','abor-hills':'siang-hills'}
for p in ['data/subranges.json','data/subrange-blocks.json','public/local/areas.json','public/local/hills.json']:
    f=R/p;s=f.read_text()
    for a,b in NEW.items(): s=s.replace(f'"{a}"',f'"{b}"')
    f.write_text(s)
f=R/'data/subranges.json';d=json.loads(f.read_text());S={x['slug']:x for x in d}
W=lambda t:{'title':'Wikipedia: '+t,'url':'https://en.wikipedia.org/wiki/'+t.replace(' ','_')}
def ck(slug,src,full,text=None,facts=None,name=None):
    x=S[slug];x['sources']=[W(t) if isinstance(t,str) else t for t in src];x['checked']='full' if full else 'part'
    if text:x['text']=text
    if facts:x['facts']=facts
    if name:x['name']=name
ck('batura-hispar',['Karakoram'],0,facts=['The Biafo Glacier is 63 km long and the Batura Glacier about 57 km.','The Hunza valley lies below it.','This area is under Pakistani control and claimed by India.'])
ck('siachen-muztagh',[{'title':'ExplorersWeb: Apsarasas Kangri I','url':'https://explorersweb.com/five-highest-unclimbed-mountains-apsarasas-kangri-i/'}],1)
ck('rimo-muztagh',['Rimo Muztagh'],1,facts=['Mamostong Kangri, 7,516 m, is its highest peak.','The Rimo Glacier drains into the upper Shyok River.'])
ck('saser-muztagh',['Karakoram'],0)
ck('pangong-range',['Pangong Tso'],1,text='A smaller range on the west side of Pangong Tso.',facts=['Pangong Tso, beside it, is about 134 km long.','Some writers count this range as part of the Karakoram.'])
ck('zanskar-range',['Zanskar Range'],0)
ck('pir-panjal',['Pir Panjal Range'],1,facts=['Road tunnels at Banihal and Rohtang and a railway tunnel pass under it.','Gulmarg lies in this range.'])
ck('dhauladhar',['Dhauladhar'],1,facts=['Dharamshala lies on its southern side.','From the Kangra valley its peaks look almost vertical.'])
ck('bara-bhangal',['Ravi River','Dhauladhar'],1)
ck('lahaul-spiti',['Bara Shigri Glacier'],0,facts=['Bara Shigri, about 28 km long, is the largest glacier in Himachal Pradesh.','Some villages here lie above 4,000 m.'])
ck('shimla-hills',['Churdhar Sanctuary'],0)
ck('bandarpunch',['Bandarpunch'],1,facts=['Bandarpunch means “monkey’s tail”, from the story of Hanuman.','Kalanag, 6,387 m, is the highest peak of the group.'])
ck('nanda-devi-group',[{'title':'UNESCO: Nanda Devi and Valley of Flowers National Parks','url':'https://whc.unesco.org/en/list/335/'}],1,facts=['Nanda Devi National Park became a World Heritage Site in 1988. The Valley of Flowers was added in 2005.','The way in is the Rishi Ganga gorge, one of the deepest in the world.'])
ck('sivalik-west',['Sivalik Hills'],0,text='The outermost foothills of the Himalaya.',facts=['Fossils of apes, giant tortoises and sabre-toothed cats have been found in these hills.','Rajaji and Corbett protect their forests.'])
ck('singalila',['Singalila Ridge','Sandakphu'],1)
ck('dongkya',['Pauhunri'],0,facts=['Pauhunri, 7,128 m, stands on the border. When it was climbed in 1911, it was the highest summit anyone had reached.','Nathu La and Jelep La are the passes here.'])
ck('tawang-kameng',['Kangto'],0)
ck('subansiri-hills',['Nyishi people'],0,name='Subansiri hills',facts=['Home of the Nyishi, Apatani and Tagin people.','Older maps call part of this area the Dafla Hills. The name Nyishi replaced that word in Indian law in 2008.','The Subansiri river cuts through them.'])
ck('siang-hills',['Adi people'],1,name='Siang hills',text='The hill ranges around the Siang river valley.',facts=['Home of the Adi people.','Older maps say Abor Hills. The Adi came to see that name as an insult and chose their own.'])
ck('mishmi-hills',['Mishmi Hills'],1,text='The hills where the Himalaya turn sharply and meet the Indo-Burma ranges.',facts=['They curve around both sides of the Dibang valley.','About 680 kinds of bird live here, with red pandas, takin and hoolock gibbons.'])
TWICE={'Kanchanjangha','Leo Pargial',"P'ao-han-li Shan",'Chur'} # second names for a peak already listed
for x in d: x['top']=[t for t in x['top'] if t[1] not in TWICE]
f.write_text(json.dumps(d,ensure_ascii=False,indent=1));print(sum('checked' in x for x in d),'checked')
# Map labels with the old names, and entries with no real name
f=R/'public/local/hills.json';h=json.loads(f.read_text());BAD={'Abor Hills','Dafla Hills','Pass'};gone=[x[0] for x in h['hills'] if x[1] in BAD]
h['hills']=[x for x in h['hills'] if x[1] not in BAD];f.write_text(json.dumps(h,ensure_ascii=False,separators=(',',':')))
f=R/'data/subranges.json';d=json.loads(f.read_text())
for x in d: x['passes']=[t for t in x['passes'] if t[1] not in BAD];x['top']=[t for t in x['top'] if t[1] not in BAD]
f.write_text(json.dumps(d,ensure_ascii=False,indent=1));print('removed',len(gone))
for g in (R/'public/local/h').glob('*.json'):
    q=json.loads(g.read_text());n=0
    for v in q.values():
        if v.get('up') and v['up'][0] in gone: del v['up'];n+=1
    if n: g.write_text(json.dumps(q,ensure_ascii=False,separators=(',',':')));print(g.name,n)
