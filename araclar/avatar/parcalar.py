# Parça kaydı: her parça = {katman: çizim fonksiyonu(t, e)}  (e: 0 kadın, 1 erkek)
# Renk değişken paletler: ten, ust, alt, ayak, sac, goz, kas. Diğerleri sabit renk.
from alti2 import *
P={}
def parca(yuva,ad,degisken=None,**katman): P[yuva+':'+ad]=(degisken or {},katman)
UST=kp('34106c 5c24a4 8c48d8 b880f4','280c54'); ALTP=SIY; AYAK=BT; SACP=BSA; GOZ=pal('10204c 1c4ca0 2a7cf0 b8dcff'); KAS=pal('3c3c4c 70748a a4a8bc d0d4e0')
# --- kostümler
def kz(a): return lambda t,e:kazak(t,a,e)
parca('body','yilbasiKazak',uzak=kz('uzak'),govde=kz('govde'),yakin=kz('yakin'))
def kardan_g(t,e): g_uur(t,'govde',e)
def kardan_n(t,e):
    U=R(t,{28:(13,17),42:(12,17)},YES); des(t,[z for z in U if (z[1]//3)%2],KIR); t.koy([(12,43),(14,43),(16,43)],BEY.r[2])
KW=pal('8490a8 bcc8dc f0f5fb ffffff')
def kardan_u(t,e): uzak(t,KW,e); R(t,{52:(7,14),55:(7,14)},UST)
def kardan_y(t,e): S=R(t,YK[e],KW); kiv_kol(t,KW,e); R(t,[q for q in S if q[1]>50],UST)
parca('body','kardanAdam',{'ust':UST},uzak=kardan_u,govde=kardan_g,boyunluk=kardan_n,yakin=kardan_y)
def pel_g(t,e): U=R(t,{q for q in ala({17:(12,33),20:(13,33),26:(13,32)}) if not 20<=q[0]<=25+e},PEL); t.ekle(U,PEL,3)
def pel_t(t,e): t.koy([(18,27),(19,28),(20,28),(23,28),(24,28),(25+e,27)],K('8a6a1c')); t.koy([(21,28),(22,28)],K('f8d048'))   # bağ: tek piksel ince zincir (Gürkan: olabildiğince küçük)
parca('body','gecePelerin',arka=lambda t,e:pel(t),el=lambda t,e:(pel_g(t,e),pel_t(t,e)))
# --- üstler
def bluz_g(t,e):
    S=R(t,govde_s(e,47),BOR); t.ekle(cz((26,36,29,34),(25,42,28,40),(14,31,14,38),(16,44,19,45)),BOR,1); t.ekle(cz((17,30,16,40),(24,30,24,38)),BOR,4)
    t.koy(cz((19,34,19,46)),BOR.r[0]); t.ekle(cz((20,34,20,46)),BOR,4); t.koy([(21,y) for y in (36,41,46)],K('f2f2f8')); t.koy([(22,y+1) for y in (36,41,46)],BOR.r[1]); t.ekle(cz((24,45,28,44),(14,45,16,46)),BOR,1)
    R(t,{26:(15,19),28:(14,19),30:(16,18)},BEY); R(t,{26:(26,31),28:(24,30),30:(25,28)},BEY); R(t,{28:(18,24),31:(18,24),33:(19,23),35:(20,22)},BEY); t.ekle(cz((20,31,20,34),(22,31,22,33)),BEY,1)
def kol_y(t,e): S=R(t,YK[e],BOR); kiv_kol(t,BOR,e); R(t,[q for q in S if q[1]>51],BEY); t.koy([(33,50)],K('f8c830'))
parca('top','bluz',{'ust':BOR},uzak=lambda t,e:uzak(t,BOR,e),govde=bluz_g,yakin=kol_y)
def takim_g(t,e): g_car(t,'govde',e,aski=False)
def kol_t(t,e): S=R(t,YK[e],BOR); kiv_kol(t,BOR,e); R(t,[q for q in S if q[1]>51],BEY); t.koy([(32,49),(34,49)],K('f8c830'))
parca('top','takim',{'ust':BOR},uzak=lambda t,e:uzak(t,BOR,e),govde=takim_g,yakin=kol_t)
import ustler
for _a,_k in ustler.UST_.items(): parca('top',_a,{'ust':BOR,'ten':ACIK},**{x:(lambda g:lambda t,e:(g(t,e),None)[1])(y) for x,y in _k.items()})
parca('dis','ceket',{'dis':BOR},uzak=lambda t,e:(ustler.uzun_u(t,e),None)[1],govde=lambda t,e:ustler.ceket_g(t,e,False),yakin=lambda t,e:(ustler.uzun_y(t,e),None)[1])   # dış giyimdeki temel ceket
# --- altlar (boy ayakkabıya göre: 89 uzun, çizmede üstünü çizme örter)
import altlar
for _a,_g in altlar.ALTLAR.items(): parca('bottom',_a,{'alt':SIY,'ten':ACIK},alt=(lambda g:lambda t,e:(g(t,e),None)[1])(_g),**({'bacak':ustler.ten_bacak} if _a in altlar.CIPLAK else {}))
for _a,_g in altlar.AYAK_.items(): parca('shoeStyle',_a,{'ayak':BT,'ten':ACIK},ayak=(lambda g:lambda t,e:(g(t,e),None)[1])(_g))
# --- ayakkabılar
parca('shoeStyle','bot',{'ayak':BT},ayak=lambda t,e:bot2(t),ayakust=lambda t,e:cizme(t,False))
def sand(t,e):
    B=ERK if e else KF
    for part in ('solb','sagb'): t.boya(ala(B[part],None,84),ACIK)
    for s in ({98:(4,19),99:(3,19),100:(3,18),101:(4,13)},{99:(26,35),101:(26,35),102:(27,34)}): R(t,s,MOR)
    for y0,(l,m) in ((93,(9,18)),(94,(8,18)),(95,(7,17))): t.koy(cz((l,y0,m,y0)),MOR.r[4 if y0==93 else 3 if y0==94 else 1])
    for y0 in (93,94,95): t.koy(cz((27,y0,34,y0)),MOR.r[4 if y0==93 else 3 if y0==94 else 1])
    t.koy([(5,97),(7,97),(9,97),(28,98),(30,98),(32,98)],ACIK[1])
parca('shoeStyle','sandalet',{'ten':ACIK,'ayak':MOR},ayak=sand)
parca('feet','cinAyakkabi',ayak=lambda t,e:cinayak(t,BEY))
parca('feet','noelBot',ayak=lambda t,e:bot2(t),ayakust=lambda t,e:cizme(t,True))
# --- boyun
parca('neck','yilbasiAtki',boyunluk=lambda t,e:atki(t,YES,KIR,'serit',14,44))
parca('neck','karAtki',boyunluk=lambda t,e:atki(t,MAV,None,'kar',22,43))
parca('acc','kolye',boyunluk=lambda t,e:ES.kolyeK(t))
# --- el (elarka: yumruğun arkasında kalan eşya, el: parmaklar)
def elp(ad,ark,yon):
    parca('hand',ad,{'ten':ACIK},elarka=ark,**({'el':lambda t,e:yumruk(t,ACIK,yon)} if yon else {}))
elp('hediyeCuvali',lambda t,e:cuval(t),None); elp('kristalKilic',lambda t,e:kilic(t),'yatay'); elp('buyucuAsa',lambda t,e:asa(t),'dik'); elp('altinYuzuk',lambda t,e:yuzuk(t),'yatay'); elp('altinOlta',lambda t,e:olta(t),'yatay')
def canta(t,e):
    sk=[q for q in cz((16,27,21,40),(21,40,27,53))]; t.koy([(x+1,y) for x,y in sk],K('6c4420')); t.koy(sk,K('8c5c30')); t.koy([(x-1,y) for x,y in sk],K('3c2410')); t.koy(sk[2::4],K('c8945c')); cantag(t)
parca('acc','canta',canta=canta)
# --- yüz
def uyk(t,e):
    for x in (16,21):
        t.koy([(x-1,15),(x,15),(x+1,15)]+([(x+2,15)] if x==21 else []),kr); t.koy([(x+1,16)],GOZ[2]); t.koy([(x,16)],GOZ[1]); t.koy([(x,17),(x+1,17),(x,14),(x+1,14)],ACIK.r[2])
parca('eyes','uykulu',{'goz':GOZ,'ten':ACIK},yuz=uyk)
def kirp(t,e):
    t.koy([(15,14),(16,14),(17,14)],kr); t.koy([(15,15),(15,16),(15,17)],K('f4f4fa')); t.koy([(16,15),(16,17)],GOZ[2]); t.koy([(17,15)],GOZ[3]); t.koy([(17,16)],GOZ[2]); t.koy([(16,16)],kr); t.koy([(17,17)],GOZ[1]); t.koy([(21,16),(22,15),(23,16),(24,15)],kr)
def normal(t,e):
    for x in (16,21): t.koy([(x,15),(x+1,15),(x,16),(x,17)],kr); t.koy([(x+1,16)],GOZ[1]); t.koy([(x+1,17)],GOZ[3])
parca('eyes','normal',{'goz':GOZ},yuz=normal)
parca('lashes','var',yuz=lambda t,e:t.koy([(16,14),(17,14),(15,14),(21,14),(22,14),(23,14)],kr))
parca('eyes','kirp',{'goz':GOZ},yuz=kirp)
parca('brows','normal',{'kas':KAS},yuz=lambda t,e:t.koy(cz((15,12,17,12),(21,12,23,12)),KAS[1]))
parca('brows','catik',{'kas':KAS},yuz=lambda t,e:t.koy([(15,11),(16,12),(17,13),(16,11),(17,12),(21,13),(22,12),(23,11),(21,12),(22,11)],KAS[1]))
AG=(0x7c,0x2c,0x30)
parca('mouth','duz',{'ten':ACIK},yuz=lambda t,e:(t.koy(cz((17,20,20,20)),AG),t.koy([(18,21),(19,21)],ACIK.r[2])))
def sirit(t,e): t.koy([(16,19),(16,20),(17,21),(18,21),(19,21),(20,21),(21,20),(21,19)],AG); t.koy([(17,20),(18,20),(19,20),(20,20)],K('fbfbff')); t.koy([(18,20)],K('d4d6e4'))
parca('mouth','sirit',yuz=sirit)
parca('mouth','gulumseme',{'ten':ACIK},yuz=lambda t,e:(t.koy([(17,20),(18,20),(19,20),(20,19),(16,19)],AG),t.koy([(18,21),(19,21)],ACIK[1])))
parca('mouth','dil',yuz=lambda t,e:(t.koy(cz((17,20,20,20)),AG),t.koy([(19,21),(20,21)],K('ff6c88')),t.koy([(20,21)],K('d84060'))))
parca('makeup','allik',yuz=lambda t,e:t.koy([(15,18),(16,18),(22,18),(23,18)],K('e88490')))
parca('makeup','cil',{'ten':ACIK},yuz=lambda t,e:t.koy([(15,18),(17,18),(16,19),(20,18),(22,18),(21,19),(23,19),(24,18)],ACIK.r[1]))
parca('burun','geyikBurnu',sacust=lambda t,e:(t.koy([(18,17),(19,17),(17,18),(18,18),(19,18),(20,18),(18,19),(19,19)],K('f02c2c')),t.koy([(18,17)],K('ffc0b8')),t.koy([(20,18),(19,19),(18,19)],K('b01420'))))
def neon(t,e):                                            # iki ayrı cam, üstten ince çıta bağlar
    c=K('0c0c14'); t.koy(cz((13,14,27,14)),c)
    for a,b,c1,c2,c3 in ((13,17,'ff1ca8','b00c78','ffe0f8'),(20,25,'20dcf8','0c98b8','e0ffff')):
        t.koy(cz((a,15,a,17),(b,15,b,17),(a+1,18,b-1,18)),c); t.koy([(i,j) for i in range(a+1,b) for j in (15,16,17)],K(c1)); t.koy([(b-1,17),(b-2,17),(b-1,16)],K(c2)); t.koy([(a+1,15),(a+2,15)],K(c3))
parca('face','neonGozluk',yuzust=neon)
def maske(t,e):
    R(t,{12:(14,26),13:(13,27),18:(13,27),19:(14,26)},SIY,duz=True); t.koy(ala({14:(15,24),17:(15,24)}),K('58c8ec')); t.koy([(x,17) for x in range(15,25)],K('2c94c4')); t.koy(cz((16,16,18,14),(17,16,19,14)),K('d8f8ff')); t.koy([(22,16),(23,15)],K('a0e8fc')); t.koy([(24,y) for y in range(14,18)],K('2478a8')); t.koy([(17,18),(18,18),(19,18)],K('3c3e4c'))
    t.koy(cz((26,14,33,14),(26,15,33,15),(26,16,33,16)),K('1c1c28')); t.koy(cz((26,14,32,14)),K('3c3e50'))
parca('face','dalgicMaske',sacust=maske)
import yuzler as Y
ys={'sac':BSA}; gd={'goz':GOZ,'ten':ACIK}; AG=Y.DUDAK[2]; dd={'ten':ACIK,'dudak':Y.DUDAK}
for _k in ('duz','sirit','gulumseme','dil'): P['mouth:'+_k]=(dd,P['mouth:'+_k][1])
f1=lambda f:lambda t,e:f(t)
parca('eyes','iri',gd,yuz=lambda t,e:Y.iri(t,GOZ)); parca('eyes','mutlu',gd,yuz=f1(Y.mutlu)); parca('eyes','saskin',gd,yuz=lambda t,e:Y.saskin(t,GOZ))
parca('brows','kalin',{'kas':KAS},yuz=lambda t,e:(t.koy(cz((15,11,17,11),(21,11,23,11)),KAS[1]),t.koy(cz((15,12,17,12),(21,12,23,12)),KAS.r[0])))
parca('brows','ince',{'kas':KAS},yuz=lambda t,e:t.koy([(15,12),(16,11),(17,11),(21,11),(22,11),(23,12)],KAS[1]))
parca('mouth','acik',dd,yuz=f1(Y.acik)); parca('mouth','somurtkan',dd,yuz=f1(Y.somurt))
parca('makeup','ruj'); P['makeup:ikisi']=P['makeup:allik']
parca('facial','biyik',{**ys,**{'ten':ACIK}},yuz=f1(Y.biyik)); parca('facial','keci',ys,yuz=f1(Y.keci)); parca('facial','sakal',ys,yuz=f1(Y.sakal_y))
for _k in ('gozluk','yuvarlak','gunes','kalp','altcerceve'): parca('glasses',_k,yuzust=f1(getattr(Y,_k)),yuz=(lambda k:lambda t,e:Y.sap(t,k))(_k))
# --- saç
sv={'sac':BSA}
parca('hair','kel')
import saclar
for _a,_f in saclar.SACLAR.items(): parca('hair',_a,sv,sac=(lambda f:lambda t,e:f(t))(_f[0]),**({'sacarka':(lambda f:lambda t,e:f(t))(_f[1])} if len(_f)>1 else {}))
# --- şapka
from kucuk import kucult
# Şapka ölçüleri (Gürkan: şapka kafaya geçer, küçük durur; ölçü en kabarık saça göre DEĞİL kafaya göre)
OLCU={'sapka':(.86,.84),'bere':(.83,.8),'bandana':(.88,.9),'tac':(.86,.86,8,2),'kedi':(.9,.9,10,2),'tavsan':(.9,.84,10,2),'noelSapka':(.84,.84),'cinSapka':(.84,.84),'geyikBoynuz':(.86,.86,9,1),
 'sarik':(.84,.84),'bone':(.86,.84),'kovboy':(.78,.8),'silindir':(.82,.82),'asciSapka':(.82,.8),'ruloSapka':(.64,.6,5),'tesisatciSapka':(.84,.84),'kahramanSapka':(.82,.84),'soganKask':(.84,.86,23),'kareKafa':(.84,.86,23),'uzayKask':(.86,.88,24,2),
 'ninjaBant':(.88,.9),'hasirSapka':(.78,.82),'buyucuSapka':(.78,.82),'dedektif':(.85,.85),'balikciSapka':(.78,.84),'korsanSapka':(.8,.84),'altinKlozet':(.86,.88,27),'partiSapka':(.8,.8,6),'samurayKask':(.85,.85),'agacSapka':(.76,.78),'horozMaske':(.86,.86,24,2),'tersSapka':(.86,.84),'kovaSapka':(.84,.84),'fotrSapka':(.82,.82),'kisaBere':(.84,.84),'kulakliSapka':(.88,.88),'vizorSapka':(.86,.86),'kurbagaSapka':(.86,.86)}
def olc(ad,f):
    if ad not in OLCU: return f
    sx,sy,*g=OLCU[ad]; return kucult(f,sx,sy,g[0] if g else 10,dy=g[1] if len(g)>1 else 0)
parca('head','noelSapka',sapka=lambda t,e:olc('noelSapka',noelsapka)(t))
parca('head','cinSapka',{'ten':ACIK},sapka=lambda t,e:(cinkulak(t,ACIK),olc('cinSapka',cinsapka)(t)))
parca('head','geyikBoynuz',sapka=lambda t,e:olc('geyikBoynuz',boynuz)(t))
import basliklar as BB
for _a,_g in BB.BAS.items(): parca('head',_a,{'baslik':BB.H},sapka=(lambda g:lambda t,e:(g(t),None)[1])(olc(_a,_g)))
parca('acc','kulaklik',{'baslik':BB.H},sacust=lambda t,e:BB.kulak_bant(t),kupe=lambda t,e:BB.kulaklik(t)); parca('acc','kupe',kupe=lambda t,e:BB.kupe(t)); parca('acc','atki',boyunluk=lambda t,e:BB.atki2(t))
parca('acc','kagit',{'ten':ACIK},elarka=lambda t,e:BB.kagit(t),el=lambda t,e:yumruk(t,ACIK,'yatay'))
# --- küpe
def kup(f): return lambda t,e:f(t)
def halka2(t):
    t.koy([(27,18),(26,19),(28,19),(26,20),(28,20),(27,21)],K('f8c830')); t.koy([(27,18)],K('fff0a0')); t.koy([(27,21)],K('b07810'))
def deniz2(t):
    t.koy(cz((29,18,29,19),(26,20,32,20),(27,21,31,21),(28,22,30,22),(27,23,28,23),(30,23,31,23)),K('ff3c9c')); t.koy([(29,19),(28,20),(29,20)],K('ffb8dc')); t.koy([(32,20),(31,21),(30,22),(31,23),(27,23)],K('a01460'))
parca('ear','halkaKupe',kupe=kup(halka2)); parca('ear','denizYildizi',kupe=kup(deniz2))
# --- mağaza eşyaları 1 (esyalar.py)
import esyalar as ES
for _a,(_f,_y) in ES.EL.items(): elp(_a,(lambda g:lambda t,e:(g(t),None)[1])(_f),_y)
P['hand:kahve'][1]['el']=lambda t,e:(yumruk(t,ACIK,'yatay'),ES.kahve_el(t,ACIK))
for _a in ES.ISIN: elp(_a,(lambda g:lambda t,e:(g(t),None)[1])(ES.isin_(_a)),'yatay')
for _a,_f in ES.KUPE.items(): parca('ear',_a,kupe=kup(_f))
for _a,_f in ES.BOYUN.items(): parca('neck',_a,boyunluk=kup(_f))
parca('face','noelSakal',yuzust=kup(ES.sakal))
for _a,_f in ES.AYAK.items(): parca('feet',_a,{'ten':ACIK},ayak=(lambda g:lambda t,e:(g(t,e),None)[1])(_f))
import sapkalar as SK
for _a,_f in SK.SAP.items(): parca('head',_a,sapka=kup(olc(_a,_f)),**({'arka':kup(olc(_a,SK.klozet_arka))} if _a=='altinKlozet' else {}))
import kostumler as KS
for _a,_k in KS.KOS.items(): parca('body',_a,{'ten':ACIK,**({'kaban':KS.KBN} if _a=='kaban' else {'hawaii':KS.TUR} if _a=='hawaii' else {})},**{x:(lambda g:lambda t,e:(g(t,e),None)[1])(y) for x,y in _k.items()})
# --- sokak takımı (sokak.py)
import sokak as SO
for _a,_f in SO.SAPS.items(): parca('head',_a,{'kask':SO.KSK} if _a=='motorKask' else None,sapka=kup(olc(_a,_f)))
for _a,_k in SO.KOSS.items(): parca('body',_a,{'ten':ACIK,**({'kolej':SO.KOL} if _a=='kolejCeket' else {})},**{x:(lambda g:lambda t,e:(g(t,e),None)[1])(y) for x,y in _k.items()})
for _a,_f in SO.SOPA.items(): elp(_a,(lambda g:lambda t,e:(g(t),None)[1])(_f),'yatay')
parca('eldiven','deriEldiven',tenuzak=lambda t,e:SO.eld_u(t,e),tenyakin=lambda t,e:SO.eld_y(t,e)); parca('eldiven','elSargi',tenuzak=lambda t,e:SO.srg_u(t,e),tenyakin=lambda t,e:SO.srg_y(t,e))
parca('kemer','aletKemer',alt=lambda t,e:SO.kemer_a(t,e))
# --- sırt süsü gitarlar (gitar.py)
import gitar as GT
for _a,(_f,_p) in GT.GITAR.items(): parca('body',_a,_p,sirt=(lambda g:lambda t,e:(g(t),None)[1])(_f),canta=lambda t,e:GT.aski(t,e))
# --- gardırop reyonu (gardirop.py: pantolon, şort, üst)
import gardirop as GD
_y=lambda g:lambda t,e:(g(t,e),None)[1]
for _a,_g in {**GD.PANT,**GD.SORT}.items(): parca('bottom',_a,{'ten':ACIK},alt=_y(_g),**({'bacak':ustler.ten_bacak} if _a in GD.SORT else {}))
for _a,_k in GD.UST.items(): parca('body',_a,{'ten':ACIK},**{x:_y(y) for x,y in _k.items()})
# --- gardırop reyonu 2 (gardirop2.py: ayakkabı, şapka, aksesuar)
import gardirop2 as G2
for _a,_f in G2.AYAK2.items(): parca('feet',_a,{'ten':ACIK},**{'ayakust' if _a in ('postalBot','platformBot','yuksekSpor','kovboyCizme','kurkluBot','tekerPaten') else 'ayak':_y(_f)})
for _a,_f in G2.SAP2.items(): parca('head',_a,sapka=kup(olc(_a,_f)))
for _a,_f in G2.YUZ.items(): parca('face',_a,**{'sacust' if _a in ('kayakGozluk','gozBandi','yuzBandana') else 'yuzust':_y(_f)})
for _a,_f in G2.BOYUN2.items(): parca('neck',_a,boyunluk=kup(_f))
for _a,_f in G2.KUPE2.items(): parca('ear',_a,kupe=kup(_f))
for _a,(_f,_i) in G2.EL2.items(): elp(_a,(lambda g:lambda t,e:(g(t),None)[1])(_f),_i)
for _a,(_f,_i) in G2.SIRT.items(): parca('body',_a,sirt=(lambda g:lambda t,e:(g(t),None)[1])(_f),**({'yaka':_y(_i)} if _i else {}))
for _a,_f in G2.KEMER2.items(): parca('kemer',_a,alt=_y(_f))
for _a,(_u,_i) in G2.ELDV.items(): parca('eldiven',_a,uzak=_y(_u),yakin=_y(_i))
for _a,_p in G2.RENKLI.items():
    _k,=[k for k in P if k.split(':')[1]==_a]; P[_k][0]['r:'+_a]=_p
# --- beden katmanları (her avatarda)
def ten_uzak(t,e): B=ERK if e else KF; t.boya(ala(B['uzak'],None,55),ACIK); t.ekle(ala(B['uzak'],None,55),ACIK,2)
def ten_yakin(t,e):
    B=ERK if e else KF; p=ACIK; t.boya(ala(B['yakin'],None,48),p); d=min(x for x,y in ala(B['yakin']) if y==58); t.koy([(d+3,56),(d+3,57),(d+3,58)],p[4]); t.koy([(d+3,55),(d+5,59)],p.r[2]); t.koy(cz((d+2,60,d+4,60)),p[1])
def ten_boyun(t,e):
    p=ACIK; n0,n1=20,25+e; R(t,{(x,y) for x in range(n0,n1+1) for y in range(18,28)},p,duz=True)
    for y in range(18,28):
        for x in range(n0,n1+1):
            g=y+(x<=n0+1)-(x>=n1-1); t.koy([(x,y)],mix(p[0],p[1],.35) if x in(n0,n1) and y<25 else p[1] if g<24 else mix(p[1],p[2],.32) if g<25 else mix(p[1],p[2],.62))
def ten_kafa(t,e):
    p=ACIK; B=ERK if e else KF; K_={y:v for y,v in B['kafa'].items() if y<17}; K_.update({17:(14,29),18:(14,28),19:(14,27),20:(15,26),21:(16,24),22:(17,22)}); t.boya(ala(K_),p)
    t.koy([(17,22),(18,22),(19,22),(20,22),(21,22),(22,22),(23,21),(24,21),(25,20),(26,20),(27,19),(28,18)],mix(p[0],p[1],.2)); t.koy([(18,18)],p.r[2])
    for y,r in ((14,'ttsss'),(15,'tsttk'),(16,'tstsk'),(17,'tttsk')):
        for i,ch in enumerate(r): t.koy([(23+i,y)],{'t':p[2],'s':p.r[2],'k':p.r[1]}[ch])
tv={'ten':ACIK}
parca('ten','beden',tv,tenuzak=ten_uzak,tenyakin=ten_yakin,tenboyun=ten_boyun,tenkafa=ten_kafa)
# --- boş manken: üstü ya da altı henüz çizilmemiş avatarda görünür
GRI=pal('5c6484 8c94ae b0b8cc d0d6e4')
def man_u(t,e): B=ERK if e else KF; t.boya(ala(B['uzak'],None,0,54),ACIK); t.ekle(ala(B['uzak'],None,0,54),ACIK,2); t.ekle([q for q in ala(B['uzak']) if q[1]<36],ACIK,1)
def man_g(t,e):
    B=ERK if e else KF; S={q for q in ala(B['govde']) if q[1]>=27}|ala({26:(18,27)}); R(t,{q for q in S if q[1]<57},ACIK)
    V=R(t,{q for q in S if 29<=q[1]<57 and not(q[1]<33 and 17<=q[0]<=24)},GRI); t.ekle(cz((25,40,27,46),(15,44,18,45)),GRI,2)
def man_y(t,e): B=ERK if e else KF; S=ala(B['yakin'],None,0,54)|{(x,26) for x in range(30,32)}; t.boya(S,ACIK); t.ekle(cz((32+e,34,32+e,48)),ACIK,4)
parca('manken','ust',tv,uzak=man_u,govde=man_g,yakin=man_y)
def man_a(t,e):
    B=ERK if e else KF; t.boya(ala(B['solb']),ACIK); t.boya(ala(B['sagb']),ACIK)
    U=ala({52:(12,29),56:(11,30),60:(11,31)}); R(t,U|{q for q in ala(B['solb'])|ala(B['sagb']) if 58<q[1]<66},GRI); t.ekle(cz((19,57,20,63)),GRI,1)
parca('manken','alt',tv,alt=man_a)
def man_ay(t,e):
    B=ERK if e else KF
    for k in ('solb','sagb'): t.boya(ala(B[k],None,84),ACIK)
parca('manken','ayak',tv,ayak=man_ay)
TABAN={'el':('tenyakin',),'yuz':('tenkafa',),'yuzust':('tenkafa',),'ayakust':()}
