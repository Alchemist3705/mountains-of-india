"""Photos for the trek pages: free pictures on Wikimedia Commons, shown from there with their credits."""
import json,hashlib,urllib.parse as u
A='CC BY-SA 4.0';B='CC BY 2.0';C3='CC BY-SA 3.0';Z='CC0';S2='CC BY-SA 2.0'
P={
'triund':[('Triund-trek-mcleodganj-himachal-pradesh-india.jpg','9/94',467,'Aliya Tour Packages',A,'The ridge at Triund, below the Dhauladhar'),('Triund Trek (13) (8534183698).jpg','1/17',599,'Travelling Slacker',B,'The view from a tea shop halfway up')],
'kheerganga':[('Kheerganga earlier.jpg','e/e2',640,'Krishnendu Mazumdar',A,'The meadow at Kheerganga'),('Kheerganga is a pious hot water spring Himachal India.jpg','3/34',540,'Photos Worldwide',Z,'The hot spring pool')],
'tungnath-chandrashila':[('Chandrashila Peak, above Tungnath.jpg','c/c8',720,'Rahul upreti',A,'The summit of Chandrashila'),('Chandrashila tungnath.jpg','0/0f',619,'Alok',C3,'Tungnath and Chandrashila from the path')],
'nag-tibba':[('Nag Tibba 03.jpg','8/84',540,'Bhuwan Mahajan',A,'Snow on the way to Nag Tibba'),('Nag Tibba 04.jpg','b/b3',540,'Bhuwan Mahajan',A,'Winter on the trail')],
'dayara-bugyal':[('Dayara Bugyal 3.jpg','2/29',720,'Vaibhav78545',A,'Snow peaks from Dayara Bugyal'),('Dayara Bugyal (49011110098).jpg','6/62',720,'Mike Prince',B,'The meadow when it is green')],
'kedarkantha':[('Kedarkantha Peak.jpg','6/68',636,'Kanthi Kiran',A,'The snowy top of Kedarkantha'),('Summit of Kedarkantha.jpg','0/07',540,'Lawanoopyadav',A,'Mountains seen from Kedarkantha')],
'harishchandragad':[('Harishchandragad Konkan Kada.jpg','b/b6',426,'Super Trekkers',A,'The cliff of Konkan Kada'),('View from the Konkan Kada (51373281238).jpg','b/be',678,'solarisgirl',S2,'The view from Konkan Kada')],
'rajmachi':[('Rajmachi Fort Water Storage.JPG','b/b3',720,'Rhushiraj Patil (rishanimates)',C3,'Rajmachi in the green season'),('Rajmachi fort side view.jpg','4/42',540,'BHARATHGOTTEMUKKULA',A,'Looking south from Rajmachi fort')],
'lohagad':[('Lohagad fort N-MH-M8-6.JPG','7/7e',720,'Ramji R',C3,'The long spur of Lohagad'),('Lohagad Fort Narayan Darwaza 3.jpg','6/6e',636,'Rangan Datta Wiki',A,'Narayan Darwaza, one of the fort gates')],
'skandagiri':[('SkandagiriHills.jpg','f/f8',720,'Mdtausif786',A,'Above the clouds at Skandagiri'),('Skandagiri hills top in Chikkaballapur district -2.jpg','c/c5',540,'Photos Worldwide',Z,'Rocks near the top')],
'tadiandamol':[('Tadiandamol Trek 25Aug Pic 0 View From Top.jpg','2/24',720,'Navi guy',A,'The view from the top in August'),('Tadiandamol, Tadiyantamol landscape during GRV2019 (211).jpg','d/d6',640,'Vinayaraj',A,'The path across the grassland')],
'kudremukh':[('Kudremukh Peak.jpg','e/e6',569,'Ramesh Desai',A,'On the trail to Kudremukh'),('Kudremukh Peak Closer.jpg','0/01',561,'Prashanthmuthyalanaidu',A,'The peak from close by')],
'double-decker-root-bridge':[('Living root bridges of Nongriat village in East Khasi Hills district, Meghalaya JEG7387.jpg','9/99',636,'PJeganathan',A,'The double decker bridge at Nongriat'),('A double decker living bridge in Meghalaya, December 2011.jpg','1/1f',643,'Vinayak Hegde',B,'The bridge in December')],
'prashar-lake':[('Prashar Lake,Mandi ,Himachal Pardesh.jpg','a/a7',720,'Harvinder Chandigarh',A,'The temple beside Prashar Lake'),('Prashar Lake and temple ,Mandi ,Himachal Pardesh.jpg','7/75',720,'Harvinder Chandigarh',A,'The lake and temple from above')],
'valley-of-flowers':[('Valley of flowers national park, Uttarakhand, India 03 (edit).jpg','5/50',640,'Rohit Sharma, edited by UnpetitproleX',A,'The valley in flower'),('Valley of flowers national park, Uttarakhand, India 01.jpg','0/0e',640,'Rohit Sharma',A,'Meadows below the snow peaks')],
'thajiwas-glacier':[('Thajiwas Glacier, Sonamarg, Kashmir - Picture 1 (8707802225).jpg','9/9a',720,'Kashmir Pictures',B,'The way to Thajiwas'),('Thajiwas Glacier at Sonmarg, June 2026.jpg','6/62',640,'Madhrakangri',A,'The glacier in June 2026')],
'barsey':[('Barsey Rhododendron Sanctuary in late april.jpg','0/03',600,'Spattadar',A,'Fallen rhododendron flowers in late April'),('Rhododendron in full bloom - Barsey.jpg','b/b0',600,'Spattadar',A,'A rhododendron in full bloom')],
'dzukou-valley':[('Breathtaking beauty of Dzukou Valley in Manipur-Nagaland border (edit).jpg','4/44',540,'Samudra Bikash Hazarika, edited by UnpetitproleX',A,'The rolling hills of Dzukou'),('Dzukou Lily 01.jpg','8/89',720,'Ganesh Mohan T',A,'The Dzukou lily')],
'parasnath-shikharji':[('Views of Shikharji on way to Anantnatha Tonk 3.jpg','b/b2',720,'Nizil Shah',A,'Shrines and paths on the hilltop'),('Views of Shikharji on way to Anantnatha Tonk 4.jpg','7/71',720,'Nizil Shah',A,'The view over the forest')],
'chauragarh':[('Chauragarh, Pachmarhi.jpg','3/30',712,'M Starlord',A,'Hills seen from the top of Chauragarh'),('Chauragarh.jpg','6/6e',720,'Sherlockisagirlsname',Z,'Hills around the trek route')],
'girnar':[('Jain temples on Girnar mountain aerial view.jpg','0/03',720,'Haraneeya Pankaj',A,'Jain temples on Girnar'),('Girnar top.jpg','4/48',720,'Jalodiadeepak',A,'The hill, with the ropeway cables')],
'kumbhalgarh-ranakpur':[('The great wall of Kumbhalgarh Fort.jpg','0/00',720,'Kanika Gaur',A,'The walls of Kumbhalgarh Fort'),('Jain Temples at Ranakpur.JPG','d/d6',720,'SangeetaC',C3,'The Jain temple at Ranakpur, where the walk ends')],
'david-scott-trail':[('Stony Arc Bridge.jpg','a/ad',640,'Wann Majaw',Z,'An old stone bridge on the trail'),('Mawphlang Sacred Forest India.jpg','a/a6',540,'Daniel Romanson',Z,'The sacred grove at Mawphlang, near the start')],
'dolphins-nose':[('Dolphin Nose, Kodaikanal.jpg','8/85',540,'ACKSEN',A,'Dolphin’s Nose above the valley. There is no railing'),('Wandern in den Palanis.jpg','2/22',720,'Wikitom2',C3,'On a walk in the Palani Hills near Kodaikanal')],
'chembra-heart-lake':[('Chembra Peak Heart Lake.jpg','e/e1',720,'Ravi Dwivedi',A,'The heart-shaped lake'),('Heart Shape Lake Chembra Peak Grass Land, Wayanad Hill - panoramio.jpg','8/87',636,'Jaseem Hamza','CC BY 3.0','The lake in the grassland')],
}
L={A:'https://creativecommons.org/licenses/by-sa/4.0',B:'https://creativecommons.org/licenses/by/2.0',C3:'https://creativecommons.org/licenses/by-sa/3.0',S2:'https://creativecommons.org/licenses/by-sa/2.0',Z:'https://creativecommons.org/publicdomain/zero/1.0/','CC BY 3.0':'https://creativecommons.org/licenses/by/3.0'}
o={}
for k,v in P.items():
    o[k]=[]
    for n,h,ht,by,lic,cap in v:
        f=n.replace(' ','_');m=hashlib.md5(f.encode()).hexdigest();assert f'{m[0]}/{m[:2]}'==h,(k,n,m[:2],h)
        q=u.quote(f,safe="(),-._~'")
        o[k].append(dict(base=f'https://thumb.wikimedia.org/wikipedia/commons/thumb/{h}/{q}',name=q,h=ht,by=by,licence=lic,licenceUrl=L[lic],page='https://commons.wikimedia.org/wiki/File:'+q,caption=cap))
t={x['slug'] for x in json.load(open('data/treks.json'))};assert set(o)==t,t^set(o)
json.dump(o,open('data/trek-photos.json','w'),ensure_ascii=False,indent=1);print(len(o),sum(map(len,o.values())),'all names match')
