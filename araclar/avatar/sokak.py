# "Sokak" takımı (30 Aralık 2026): horoz maskesi, motorcu kaskı, kolej ceketi, kot yelek, sopalar, eldiven/sargı, alet kemeri.
# Gürkan'ın iki referans görselindeki parçaların özgün yorumu: bilinen karakterlerin rengi, harfi ve deseni kopyalanmadı.
from kostumler import *
TUY=kp('3c1808 7c3410 b8601c e89848','2c1004'); TUYK=kp('240c08 4c1c10 742c18 a04c28','180804'); IBK=kp('6c0c14 a81c24 dc3038 fc7c78','4c0810'); GAG=pal('8c5000 d08810 fcc030 fff0a0')
KSK=pal('8c7c5c c8b890 f4e8cc ffffff'); TRN=kp('742804 b84c10 f07c24 ffb868','541c04'); CAMK=kp('04060c 10141f 1c2432 44546c','020408')
KOL=kp('08281c 104430 1c6448 3c9470','051c14'); KRM2=pal('8c7c5c c8b890 f0e4c8 fffaf0'); HRD=pal('8c5c08 cc9018 f8c43c fff0a8')
PKT=pal('9c2c5c d0508c f880b0 ffb8d4'); SDR=kp('0a0a12 1c1c28 343446 6c6c88','05050c'); ELD=kp('1a1a26 3a3a4e 5e5e78 a0a0bc','12121c'); SRG=pal('8c8068 c4b89c f0e8d8 ffffff'); TAB_=kp('4c1c08 8c3c10 c4642c ec9c5c','341004')
SOP=pal('6c3c14 a86c30 dca45c fcd89c')
# ---- horoz maskesi: başı tümüyle örter, gaga solda
def horoz(t):
    p=TUY
    for c in (((13,-3),(17,-4),(18,3),(12,4)),((16,-9),(21,-9),(22,3),(15,3)),((21,-12),(27,-11),(27,2),(20,2)),((26,-8),(33,-6),(32,5),(25,3))):   # ibik
        S=R(t,cok(*c),IBK); t.ekle(S,IBK,3)
    t.ekle(cz((18,-7,18,0),(23,-10,23,0),(29,-6,28,1),(14,-1,14,2)),IBK,5); t.ekle(cz((21,-7,21,0),(26,-9,26,0),(32,-5,31,2)),IBK,1)
    S=elips(22,8.5,12,10.5)|cok((12,10),(33,8),(37,20),(38,28),(30,30),(16,30),(11,25),(12,18)); S|={(x,31+(x%4 in(1,2))) for x in range(16,36)}|{(x,30) for x in range(15,37)}|{(x,31) for x in range(16,36) if x%4}; R(t,S,p)
    for x,y,b in ((19,20,8),(24,18,10),(29,19,10),(33,18,9),(15,23,5),(27,9,7),(31,9,6)): t.ekle(yol((x,y),(x+2,y+b)),p,1); t.ekle(yol((x-1,y),(x+1,y+b)),p,5)
    F=R(t,elips(16.5,10,5.6,6.4),IBK); t.ekle(F,IBK,3); t.ekle(cz((13,14,18,16)),IBK,1)                         # yüz derisi
    W=R(t,cok((12,16),(17,16),(18,24),(15,27),(12,24)),IBK); t.ekle(cz((13,18,13,24)),IBK,5); t.ekle(cz((16,18,16,24)),IBK,1)
    G=R(t,cok((13,8),(14,13),(4,15),(3,13),(7,9)),GAG); t.ekle(cz((7,10,12,9)),GAG,5); G2=R(t,cok((13,13),(13,16),(7,17),(6,15)),GAG); t.ekle(G2,GAG,1); t.koy([(9,11),(10,11)],GAG[0])
    t.koy(ala({6:(15,18),7:(14,19),9:(14,19),10:(15,18)}),K('fff4d0')); t.koy(ala({7:(15,17),9:(15,17)}),K('181018')); t.koy([(15,7)],K('ffffff')); t.koy(cz((13,5,19,6)),IBK[0])
# ---- motorcu kaskı: krem, turuncu-lacivert şerit, koyu vizör
def kask(t):
    p=KSK; S=elips(22,7.5,14,14)|ala({8:(8,36),19:(9,35),23:(12,33)}); S={q for q in S if q[1]<=23}; R(t,S,p); t.ekle([q for q in S if q[0]>32],p,1); t.ekle(cz((14,-3,11,2),(15,-4,12,1)),p,5)
    I={q for q in S if not t.k[q]}
    for d,q_ in ((0,TRN),(1,TRN),(2,TRN),(4,LAC),(5,LAC)): des(t,[q for q in I if round(((q[0]-34)**2*.55+(q[1]-14)**2)**.5)==19-d and q[1]<4],q_)
    des(t,[q for q in I if q[1] in (19,20)],TRN); des(t,[q for q in I if q[1]==22],LAC)
    V_=cok((7,5),(27,4),(31,8),(30,14),(26,16),(7,16)); R(t,V_,SDR); C=cok((8,7),(26,6),(29,9),(28,13),(25,14),(8,14)); t.koy(C,CAMK.r[3]); t.koy([q for q in C if q[1]>11],CAMK.r[1]); t.koy(cz((12,7,10,12),(13,7,11,12),(16,7,14,11)),K('7c94b4')); t.koy([(12,8),(12,7)],K('e4f0ff'))
    R(t,disk(30,10,2.4),CEL); t.koy([(29,9)],K('ffffff')); t.koy([(11,18),(13,18),(15,18)],p.r[0])
