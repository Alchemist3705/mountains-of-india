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
W=lambda t:{"title":"Wikipedia: "+t,'url':'https://en.wikipedia.org/wiki/'+t.replace(' ','_')}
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
# Western Ghats
ck('dangs',['Saputara'],1,text='The northern end of the Sahyadri, in Dang district.',facts=['Saputara, a hill station at about 900 m, stands here.'])
ck('selbari-satmala',['Salher'],0,facts=['Salher, 1,567 m, is the second-highest peak in Maharashtra and has the highest fort in the Sahyadri.','The Marathas beat the Mughals in the Battle of Salher in 1672.','Salher is one of the Maratha forts listed as a World Heritage Site in 2025.'])
ck('kalsubai-range',['Kalsubai'],1,facts=['Kalsubai, 1,646 m, is the highest peak in the state.','A wildlife sanctuary here carries the names of Kalsubai and Harishchandragad.'])
ck('bhimashankar',['Bhor Ghat'],0,facts=['Bhor Ghat carries the railway and the main roads between Mumbai and Pune.','The railway through it opened in 1863 and has 28 tunnels.'])
ck('matheran-konkan',['Matheran'],0,facts=['Matheran, at about 800 m, allows almost no motor vehicles.','A small hill railway, built in 1907, climbs to it from Neral.'])
ck('mahabaleshwar',['Mahabaleshwar'],1,text='A high plateau with deep valleys on every side.',facts=['The Krishna and Koyna rivers begin around Mahabaleshwar.','Shivaji Maharaj built Pratapgad fort nearby.'])
ck('mahadeo-shambhu',[{'title':'Maharashtra Tourism: Satara','url':'https://maharashtratourism.gov.in/districts/satara/'}],0,text='Hills that branch off the Sahyadri and run east and south-east across Satara district.',facts=['Shikhar Shingnapur, an old temple of Shiva, stands on one of them.'])
ck('kolhapur-sahyadri',['Amboli, Sindhudurg'],0,facts=['Amboli, at about 700 m, gets around 7 m of rain a year.'])
ck('uttara-kannada',['Dudhsagar Falls'],0,facts=['Dudhsagar, more than 300 m high, is one of India’s tallest waterfalls.'])
ck('agumbe-kudremukh',['Kudremukh'],0,text='Rainforest, shola woods and open grassland on the Karnataka Ghats.',facts=['Kudremukh means “horse face”, from the shape of one side of the mountain.','It is the second-highest peak in Karnataka, after Mullayyanagiri.'])
ck('baba-budan',['Baba Budangiri'],1,text='A crescent of high hills in Chikkamagaluru district.',facts=['Mullayyanagiri is its highest peak.','By tradition, the Sufi saint Baba Budan brought coffee here from Yemen.','The cave shrine on the hill is a place of pilgrimage for Hindus and Muslims.'])
ck('kodagu',['Tadiandamol'],0,facts=['Tadiandamol, 1,748 m, is one of the highest peaks in Karnataka.'])
ck('wayanad',['Vavul Mala'],0,facts=['Vavul Mala, 2,339 m, is the highest peak of the Western Ghats north of the Nilgiris. Its shape gives the Camel’s Hump its name.','Chembra and Vellarimala are other well-known peaks.'])
ck('nilgiri',['Nilgiri Mountains'],1,facts=['Doddabetta is the highest point.','India’s first biosphere reserve was set up here in 1986.'])
ck('br-hills',['Biligiriranga Hills'],1,facts=['Animals, large elephant herds among them, move between the two ranges through these forests.','Home of the Soliga people.'])
ck('anaimalai',['Anaimalai Hills'],1,facts=['Anamudi, 2,695 m, is the highest point of south India.','The name means “elephant mountain”.'])
ck('palani',['Palani Hills'],1,facts=['Vandaravu is the highest peak.','Kodaikanal lies in a basin at about 2,195 m.'])
ck('cardamom',['Periyar National Park'],0,facts=['The Periyar tiger reserve is here. Its lake was formed by the Mullaperiyar Dam in 1895.','Kottamala, 2,019 m, is the southernmost peak in India above 2,000 m.'])
ck('agasthyamalai',['Agasthyamala'],1,facts=['Agasthyamala, 1,868 m, is the main peak.','It is known for medicinal plants, and became a UNESCO biosphere reserve in 2016.'])
# Eastern Ghats
ck('similipal',['Simlipal National Park'],1,text='A forested massif in Mayurbhanj district.',facts=['Khairiburu and Meghasani, both a little above 1,150 m, are the highest peaks.','This tiger reserve is known for its rare dark-striped tigers, which look almost black.','Barehipani Falls drops 217 m.'])
ck('garhjat',['Garhjat Range'],1,text='Hills of northern Odisha, on average about 900 m high.',facts=['Malayagiri is one of its main peaks.','They run from the coastal plain towards Jharkhand and Chhattisgarh.'])
ck('kandhamal',['Mahendragiri (Odisha)','Daringbadi'],0,facts=['Mahendragiri, 1,501 m, is a sacred mountain. By tradition Parashurama lives there.','Daringbadi, at about 915 m, is a cool hill town where winter nights can drop below freezing.'])
ck('niyamgiri-koraput',['Deomali (mountain)','Niyamgiri'],1,text='High hills of south-west Odisha.',facts=['Deomali, 1,672 m, is the highest peak in the state.','Niyamgiri is sacred to the Dongria Kondh people. In 2013 their village councils voted against a bauxite mine, and mining there was banned in 2014.'])
ck('araku-madugula',['Arma Konda','Borra Caves'],0,facts=['Arma Konda, 1,680 m, is the highest peak in Andhra Pradesh. Survey of India maps call it Sitamma Konda.','Borra Caves, about 80 m deep, are cut into limestone here.'])
ck('papikonda',['Papikonda National Park'],0,facts=['Papikonda became a national park in 2008. Tigers, leopards and gaur live there.'])
ck('nallamala',['Nallamala Hills'],1,text='A forested range of about 430 km between the Krishna and Pennar rivers.',facts=['The old Shiva temple of Srisailam stands by the Krishna here.','Much of the forest is a tiger reserve.','The Chenchu people have long lived in these hills.'])
ck('erramala',['Erramala','Belum Caves'],0,text='Low hills of Kurnool and Nandyal districts, west of the Nallamala.',facts=['Belum Caves, 3.2 km long, are the second-longest cave system in India.'])
ck('velikonda',['Velikonda Range'],0,text='A low range in the south-east of Andhra Pradesh.',facts=['It lies inland from the Nellore coast.'])
ck('seshachalam',['Seshachalam Hills'],1,text='Hills of sandstone, shale and limestone around Tirupati.',facts=['Tirumala, a great place of pilgrimage, stands on them.','Their seven peaks are said to be the seven hoods of the serpent Shesha.','Red sanders trees grow here. The hills became a biosphere reserve in 2010.'])
ck('javadi',['Javadi Hills'],1,text='Hills of Vellore, Tirupattur and Tiruvannamalai districts.',facts=['The Kavalur observatory stands in these hills.','Most people here belong to the Malayali tribal community.'])
ck('shevaroy',['Shevaroy Hills'],1,facts=['Yercaud is the main town.','Solaikaradu, about 1,620 m, is its highest peak.'])
ck('kalrayan',['Kalrayan Hills'],0,text='Wide hills on the border of Salem and Kallakurichi districts.',facts=['The Kalrayan Hills cover about 1,095 sq km.','Most people here belong to the Malayali tribal community.'])
ck('kolli-pachaimalai',['Kolli Hills'],0,facts=['The Kolli Hills rise to about 1,300 m in Namakkal district.','Agaya Gangai falls drops near the Arappaleeswarar temple.'])
ck('melagiri',['Hogenakkal Falls'],0,facts=['Hogenakkal falls, on the Kaveri, lie on the border of Tamil Nadu and Karnataka.'])
# The Northeast
ck('patkai-bum',['Patkai'],1,text='The northern ridge between Arunachal Pradesh, Nagaland and Myanmar.',facts=['Pangsau Pass is the main way across. The Ledo Road was built through it in the Second World War.'])
ck('naga-hills',['Nagaland'],0,facts=['Saramati is the highest peak. Sources give its height as 3,826 m or 3,841 m.','Naga Hills was the name of this district before Nagaland became a state.'])
ck('manipur-hills',[{'title':'Incredible India: Manipur','url':'https://www.incredibleindia.gov.in/en/manipur'},{'title':'Manipur Tourism: Ukhrul','url':'https://manipurtourism.gov.in/?p=728'}],1,facts=['Loktak, the largest freshwater lake of the Northeast, has floating islands called phumdis.','The rare Shirui lily, the state flower, grows on the Shirui hills.'])
ck('mizo-hills',['Phawngpui','Lushai Hills'],0,facts=['Phawngpui, 2,157 m, also called the Blue Mountain, is the highest peak in Mizoram.','Older books call these the Lushai Hills.'])
ck('barail',['Barail Range'],1,text='The hills between the Brahmaputra and Barak valleys, running east to Nagaland.',facts=['Japfu, 3,048 m, near Kohima, is the highest peak of the range.'])
ck('tripura-hills',['Betlingchhip'],0,facts=['Betlingchhip, 930 m, in the Jampui Hills, is the highest point of Tripura.'])
ck('khasi-hills',['Meghalaya'],1,facts=['Shillong Peak is the highest point of Meghalaya.','Cherrapunji holds the world record for rain in one month, and nearby Mawsynram for rain in one year.','Rivers have cut deep gorges and waterfalls on the southern side.'])
ck('garo-hills',['Meghalaya'],1,text='The western hills of Meghalaya.',facts=['Nokrek is the highest peak.','The Simsang is one of the main rivers.'])
ck('jaintia-hills',['Meghalaya'],1,text='The eastern hills of Meghalaya, known for caves.',facts=['Krem Liat Prah, the longest cave in the state, is here.'])
ck('karbi-hills',[{'title':'Karbi Anglong district, Government of Assam','url':'https://karbianglong.assam.gov.in/about-district/district-glance'},'Karbi Anglong district'],1,text='Hills of central Assam, south of Kaziranga.',facts=['Singhason, about 1,360 m, is the highest peak.','Karbi Anglong means “Karbi hills”. The name replaced Mikir Hills in 1976.'])
# Aravalli
ck('mount-abu',['Aravalli Range'],0,facts=['Guru Shikhar, 1,722 m, is the highest peak of the Aravalli.'])
ck('mewar-hills',[{'title':'Indian Culture portal: Kumbhalgarh','url':'https://indianculture.gov.in/node/2801042'}],0,facts=['Kumbhalgarh fort has a wall up to 36 km long, one of the longest in the world.','It is one of the Hill Forts of Rajasthan, a World Heritage Site.'])
ck('ajmer-hills',[{'title':'Incredible India: Taragarh Fort','url':'https://www.incredibleindia.gov.in/en/rajasthan/ajmer/taragarh-fort'},'Aravalli Range'],1,text='Rocky hills in the middle of Rajasthan.',facts=['Taragarh Fort stands on the hills above Ajmer.','The Luni river begins in the Pushkar valley near here.'])
ck('shekhawati-hills',['Aravalli Range'],0,text='Dry hills on the edge of the desert.',facts=['Copper has been mined in the Aravalli for at least 2,500 years.'])
ck('alwar-hills',['Aravalli Range'],1,text='Ridges and valleys around Alwar, in the east of the Aravalli.',facts=['Sariska tiger reserve lies among them. Leopards move between it and Delhi along a chain of hills about 200 km long.'])
ck('delhi-ridge',['Aravalli Range'],1,text='The northern end of the Aravalli, reaching into Delhi.',facts=['The Aravalli is the oldest fold-mountain belt in India.'])
# Vindhya
ck('malwa-vindhya',['Vindhya Range'],1,text='The southern wall of the Malwa plateau, above the Narmada valley.',facts=['This scarp is the main line of the Vindhya.'])
ck('bhander',['Vindhya Range'],1,text='Hills and plateau in and around Damoh district.',facts=['Sad-bhawna Shikhar, 752 m, is the highest point of the Vindhya. It is also called Kalumar.'])
ck('panna-hills',['Vindhya Range'],0,facts=['They belong to the northern branch of the Vindhya, in Bundelkhand.'])
ck('kaimur',['Vindhya Range'],1,text='The eastern arm of the Vindhya, north of the Son river.',facts=['It ends in Kaimur district of Bihar.'])
ck('bhopal-vindhya',[{'title':'Wikipedia: Cave paintings in India','url':'https://en.wikipedia.org/wiki/Cave_paintings_in_India'}],0,facts=['The oldest paintings in the Bhimbetka rock shelters are about 10,000 years old.'])
# Satpura
ck('rajpipla',['Satpura Range'],1,text='The western end of the Satpura, where the range rises in eastern Gujarat.',facts=['From here the Satpura runs east along the border of Maharashtra and Madhya Pradesh.'])
ck('barwani-satpura',['Satpura Range'],0,facts=['Toranmal is a hill retreat here. Its Gorakhnath temple draws large crowds at Mahashivratri.'])
ck('gawilgarh',['Satpura Range'],1,text='The southern wall of the Satpura in Amravati district and beyond.',facts=['Chikhaldara is the only hill station of Vidarbha.','The Gawilgarh ridge forms part of the edge of the Melghat tiger reserve.'])
ck('mahadeo',['Satpura Range'],1,text='The high hills around Pachmarhi.',facts=['Dhupgarh, about 1,350 m, is the highest point of the Satpura.'])
ck('seoni-hills',['Satpura Range'],1,text='Plateau and forest in Seoni and Chhindwara districts.',facts=['The Pench tiger reserve is on its southern side.','These are the Seeonee hills of Kipling’s The Jungle Book.'])
ck('maikal',['Maikal Hills','Satpura Range','Vindhya Range'],1,text='The eastern part of the Satpura, with dense forest and few people.',facts=['The Narmada begins at Amarkantak, and the Son also rises in these hills.','Kanha tiger reserve is here. It helped to save the barasingha deer.','Home of the Baiga and Gond peoples.'])
# Other hills
ck('kudapalli-deccan',[{'title':'C.P.R. Environmental Education Centre: sacred hills','url':'https://ecoheritage.cpreec.org/author/admintest/page/36/'}],0,facts=['Matanga Hill at Hampi has a wide view over the ruins and boulders.'])
ck('bengaluru-hills',['Savandurga',{'title':'C.P.R. Environmental Education Centre: Savandurga','url':'https://ecoheritage.cpreec.org/savandurga-hill/'}],0,facts=['Savandurga, 1,226 m, is among the largest single-rock hills in Asia.','Nandi Hills, 1,479 m, are about 60 km from Bengaluru.'])
ck('gingee',['Arunachala',{'title':'Wikipedia: Gingee Fort','url':'https://en.wikipedia.org/wiki/Gingee_Fort'}],1,facts=['Arunachala, 814 m, is one of the most sacred hills of Shiva in south India.','Gingee fort covers three hills, each with its own citadel.'])
ck('sirumalai',['Sirumalai'],1,text='The last hills of the Eastern Ghats, near Dindigul and Madurai.',facts=['The Alagar Kovil hills, a place of worship, are at the end of this range.'])
ck('balaghat-ajanta',[{'title':'Maharashtra Tourism: Caves','url':'https://maharashtratourism.gov.in/?p=768'}],0,facts=['The Ajanta caves, a World Heritage Site, are cut into a horseshoe bend of the Satmala hills. The oldest are more than 2,000 years old.'])
ck('bastar',['Chhattisgarh'],0,facts=['Bailadila is the largest source of iron ore in the state.','Most people of Bastar belong to tribal communities.'])
ck('surguja',['Chhattisgarh','Chota Nagpur Plateau'],0,text='High flat-topped plateaus, locally called pats, in north Chhattisgarh.',facts=['Gaurlata is often named as the highest point of the state.','Mainpat is among its coldest places.'])
ck('ranchi-plateau',['Chota Nagpur Plateau'],1,text='Upland at about 700 m, with flat-topped plateaus near 1,000 m around Netarhat.',facts=['The Damodar river begins here.','Lodh Falls, 150 m, is the highest waterfall of the Chota Nagpur plateau.'])
ck('hazaribagh',['Chota Nagpur Plateau'],0,text='A plateau of about 610 m with higher hills on it.',facts=['Parasnath, about 1,365 m, is the highest hill in Jharkhand and an important Jain place of pilgrimage.'])
ck('saranda-dalma',['Chota Nagpur Plateau'],1,text='Forest hills of the Singhbhum area.',facts=['Saranda is said to have some of the best sal forest in Asia.','The Dalma hills are a wildlife sanctuary.'])
ck('rajmahal',['Rajmahal Hills'],1,text='Hills built from layers of old lava, in the north-east of Jharkhand.',facts=['Plant fossils from the time of the dinosaurs lie between the lava layers. The site is a National Geological Monument.','The Sauria Paharia people live in the hills.'])
ck('ajodhya-susunia',['Chota Nagpur Plateau'],0,facts=['The Ajodhya and Baghmundi hills are the eastern steps of the Chota Nagpur plateau.'])
ck('gaya-barabar',[{'title':'UNESCO tentative list: Barabar and Nagarjuni','url':'https://whc.unesco.org/en/tentativelists/7065/'},{'title':'The Tribune: Buddhism and the caves','url':'https://www.tribuneindia.com/news/buddhism-and-the-caves-of-wonder-31468'}],1,text='Rocky hills in the plain of south Bihar.',facts=['The Barabar caves, cut in the 3rd century BCE, are the oldest surviving rock-cut caves in India.','The Buddha is said to have taught on Vulture Peak at Rajgir.'])
ck('girnar',['Girnar',{'title':'Gujarat Tourism: Girnar Hill','url':'https://gujarattourism.com/saurashtra/junagadh/girnar-hill.html'}],0,facts=['Girnar, with about 10,000 steps, is a holy hill for Jains and Hindus and the highest point in Gujarat.','The last Asiatic lions live in the Gir forest.'])
ck('barda-shatrunjaya',['Shatrunjaya'],0,facts=['Shatrunjaya at Palitana, one of the holiest hills of the Jains, has more than 800 temples.'])
ck('andaman',['Andaman and Nicobar Islands'],1,text='Island hills covered in rainforest.',facts=['Saddle Peak, 732 m, is the highest.','Barren Island is India’s only active volcano.'])
TWICE={'Blue Mountain','Phuljori Pahar','Jamirapat','Kala Dongar','Girnar Hills','Misappuli Malai','Mulainagiri','Agastya Malai','Jhanda Malai','Kanchanjangha','Leo Pargial',"P'ao-han-li Shan",'Chur'} # second names for a peak already listed
for x in d: x['top']=[t for t in x['top'] if t[1] not in TWICE]
f.write_text(json.dumps(d,ensure_ascii=False,indent=1));print(sum('checked' in x for x in d),'checked')
# Map labels with the old names, and entries with no real name
f=R/'public/local/hills.json';h=json.loads(f.read_text());BAD={'Abor Hills','Dafla Hills','Mikir Hills','Pass'};ODD={'g1257615','g1271169','o2371682461'} # second entries for Salher and Girnar, in the wrong place
gone=[x[0] for x in h['hills'] if x[1] in BAD or x[0] in ODD]
h['hills']=[x for x in h['hills'] if x[0] not in gone];f.write_text(json.dumps(h,ensure_ascii=False,separators=(',',':')))
f=R/'data/subranges.json';d=json.loads(f.read_text())
for x in d: x['passes']=[t for t in x['passes'] if t[0] not in gone];x['top']=[t for t in x['top'] if t[0] not in gone]
f.write_text(json.dumps(d,ensure_ascii=False,indent=1));print('removed',len(gone))
for g in (R/'public/local/h').glob('*.json'):
    q=json.loads(g.read_text());n=0
    for v in q.values():
        if v.get('up') and v['up'][0] in gone: del v['up'];n+=1
    if n: g.write_text(json.dumps(q,ensure_ascii=False,separators=(',',':')));print(g.name,n)
