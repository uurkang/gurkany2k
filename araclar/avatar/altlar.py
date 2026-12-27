# Alt giyim ve ayakkabılar. A = 'alt' rengi, Y = 'ayak' rengi.
from ustler import *
A=SIY; Y=BT
def boy_a(k,alt): return ala(k,None,0,alt)
def paca(t,a,b,hip,p=A):
    a=a|{(x,y) for x,y in hip if y>=56 and x<=19}; t.boya(hip|a|b,p,parca=[hip|a|b,hip,{q for q in a if q not in hip},{q for q in b if q not in hip}])
    for y in range(57,max(y for x,y in b)+1):
        x=min(q[0] for q in b if q[1]==y)
        if (x-1,y) in a: t.koy([(x,y)],p[0])
    t.koy(cz((17,56,18,56),(19,57,20,58)),p[0]); t.ekle(cz((17,58,18,62)),p,1)
HIP={47:(12,28),50:(12,28),53:(12,29),55:(11,30),58:(11,31)}
def lastik(t,p=A):                                       # büzgülü bel lastiği
    S=R(t,{47:(12,28),51:(12,29)},p); t.ekle(S,p,2); t.ekle([(x,y) for x in range(13,29,2) for y in (48,49,50)],p,4); t.ekle([(x,48) for x in range(13,28)],p,3); t.ekle([(x,52) for x in range(12,30)],p,1)
def bel(t,p=A):                                          # düz bel bandı + düğme
    S=R(t,{47:(12,28),50:(12,28)},p); t.ekle(S,p,3); t.ekle([(x,48) for x in range(13,27)],p,4); t.ekle([(x,51) for x in range(12,30)],p,1)
def kemer(t,d,toka,delik,p=A,zimba=None):                # deri kemer: toka, dil, delikler, köprüler
    S=R(t,{47:(12,28),48:(12,28),51:(12,29)},d,duz=True); t.ekle([(x,48) for x in range(13,28)],d,4); t.ekle([(x,50) for x in range(13,29)],d,1); t.ekle([(27,49),(28,49),(28,50)],d,1)
    if zimba:
        for x in (13,24,26): t.koy([(x,49)],zimba[3]); t.koy([(x,50)],zimba[1])
    else: t.koy([(23,49),(25,49)],K(delik)); t.ekle(cz((14,49,16,49)),d,2)
    R(t,{46:(16,22),47:(16,22),51:(16,22)},toka,duz=True); t.koy(cz((18,48,20,48),(18,49,20,49),(18,50,20,50)),d.r[0]); t.koy([(17,48),(17,49),(21,48)],toka.r[5]); t.koy([(17,50),(21,49),(21,50)],toka[1]); t.koy([(19,49),(20,49),(21,49)],toka.r[4])
    for x in (15,23+(0 if not zimba else 2),28): t.koy([(x,47)],p.r[1]); t.koy([(x,48),(x,49)],p.r[4]); t.koy([(x,50)],p.r[2]); t.koy([(x,51)],p[0])
    t.ekle([(x,52) for x in range(12,30)],p,1)
def kot(t,e):
    paca(t,boy_a({56:(11,20),64:(10,20),90:(10,20)},89),boy_a({56:(18,31),60:(20,32),64:(22,32),68:(23,33),76:(24,35),90:(25,35)},89),ala(HIP)); E=lambda n,*c:t.ekle(cz(*c),A,n)
    E(1,(18,54,18,57),(14,54,12,57),(28,54,26,56),(26,56,23,56),(12,66,15,67),(13,69,17,68),(25,68,28,69),(26,71,31,70),(18,64,18,86),(33,74,33,86),(19,53,19,56)); E(2,(12,67,16,68),(25,69,30,70),(16,70,17,86),(31,72,32,86),(13,61,15,61))
    E(4,(13,58,13,66),(14,59,14,64),(15,60,15,63),(24,60,26,66),(26,61,27,65),(14,70,14,78),(28,73,29,81)); E(5,(14,60,14,62),(26,63,26,65),(14,72,14,75),(28,75,28,78))
    for x in range(9,37): k=(5,7,4,6,3,8,5,4,7,3)[x%10]; t.ekle([(x,y) for y in range(89-k,89)],A,2)
    dk=K('e0a850'); t.koy([(13,55),(13,57),(27,55),(25,57),(23,57)],dk); t.koy([(12,87),(14,87),(16,87),(18,87),(27,87),(29,87),(31,87),(33,87)],dk); kemer(t,DR,pal('4c5060 9094a4 dfe2ea ffffff'),'000000',zimba=pal('4c5060 9094a4 dfe2ea ffffff'))
