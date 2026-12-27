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
def kahve(t):                                            # bardak avucun içinde dik durur, üstü elin üzerinden taşar; parmaklar önden sarar (kahve_el)
    R(t,{45:(22,31),52:(22,31),60:(23,30),63:(23,30),64:(24,29)},BEY); t.ekle([(x,y) for x in (23,24) for y in range(46,63)],BEY,5); t.ekle([(x,y) for x in (28,29) for y in range(46,55)],BEY,2)
    S=R(t,{50:(22,31),58:(23,30)},KAH); t.ekle([(x,y) for x in (23,24) for y in range(51,58)],KAH,5); t.ekle([(x,y) for x in (28,29) for y in range(51,58)],KAH,1)
    R(t,{42:(23,30),43:(21,32),45:(21,32)},GEC); t.ekle([(x,43) for x in range(23,29)],GEC,5); t.koy([(24,42),(25,42)],GEC.r[5])
    t.koy([(24,39),(24,38),(25,37),(25,36),(24,35)],K('f4f8ff')); t.koy([(28,40),(28,39),(29,38),(29,37)],K('d8e6f4'))
def kahve_el(t,p):
    S={(x,y) for y in range(54,61) for x in range(27+(y in(54,57,60)),31)}; t.koy(S,p.r[3]); t.koy([(x,y) for y in (56,59) for x in range(27,31)],p.r[1]); t.koy([(x,54) for x in range(28,31)],p[0]); t.koy([(x,60) for x in range(28,31)],p[0]); t.koy([(26,55),(26,56),(26,58),(26,59),(27,57)],p[0])
def pompa_(p,q_):                                        # dik tutulur: sap yumruktan aşağı iner, lastik tam altında ortalı (cx)
    cx=32
    def f(t):
        R(t,{46:(cx-1,cx+1),72:(cx-1,cx+1)},q_,duz=True); t.koy([(cx,y) for y in range(47,72)],q_.r[4]); R(t,{43:(cx-1,cx+1),46:(cx-1,cx+1)},q_)
        ton=lambda x,w: 4 if x<-.62*w else 5 if x<-.25*w else 4 if x<.1*w else 3 if x<.45*w else 2 if x<.75*w else 1
        def tas(y0,ws):
            S={(cx+i,y0+j):(i,w) for j,w in enumerate(ws) for i in range(-w,w+1)}; R(t,set(S),p); [t.ekle([q],p,ton(i,w)) for q,(i,w) in S.items()]
        tas(71,(3,5,6,7,7,7,7,7)); tas(69,(2,2,2)); tas(78,(8,8,8,7)); t.ekle([(cx+i,81) for i in range(-6,7)],p,1)
    return f
def mikrofon(t):
    R(t,cubuk((40,53),(23,61),3),GEC); t.ekle(yol((38,54),(25,60)),GEC,5); t.koy([(28,59)],K('ff3c50'))
    S=R(t,disk(20.5,62.5,3.4),CEL); t.ekle([(20,63),(22,61),(22,63),(23,62),(21,64),(23,64)],CEL,1); t.koy([(20,61),(21,61),(20,62)],K('ffffff')); R(t,{(24,60),(24,61),(25,62)},ALT)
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
# ışın kılıçları (4 sabit renk, 4 özgün kabza; film kılıçlarını kopyalama): diğer kılıçlar gibi kabza yumrukta, ışık uzun ve ince, öne ve aşağı uzanır
ISIN={'isinMavi':pal('10309c 1c5cf0 48a0ff c0e4ff'),'isinYesil':pal('0c6420 14b43c 48f068 d0ffd4'),'isinMor':pal('48108c 8c28e0 b85cff ecd0ff'),'isinKirmizi':pal('84080c e01420 ff4038 ffc8bc')}
FIL=pal('8c8068 c4b89c f0e8d4 ffffff'); BAK=pal('5c2c10 a05420 dc8840 ffc890')
def cbk(a,b,w):                                          # düz uçlu çubuk, ondalık koordinatla
    r=int(w)+2; dx,dy=b[0]-a[0],b[1]-a[1]; n=(dx*dx+dy*dy)**.5; dx/=n; dy/=n; o=set()
    for x in range(int(min(a[0],b[0]))-r,int(max(a[0],b[0]))+r+1):
        for y in range(int(min(a[1],b[1]))-r,int(max(a[1],b[1]))+r+1):
            u=(x-a[0])*dx+(y-a[1])*dy; v=abs((x-a[0])*dy-(y-a[1])*dx)
            if -.4<=u<=n+.4 and v<=w/2: o.add((x,y))
    return o
