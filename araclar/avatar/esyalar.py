# Mağaza eşyaları 1: el, küpe, boyun, yüz, ayak. Renkleri sabittir.
from basliklar import *
from saclar import cok
CEL=pal('4c5468 8c96ac ccd4e2 f6faff'); AHS=kp('4c2408 80461c b06c30 d89c5c','381804'); KRM=pal('8c846c c4bca4 f2ecdc ffffff'); PMB=pal('b04c80 e080b0 ffa8d0 ffdcec'); LAS=kp('0c4c20 1c8038 34c058 90f0a0','08381a'); DRI=kp('2c1408 54280c 7c4018 a8642c','200c04'); GEC=kp('0a0a12 1c1c28 343446 5c5c74','05050c')
BUZ=pal('2c7ca8 60c8ec b8f4ff ffffff')
def yol(a,b): return cz((*a,*b))
# ---- el (yumruk ~ x29-36, y54-61; kol önde kaldığı için eşya öne/aşağı taşar)
def kilic2(t):
    S=R(t,cubuk((28,60),(4,71),4)|{(3,71),(3,72),(2,72)},CEL,duz=True); o=yol((27,60),(5,70)); t.ekle([(x,y-1) for x,y in o],CEL,5); t.ekle([(x,y+1) for x,y in o],CEL,1); t.ekle(yol((25,61),(12,67)),CEL,2); t.koy([(20,62),(13,65)],K('ffffff'))
    R(t,cubuk((29,59),(40,54),4),DRI); t.ekle([(31,58),(31,59),(34,57),(34,58),(37,55),(37,56)],DRI,4); R(t,disk(41,53.5,2),ALT); t.koy([(40,53)],ALT.r[5])
    R(t,cubuk((25,52),(30,67),4),ALT); t.ekle(yol((25,53),(29,66)),ALT,5); t.koy([(28,59),(28,60)],K('d02838')); t.koy([(28,59)],K('ff8c98'))
def telefon(t):
    S=cok((19,60),(30,54),(34,61),(23,67)); R(t,S,GEC,duz=True); I=cok((21,60),(29,56),(31,61),(23,65)); t.koy(I,K('2cc8ec')); t.koy([q for q in I if q[1]*2-q[0]>101],K('1c94c4')); t.koy(yol((22,60),(28,57)),K('b8f4ff'))
    t.koy(yol((23,62),(27,60)),K('ffffff')); t.koy(yol((24,64),(26,63)),K('ffffff')); t.koy([(20,61),(20,60)],GEC.r[5])
def gazete(t):
    S=R(t,cubuk((19,64),(42,54),8),KRM); o=yol((20,63),(41,54))
    t.ekle([(x,y-2) for x,y in o],KRM,5); t.ekle([(x,y+2) for x,y in o],KRM,2); g=K('8c8878')
    t.koy([(x,y-1) for x,y in o[4:9]],K('2c2c34')); t.koy([(x,y) for x,y in o[4:9]],K('2c2c34'))
    for d in (-2,0,2): t.koy([(x,y+d) for i,(x,y) in enumerate(o) if (i>10 or d==2 and i>3) and i%6!=5 and (x,y+d) in S],g)
    F=R(t,cok((18,61),(20,61),(22,67),(20,68)),KRM); t.koy([(20,63),(20,64),(21,65),(20,66)],KRM.r[1])
def kahve(t):
    R(t,{55:(18,28),62:(19,28),67:(20,27)},BEY); S=R(t,{58:(18,28),63:(19,28)},KAH); t.ekle([(20,y) for y in range(59,63)],KAH,5); t.koy([(22,60),(23,60),(24,60),(22,61),(23,61),(24,61),(23,62)],KAH.r[1])
    R(t,{52:(19,27),53:(17,29),55:(17,29)},GEC); t.ekle([(x,53) for x in range(19,25)],GEC,5)
    t.koy([(21,49),(20,48),(20,47),(21,46),(21,45)],K('f4f8ff')); t.koy([(25,50),(25,49),(24,48),(24,47)],K('d8e6f4'))