def tayt(t,e):
    B=bdn(e); a=ala(B['solb'],None,56,89); b=ala(B['sagb'],None,56,89); paca(t,a,b,ala(HIP)); E=lambda n,*c:t.ekle(cz(*c),A,n)
    E(4,(13,58,13,66),(13,70,12,84),(24,60,26,67),(27,71,29,86)); E(5,(14,59,14,65),(13,73,13,82),(25,61,27,67),(28,73,30,85)); E(1,(17,62,17,68),(16,72,16,86),(30,62,30,68),(32,73,32,86),(14,69,17,69),(27,71,31,71)); S=R(t,{47:(12,28),52:(12,29)},A); t.ekle([(x,48) for x in range(13,27)]+[(x,49) for x in range(13,24)],A,4); t.ekle([(x,50) for x in range(12,30)],A,1); t.ekle([(x,51) for x in range(12,30)],A,3); t.ekle([(x,53) for x in range(12,30)],A,1)
def ip(t): t.koy([(18,49),(19,49),(20,49),(21,49),(18,50)],BEY.r[5]); t.koy(cz((18,51,17,55),(21,50,21,54)),BEY.r[4]); t.koy([(17,56),(21,55),(19,50),(20,50)],BEY.r[1])
def sort_(t,e):
    paca(t,boy_a({56:(11,20),70:(9,20)},69),boy_a({56:(18,31),60:(20,32),70:(22,34)},69),ala(HIP)); lastik(t); E=lambda n,*c:t.ekle(cz(*c),A,n)
    E(1,(14,54,12,57),(28,54,26,57),(16,60,15,66),(29,60,31,66),(24,62,24,67)); E(4,(13,58,12,66),(24,58,26,64)); E(5,(13,60,13,63)); t.ekle([(x,67) for x in range(9,35)],A,1); t.ekle([(x,68) for x in range(9,35)],A,3)
    ip(t)
def etek_g(t,e,k): S=R(t,k,A); return S
def etek(t,e):
    S=etek_g(t,e,{47:(12,28),52:(11,30),58:(9,32),66:(7,34)}); bel(t); E=lambda n,*c:t.ekle(cz(*c),A,n)
    E(1,(13,56,10,64),(27,55,30,64),(31,58,32,64)); E(4,(15,55,13,63),(23,55,24,63)); E(5,(15,57,14,61)); E(1,(19,53,18,65)); E(2,(20,53,19,65)); t.ekle([(x,64) for x in range(8,34)],A,1); t.ekle([(x,65) for x in range(8,34)],A,3)
    t.koy([(21,y) for y in (54,58,62)],BEY.r[4]); t.koy([(22,y+1) for y in (54,58,62)],A.r[1])
def pileli(t,e):                                         # kabarık pilili etek: belden açılır, yanlar kavisli iner, etek ucu pili pili
    import math
    W={47:(12,28),52:(11,30),53:(10,31),54:(8,33),55:(7,34),57:(6,35),60:(5,36),64:(5,36),65:(4,37),70:(4,37)}; D=ala(W); N=7; ar={}
    for x,y in D: a,b=ar.get(y,(99,-99)); ar[y]=(min(a,x),max(b,x))
    def pil(x,y): a,b=ar[y]; u=max(-1,min(1,(x-(a+b)/2)/((b-a)/2+.01))); q=(math.asin(u*.96)/math.pi+.5)*N; return u,int(q),q-int(q)
    def dip(x): u,k,f=pil(x,68); return 69-round(2.2*u*u)+(1 if .3<f<.85 else 0)
    S={(x,y) for x,y in D if y<=dip(x)}; R(t,S,A)
    for x,y in S:
        if y<53 or t.k.get((x,y)): continue
        u,k,f=pil(x,y); v=0 if f<.16 else 5 if f<.34 and y<63 else 4 if f<.56 else 3 if f<.8 else 2
        if u>.45: v-=1
        if y<55: v-=1
        t.ekle([(x,y)],A,max(0,min(5,v)))
    des(t,[(x,y) for x,y in S if y>52 and dip(x)-y in(3,4)],BEY); t.koy([(x,y) for x,y in S if y>55 and dip(x)-y in(3,4) and pil(x,y)[2]<.16 and not t.k.get((x,y))],BEY.r[1]); bel(t)
