# "Gardırop" reyonu 2 (1 Ocak 2027, Gürkan): ayakkabılar, şapkalar, aksesuarlar.
from gardirop import *
FTR=kp('20243c 343a58 525a80 8890b8','14182c'); SUT=kp('5c3c20 94683c c89c60 ecc890','402814'); VIS=kp('380810 681020 981c30 dc5c6c','240408'); PEMB=pal('b03c74 e878ac ffa4cc ffdcec'); MOR2=pal('5c3c9c 9068d4 c0a0f8 e8dcff')
# ---- ayakkabılar: SAĞDAKİ tek öne bakar, soldaki yan
def tab_(t,tp,kal=0,c=None):                             # taban bandı; kal: platform kalınlığı
    for x in range(3,21):
        u=98-(x>9)-(x>15)-kal; a=101-(x>8)-(x>13)-(x>18)
        if kal and 11<x<15: a-=1
        for y in range(u,a+1): t.boya({(x,y)},tp); t.koy([(x,y)],tp.r[4 if y==u else 1 if y==a else 3])
    for y in range(98-kal,102):
        for x in range(26+(y==101),37-(y==101)): t.boya({(x,y)},tp); t.koy([(x,y)],tp.r[4 if y==98-kal else 1 if y==101 else 3])
def sol_(y0,kal=0,g=0): return {y0:(10-g,18+g),90-kal:(10,18),91-kal:(8,18),92-kal:(6,18),93-kal:(4,19),94-kal:(3,19),98-kal:(3,19)}
def sag_(y0,kal=0,g=0): return {y0:(26-g,35+g),90-kal:(27,35),93-kal:(26,36),98-kal:(26,36)}
def govde_a(t,p,y0,kal=0,g=0):
    R(t,sol_(y0,kal,g),p); R(t,sag_(y0,kal,g),p); d=-kal; E=ton(t,p)
    E(4,(12,y0+2,12,90+d),(8,93+d,5,95+d),(28,y0+2,29,91+d),(29,95+d,29,97+d)); E(5,(12,y0+3,12,88+d),(7,94+d,5,95+d),(29,95+d,30,95+d)); E(1,(16,y0+2,16,95+d),(17,y0+2,17,96+d),(33,y0+2,33,96+d),(34,y0+2,34,96+d),(13,91+d,16,92+d),(29,92+d,33,92+d))