def isin_(ad):                                           # k: kabza boyunca uzaklık; 0-9 yumruğun altında, eksi = önde
    p=ISIN[ad]; h=lambda k:(28.5+.74*k,59.5-.67*k)
    def bol(t,k0,k1,w,q): return R(t,cbk(h(k0),h(k1),w),q)
    def cizgi(k0,k1,v): return {(round(h(k/2)[0]-.67*v),round(h(k/2)[1]-.74*v)) for k in range(int(k0*2),int(k1*2)+1)}
    def parlat(t,k0,k1,q,v=.9): t.ekle(cizgi(k0,k1,v),q,5)
    def halka(t,k,w,c): t.koy([q for q in cbk(h(k),h(k+.1),w)],c)
    def f(t):
        S=cbk(h(-43.5),h(-7),4.3)|{tuple(map(round,h(-44.3)))}; t.boya(S,p,duz=True); t.koy(S,p.r[2]); t.koy(S&cbk(h(-43),h(-7),2.7),p.r[4]); t.koy(S&cbk(h(-42.5),h(-7),1.5),K('ffffff'))
        if ad=='isinMavi':                                  # fırçalanmış çelik, oluklu siyah tutamak, geniş ağız
            bol(t,-6,19,5,CEL); parlat(t,-5,18,CEL); bol(t,-3,1,5,GEC); [halka(t,k,3,GEC.r[5]) for k in(-2,0)]; bol(t,-8,-6,6.2,CEL); bol(t,13,17,5,GEC); halka(t,15,3,GEC.r[5])
        elif ad=='isinYesil':                                # bakır halkalı ahşap kabza
            bol(t,-6,19,4.6,AHS); parlat(t,-5,18,AHS); [bol(t,k,k+1.6,6,BAK) for k in(-8,-3,17)]
        elif ad=='isinMor':                                  # fildişi kabza, altın bilezikler, yuvarlak topuz
            bol(t,-6,17,4.6,FIL); parlat(t,-5,16,FIL); bol(t,-8,-6,6,ALT); halka(t,-3,3.4,ALT.r[3]); halka(t,-1.5,3.4,ALT.r[3]); D=R(t,disk(*h(19),2.7),ALT); t.koy([tuple(map(round,h(19)))],p.r[3])
        else:                                                # kara kabza: ağızda öne uzanan iki pençe, arkada kızıl sivri uç
            bol(t,-6,17,5,GEC); parlat(t,-5,16,GEC); [halka(t,k,3,p.r[3]) for k in(-4,-1.5)]
            for v in(-1,1):
                g=lambda k,m:(h(k)[0]-.67*v*m,h(k)[1]-.74*v*m); R(t,cbk(g(-5,3),g(-11,3.6),2.2),GEC); t.koy([tuple(map(round,g(-8,3.3)))],GEC.r[5])
            u=h(16); w=h(23); R(t,cok((round(u[0]-2),round(u[1]-2)),(round(w[0]),round(w[1])),(round(u[0]+2),round(u[1]+2))),KIR)
    return f
# ---- küpe
def elmasK(t): t.koy([(27,18)],CEL.r[3]); t.koy([(26,19),(27,19),(28,19)],K('d8fbff')); t.koy([(26,20),(27,20)],K('7ce4fc')); t.koy([(28,20),(27,21),(27,22)],K('2ca0d8')); t.koy([(26,19)],K('ffffff'))
def yildizK(t): t.koy([(27,18)],ALT.r[1]); t.koy([(27,19),(25,20),(26,20),(27,20),(28,20),(29,20),(26,21),(27,21),(28,21),(26,22),(28,22)],K('ffd828')); t.koy([(27,19),(26,20)],K('fff4b0')); t.koy([(29,20),(28,21),(28,22)],K('c88c14'))
def susK(t): t.koy([(27,18),(27,19)],K('f8c830')); R(t,{20:(26,28),21:(25,29),23:(25,29),24:(26,28)},KIR); t.koy([(26,21)],K('ffc0c0')); t.koy([(27,22),(28,22),(26,22)],K('f8c830'))
# ---- boyun: karakter sola dönük, göğsün ortası solda (GX). Zincirin sol yanı kısa ve dik, sağ yanı uzun iner
GX=20
def yay(sol,sag,y1,y0=26,cx=GX):
    def yan(w): return list(dict.fromkeys((round(w*(1-(i/40)**1.7)),round(y0+(y1-y0)*(1-(1-i/40)**1.7))) for i in range(41)))
    A=[(cx-x,y) for x,y in yan(sol)]; return A+[(cx+x,y) for x,y in yan(sag) if (cx+x,y) not in A]
def kay_g(t,f,dx):                                       # ucu dx kadar yana kaydırır
    from kucuk import Kucuk
    f(Kucuk(t,1,1,0,0,dx,0))