def uzunetek(t,e):
    S=R(t,{47:(12,28),52:(11,30),60:(10,32),74:(8,34),87:(6,37)},A); bel(t); E=lambda n,*c:t.ekle(cz(*c),A,n)
    E(1,(14,56,11,85),(19,54,18,85),(24,56,26,85),(29,56,33,85)); E(2,(15,56,12,85),(20,54,19,85),(25,56,27,85),(30,57,34,85)); E(4,(16,57,14,83),(22,57,23,83),(27,60,30,84)); E(5,(17,60,15,78),(22,60,22,76)); t.ekle([(x,83) for x in range(7,37)],A,1); t.ekle([(x,84) for x in range(7,37)],A,4)
def pantolon(t,e):                                       # kumaş pantolon: ütü izi, verev cep, fermuar dikişi, dikişli paça
    pant2(t,A,89); E=lambda n,*c:t.ekle(cz(*c),A,n)
    E(5,(14,58,14,64),(14,71,14,84),(26,61,27,66),(28,72,30,84)); E(1,(15,58,15,64),(15,72,15,84),(27,61,28,66),(29,72,31,84))
    E(0,(14,53,12,58),(27,53,25,58)); E(4,(15,53,13,58),(26,53,24,58)); E(1,(19,53,19,56),(18,56,18,57)); E(2,(20,53,20,55))
    E(1,(31,60,31,64),(33,76,33,86)); t.ekle([(x,86) for x in range(11,35)],A,1); t.ekle([(x,87) for x in range(11,35)],A,4)
    kemer(t,KAH,ALT,'3c2008')
def esofman(t,e):
    pant2(t,A,89,serit=True); E=lambda n,*c:t.ekle(cz(*c),A,n); E(0,(14,54,13,59),(27,54,26,58)); E(4,(15,54,14,59)); E(1,(15,72,16,84),(29,72,31,84)); lastik(t); ip(t)
# ---------- ayakkabılar
def taban(t,serit=False):                                # temiz beyaz lastik taban: burunda kalın, topuğa doğru yukarı kalkıp incelir
    for x in range(3,21):
        u=98-(x>9)-(x>15); a=101-(x>8)-(x>13)-(x>18)
        for y in range(u,a+1): t.boya({(x,y)},BEY); t.koy([(x,y)],BEY.r[5 if y==u and x<15 else 1 if y==a else 4 if x<15 else 3])
        if serit and x>3 and x<20: t.koy([(x,u+1)],Y.r[2])
    t.koy([(3,98),(3,101),(20,96)],BEY.r[2])
    for y in range(98,102):
        for x in range(26+(y==101),37-(y==101)): t.boya({(x,y)},BEY); t.koy([(x,y)],BEY.r[1 if y==101 else 3 if x>33 else 5 if y==98 else 4])
    if serit: t.koy([(x,99) for x in range(26,37)],Y.r[2])