def bagcik(t,y0,y1,c,g,d=0):                             # solda önden görünen çapraz bağ, sağda karşıdan
    for y in range(y0,y1,2):
        x=11 if y<90+d else 10-(y-90-d); t.koy([(x,y),(x+1,y),(x+2,y)],K(c)); t.koy([(x+2,y+1)],K(g)); t.koy([(29,y),(30,y),(31,y),(32,y)],K(c)); t.koy([(29+(y//2)%2*3,y+1)],K(g))
def postal(t,e):
    p=VIS; govde_a(t,p,76); bagcik(t,79,94,'f4d860','9c7c18'); tab_(t,SYK); t.koy([(x,98-(x>9)-(x>15)) for x in range(4,20)]+[(x,98) for x in range(27,36)],K('f4d860')); t.koy([(18,75),(18,76),(18,77),(34,75),(34,76)],K('181824'))
def platform(t,e):
    p=SYK; govde_a(t,p,76,4); tab_(t,SYK,4); 
    for y in (79,84): t.koy(cz((11,y,17,y),(27,y,34,y)),DR.r[0]); t.koy(cz((11,y+1,17,y+1),(27,y+1,34,y+1)),p.r[5]); R(t,{y-1:(13,16),y+2:(13,16)},CEL); R(t,{y-1:(29,32),y+2:(29,32)},CEL)
    t.koy([(x,y) for x in range(4,20,3) for y in (98-(x>13),)]+[(x,99) for x in range(28,36,3)],p.r[5])
def yuksekSpor(t,e):
    p=BEY; govde_a(t,p,80); kz=KRMZ
    R(t,{80:(10,18),83:(10,18)},kz); R(t,{80:(26,35),83:(26,35)},kz); R(t,cok((15,86),(18,86),(19,97),(14,97)),kz); R(t,{94:(3,7),97:(3,7)},kz); R(t,{95:(28,34),97:(28,34)},kz); t.koy([(5,95),(6,95)],kz.r[5]); t.koy([(14,84),(15,85),(16,84)],K('181824')); bagcik(t,85,93,'2c2c38','0c0c14'); tab_(t,BEY); t.koy([(x,100-(x>8)-(x>13)) for x in range(5,18)]+[(x,100) for x in range(28,35)],kz.r[3])
def neonSpor(t,e):
    y,b=AL.Y,AL.taban; AL.Y=LIM; AL.taban=lambda t_,s=False:tab_(t_,PEMB,1)
    try: AL.spor_a(t,e)
    finally: AL.Y=y; AL.taban=b
    t.koy([(13,95),(14,94),(15,93),(16,92),(14,95),(15,94),(16,93)],K('2858e8')); t.koy([(17,90),(18,90),(17,91)],K('ff78b4'))
def kovboyC(t,e):
    p=SUT; R(t,{74:(9,19),80:(10,18),90:(10,18),92:(7,18),94:(4,18),96:(1,18),97:(0,17),98:(0,11)},p); R(t,{74:(25,36),80:(26,35),90:(27,34),94:(27,35),98:(28,34),100:(29,33),101:(30,32)},p); E=ton(t,p); E(4,(12,78,12,90),(8,94,4,96),(28,78,29,92)); E(5,(12,79,12,88),(7,95,4,96),(28,79,28,88),(30,95,30,98)); E(1,(16,78,16,94),(17,78,17,95),(33,78,33,95),(34,78,34,94))
    R(t,{73:(9,12),74:(9,19),75:(9,19)},p); R(t,{73:(25,28),74:(25,36),75:(25,36)},p); k=K('fff0c8')
    t.koy([(13,78),(12,79),(14,79),(11,81),(13,81),(15,81),(12,83),(14,83),(13,84),(13,87)],k); t.koy([(30,78),(29,79),(31,79),(28,81),(30,81),(32,81),(29,83),(31,83),(30,84),(30,87)],k); t.koy([(6,95),(5,96),(8,94)],k)
    R(t,{97:(13,18),100:(14,18)},DRI); t.koy([(x,99) for x in range(1,12)],DRI.r[1]); t.koy([(33,99),(33,100),(33,101),(34,100),(34,101)],DRI.r[1])
def kurkluB(t,e):
    p=SUT; govde_a(t,p,80); tab_(t,KRM3); t.koy(cz((13,86,13,92),(30,86,30,92)),K('fff0c8')); ton(t,p)(1,(11,89,15,90),(28,89,33,90))
    for a,b in ((8,20),(24,37)): S=R(t,{78:(a+1,b-1),79:(a,b),82:(a,b),83:(a+1,b-1)}|{},KRM3); S=S|set(); t.ekle([(x,y) for x,y in S if (x+2*y)%5==0],KRM3,2); t.ekle([(x,y) for x,y in S if (x+2*y)%5==2],KRM3,5); t.boya({(x,84) for x in range(a+1,b,2)},KRM3)
def paten(t,e):
    p=BEY; govde_a(t,p,78,4); bagcik(t,81,90,'ff6cb0','b03c74',-4)
    for a,b in ((3,19),(26,36)): R(t,{94:(a,b),95:(a,b)},PEMB)
    for cx in (6.5,15.5): D=R(t,disk(cx,99,2.6),TRK); t.koy([(round(cx),99),(round(cx)-1,99)],K('fff8e0')); t.koy(cz((round(cx)-1,96,round(cx)+1,96)),CEL.r[3])
    for cx in (28.5,34): D=R(t,{97:(round(cx)-1,round(cx)+1),98:(round(cx)-2,round(cx)+1),101:(round(cx)-2,round(cx)+1),102:(round(cx)-1,round(cx))},TRK); t.koy([(round(cx)-1,99),(round(cx),99)],TRK.r[5])
    R(t,{93:(1,3),96:(1,3)},KRMZ); R(t,{78:(10,18),80:(10,18)},PEMB); R(t,{78:(26,35),80:(26,35)},PEMB)
def parmakA(t,e):
    bacak_a(t,e); tab_(t,TRK); k=KRMZ
    t.koy(cz((6,96,11,92),(11,92,16,96)),k.r[3]); t.koy(cz((7,97,11,93),(11,93,15,96)),k.r[1]); t.koy(cz((30,97,27,93),(31,97,34,93)),k.r[3]); t.koy([(30,98),(31,98)],k.r[1]); t.koy([(5,97),(7,98) if 0 else (4,97),(28,97),(33,97)],TB.r[1])
def corapT(t,e):
    bacak_a(t,e); p=BEY; R(t,{80:(11,18),90:(11,18),92:(8,18),94:(5,18),96:(4,18),98:(4,18)},p); R(t,{80:(27,34),92:(27,34),95:(26,35),99:(26,35)},p); ton(t,p)(2,(13,86,16,87),(29,86,32,87),(12,91,16,92),(28,92,33,92))
    for y,c in ((82,'2858e8'),(84,'d82c30')): t.koy([(x,y) for x in range(12,18)]+[(x,y) for x in range(28,34)],K(c))
    tab_(t,SYK); S=R(t,cok((7,92),(12,90),(15,97),(6,97)),SYK); t.koy(cz((7,95,13,93)),BEY.r[5]); R(t,{93:(26,35),97:(26,35)},SYK); t.koy([(x,95) for x in range(27,35)],BEY.r[5])
def damali(t,e):
    bacak_a(t,e); p=BEY; A_=R(t,{89:(11,19),91:(9,19),92:(8,19),93:(6,19),95:(4,19),98:(3,19)},p); B_=R(t,{90:(27,34),93:(27,35),95:(26,36),98:(26,36)},p)
    t.koy([(x,y) for x,y in A_|B_ if not t.k[x,y] and ((x//2)+(y//2))%2],K('1c1c28')); t.koy([(11,90),(12,90),(13,90),(12,91),(29,91),(30,91),(31,91),(32,91)],K('d8303a')); tab_(t,BEY)
def makosen(t,e):
    bacak_a(t,e); R(t,{84:(11,18),92:(10,18),94:(9,18)},BEY); R(t,{84:(27,34),95:(28,34)},BEY); p=VIS; S=R(t,{91:(15,19),92:(13,19),93:(7,19),94:(5,19),96:(3,19),98:(3,19)},p); E=ton(t,p); E(5,(6,95,10,94)); E(4,(5,96,11,95)); R(t,cok((9,92),(12,92),(14,97),(10,97)),p); t.koy([(11,94),(12,95)],p.r[0]); R(t,{93:(26,28),94:(26,36),98:(26,36)},p); R(t,{93:(34,36),95:(34,36)},p); R(t,{94:(28,34),96:(28,34)},p); t.koy([(30,95),(31,95),(32,95)],p.r[0]); E(5,(28,97,31,97)); tab_(t,DRI)
AYAK2={'postalBot':postal,'platformBot':platform,'yuksekSpor':yuksekSpor,'neonSpor':neonSpor,'kovboyCizme':kovboyC,'kurkluBot':kurkluB,'tekerPaten':paten,'parmakArasi':parmakA,'corapTerlik':corapT,'damaliSpor':damali,'makosen':makosen}
# ---- şapkalar
def ters(t):                                             # kep ters: siperlik ensede, önde ayar bandının boşluğu
    p=KBL; S=R(t,{(x,y) for x,y in elips(34,8.5,8,2.9) if x>=28},p); t.ekle(S,p,2); t.ekle(cz((33,7,40,8)),p,4); t.ekle([(x,11) for x in range(29,41)],p,1)
    S=R(t,{-2:(18,26),-1:(15,29),1:(13,31),4:(12,32),9:(12,33),10:(13,32)},p); E=ton(t,p); E(5,(17,1,15,5)); E(4,(18,0,15,6),(22,0,22,6)); E(1,(24,-1,27,9),(29,1,31,8)); R(t,{-3:(21,23),-2:(21,23)},p)
    D=elips(19.5,9.5,4.6,3.4); D={q for q in D if q[1]<=8}; t.koy(D,K('2c2018')); t.koy([(x,y) for x,y in D if (x,y-1) not in D],p.r[0]); t.koy([(x,9) for x in range(14,26)],BEY.r[4]); t.koy([(x,10) for x in range(14,26)],BEY.r[1]); t.koy([(18,9),(20,9),(22,9)],K('8c90a4'))
def kova(t):
    p=MOR2; B={q for q in elips(21.8,8,15.5,5.6) if q[1]>4 or 11<q[0]<33}; S=R(t,B,p); t.ekle([q for q in S if q[1]>9],p,2); t.koy([q for q in elips(21.8,8,13.6,4)-elips(21.8,8,12.8,3.3) if q[1]>7],p.r[1]); t.ekle([q for q in S if q[0]<12 and q[1]<10],p,5)
    S=govde_sap(t,p,{-5:(15,29),-4:(14,30),0:(13,31),6:(12,32)},6); E=ton(t,p); E(5,(16,-3,15,4)); E(4,(17,-3,16,5)); E(1,(27,-3,29,5),(29,-3,30,4)); t.koy([(x,-3) for x in range(16,29,2)],p.r[1])
    g,q_=yerles(t,(21,1),[(21,-1),(19,1),(23,1),(21,3),(20,0),(22,0),(20,2),(22,2),(21,0),(20,1),(22,1),(21,2)]); g.koy(q_,K('fffdf4')); g,q_=yerles(t,(21,1),[(21,1),(21,0) if 0 else (21,1)]); g.koy(q_,K('ffc030'))
def ressam(t):                                           # kafaya oturur: bant alında kavisli, yumuşak tepe arkaya (sağa) yığılıp sarkar (küçültülmez, OLCU yok)
    p=BRD; ust={}; alt={}
    for x in range(9,39):
        u=(x-9)/29; ust[x]=round(3.5-7.2*math.sin(math.pi*u**.8)**.62+u*2.2); alt[x]=round(5.5+3.2*math.sin(math.pi*min(1,u*1.12)*.9)+max(0,u-.66)*7) if x<36 else 9
    S={(x,y) for x in ust for y in range(ust[x],alt[x]+1)}; R(t,S,p); I=[q for q in S if not t.k[q]]
    t.ekle(I,p,3); t.ekle([(x,y) for x,y in I if y<=ust[x]+3 and 12<x<26],p,4); t.ekle([(x,y) for x,y in I if y<=ust[x]+1 and 13<x<21],p,5); t.ekle([(x,y) for x,y in I if x>31 or y>=alt[x]-2],p,2); t.ekle([(x,y) for x,y in I if x>34 or y==alt[x]-1 and x>24],p,1)
    t.ekle(yol((24,-2),(31,4)),p,2); t.ekle(yol((23,-1),(27,3)),p,2)                                            # kumaş kıvrımı
    B={(x,alt_y(x,7,22,10,1.8)+j) for x in range(12,33) for j in (0,1,2)}; R(t,B,p); t.ekle(B,p,1); t.ekle([(x,alt_y(x,7,22,10,1.8)+1) for x in range(13,24)],p,2)
    R(t,{min(ust.values())-2:(22,23),min(ust.values()):(22,23)},p)
def fotr(t):
    p=FTR; siper(t,p,21.5,6.5,14.5,3.8,2); govde_sap(t,p,{-5:(15,20),-4:(14,29),0:(13,31),6:(12,32)}); R(t,{-6:(22,27),-5:(20,28),-3:(20,30)},p); E=ton(t,p); E(1,(21,-3,22,0),(28,-2,30,3),(29,-2,31,3)); E(5,(16,-3,15,2)); E(4,(17,-3,16,2)); serit_sap(t,SYK,3)
    R(t,cok((26,5),(27,-2),(30,-8),(31,-7),(30,0),(28,5)),KRMZ); t.koy(yol((27,4),(30,-6)),KRMZ.r[5])
def kisaB(t):
    p=HDL; S=R(t,{-4:(20,24),-3:(17,28),-1:(14,30),2:(13,31),5:(13,32)},p); t.ekle([q for q in S if (q[0]-22)*(1+(3-q[1])*.06)%3<1],p,1); t.ekle([q for q in S if (q[0]-22)%3==1 and q[0]<25],p,4); S=R(t,{3:(12,32),8:(12,32)},p); t.ekle(S,p,4); t.ekle([q for q in S if q[0]%3==0],p,1); t.ekle([(x,7) for x in range(13,32)],p,2)
def kalpak(t):
    p=HKI; f=KRM3
    def kurk_(S): S=R(t,S,f); t.ekle([(x,y) for x,y in S if (x*2+y*3)%7==0],f,2); t.ekle([(x,y) for x,y in S if (x*2+y*3)%7==3],f,5); t.ekle([(x,y) for x,y in S if (x*2+y*3)%7==1],f,4)
    kurk_({6:(28,34),16:(28,36),21:(29,35),23:(30,33)}); kurk_({6:(10,13),14:(9,12),17:(9,12),18:(10,11)})
    S=R(t,{-5:(18,26),-4:(15,29),-1:(13,31),5:(12,32)},p); ton(t,p)(4,(17,-3,15,2)); ton(t,p)(1,(28,-3,30,3),(22,-4,22,0)); kurk_({0:(13,30),1:(11,32),7:(11,32),8:(13,31)}); R(t,disk(17.5,4,1.8),KRMZ); t.koy([(17,3)],KRMZ.r[5])
def vizor(t):
    p=BEY; S={(x,alt_y(x,8,22,11,1.6)-j) for x in range(11,34) for j in range(5)}; R(t,S,p); t.ekle([(x,alt_y(x,8,22,11,1.6)-3) for x in range(12,24)],p,5); t.koy([(x,alt_y(x,8,22,11,1.6)-2) for x in range(12,33)],K('ff78b4'))
    S=R(t,{(x,y) for x,y in elips(12,9.5,10,3.2) if x<=21},PEMB); t.ekle(S,PEMB,3); t.ekle(cz((4,9,14,7),(6,9,15,8)),PEMB,5); t.ekle([(x,12) for x in range(5,20)],PEMB,1)
def kurbaga(t):
    p=YAP; 
    for cx in (15.5,28.5): R(t,disk(cx,-4,4.2),p); D=R(t,disk(cx,-4,2.8),BEY); t.koy([(x,y) for x,y in disk(cx-.5,-4,1.5)],K('10141c')); t.koy([(round(cx)-1,-5)],K('ffffff'))
    S=R(t,{-3:(18,26),-2:(15,29),1:(13,31),5:(12,32),9:(12,32)},p); ton(t,p)(4,(16,0,14,5)); ton(t,p)(1,(29,1,31,7)); t.koy([(16,4),(17,5),(18,6),(19,6),(20,6),(21,6),(22,6),(23,6),(24,6),(25,6),(26,5),(27,4)],K('0c3818')); t.koy([(14,5),(15,5),(28,5),(29,5)],K('ff8cb0')); t.ekle([(x,8) for x in range(13,32)],p,2)
def boynuzS(t):
    p=KRMZ
    for s,a in ((1,15),(-1,28)):
        S=cok((a-s*3,4),(a+s*3,2),(a+s*2,-1),(a-s,-3),(a-s*2,-7),(a-s*3,-7),(a-s*5,-3),(a-s*5,1)); R(t,S,p); t.ekle(S,p,3); t.ekle([q for q in yol((a-s*3,1),(a-s*3,-4))],p,5); t.ekle(yol((a+s,1),(a-s,-1)),p,1); t.koy([(a-s*2,-8),(a-s*3,-7)],p[0])
def hale(t):
    p=ALT; E=lambda a,b:elips(22,-12,a,b); D=E(11.5,3.8)-E(8.2,1.5); t.boya(D,p); t.koy(D,p.r[3]); t.koy([q for q in D if (q[0],q[1]+1) not in D],p.r[1]); t.koy([q for q in D if (q[0],q[1]-1) not in D],p.r[5]); t.koy([(13,-11),(14,-10),(15,-10),(29,-14)],K('ffffff'))
SAP2={'tersSapka':ters,'kovaSapka':kova,'ressamSapka':ressam,'fotrSapka':fotr,'kisaBere':kisaB,'kulakliSapka':kalpak,'vizorSapka':vizor,'kurbagaSapka':kurbaga,'seytanBoynuz':boynuzS,'melekHale':hale}
# ---- yüz (iki cam ayrı, tek piksellik köprü)
def damla(t,e):
    c=K('e8b428'); g=K('fff0a0')
    t.koy([(18,15),(19,15)],c); t.koy(cz((26,14,29,14)),c)
    for a,b in ((12,17),(20,26)):
        S={(x,y) for y,(l,r) in {14:(a,b),15:(a,b),16:(a,b),17:(a+(a==12),b-(a!=12)),18:(a+1+(a==12),b-1-(a!=12))}.items() for x in range(l,r+1)}; t.koy(S,c); I=[q for q in S if all(r in S for r in ((q[0]-1,q[1]),(q[0]+1,q[1]),(q[0],q[1]-1),(q[0],q[1]+1)))]; t.koy(I,K('5c3c20')); t.koy([q for q in I if q[1]==15],K('3c2410')); t.koy([(a+1,15),(a+2,15)],K('e8c090')); t.koy([(a,14),(a+1,14)],g)
def piksel(t,e):
    c=K('0a0a12'); t.koy(cz((11,14,29,14)),c)
    for a in (12,20): t.koy([(x,y) for y,(l,r) in {15:(a,a+5),16:(a+(a==12)*1,a+5),17:(a+2,a+4)}.items() for x in range(l,r+1)],c); t.koy([(a+1,15),(a+2,16),(a+3,15),(a+4,16)],K('f4f6ff'))
def kayakG(t,e):
    R(t,{12:(13,27),13:(11,28),18:(11,28),19:(13,18),20:(13,16)}|{},SYK,duz=True); R(t,{19:(21,27)},SYK,duz=True); L=ala({13:(14,26),14:(12,27),17:(12,27),18:(13,26)}); 
    for x,y in L: t.koy([(x,y)],K(('ff5ca8','ff7c5c','ffa83c','ffd03c','fff080','fff080')[min(5,max(0,(x-12)//3+(y-14)//2))]))
    t.koy(yol((15,17),(18,14)),K('ffffff')); t.koy(yol((16,17),(19,14)),K('fff4e0')); t.koy(cz((28,14,34,13),(28,15,34,14),(28,16,34,15)),K('2858e8')); t.koy(cz((28,17,34,16)),K('1834a8')); t.koy(cz((29,15,33,14)),K('f4f6ff'))
def gozB(t,e):
    t.koy(cz((12,11,20,14),(25,14,31,11)),K('14141c')); R(t,{13:(20,25),14:(19,26),16:(19,26),17:(20,25),18:(21,24)},DER2,duz=True); t.koy([(21,14),(22,14),(21,15)],K('5c5c74'))
def yuzBan(t,e):
    p=KRMZ; S=R(t,ala({16:(25,30),17:(13,30),18:(13,29),21:(14,28),24:(15,26),27:(17,23),29:(19,21)}),p); ton(t,p)(4,(14,19,27,18)); ton(t,p)(1,(23,20,20,27),(26,19,24,25)); t.koy([(16,20),(20,20),(24,21),(18,23),(22,24),(20,26)],K('fff4f0')); t.koy([(15,20),(17,20),(16,21),(16,19)][:0],K('ffffff')); t.koy([(x,18) for x in range(15,28,2)],K('2c0408'))
def sakiz(t,e): R(t,disk(15.5,22,3.4),PEMB); t.koy([(14,20),(13,21),(14,21)],K('ffffff')); t.koy([(17,24),(18,23),(16,24)],PEMB.r[1])
YUZ={'damlaGozluk':damla,'pikselGozluk':piksel,'kayakGozluk':kayakG,'gozBandi':gozB,'yuzBandana':yuzBan,'sakizBalon':sakiz}
# ---- boyun
def kuba(t):
    o=yay(5,9,37); t.koy({(x+i,y+j) for x,y in o for i in (-1,0,1,2) for j in (-1,0,1,2)},K('343a4c')); I=[(x+i,y+j) for x,y in o for i in (0,1) for j in (0,1)]; t.koy(I,CEL.r[3]); t.koy([q for q in I if (q[0]+q[1])%3==0],CEL.r[0]); t.koy([q for q in I if (q[0]+q[1])%3==1],CEL.r[5])
def inci(t):
    for w,wy in ((3,7),(5,9)):
        o=yay(w,w+4,25+wy); 
        t.koy([(x,y+1) for x,y in o[::2]],K('a8a0b0')); t.koy(o,K('d8d0dc')); t.koy(o[::2],K('ffffff'))
def kravat(t):
    p=LCV; R(t,{28:(19,22),30:(19,21)},p); S=R(t,{31:(19,21),44:(17,22),47:(19,20),48:(19,20)},p); des(t,[(x,y) for x,y in S if (x+y)%5<2],KRMZ); t.koy([(20,29)],p.r[5])
def tasma(t):
    S=R(t,{23:(19,27),24:(19,27),25:(19,27)},DER2); t.koy([(x,24) for x in range(20,27,2)],CEL.r[5]); t.koy([(x,23) for x in (20,22,24,26)],CEL.r[3]); t.koy([(21,26),(20,27),(22,27),(21,28)],CEL.r[4]); t.koy([(21,26)],CEL.r[5])
BOYUN2={'kubaZincir':kuba,'inciKolye':inci,'kravat':kravat,'civiliTasma':tasma}
# ---- küpe
def kirazK(t): t.koy([(27,18),(28,19),(29,20),(26,19),(26,20)],K('3ca040')); t.koy([(28,18),(29,18)],K('70d868')); [ (t.koy([(x,y),(x+1,y),(x,y+1),(x+1,y+1)],K('e02038')),t.koy([(x,y)],K('ffb0b8')),t.koy([(x+1,y+1)],K('8c0c1c'))) for x,y in ((25,21),(29,21))]
def simsekK(t): t.koy([(27,18)],ALT.r[1]); t.koy([(28,19),(27,20),(28,20),(26,21),(27,21),(28,21),(27,22),(26,23)],K('ffe028')); t.koy([(28,19),(27,20)],K('fffcc0')); t.koy([(28,21),(27,22),(26,23)],K('d89c10'))
def zarK(t): t.koy([(27,18)],CEL.r[3]); R(t,{19:(25,29),23:(25,29)},BEY); t.koy([(x,y) for x in range(26,29) for y in range(20,23)],K('ffffff')); t.koy([(26,20),(27,21),(28,22)],K('1c1c28'))
KUPE2={'kirazKupe':kirazK,'simsekKupe':simsekK,'zarKupe':zarK}
# ---- el
def kaykay(t):                                           # tepesinden tutulur, öbür ucu yere değer; hafif yana eğik
    A,B_=(33,54),(37.5,101); n=math.hypot(B_[0]-A[0],B_[1]-A[1]); dx,dy=(B_[0]-A[0])/n,(B_[1]-A[1])/n; N={}
    for x in range(24,48):
        for y in range(48,106):
            u=(x-A[0])*dx+(y-A[1])*dy; v=(x-A[0])*dy-(y-A[1])*dx; w=4.1*min(1,max(0,1-max(0,(4-u)/4.5)**2)**.5,max(0,1-max(0,(u-n+4)/4.5)**2)**.5)
            if 0<=u<=n and abs(v)<=w: N[x,y]=(u,v)
    S=R(t,set(N),SUT); G=[q for q in S if not t.k[q]]; des(t,G,MRR)
    for c,k in ((15,'ff5ca8'),(24,'ffe028'),(33,'40e0d0')): t.koy([q for q in G if abs(N[q][0]-N[q][1]*1.1-c)<2.2],K(k))
    for c in (9,38):
        x,y=A[0]+dx*c,A[1]+dy*c; x0=round(x); y0=round(y); R(t,{y0:(x0-4,x0+5),y0+1:(x0-4,x0+5)},CEL)
        for a in (x0-6,x0+5): R(t,{y0-1:(a,a+2),y0+2:(a,a+2)},KRM3)
def balon(t):
    p=KRMZ; t.koy(yol((34,62),(36,40))+yol((36,40),(47,17)),K('e8e8f4')); S=elips(42.8,3.5,5.4,5.4)|elips(51.2,3.5,5.4,5.4)|cok((38,6),(56,6),(47,17)); R(t,S,p); t.ekle(elips(41.5,2,2.4,2.4),p,5); t.ekle([q for q in S if q[0]>53 or q[1]>12 and q[0]>47],p,1); t.koy([(40,1),(41,0),(40,2)],K('ffffff')); R(t,{17:(46,48),18:(46,48)},p)
def kasetc(t):
    p=SYK; t.koy(cz((26,62,26,58),(26,58,42,58),(42,58,42,62)),CEL.r[3]); t.koy(cz((26,59,42,59)),CEL.r[1]); R(t,{62:(20,48),78:(20,48)},p); S=R(t,{63:(21,47),65:(21,47)},CEL); t.koy([(x,64) for x in range(23,46,3)],K('d82c30'))
    for cx in (26,42): R(t,disk(cx,72,4.4),CEL); D=R(t,disk(cx,72,3),DR); t.koy([(cx,72),(cx-1,71)],CEL.r[3])
    R(t,{68:(31,37),74:(31,37)},TRK); t.koy([(33,71),(35,71)],K('f4f6ff')); t.koy([(32,76),(34,76),(36,76)],K('ffe028'))
def topB(t):
    p=TRN2; D=disk(33,67,8); R(t,D,p); t.ekle([q for q in D if (q[0]-30)**2+(q[1]-64)**2<14],p,5); k=p.r[0]; I=[q for q in D if not t.k[q]]; t.koy([q for q in I if q[0]==33 or q[1]==67],K('5c2404')); t.koy([q for q in I if abs(((q[0]-24)**2+(q[1]-67)**2)**.5-5.6)<.5 or abs(((q[0]-42)**2+(q[1]-67)**2)**.5-5.6)<.5],K('5c2404'))
def semsiye(t):                                          # kapalı şemsiye, baston gibi yere değer
    p=LIM; R(t,{44:(33,35),56:(33,35)},AHS); R(t,{41:(33,37),42:(33,38),43:(33,38)},AHS); R(t,{44:(37,38),46:(37,38)},AHS); S=R(t,{60:(32,36),64:(30,38),70:(30,38),92:(33,35)},p); ton(t,p)(1,(34,62,34,91),(36,64,35,88)); ton(t,p)(5,(32,64,33,86)); R(t,{74:(30,37),75:(30,37)},KBL); R(t,{93:(34,34),100:(34,34)},CEL)
EL2={'kaykay':(kaykay,'yatay'),'kalpBalon':(balon,'dik'),'kasetcalar':(kasetc,'yatay'),'basketTopu':(topB,'yatay'),'semsiye':(semsiye,'dik')}
# ---- sırt süsü
def melek(t):                                            # kavisli üst kemik, aşağı doğru yelpaze gibi açılan yuvarlak uçlu tüyler
    p=BEY
    for s,bx in ((-1,16),(1,27)):
        def tuy(a,boy,w,kx=0,ky=0):
            r=math.radians(a); dx,dy=s*math.cos(r),math.sin(r); A=(bx+kx*s,32+ky); S=set()
            for x in range(-5,59):
                for y in range(0,70):
                    u=(x-A[0])*dx+(y-A[1])*dy; v=-(x-A[0])*dy+(y-A[1])*dx
                    if 0<=u<=boy and abs(v)<=w*min(1,.35+u/boy*.9,max(0,(boy-u)/2.2)**.5): S.add((x,y))
            R(t,S,p); t.ekle(S,p,4)
        for a,b in ((62,15),(48,18),(34,20),(19,21),(4,21),(-11,21),(-26,22)): tuy(a,b,2.5)
        for a,b in ((50,10),(30,12),(10,13),(-10,14),(-27,15)): tuy(a,b,2.4)
        S=R(t,cok((bx-s,33),(bx+s*7,24),(bx+s*16,17),(bx+s*19,19),(bx+s*10,28),(bx+s*2,35)),p); t.ekle(S,p,5)
def kanat_(p,tuy,ic):
    def f(t):
        if 1:
            for s,bx in ((-1,16),(1,27)):
                S=cok((bx,32),(bx+s*7,17),(bx+s*10,9),(bx+s*18,18),(bx+s*20,33),(bx+s*16,30),(bx+s*14,41),(bx+s*9,35),(bx+s*6,47),(bx,42)); R(t,S,p); t.ekle(S,p,2); g=ic
                for u in ((bx+s*20,33),(bx+s*14,41),(bx+s*6,47)): o=[q for q in yol((bx+s*10,11),u) if q in S and not t.k[q]]; t.koy(o,g.r[1]); t.koy([(x-s,y) for x,y in o if (x-s,y) in S and not t.k.get((x-s,y))],g.r[4])
                t.koy([(bx+s*10,8),(bx+s*10,7),(bx+s*11,6)],BEY.r[2])
    return f
SIRT={'melekKanat':(melek,None),'yarasaKanat':(kanat_(MRR,0,MRR),None)}
# ---- kemer
def civiliK(t,e): S=R(t,{47:(12,29),51:(12,29)},DER2); [t.koy([(x,48),(x,50)],CEL.r[5]) for x in (13,15,24,26,28)]; [t.koy([(x,49)],CEL.r[3]) for x in (14,25,27)]; R(t,{46:(17,22),52:(17,22)},CEL); t.koy(ala({48:(19,20),50:(19,20)}),K('14141c'))
def zincirK(t,e):
    S=R(t,{47:(12,29),51:(12,29)},DER2); R(t,{47:(17,21),51:(17,21)},CEL); t.koy([(19,49),(20,49)],K('14141c'))
    for a,b,d in ((20,12,8),(23,12,13)):
        o=[(round(a+(b-a)*u),round(52+d*4*u*(1-u))) for u in [i/60 for i in range(61)]]; o=list(dict.fromkeys(o)); t.koy([(x,y+1) for x,y in o],CEL.r[0]); t.koy(o,CEL.r[3]); t.koy(o[::2],CEL.r[5])
def belC(t,e):
    p=KBL; R(t,{48:(12,29),50:(12,29)},SYK); S=R(t,{48:(15,25),49:(13,27),55:(13,27),58:(15,25)},p); t.ekle([(x,50) for x in range(15,25)],p,5); t.koy(cz((15,51,25,51)),K('f4f6ff')); t.koy([(25,52),(25,53)],K('ffe028')); R(t,{53:(16,23),56:(16,23)},PEMB)
KEMER2={'civiliKemer':civiliK,'cuzdanZinciri':zincirK,'belCantasi':belC}
# ---- eldiven
def prm_y(t,e): p=DER2; S=R(t,[q for q in SO.el_s(e,'yakin',50) if q[1]<57],p); d=min(x for x,y in S if y==55); t.koy([(d+1,55),(d+3,55),(d+5,55)],CEL.r[5]); t.ekle([(x,52) for x,y in S if y==52],p,4)
def prm_u(t,e): R(t,[q for q in SO.el_s(e,'uzak',50) if q[1]<57],DER2)
def org_y(t,e): p=KRMZ; S=R(t,SO.el_s(e,'yakin',48),p); t.koy([(x,y) for x,y in S if not t.k[x,y] and y in (55,56) and (x+y)%2],BEY.r[4]); H=[q for q in S if q[1]<52]; R(t,H,BEY); t.ekle([q for q in H if q[0]%2],BEY,2)
def org_u(t,e): S=R(t,SO.el_s(e,'uzak',48),KRMZ); t.ekle(S,KRMZ,2); H=[q for q in S if q[1]<52]; R(t,H,BEY)
ELDV={'parmaksizEldiven':(prm_u,prm_y),'orguEldiven':(org_u,org_y)}
# ---- rengi kullanıcıya bırakılan standart parçalar (Gürkan: özel desenliler sabit kalsın): kimlik -> boyanan palet. avatar.r_{kimlik}
RENKLI={'yirtikKot':AKT,'siyahYirtik':SYK,'bolKot':MVK,'ispanyolPaca':KOT2,'kargoPant':HKI,'deriPant':DER2,'kadifePant':HDL,'cizgiliPant':LCV,'seritliEsofman':TRK,'parasutPant':GRK,
'kotSort':AKT,'kargoSort':KMF3,'basketSort':KRMZ,'cicekliSort':TRK,'bisikletSort':SYK,'boksSort':KBL,'kosuSort':TRN2,'kotEtek':MVK,
'oduncuGomlek':KRMZ,'cubukluForma':MRR,'basketForma':TRN2,'bomberCeket':ZYT,'kotCeket':MVK,'sismeMont':KRMZ,'baklavaKazak':YSL,'simsekKapuson':SYK,'retroEsofman':TRK,'poloTisort':MRC,
'postalBot':VIS,'platformBot':SYK,'yuksekSpor':KRMZ,'neonSpor':LIM,'kovboyCizme':SUT,'kurkluBot':SUT,'parmakArasi':TRK,'makosen':VIS,
'tersSapka':KBL,'kovaSapka':MOR2,'ressamSapka':BRD,'fotrSapka':FTR,'kisaBere':HDL,'kulakliSapka':HKI,'vizorSapka':PEMB,
'yuzBandana':KRMZ,'kravat':LCV,'kalpBalon':KRMZ,'semsiye':LIM,'belCantasi':KBL,'orguEldiven':KRMZ}