# ---- kolej ceketi: yeşil gövde, krem kol, hardal şeritli lastik; önü açık, altındaki üst görünür
def acik(e,alt): G=govde_s(e,alt); return {q for q in G if q[0]<=16-(q[1]<31)+(q[1]>45)},{q for q in G if q[0]>=22+(q[1]<32)-(q[1]>45)}
def lastik(t,H,p,yon=0): R(t,H,p); t.ekle([q for q in H if q[0]%2],p,1)
def kol_g(t,e):
    p=KOL; a,b=acik(e,54)
    for S in (a,b): R(t,S,p,duz=True)
    t.ekle([q for q in a if q[0]>=14],p,2); t.ekle([q for q in b if q[0]>=28],p,1); t.ekle(cz((24,34,24,45),(13,33,13,42)),p,4); t.ekle(cz((25,46,28,42)),p,0); t.ekle(cz((25,47,28,43)),p,4)
    for S in (a,b): H=[q for q in S if q[1]>49]; lastik(t,H,p); t.koy([q for q in H if q[1]==51 and not t.k[q]],HRD.r[3])
    for y in (34,39,44,49): t.koy([(23-(y>45),y)],K('f0e8d0'))
    for s in ({25:(17,19),26:(15,19),28:(14,18),30:(15,17)},{25:(26+e,28),26:(25+e,30),28:(24,30),30:(24,27)}): S=R(t,s,p); t.koy([q for q in S if q[1]==28 and not t.k[q]],HRD.r[3])
    for i,l in enumerate(('hhh.','hkkh','hkkh','hhh.','hk..','hk..')):                                        # P harfi (Piss Post)
        for j,c in enumerate(l): c!='.' and t.koy([(25+j,33+i)],HRD.r[4] if c=='h' else p.r[0])
    t.koy([(27,34),(26,34),(27,35),(26,35)],p.r[1])
def kol_y2(t,e):
    S=uzun_y(t,e,KRM2); H=[q for q in S if q[1]>49]; lastik(t,H,KOL); t.koy([q for q in H if q[1]==51 and not t.k[q]],HRD.r[3]); t.ekle(cz((28,29,28,40)),KRM2,1)
def kol_u2(t,e): S=uzun_u(t,e,KRM2); H=[q for q in S if q[1]>49]; lastik(t,H,KOL); t.koy([q for q in H if q[1]==51 and not t.k[q]],HRD.r[3])
# ---- pembe kot yelek: kolsuz, omuzu saçaklı, armalı
def yel_g(t,e):
    p=PKT; a,b=acik(e,49)
    for S in (a,b): R(t,S,p,duz=True); H=[q for q in S if q[1]>46]; t.ekle(H,p,2); t.ekle([q for q in H if q[1]==47],p,1)
    t.ekle([q for q in b if q[0]>=28],p,1); t.ekle(cz((23,34,23,45),(13,31,13,45)),p,4); t.ekle(cz((25,42,25,46),(28,42,27,46),(14,40,15,46)),p,1); t.ekle(cz((26,42,26,46)),p,5)
    for y in (34,39,44): t.koy([(22,y)],K('f4f0f8')); t.koy([(22,y+1)],p.r[0])
    for s in ({25:(17,19),26:(15,19),28:(14,18),31:(15,16)},{25:(26+e,28),26:(25+e,30),28:(24,30),31:(23,26)}): S=R(t,s,p); t.ekle(S,p,4)
    t.boya({(x,y) for x in range(24,30) for y in range(33,37)},SDR,duz=True); t.koy([(25,34),(26,34),(28,34),(25,35),(27,35),(28,35)],K('ffe8b0'))
    R(t,{38:(24,29),40:(24,29),41:(25,28)},p); t.koy([(26,40)],K('f4f0f8'))
    t.boya({(13,34),(14,34),(15,34),(13,35),(14,35),(15,35),(13,36),(14,36),(15,36)},LAC,duz=True); t.koy([(14,35)],K('ffe060'))
def yel_y(t,e):                                          # kol evi saçağı: alttaki kolun üstüne gelir
    p=PKT; S=R(t,{26:(28+e,30+e),27:(28+e,32+e),28:(28+e,33+e),29:(28+e,33+e)},p); t.ekle(S,p,4)
    t.koy([(28+e,30),(28+e,31),(30+e,30),(31+e,30),(31+e,31),(33+e,30),(33+e,31),(33+e,32)],p.r[3]); t.koy([(29+e,30),(32+e,30),(30+e,31),(28+e,32),(31+e,32)],p.r[1])