def spor_a(t,e):                                         # alçak spor ayakkabı
    R(t,{87:(11,18),90:(10,19),91:(9,19),92:(8,19),93:(6,19),94:(5,19),95:(4,19),96:(3,19),98:(3,17)},Y); R(t,{87:(28,34),89:(28,34),91:(27,35),94:(27,35),95:(26,36),98:(26,36)},Y); E=lambda n,*c:t.ekle(cz(*c),Y,n)
    E(4,(6,95,9,94),(5,96,9,96)); E(5,(6,95,7,95)); E(1,(10,96,13,94),(13,94,14,91),(16,91,16,95)); E(2,(17,91,17,95)); E(4,(12,93,13,91)); t.ekle([(x,y) for x in(18,) for y in range(90,95)],Y,1)
    E(1,(28,95,34,95),(29,90,29,94),(34,91,34,94)); E(4,(28,96,31,96)); E(5,(29,96,30,96)); t.ekle([(x,y) for x in range(30,34) for y in(91,93)],Y,1)
    for x,y in ((12,89),(10,91),(8,93)): t.koy([(x,y),(x+1,y),(x+2,y)],BEY.r[5]); t.koy([(x+2,y),(x+1,y+1)],BEY.r[1])
    for y in (90,92,94): t.koy([(x,y) for x in range(30,34)],BEY.r[5]); t.koy([(30,y),(33,y)],BEY.r[1])
    taban(t)