def zincir_(p,uc):
    def f(t):
        o=yay(3,7,34); t.koy([(x,y+1) for x,y in o],p.r[1]); t.koy(o,p.r[3]); t.koy([q for q in o if (q[0]+q[1])%2==0],p.r[5]); kay_g(t,uc,GX-22)
    return f
def madalyon(t): t.koy([(22,35)],ALT.r[1]); S=R(t,{36:(21,23),37:(20,24),39:(20,24),40:(21,23)},ALT); t.ekle(S,ALT,3); t.koy([(21,37),(21,38),(22,37)],ALT.r[5]); t.koy([(23,39),(22,39)],ALT.r[1])
def elmasZ(t):                                           # ince gümüş zincir + kesme elmas
    o=yay(3,7,33); t.koy([(x,y+1) for x,y in o],K('4c5870')); t.koy(o,K('94a2bc')); t.koy([q for q in o if (q[0]+q[1])%3==0],K('e4ecf8'))
    r={'o':'1c6498','w':'ffffff','a':'d4f6ff','c':'8ce0fc','b':'40acE0'}
    for j,l in enumerate(('..ooooo..','.owaccbo.','owwaccbbo','.owaccbo.','..oacbo..','...obo...','....o....')):
        for i,h in enumerate(l): h!='.' and t.koy([(GX-4+i,34+j)],K(r[h]))
def kolyeK(t):                                           # ince altın zincir, ucunda pembe kalp
    o=yay(3,6,32); t.koy(o,ALT.r[3]); t.koy([q for q in o if q[1]%2],ALT.r[5]); kay_g(t,kalp,GX-22)
def kalp(t):
    k=K('8c0c54')
    t.koy([(20,33),(21,32),(23,32),(24,33),(19,34),(25,34),(19,35),(25,35),(20,36),(24,36),(21,37),(23,37),(22,38),(22,33)],k); t.koy([(20,34),(21,33),(21,34),(22,34),(23,33),(23,34),(24,34),(20,35),(21,35),(22,35),(23,35),(24,35),(21,36),(22,36),(23,36),(22,37)],K('ff2ca0')); t.koy([(20,34),(21,33)],K('ffc0e4')); t.koy([(24,35),(23,36),(22,37)],K('c4147c'))
def papyon(t): kay_g(t,papyon_,-1)                       # yakada, yöne göre 1 piksel solda; iki kanadı eş
def papyon_(t):
    p=KIR
    for s_ in (-1,1): S=R(t,{(22+s_*i,y) for i,(a,b) in {1:(28,30),2:(28,30),3:(27,31),4:(27,31),5:(26,32),6:(26,32)}.items() for y in range(a,b+1)},p); t.ekle(S,p,3); t.ekle([(22+s_*i,27+(i<4)) for i in (3,4,5)],p,5); t.ekle([(22+s_*i,31-(i<4)) for i in (3,4,5)],p,1); t.ekle([(22+s_*2,29),(22+s_*3,29)],p,1)
    R(t,{27:(21,23),31:(21,23)},p); t.koy([(22,28)],p.r[5]); t.koy([(22,29)],p.r[4]); t.koy([(22,30)],p.r[1])
def isikK(t):
    o=yay(4,8,35); t.koy(o,YES.r[1]); t.koy(o[::3],YES.r[3])
    for (x,y),a,b,c in (((14,28),'ff4050','ffc0c0','a01828'),((15,33),'ffd428','fff8c8','c08c10'),((19,36),'38d868','c8ffd4','148038'),((24,34),'30b8ff','c8f0ff','1068b0'),((27,29),'ff60c8','ffd4f0','a82480')): t.koy([(x,y),(x+1,y)],K(a)); t.koy([(x,y+1)],K(b)); t.koy([(x+1,y+1),(x,y+2),(x+1,y+2)],K(a)); t.koy([(x+1,y+2)],K(c))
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
EL={'kilic':(kilic2,'yatay'),'telefon':(telefon,'yatay'),'gazete':(gazete,'yatay'),'kahve':(kahve,'yatay'),'pompa':(pompa_(KIR,AHS),'dik'),'altinPompa':(pompa_(ALT,ALT),'dik'),'mikrofon':(mikrofon,'yatay'),'sekerBaston':(baston,'dik')}
KUPE={'elmasKupe':elmasK,'yildizKupe':yildizK,'susKupe':susK}
BOYUN={'zincir':zincir_(ALT,madalyon),'elmasZincir':elmasZ,'papyon':papyon,'isikKolye':isikK}
AYAK={'terlik':terlik,'cizme':lastik_c,'hizAyakkabi':hiz}