def yel_u(t,e): S=R(t,{27:(14,17),28:(12,17),30:(12,16)},PKT); t.ekle(S,PKT,2); t.koy([(12,31),(14,31),(14,32),(16,31)],PKT.r[1])
# ---- sopalar: sap yumrukta, ucu öne ve aşağı (kılıçlarla aynı tutuş)
def sopa_(p,sap,metal):
    def f(t):
        S=cok((29,57),(30,61),(18,68),(5,76),(2,76),(0,73),(1,70),(14,62)); R(t,S,p); t.ekle(yol((3,71),(27,58)),p,5); t.ekle(yol((4,72),(27,59)),p,4); t.ekle(yol((5,75),(28,61)),p,1); t.ekle(yol((6,74),(26,62)),p,2)
        if metal: t.koy(yol((5,71),(12,67)),K('ffffff')); [t.koy(yol((x,y),(x+2,y+4)),TRN.r[3]) for x,y in ((15,63),(17,62))]
        else: t.koy([(6,73),(7,73),(10,71),(11,70),(12,70),(15,68),(16,67)],p.r[1]); t.koy([(9,69),(10,69),(12,67)],p.r[2])
        G=R(t,cubuk((27,60),(40,54),4),sap); t.ekle(G,sap,3); [t.ekle([(x,y) for x,y in G if x in(k,)],sap,1) for k in (28,31,34,37)]
        R(t,disk(41,53.5,2.2),p); t.koy([(40,53)],p.r[5])
    return f
SOPA={'tahtaSopa':sopa_(SOP,SRG,0),'metalSopa':sopa_(CEL,SDR,1)}
# ---- eller: iki el birden; eşya tutunca yumruk çizgisi de bu renge döner (avatar-yeni.js)
def el_s(e,ad,a,b=99): return ala((ERK if e else KF)[ad],None,a,b)
def eld_y(t,e):
    p=ELD; S=R(t,el_s(e,'yakin',50),p); d=min(x for x,y in S if y==58); t.ekle(cz((d+1,55,d+1,59),(d+2,54,d+2,56)),p,5); t.koy(cz((d+3,57,d+3,60),(d+5,57,d+5,60)),p.r[0]); M=[q for q in S if q[1] in(52,53) and not t.k[q]]; t.ekle(M,p,1); t.koy([(d+4,53)],CEL.r[4])
def eld_u(t,e): S=R(t,el_s(e,'uzak',50),ELD); t.ekle(S,ELD,2)
def srg_y(t,e):
    p=SRG; S=R(t,el_s(e,'yakin',48,59),p); t.ekle(S,p,4); t.ekle([(x,y) for x,y in S if (x+2*y)%7 in(0,)],p,1); t.ekle([(x,y) for x,y in S if (x-2*y)%9==0],p,2)
def srg_u(t,e): p=SRG; S=R(t,el_s(e,'uzak',48,59),p); t.ekle(S,p,3); t.ekle([(x,y) for x,y in S if (x+2*y)%7==0],p,1)
# ---- alet kemeri: pantolonun üstünde, iki alet cebi
def kemer_a(t,e):
    p=TAB_; S=R(t,ala({47:(12,29),51:(12,29)}),p); t.ekle([(x,48) for x in range(13,27)],p,5); t.ekle([(x,50) for x in range(13,29)],p,1); t.koy([(x,49) for x in (24,26,28)],p.r[0])
    R(t,{46:(16,22),52:(16,22)},CEL); t.koy(ala({48:(18,20),50:(18,20)}),p.r[1]); t.koy([(19,49),(20,49),(21,49)],CEL.r[5])
    t.koy(yol((25,45),(25,51)),CEL.r[3]); t.koy([(24,44),(24,45),(26,44),(26,45),(24,46),(25,46),(26,46)],CEL.r[4]); t.koy(yol((28,46),(28,51)),K('e04030')); t.koy([(28,46),(29,47),(29,48),(29,49)],K('902018'))   # anahtar ve tornavida
    R(t,{51:(22,31),60:(22,31),61:(23,30)},p); t.ekle(cz((23,53,23,59)),p,5); t.ekle(cz((30,53,30,59)),p,1); R(t,{50:(22,31),54:(22,31),55:(23,30)},p); t.koy([(26,53),(27,53)],HRD.r[4])
    R(t,{50:(12,16),56:(12,16),57:(13,15)},p); t.koy([(14,53)],HRD.r[4])
SAPS={'horozMaske':horoz,'motorKask':kask}
KOSS={'kolejCeket':dict(uzak=kol_u2,govde=kol_g,yakin=kol_y2),'kotYelek':dict(uzak=yel_u,govde=yel_g,yakin=yel_y)}