def pompa_(p,q_):
    def f(t):
        R(t,cubuk((42,52),(16,64),3),q_); t.ekle(yol((41,52),(17,63)),q_,4)
        d=(-.91,.41); o=(18,63.2); B={}; D={}                 # çan biçimli lastik: sapta dar, ağızda geniş
        for x in range(-2,30):
            for y in range(48,82):
                a=(x-o[0])*d[0]+(y-o[1])*d[1]; b=-(x-o[0])*d[1]+(y-o[1])*d[0]
                if 0<=a<=9 and abs(b)<=2.2+4*(1-(1-min(1,a/3))**2)**.5: B[x,y]=(a,b)
                if 8.4<=a<=10.8 and abs(b)<=7.2: D[x,y]=(a,b)
        S=R(t,set(B),p); t.ekle(S,p,3)
        for q,(a,b) in B.items(): t.ekle([q],p,5 if 2.5<b<4.2 and 2<a<7 else 4 if b>1 else 2 if b<-2.5 else 1 if b<-4.5 else 3)
        S=R(t,set(D),p); [t.ekle([q],p,4 if D[q][1]>3 else 1 if D[q][1]<-3 else 2) for q in S]
        S=R(t,{q for q in cubuk((22,61),(18,63),5)},p); t.ekle(S,p,1)
    return f
def mikrofon(t):
    R(t,cubuk((42,52),(20,63),4),GEC); t.ekle(yol((41,52),(21,62)),GEC,5); t.koy([(26,59),(26,60)],K('ff3c50'))
    S=R(t,disk(16.5,64.5,4.6),CEL); t.ekle([q for q in S if q[0]%2==q[1]%2],CEL,2); t.ekle([q for q in S if q[0]%2==q[1]%2 and q[0]+q[1]>82],CEL,1); t.koy([(14,62),(15,62),(14,63)],K('ffffff')); R(t,cubuk((19,59),(23,67),2),ALT)
