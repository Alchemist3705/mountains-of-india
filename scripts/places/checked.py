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
ck('baltoro',['Baltoro Muztagh'],0,facts=['K2, 8,611 m, is the second-highest mountain in the world.','Three more peaks above 8,000 m stand beside the Baltoro Glacier.','This area is under Pakistani control and claimed by India.'])
ck('saltoro',['Saltoro Mountains'],1,text='A steep, icy range on the south-west side of the Siachen Glacier.',facts=['Saltoro Kangri, 7,742 m, is its highest peak.','Indian soldiers have held its main peaks and passes since the 1980s.'])
ck('aksai-chin',['Aksai Chin'],1,text='A high, cold desert with salt lakes, about 4,300 m at its lowest point.',facts=['The Himalaya and Karakoram keep the monsoon rain away.','Aksai Chin is under Chinese control and claimed by India. The Line of Actual Control runs near the Depsang Plains.'])
ck('ladakh-range',['Ladakh Range'],1,text='A long range of about 370 km between the Indus and the Shyok, with no single dominant peak.',facts=['Leh lies at its foot.','Khardung La is one of its main passes.'])
ck('great-himalaya-kashmir',['Nun Kun','Zoji La'],1,facts=['Nun, 7,135 m, and Kun, 7,077 m, are its best-known peaks.','Zoji La is the road pass from Kashmir to Ladakh.'])
ck('kishtwar',['Kishtwar National Park'],0,facts=['Granite is one of the main rocks here.','The Marusudar river drains the area and joins the Chenab near Kishtwar town.'])
ck('parvati-kullu',['Deo Tibba','Great Himalayan National Park'],0,facts=['Deo Tibba, 6,001 m, and Indrasan, 6,221 m, are often climbed together.','The Great Himalayan National Park became a World Heritage Site in 2014.'])
ck('kinnaur-kailash',['Kinnaur Kailash'],0,facts=['Kinner Kailash, about 6,050 m, is sacred to Hindus and to Buddhists of Kinnaur.','Jorkanden, 6,473 m, is the highest peak of the Kinner Kailash range.','Reo Purgyil, 6,816 m, is the highest point in the state.'])
ck('gangotri',['Gangotri Glacier'],1,facts=['Chaukhamba I, 7,138 m, is the highest.','The glacier is about 30 km long. The river comes out of it at Gomukh.','The Tapovan meadow lies between Gomukh and Shivling.'])
ck('kamet-mana',['Kamet'],1,text='High, remote peaks of Chamoli district, close to the Tibetan plateau.',facts=['Kamet, 7,756 m, is the second-highest peak of Garhwal, after Nanda Devi.','Abi Gamin, Mukut Parbat and Mana Peak stand around it, all above 7,000 m.'])
ck('panchachuli-range',['Panchachuli'],1,text='The high range of eastern Kumaon, between the Gori and Darma valleys.',facts=['Panchchuli II, 6,904 m, is the highest of the five Panchachuli peaks.','One story says the five peaks are the cooking hearths of the Pandavas.'])
ck('kumaon-hills',['Kausani','Binsar'],1,text='Lower hills around Almora and Bageshwar.',facts=['Kausani looks out on about 300 km of snow peaks, with Trisul, Nanda Devi and Panchachuli.','Zero Point is the highest place in Binsar and is known for its wide view.'])
ck('garhwal-hills',['Mussoorie'],1,facts=['Mussoorie stands in these hills at about 2,000 m, above the Doon valley.','Lal Tibba, about 2,275 m, is its highest point.'])
ck('kangchenjunga-group',['Khangchendzonga National Park'],1,facts=['Kangchenjunga, 8,586 m, is the third-highest mountain in the world.','The national park became a World Heritage Site in 2016, for both its nature and its culture.'])
ck('darjeeling-hills',['Darjeeling Himalayan Railway'],1,facts=['The Darjeeling Himalayan Railway became a World Heritage Site in 1999.','Ghum, on that line, is about 2,258 m high.'])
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
