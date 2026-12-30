# "Sokak" takımı (30 Aralık 2026): horoz maskesi, motorcu kaskı, kolej ceketi, kot yelek, sopalar, eldiven/sargı, alet kemeri.
# Gürkan'ın iki referans görselindeki parçaların özgün yorumu: bilinen karakterlerin rengi, harfi ve deseni kopyalanmadı.
from kostumler import *
from kucuk import Kucuk
TUY=pal('74706f aeaaa8 e0ddd8 f1eee9'); IBK=kp('6c0c14 a81c24 dc3038 fc7c78','4c0810'); GAG=pal('8c5000 d08810 fcc030 fff0a0')
KSK=pal('8c7c5c c8b890 f4e8cc ffffff'); TRN=kp('742804 b84c10 f07c24 ffb868','541c04'); CAMK=kp('04060c 10141f 1c2432 44546c','020408')
KOL=kp('08281c 104430 1c6448 3c9470','051c14'); KRM2=kp('0a0a12 1a1a24 30303e 5a5a70','05050c'); HRD=pal('8c5c08 cc9018 f8c43c fff0a8')
PKT=pal('9c2c5c d0508c f880b0 ffb8d4'); SDR=kp('0a0a12 1c1c28 343446 6c6c88','05050c'); ELD=kp('1a1a26 3a3a4e 5e5e78 a0a0bc','12121c'); SRG=pal('8c8068 c4b89c f0e8d8 ffffff'); TAB_=kp('4c1c08 8c3c10 c4642c ec9c5c','341004')
SOP=pal('6c3c14 a86c30 dca45c fcd89c')
# ---- horoz maskesi: beyaz tüy, kırmızı ibik/yüz/sakal, simsiyah gözler. Karakter gibi HAFİF SOLA döner (yandan değil): iki göz de görünür, gaga öne bakar
def horoz(t):
    p=TUY
    for m,y0,h in ((32,-6,9),(27.5,-12,13),(22.5,-15,16),(17.5,-11,13),(13.5,-5,9)):                           # ibik: arkadan öne beş sivri dilim, araları açık
        S=R(t,{(x,y) for y in range(y0,y0+h) for x in range(8,38) if abs(x-m)<=min(3.1,.9+(y-y0)*.42)},IBK); t.ekle(S,IBK,3); t.ekle([(x,y) for x,y in S if x<m-.6 and y>y0+2],IBK,5); t.ekle([(x,y) for x,y in S if x>m+1.2],IBK,1)
    S=elips(21.5,8.5,11.5,11.5)|cok((11,12),(32,12),(35,20),(37,28),(8,28),(10,19)); S|={(x,28+j) for x in range(8,38) for j in range(1,2+(0,2,3,2,0)[x%5])}; R(t,S,p)
    for x,y,b,k in ((12,20,8,-1),(16,24,6,-1),(24,23,7,1),(28,19,10,1),(32,17,11,2),(33,10,5,1),(30,12,5,1)): t.ekle(yol((x,y),(x+k,y+b)),p,1); t.ekle(yol((x+1,y),(x+k+1,y+b)),p,2)
    t.koy([q for l in (((14,25),(13,28)),((21,26),(22,29)),((30,23),(32,28)),((34,24),(36,28)),((27,27),(28,29))) for q in yol(*l) if q in S and not t.k.get(q)],K('bdb2a2'))     # hafif kir: tüy uçlarında
    F=R(t,elips(13,9,3.4,4.8),IBK); t.ekle(F,IBK,3); F=R(t,elips(24.4,9,4.8,5.4),IBK); t.ekle(F,IBK,3); t.ekle(cz((21,13,27,13)),IBK,1); t.ekle(cz((22,5,26,5)),IBK,5)   # göz çevresi kırmızı deri
    for a,b,y1 in ((11,15,26),(17,22,28)):                                                                    # sakal: iki damla
        m=(a+b)/2; S=R(t,{(x,y) for y in range(15,y1+1) for x in range(a,b+1) if abs(x-m)<=(b-a)/2*min(1,.55+(y-15)*.06) and (y<y1-2 or (x-m)**2+(y-y1+2)**2<=((b-a)/2)**2+.4)},IBK); t.ekle(S,IBK,3); t.ekle(yol((a+1,18),(a+1,y1-3)),IBK,5); t.ekle(yol((b-1,18),(b-1,y1-2)),IBK,1)
    A=R(t,cok((12,14),(21,14),(18,19),(14,20)),GAG); t.ekle(A,GAG,1)                                           # alt gaga
    G=R(t,cok((15,6),(18,6),(22,13),(19,16),(14,19),(12,17),(11,12)),GAG); t.ekle(yol((15,8),(13,16)),GAG,5); t.ekle(yol((16,8),(14,16)),GAG,4); t.ekle(yol((20,11),(17,16)),GAG,1); t.koy([(13,11),(19,11)],GAG[0])
    t.koy(ala({6:(12,13),7:(11,13),9:(11,13),10:(12,13)}),K('08060c')); t.koy(ala({6:(24,26),7:(23,27),9:(23,27),10:(24,26)}),K('08060c'))