def kanvas(t,e):                                         # bilekli kanvas ayakkabı: lastik burun, uzun bağcık, yuvarlak damla arma (özgün)
    R(t,{82:(10,18),86:(10,18),90:(10,19),91:(9,19),92:(8,19),93:(6,19),94:(5,19),95:(4,19),96:(3,19),98:(3,17)},Y); R(t,{82:(27,34),88:(27,34),92:(27,35),94:(27,35),95:(26,36),98:(26,36)},Y); E=lambda n,*c:t.ekle(cz(*c),Y,n)
    E(4,(14,84,14,86),(9,94,12,92)); E(1,(13,95,17,93),(11,96,12,95)); t.ekle([(x,83) for x in range(11,18)]+[(x,83) for x in range(28,34)],Y,4)
    t.koy([(18,y) for y in range(84,96)],BEY.r[3]); t.koy([(18,83)],BEY.r[5])
    for x,y in ((11,84),(11,86),(11,88),(10,90),(9,92)): t.koy([(x,y),(x+1,y)],BEY.r[5]); t.koy([(x+2,y+1)],BEY.r[1])
    t.ekle([(x,y) for x in range(29,33) for y in range(84,94)],Y,1)
    for y in (85,87,89,91,93): t.koy([(x,y) for x in range(29,33)],BEY.r[5])
    for y in (86,88,90,92): t.koy([(29+(y//2)%2,y),(32-(y//2)%2,y)],BEY.r[1])
    D=ala({86:(14,16),87:(13,17),89:(13,17),90:(14,16)}); t.koy(D,BEY.r[4]); t.koy([(13,89),(14,90),(15,90),(16,90),(17,89)],BEY.r[2]); t.koy([(15,87),(14,88),(15,88),(14,89),(15,89)],K('f8c830')); t.koy([(15,89)],K('d89410'))
    B=ala({94:(5,6),95:(4,7),96:(3,8),97:(3,8)}); t.boya(B,BEY); t.koy(B,BEY.r[4]); t.koy([(5,95),(6,95),(5,96)],BEY.r[5]); t.koy([(8,97),(8,96),(7,95),(6,94)],BEY.r[1])
    B=ala({95:(28,34),96:(27,35),97:(27,35)}); t.boya(B,BEY); t.koy(B,BEY.r[4]); t.koy([(29,96),(30,96),(31,96)],BEY.r[5]); t.koy([(x,95) for x in range(28,35)]+[(34,97),(35,97),(35,96)],BEY.r[2])
    taban(t,True)
def topuklu(t,e):                                        # sivri burun, ince topuk, bilekten bağlı, altın tokalı
    AY=lambda S,**k:R(t,S,Y,**k)
    def tek(dx,dy,burun,kisa):
        g=lambda S:{y+dy:(a+dx,b+dx) for y,(a,b) in S.items()}
        R(t,g({82:(12,17),89:(12,17),90:(11,17),91:(10,17),92:(9+kisa,17),94:(7+kisa,15),96:(7+kisa,11)}),TB); t.ekle(cz((13+dx,84+dy,13+dx,89+dy),(12+dx,91+dy,10+dx+kisa,93+dy)),TB,4); t.koy([(16+dx,90+dy),(15+dx,91+dy)],TB.r[2])
        # topuk çubuğu
        for y in range(95,101): t.koy([(17+dx,y+dy)],Y.r[3 if y<98 else 2]); t.koy([(18+dx,y+dy)],Y.r[0])
        t.koy([(16+dx,95+dy),(16+dx,96+dy)],Y.r[1]); t.koy([(17+dx,100+dy),(18+dx,100+dy)],K('1a1420'))
        # arka yüz + taban kavisi + sivri burun
        AY(g({90:(16,18),92:(15,18),94:(14,18),95:(13,17),96:(11,16)})); S=AY(g({95:(7+kisa,8+kisa),96:(6+kisa,9+kisa),97:(burun+3,13),98:(burun+1,12),99:(burun,10),100:(burun,7)}))
        t.ekle(g_(cz((13,96,15,95),(11,97,13,97)),dx,dy),Y,3); t.koy(g_([(13,96),(14,96),(12,97),(12,96)],dx,dy),Y.r[3]); t.ekle(g_(cz((burun+3,98,burun+6,98)),dx,dy),Y,5); t.ekle(g_(cz((burun+2,99,burun+6,99)),dx,dy),Y,4); t.ekle(g_(cz((9,99,11,98),(17,91,17,94)),dx,dy),Y,1)
        t.koy(g_([(16,92),(16,93)],dx,dy),Y.r[5]); t.koy(g_(cz((9+kisa,96,11+kisa,96)),dx,dy),TB[1])
        # bilek kayışı
        t.koy(g_(cz((12,87,17,87)),dx,dy),Y.r[3]); t.koy(g_(cz((12,88,17,88)),dx,dy),Y.r[1]); t.koy(g_([(13,87)],dx,dy),Y.r[5]); t.koy(g_([(15,87),(15,88)],dx,dy),K('f8d050')); t.koy(g_([(16,88)],dx,dy),K('a87010')); t.koy(g_([(17,89),(17,90)],dx,dy),Y.r[2])
    g_=lambda q,dx,dy:[(x+dx,y+dy) for x,y in q]
    tek(0,0,2,0); on_topuk(t)
def on_topuk(t):                                         # sağ tek karşıdan (öne) bakar: oval açıklık, sivri burun, arkada ince topuk
    for y in range(96,103): t.koy([(34,y)],Y.r[1]); t.koy([(35,y)],Y[0])
    t.koy([(34,102),(35,102)],K('1a1420'))
    R(t,{84:(28,33),90:(28,33),92:(28,34),96:(28,34)},TB); t.ekle(cz((29,85,29,95),(30,90,30,95)),TB,4); t.ekle(cz((32,91,32,95)),TB,2)
    S={(x,y) for x,y in ala({92:(28,34),95:(27,35),97:(27,34),98:(27,34),99:(28,33),100:(28,32),101:(29,31),102:(29,30)}) if (x,y) not in ala({92:(29,33),94:(29,33),95:(30,32),96:(30,32)})}; R(t,S,Y)
    t.ekle([(30,98),(29,98),(29,99),(29,100)],Y,5); t.ekle([(31,98),(30,99),(30,100)],Y,4); t.ekle([(33,97),(33,98),(32,99),(34,95),(34,96)],Y,1); t.koy([(30,97),(31,97),(32,97)],Y.r[3]); t.koy([(29,92),(33,92),(29,94),(30,96),(32,96)],TB[1])
    t.koy(cz((28,88,33,88)),Y.r[3]); t.koy(cz((28,89,33,89)),Y.r[1]); t.koy([(29,88)],Y.r[5]); t.koy([(31,88),(31,89)],K('f8d050')); t.koy([(32,89)],K('a87010'))
ALTLAR={'pantolon':pantolon,'esofman':esofman,'kot':kot,'tayt':tayt,'sort':sort_,'etek':etek,'pileli':pileli,'uzunetek':uzunetek}; AYAK_={'kanvas':kanvas,'spor':spor_a,'topuklu':topuklu}
CIPLAK={'sort','etek','pileli','uzunetek'}   # altında bacak teni çizilir