def baston(t):
    import math; P_=[]
    for i in range(160): y=99-i*.5; P_.append((25+(99-y)*.2,y))
    cx,cy=P_[-1][0]+5.5,P_[-1][1]
    for i in range(44): a=math.pi+i*math.pi/36; P_.append((cx+5.5*math.cos(a),cy+6*math.sin(a)))
    N={}
    for i,(x,y) in enumerate(P_):
        for dx in range(-3,4):
            for dy in range(-3,4):
                q=(round(x)+dx,round(y)+dy); d=(q[0]-x)**2+(q[1]-y)**2
                if d<=6.2 and d<N.get(q,(99,0))[0]: N[q]=(d,i)
    S=R(t,set(N),BEY); des(t,[q for q in S if ((N[q][1]*.5+(q[0]-25)*.9)//5)%2==0],KIR); t.koy([q for q in S if not t.k[q] and (q[0]-1,q[1]) in S and t.k[q[0]-1,q[1]] and q[1]%10<6 and t.c[q] in BEY.r],K('ffffff'))
# ---- küpe
def elmasK(t): t.koy([(27,18)],CEL.r[3]); t.koy([(26,19),(27,19),(28,19)],K('d8fbff')); t.koy([(26,20),(27,20)],K('7ce4fc')); t.koy([(28,20),(27,21),(27,22)],K('2ca0d8')); t.koy([(26,19)],K('ffffff'))
def yildizK(t): t.koy([(27,18)],ALT.r[1]); t.koy([(27,19),(25,20),(26,20),(27,20),(28,20),(29,20),(26,21),(27,21),(28,21),(26,22),(28,22)],K('ffd828')); t.koy([(27,19),(26,20)],K('fff4b0')); t.koy([(29,20),(28,21),(28,22)],K('c88c14'))
def susK(t): t.koy([(27,18),(27,19)],K('f8c830')); R(t,{20:(26,28),21:(25,29),23:(25,29),24:(26,28)},KIR); t.koy([(26,21)],K('ffc0c0')); t.koy([(27,22),(28,22),(26,22)],K('f8c830'))
# ---- boyun
def zincir_(p,uc):
    def f(t):
        o=yol((17,27),(19,32))+yol((19,32),(21,35))+yol((23,35),(26,31))+yol((26,31),(28,26)); o=list(dict.fromkeys(o))
        t.koy([(x,y+1) for x,y in o],p.r[1]); t.koy(o,p.r[3]); t.koy(o[::2],p.r[5]); uc(t)
    return f
def madalyon(t): S=R(t,{35:(21,23),36:(20,24),39:(20,24),40:(21,23)},ALT); t.koy([(21,37)],ALT.r[5]); t.koy([(22,37),(22,38)],ALT.r[1])
def elmasU(t): R(t,{35:(20,24),36:(19,25),37:(19,25),38:(20,24),39:(21,23),40:(22,22)},BUZ); t.koy([(20,36),(21,36),(21,37)],K('ffffff')); t.koy([(23,37),(23,38),(22,38)],BUZ.r[1])
def papyon(t):
    for c in ((14,25),(20,28),(20,29),(14,33)),((29,25),(24,28),(24,29),(29,33)): S=R(t,cok(*c),KIR); t.ekle([q for q in S if q[1]<28],KIR,4)
    t.ekle([(19,29),(18,29),(17,30),(25,29),(26,29),(27,30)],KIR,1); R(t,{27:(20,24),30:(20,24)},KIR); t.koy([(21,28),(22,28)],KIR.r[5]); t.koy([(23,29),(23,28)],KIR.r[1])
def isikK(t):
    o=yol((16,27),(18,33))+yol((18,33),(21,36))+yol((21,36),(24,35))+yol((24,35),(28,26)); o=list(dict.fromkeys(o)); t.koy(o,YES.r[1]); t.koy(o[::3],YES.r[3])
    for (x,y),a,b,c in (((15,29),'ff4050','ffc0c0','a01828'),((17,33),'ffd428','fff8c8','c08c10'),((20,36),'38d868','c8ffd4','148038'),((24,36),'30b8ff','c8f0ff','1068b0'),((27,31),'ff60c8','ffd4f0','a82480')): t.koy([(x,y),(x+1,y)],K(a)); t.koy([(x,y+1)],K(b)); t.koy([(x+1,y+1),(x,y+2),(x+1,y+2)],K(a)); t.koy([(x+1,y+2)],K(c))
# ---- yüz
def sakal(t):
    S=R(t,ala({18:(14,29),20:(13,29),23:(12,29),26:(13,28),29:(14,27),32:(16,25),34:(18,23),35:(19,21)})|ala({11:(28,30),17:(27,30)}),BEY)
    t.ekle(cz((15,24,17,31),(20,24,20,33),(25,22,22,31),(28,20,26,27),(29,13,28,18)),BEY,1); t.ekle(cz((16,24,18,31),(21,24,21,33),(26,22,23,31),(24,23,24,26)),BEY,2); t.ekle(cz((14,22,15,27),(18,24,19,30),(23,23,22,29)),BEY,5)
    M=R(t,{18:(15,22),19:(13,24),20:(12,25),21:(12,16)}|{},BEY); t.ekle([(x,20) for x in range(13,25)],BEY,2); t.ekle([(16,19),(17,19),(20,19),(21,19)],BEY,5); t.koy([(18,21),(19,21),(20,21)],K('a03c48')); t.koy([(18,22),(19,22)],K('d87880'))
# ---- ayak
def bacak_a(t,e): B=ERK if e else KF; [t.boya(ala(B[k],None,84),ACIK) for k in ('solb','sagb')]
def terlik(t,e):
    bacak_a(t,e); p=PMB
    R(t,{98:(3,19),100:(3,17),101:(4,13)},BEY); R(t,{99:(26,36),101:(26,36),102:(27,35)},BEY)
    A_=ala({91:(9,17),92:(6,19),93:(4,20),94:(3,20),98:(3,20)})|{(8,90),(11,90),(14,90),(17,90),(2,95),(2,97),(21,94),(21,96),(5,92)}; B_=ala({91:(28,34),92:(27,35),93:(26,36),99:(26,36)})|{(28,90),(31,90),(34,90),(25,94),(25,97),(37,94),(37,97)}
    for S,l in ((A_,((7,94),(12,92),(16,94),(10,96),(5,97),(15,98))),(B_,((29,93),(33,94),(30,96),(35,97)))):   # yumuşak tüy kümeleri
        R(t,S,p); t.ekle(S,p,3)
        for x,y in l: t.ekle([(x-1,y),(x,y-1),(x+1,y-1),(x,y)],p,5); t.ekle([(x+2,y),(x+2,y+1),(x+1,y+2),(x,y+2),(x-1,y+1)],p,2)
def lastik_c(t,e):
    p=LAS
    for s in ({74:(9,19),80:(10,18),90:(10,18),91:(8,18),92:(6,18),93:(4,19),94:(3,19),98:(3,19)},{74:(24,35),80:(26,35),90:(27,35),93:(26,36),98:(26,36)}): R(t,s,p)
    t.ekle(cz((12,78,12,90),(8,93,5,95),(28,79,29,91),(29,95,29,97)),p,5); t.ekle(cz((13,78,13,90),(9,93,6,96),(29,79,30,91),(30,94,30,97)),p,4); t.ekle(cz((16,78,16,95),(17,78,17,96),(33,79,33,96),(34,80,34,96)),p,1); t.ekle(cz((13,91,16,92),(29,92,33,92)),p,1)
    for s in ({74:(9,19),77:(9,19)},{74:(24,35),77:(25,35)}): S=R(t,s,p); t.ekle(S,p,4); t.ekle([q for q in S if q[1]==76],p,2)
    for x in range(3,21):
        u=98-(x>9)-(x>15); a=101-(x>8)-(x>13)-(x>18)
        for y in range(u,a+1): t.boya({(x,y)},KRM); t.koy([(x,y)],KRM.r[4 if y==u else 1 if y==a else 3])
    for y in range(98,102):
        for x in range(26+(y==101),37-(y==101)): t.boya({(x,y)},KRM); t.koy([(x,y)],KRM.r[4 if y==98 else 1 if y==101 else 3])
def hiz(t,e):                                            # kırmızı koşu ayakkabısı, yanında şimşek (özgün)
    import altlar as AL
    y0=AL.Y; AL.Y=KIR; AL.spor_a(t,e); AL.Y=y0
    S={(13,92),(14,91),(15,90),(16,90),(12,93),(13,93),(14,93),(15,93),(14,94),(13,95),(12,96)}; t.koy(S,K('ffd428')); t.koy([(16,90),(15,90),(13,92)],K('fff4b0')); t.koy([(13,95),(12,96)],K('d89410'))
    t.koy([(x,100-(x>8)-(x>13)-(x>18)) for x in range(4,20)]+[(x,100) for x in range(27,36)],K('ffd428'))
def tuylu(t,e):
    B=ERK if e else KF; bacak_a(t,e); h=K('6b4423'); h2=K('9c6c3c')
    A_=ala({90:(10,18),92:(8,18),94:(6,18),96:(4,19),98:(3,19),100:(3,18),101:(4,12)}); C=ala({90:(28,34),93:(27,35),96:(26,36),100:(26,36),101:(27,35)}); R(t,A_,ACIK); R(t,C,ACIK)
    t.koy([(5,99),(5,100),(8,99),(8,100),(28,99),(28,100),(30,99),(30,100),(32,99),(32,100),(34,99),(34,100)],ACIK[1]); t.koy([(4,98),(7,98),(10,98),(29,98),(31,98),(33,98)],ACIK[3])
    for x,y in ((9,92),(12,91),(15,90),(8,95),(11,94),(14,93),(29,91),(32,91),(28,94),(31,94),(33,94)): t.koy([(x,y),(x+1,y-1),(x+2,y),(x+2,y+1)],h); t.koy([(x+1,y-1)],h2)
EL={'kilic':(kilic2,'yatay'),'telefon':(telefon,'yatay'),'gazete':(gazete,'yatay'),'kahve':(kahve,'yatay'),'pompa':(pompa_(KIR,AHS),'yatay'),'altinPompa':(pompa_(ALT,ALT),'yatay'),'mikrofon':(mikrofon,'yatay'),'sekerBaston':(baston,'dik')}
KUPE={'elmasKupe':elmasK,'yildizKupe':yildizK,'susKupe':susK}
BOYUN={'zincir':zincir_(ALT,madalyon),'elmasZincir':zincir_(CEL,elmasU),'papyon':papyon,'isikKolye':isikK}
AYAK={'terlik':terlik,'cizme':lastik_c,'hizAyakkabi':hiz,'tuyluAyak':tuylu}