# ---- motorcu kaskı: DESENSİZ, rengi avatar.kaskRenk; tentürdiyot lekeli. Küçültülmeden, gerçek pikselle çizilir ki kenarı pürüzsüz dönsün
def kask(t):
    p=KSK; S=R(t,ala({-5:(20,25),-4:(17,28),-3:(15,30),-2:(14,31),-1:(13,32),0:(12,33),2:(11,34),5:(10,35),13:(10,35),16:(10,34),18:(11,33),20:(12,32),21:(13,31),22:(14,30),23:(16,28)}),p,duz=True); I={q for q in S if not t.k[q]}
    E=lambda f,n:t.ekle([q for q in I if f(*q)],p,n); r=lambda x,y,cx,cy,a,b:((x-cx)/a)**2+((y-cy)/b)**2
    E(lambda x,y:r(x,y,19,7,12.5,14)>1,2); E(lambda x,y:r(x,y,17.5,6,14.5,15.5)>1,1); E(lambda x,y:r(x,y,18,0,5.5,4)<1 and y<4,4); E(lambda x,y:r(x,y,17,-.5,2.8,1.9)<1,5)
    V_={(x,y) for x in range(9,30) for y in range(2,18) if abs((x-18.6)/10)**2.5+abs((y-9.3-.5*(1-((x-17)/9)**2))/4.9)**2.5<=1 and x>=10}
    t.ekle([(x,y-1) for x,y in V_ if (x,y-1) not in V_ and (x,y-1) in I],p,1); t.ekle([(x,y+1) for x,y in V_ if (x,y+1) not in V_ and (x,y+1) in I],p,5)      # vizör yuvası: üstte gölge, altta ışık
    R(t,V_,SDR,duz=True); C={q for q in V_ if not t.k[q]}
    for q in C: t.koy([q],CAMK.r[4] if q[1]<7 else CAMK.r[2] if q[1]<11 else CAMK.r[1])
    t.koy([q for q in yol((15,6),(13,11)) if q in C],K('8ca4c4')); t.koy([q for q in yol((16,6),(14,11)) if q in C],K('5c7494')); t.koy([(15,6)],K('e4f0ff')); t.koy([q for q in yol((24,6),(23,9)) if q in C],K('445a78'))
    t.koy([(30,8),(31,8),(29,9),(32,9),(29,10),(32,10),(30,11),(31,11)],p.r[1]); t.koy([(30,9),(31,9),(30,10),(31,10)],p.r[4])                               # vizör menteşesi
    t.koy([(15,18),(16,18),(18,18),(19,18),(15,19),(16,19),(18,19),(19,19)],p.r[0]); t.ekle([(x,20) for x in (15,16,18,19)],p,5)                         # çene hava kanalı
    t.koy([(x,22) for x in range(15,30)],p.r[1])
    for (x,y),l in (((24,-3),('.aa.','abba','.aba','..a.')),((30,3),('a.','ba','a.','a.')),((26,17),('.a.','aba','.aa')),((12,16),('a','b')),((21,-1),('a',)),((28,0),('a',)),((24,20),('a',))):
        for i_,r_ in enumerate(l):
            for k,c in enumerate(r_):
                q=(x+k,y+i_)
                if c!='.' and q in I: t.koy([q],K('b4602c' if c=='a' else '8c4018'))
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
        for j,c in enumerate(l): c!='.' and t.koy([(24+e+j,33+i)],HRD.r[4] if c=='h' else p.r[0])
    t.koy([(x+e,y) for x in (25,26) for y in (34,35)],p.r[1])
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
def sopa_(p,sap,metal):                                   # tek düz eksen: sap yumrukta ince, uca doğru azar azar ve eşit kalınlaşır (şişkinlik yok)
    A,B_=(41,53.4),(2,73.4); n=((B_[0]-A[0])**2+(B_[1]-A[1])**2)**.5; dx,dy=(B_[0]-A[0])/n,(B_[1]-A[1])/n
    def f(t):
        N={}
        for x in range(-5,46):
            for y in range(45,84):
                u=(x-A[0])*dx+(y-A[1])*dy; v=(x-A[0])*-dy+(y-A[1])*dx; w=1.5+1.75*max(0,min(1,(u-12)/(n-14)))
                if 0<=u<=n and abs(v)<=w and not(u>n-1.6 and abs(v)>w-.9): N[x,y]=(u,v,w)
        S=R(t,set(N),p,duz=True); t.ekle([q for q in S if N[q][1]/N[q][2]>.15],p,4); t.ekle([q for q in S if N[q][1]/N[q][2]>.45],p,5); t.ekle([q for q in S if N[q][1]/N[q][2]<-.3],p,1)
        G=R(t,{q for q in N if 1<N[q][0]<17},sap,duz=True); t.ekle([q for q in G if int(N[q][0])%4==0],sap,1)
        R(t,disk(41,53.5,2),p); t.koy([(40,53)],p.r[5])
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
SAPS={'horozMaske':horoz,'motorKask':lambda t:kask(Kucuk(t,1,1,0,0,0,2))}
KOSS={'kolejCeket':dict(uzak=kol_u2,govde=kol_g,yakin=kol_y2),'kotYelek':dict(uzak=yel_u,govde=yel_g,yakin=yel_y)}
