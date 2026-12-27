# Mağaza şapkaları. Kafa: x12-31, tepe y~1, alın y~9. Yüz sola bakar. KES değerleri avatar-yeni.js'te.
from esyalar import *
import math
from kucuk import yerles
LAC=kp('081848 143080 2450b8 5c88e8','061038'); HAS=pal('8c6014 c49434 ecc85c fce89c'); CIM=kp('0c3814 1c6024 34903c 70c468','08280e'); TWD=kp('3c2814 64482c 90704a b89870','2c1c0c'); HAK=kp('343c18 54602c 7c8a48 a4b068','262c10'); GRB=kp('1c2438 34405c 586a90 8c9cc0','141a2c'); PMZ=kp('700c50 b81480 ff2cb0 ff94d8','500838')
def elips(cx,cy,rx,ry): return {(x,y) for x in range(int(cx-rx)-1,int(cx+rx)+2) for y in range(int(cy-ry)-1,int(cy+ry)+2) if ((x-cx)/rx)**2+((y-cy)/ry)**2<=1.02}
def sarik(t):
    p=MAV2; S=R(t,{-7:(20,26),-6:(17,29),-4:(14,32),-1:(12,34),3:(10,34),7:(10,34),9:(12,32)},p)
    for i,(a,b,c) in enumerate((((10,6),(20,1),(33,-2)),((10,8),(22,5),(34,3)),((13,8),(24,9),(34,7)),((13,-1),(20,-5),(29,-5)))):
        o=[(round((1-u)**2*a[0]+2*u*(1-u)*b[0]+u*u*c[0]),round((1-u)**2*a[1]+2*u*(1-u)*b[1]+u*u*c[1])) for u in [k/30 for k in range(31)]]; t.ekle(o,p,1); t.ekle([(x,y+1) for x,y in o],p,4); t.ekle([(x,y+2) for x,y in o[:18]],p,5)
    S=R(t,{-10:(21,24),-9:(20,26),-6:(20,26),-5:(21,25)},p); t.ekle(yol((22,-9),(21,-6)),p,5); t.ekle(yol((24,-9),(24,-6)),p,1)
MAV2=pal('2c6c98 58b0dc 9cdcfc d8f4ff')
def bone(t):                                             # siyah kep, siperi oval
    p=GEC; S=R(t,{-3:(19,26),-2:(16,29),0:(14,31),3:(13,32),7:(12,32),8:(14,31)},p); t.ekle(cz((18,-1,15,5),(19,-1,16,5)),p,5); t.ekle(cz((24,-2,25,6),(29,0,31,6)),p,0); t.ekle(cz((25,-2,26,6)),p,4); R(t,{-4:(21,24),-3:(21,24)},p)
    S=R(t,{(x,y) for x,y in elips(11.5,8.5,9,2.9) if x<=20},p); t.ekle(S,p,3); t.ekle(cz((4,8,13,6),(5,8,14,7)),p,5); t.koy([(x,10+(8<x<15)-(x<6)) for x in range(5,19,2)],K('8c8ca4'))
def alt_y(x,cy=6,cx=22,rx=10,ry=2.6): u=max(-1,min(1,(x-cx)/rx)); return cy+round(ry*(1-u*u)**.5)
def siper(t,p,cx=21.5,cy=6,rx=16,ry=4.6,kiv=0):          # hafif yukarıdan görünen oval siperlik; kiv: yanların kalkıklığı
    S=set(); U={}
    for x in range(int(cx-rx),int(cx+rx)+2):
        u=(x-cx)/rx
        if abs(u)>1: continue
        h=ry*(1-u*u)**.5; k=round(kiv*abs(u)**3); a,b=round(cy-h)-k,round(cy+h)-k; b=max(b,a+1); U[x]=(a,b); S|={(x,y) for y in range(a,b+1)}
    S|={(x,b+1) for x,(a,b) in U.items()}; R(t,S,p); t.ekle(S,p,3)
    for x,(a,b) in U.items():
        t.ekle([(x,b)],p,1); t.ekle([(x,b-1)],p,5 if x<cx+2 else 4)
        if x<cx-4: t.ekle([(x,b-2)],p,4)
        if x>cx+6: t.ekle([(x,y) for y in range(a,b-1)],p,2)
    return S
def govde_sap(t,p,k,cy=6,rx=10,cx=22,ry=2.6):            # şapkanın tepesi: altı kafaya oval oturur
    S={q for q in ala(k) if q[1]<=cy}|{(x,y) for x in range(int(cx-rx),int(cx+rx)+1) for y in range(cy-1,alt_y(x,cy,cx,rx,ry)+1)}; R(t,S,p); return S
def serit_sap(t,p,kal=3,cy=6,rx=10,cx=22,ry=2.6):
    S={(x,alt_y(x,cy,cx,rx,ry)-j) for x in range(int(cx-rx),int(cx+rx)+1) for j in range(kal+1)}; R(t,S,p); t.ekle([(x,alt_y(x,cy,cx,rx,ry)-kal+1) for x in range(int(cx-rx)+1,cx+2)],p,5); return S
def kovboy(t):
    p=AHS; siper(t,p,21.5,6,16.5,4.4,4); S=govde_sap(t,p,{-6:(16,21),-5:(15,29),-4:(14,30),0:(13,31),6:(12,32)}); R(t,{-6:(24,28),-5:(23,29),-4:(22,30)},p)
    t.ekle(cz((22,-4,22,-1),(21,-5,21,-3),(23,-3,24,0)),p,1); t.ekle(cz((17,-5,15,2),(18,-5,16,1)),p,5); t.ekle(cz((28,-3,30,2),(29,-3,31,3)),p,1); serit_sap(t,DRI,3); t.koy([(x,alt_y(x)-2) for x in range(17,31,4)],ALT.r[4]); t.koy([(x,alt_y(x)-1) for x in range(17,31,4)],ALT.r[1])
def silindir(t):
    p=GEC; siper(t,p,21.5,7,14.5,4.2,2); S=govde_sap(t,p,{-6:(13,31),-2:(13,31),7:(12,32)},7); t.ekle(cz((15,-4,15,4),(16,-4,16,4)),p,5); t.ekle(cz((17,-4,17,4)),p,4); t.ekle(cz((29,-4,29,5),(30,-4,30,5)),p,0)
    T_=elips(22,-6,9.4,2.3); R(t,T_,p); t.ekle(T_,p,4); t.ekle([q for q in T_ if q[0]<20 and q[1]<-5],p,5); serit_sap(t,KIR,3,7)
def asci(t):
    p=BEY; S=elips(15,-4,6,5)|elips(29,-4,6.5,5)|elips(22,-8,7,5)|ala({-4:(12,32),3:(13,31)}); R(t,S,p); t.ekle(cz((16,-2,17,2),(20,-3,20,2),(24,-3,24,2),(28,-2,27,2)),p,1); t.ekle(cz((17,-1,18,2),(21,-2,21,2),(25,-2,25,2)),p,2); t.ekle(cz((20,-9,17,-7),(26,-7,28,-5),(11,-3,13,1)),p,2)
    S=R(t,{2:(12,32),3:(12,32),9:(12,32)},p); t.ekle([(x,3) for x in range(13,32)],p,5); t.ekle([(x,8) for x in range(13,32)],p,1); t.ekle([(x,y) for x in range(14,32,4) for y in range(4,8)],p,2)
def ruloS(t):
    p=BEY; R(t,{4:(28,33),17:(28,33),18:(29,32)},p); t.koy([(x,11) for x in range(29,33,2)],p.r[1]); t.ekle([(32,y) for y in range(5,17)],p,1)
    S=elips(22,5,11,3.4)|ala({-10:(11,33),5:(11,33)}); R(t,S,p); t.ekle([(x,y) for x in (13,14) for y in range(-7,6)],p,5); t.ekle([(x,y) for x in range(28,33) for y in range(-7,8)],p,2); t.ekle([(x,y) for x in (31,32) for y in range(-7,8)],p,1); t.koy([(x,0+round(1.6*(1-((x-22)/11)**2))) for x in range(13,32,2)],p.r[1])
    S=elips(22,-10,11,3.6); R(t,S,p); t.ekle(S,p,4); t.ekle(elips(22,-10,7.5,2.4)-elips(22,-10,6,1.8),p,2); R(t,elips(22,-10,4.5,1.8),KAR); t.koy(elips(22,-10,3,.9),K('3a2410'))
def tesisat(t):                                          # kabarık, düz kırmızı işçi kepi (amblem YOK)
    p=KIR; S=R(t,{-5:(20,28),-4:(16,31),-3:(14,33),-1:(12,34),3:(12,34),5:(13,33),6:(13,32)},p)
    t.ekle(cz((18,-3,14,2),(19,-3,15,2),(17,-2,14,1)),p,5); t.ekle(cz((20,-3,17,2)),p,4); t.ekle(cz((26,-4,28,3),(30,-2,32,3),(31,-2,33,2)),p,1); t.ekle(cz((27,-4,29,3)),p,2); t.ekle([(x,4) for x in range(13,34)],p,1)
    S={(x,y) for x in range(12,33) for y in range(5,alt_y(x,7,22,10,1.6)+1)}; R(t,S,p); t.ekle(S,p,2); t.ekle([(x,6) for x in range(13,24)],p,4)
    S={(x,y) for x,y in elips(12.5,9,8.5,2.9) if x<=20}; R(t,S,p); t.ekle(S,p,3); t.ekle(cz((6,8,14,7),(5,9,13,8)),p,5); t.ekle([(x,11) for x in range(6,19)],p,1)
    t.ekle(cz((23,-4,22,3)),p,2); R(t,{-6:(22,25),-5:(22,25)},p)
def kahraman(t):                                         # tüylü avcı şapkası (özgün)
    p=CIM; R(t,{-4:(24,28),-3:(20,30),-1:(16,31),2:(13,32),6:(12,32),8:(13,31)},p); t.ekle(cz((21,-2,15,4),(22,-2,16,4)),p,5); t.ekle(cz((26,-3,29,4),(28,-2,31,4)),p,1)
    S={(x,y) for x in range(3,36) for y in range(-4,14) if (6.5-(x-3)*.02)-(0 if x>12 else (x-3)*.12)<=y+ (max(0,x-29)*.9) <= 8+(x-3)*.12-(max(0,x-13)*.06)+1.2}; R(t,S,p); u={}
    for x,y in S: u[x]=min(u.get(x,99),y)
    t.ekle([(x,u[x]+1) for x in u if x<26],p,5); t.ekle([(x,u[x]+2) for x in u if x<18],p,4)
    R(t,cok((26,5),(28,-2),(34,-9),(36,-8),(34,-2),(29,6)),KIR); t.ekle(cz((28,4,35,-7)),KIR,5); t.ekle(cz((30,3,34,-2)),KIR,1); t.koy([(31,-2),(33,1)],KIR[0])
def sogan(t):                                            # soğan gibi yuvarlak çelik kask, tepede yeşil filiz (özgün)
    p=CEL; R(t,cok((21,-6),(15,-15),(18,-17),(24,-9)),YES); R(t,cok((23,-7),(30,-15),(33,-12),(26,-5)),YES); R(t,cok((21,-7),(22,-19),(26,-18),(25,-7)),YES); t.ekle(cz((23,-15,23,-9),(18,-14,21,-9)),YES,5)
    S=ala({-8:(20,25),-6:(17,28),-4:(13,31),0:(10,34),6:(8,36),12:(8,36),17:(10,34),21:(13,31),23:(15,29)}); R(t,S,p)
    t.ekle(cz((20,-6,12,6),(12,6,13,18)),p,5); t.ekle(cz((21,-6,14,6),(14,6,15,18)),p,4); t.ekle(cz((24,-6,29,6),(29,6,28,20)),p,1); t.ekle(cz((25,-6,30,6),(30,6,29,20)),p,4); t.ekle(cz((22,-6,19,6)),p,1)
    R(t,{10:(8,26),11:(8,28),18:(9,27),20:(11,24)},p); t.ekle([(x,11) for x in range(10,27)],p,5); t.koy(cz((10,13,25,13)),K('0c0e18')); t.koy(cz((10,14,25,14)),K('1c2030')); t.koy([(x,y) for x in (12,15,18,21) for y in (16,17,18)],p.r[0]); t.koy([(31,14),(31,8),(30,19)],p.r[5]); R(t,disk(28,14,1.6),p)
def kare(t):                                             # karton kutu kafa, keçeli kalemle çizilmiş yüz (özgün)
    p=KAR2; R(t,cok((28,-3),(35,-6),(35,19),(28,22)),p); t.ekle([(x,y) for x in range(28,36) for y in range(-6,23)],p,1); R(t,cok((8,-3),(15,-6),(35,-6),(28,-3)),p); t.ekle([(x,y) for x in range(8,36) for y in(-5,-4)],p,5); S=R(t,{-3:(8,28),22:(8,28)},p); t.ekle(S,p,3); t.ekle([(x,y) for x in range(9,28) for y in (-2,)],p,5); t.ekle([(x,21) for x in range(9,28)],p,2)
    t.koy([(x,y) for x in range(16,20) for y in range(-2,3)],K('e4c890')); t.koy([(x,-4) for x in range(19,24)],K('e4c890')); k=K('241c1c')
    for x in (12,21): t.koy([(x+i,y) for i in range(3) for y in range(7,11)],k); t.koy([(x,7)],K('ffffff'))
    t.koy(cz((12,14,12,15),(13,16,22,16),(23,14,23,15)),k); t.koy([(10,13),(11,13),(25,13),(26,13)],K('e88070')); t.koy(cz((31,4,33,3),(31,6,33,5)),p.r[0])
KAR2=pal('6c4820 a47840 cca064 e8c890')
def uzay_(t):
    p=BEY; S=elips(22,8.5,14,13.5); R(t,S,p); t.ekle(cz((14,-2,11,4),(15,-3,12,3),(16,-3,13,1)),p,5); t.ekle([q for q in S if (q[0]-20)**2+(q[1]-6)**2>165],p,1)
    V_=elips(18,9,10,7.6); R(t,V_,GSA); C=elips(18,9,8.4,6.1); t.koy(C,K('2468b8')); t.koy([q for q in C if q[1]<8],K('3c90dc')); t.koy([q for q in C if q[1]<5],K('70c4f8')); t.koy(cz((12,6,14,4),(13,6,15,4),(12,8,12,9)),K('ffffff')); t.koy([(22,12),(23,11),(24,10)],K('70c4f8'))
    R(t,{20:(13,32),21:(12,33),23:(12,33),24:(14,31)},GSA); t.ekle([(x,21) for x in range(14,26)],GSA,5); R(t,disk(32,9,2.6),KIR); t.koy([(31,8)],KIR.r[5]); R(t,{-9:(31,32),-3:(31,32)},GSA); R(t,disk(31.5,-10,1.6),KIR)
def ninja(t):
    p=LAC; R(t,cok((31,8),(36,10),(41,17),(38,18),(33,12)),p); R(t,cok((31,9),(34,14),(35,23),(32,22),(30,12)),p); t.ekle(cz((33,10,38,16),(32,13,33,20)),p,4)
    R(t,{4:(16,28),5:(13,31),6:(11,33),10:(11,33),11:(13,31)},p); t.ekle([(x,6) for x in range(12,32)],p,4); t.ekle([(x,10) for x in range(12,32)],p,1); R(t,disk(32,8,2),p)
    S=R(t,{5:(13,25),10:(13,25)},CEL); t.ekle(S,CEL,3); t.ekle([(x,6) for x in range(14,25)],CEL,5); t.ekle([(x,9) for x in range(14,25)],CEL,1); t.koy([(14,7),(14,8),(24,7),(24,8)],CEL[0]); t.koy([(18,7),(19,7),(20,7),(18,8),(19,8),(20,8)],CEL.r[1]); t.koy([(19,7)],CEL[0])
def orgu_s(t,S,p):
    t.ekle([(x,y) for x,y in S if (x+2*y)%6==0],p,2); t.ekle([(x,y) for x,y in S if (x-2*y)%6==0],p,4)
def hasir(t):
    p=HAS; S=siper(t,p,21.5,6,17,4.8,0); t.koy([q for q in S if not t.k[q] and (q[0]+2*q[1])%5==0 and q[1]>5],p.r[2]); S=govde_sap(t,p,{-5:(17,27),-4:(15,29),-2:(13,31),6:(12,32)}); orgu_s(t,S,p); serit_sap(t,LAC,3)
def buyucu(t):
    p=GRB; siper(t,p,21.5,6,17.5,4.8,2); govde_sap(t,p,{-15:(32,34),-14:(29,35),-12:(26,34),-10:(23,31),-6:(19,30),-2:(16,31),2:(14,32),6:(12,32)}); t.ekle(cz((28,-11,22,-6),(22,-6,16,3)),p,5); t.ekle(cz((29,-11,23,-6),(23,-6,17,3)),p,4); t.ekle(cz((30,-10,28,-5),(28,-5,30,3),(24,-8,28,-6),(20,-3,26,-1)),p,1)
    serit_sap(t,MOR,3); R(t,{4:(17,21),8:(17,21)},ALT); t.koy([(18,6),(19,6),(20,6)],GRB.r[0]); t.koy([(18,5)],ALT.r[5])
    for x,y in ((21,-2),(27,-9)): t.koy([(x,y-1),(x-1,y),(x,y),(x+1,y),(x,y+1)],K('ffe060')); t.koy([(x,y)],K('ffffff'))
def dedektif(t):                                         # ekose kasket: önde ve ensede küçük siper, kulaklıklar yukarı bağlı
    p=TWD
    def ekose(S): t.ekle([(x,y) for x,y in S if (x+1)%5==0 or y%4==0],p,1); t.ekle([(x,y) for x,y in S if (x+1)%5 in(2,3) and y%4==2 and x<25],p,5)
    S=R(t,cok((29,6),(33,7),(37,11),(35,13),(29,10)),p); t.ekle(S,p,2)
    S=govde_sap(t,p,{-4:(19,26),-3:(17,28),-1:(14,30),2:(13,31),8:(12,32)},8,ry=1.4); ekose(S)
    S=R(t,cok((22,-3),(28,0),(32,4),(32,9),(25,9),(20,2)),p); t.ekle(S,p,4); ekose(S); t.ekle(yol((23,-1),(26,8)),p,1)
    S=R(t,{(x,y) for x,y in elips(12.5,10,6.5,2.6) if x<=19},p); t.ekle(S,p,4); t.ekle(cz((8,9,14,8)),p,5); t.ekle([(x,12) for x in range(8,18)],p,1)
    R(t,cok((19,-6),(22,-4),(19,-3)),KIR); R(t,cok((26,-6),(23,-4),(26,-3)),KIR); t.koy([(22,-5),(23,-5),(22,-4),(23,-4)],KIR.r[2])
def balikci(t):
    p=HAK; S=R(t,{-4:(17,28),-3:(15,30),0:(13,31),4:(12,33)},p); t.ekle(cz((17,-2,15,3),(18,-2,16,3)),p,4); t.ekle(cz((26,-3,28,3)),p,1); t.koy([(x,-2) for x in range(17,29,2)],p.r[1]); R(t,{2:(12,33),4:(12,33)},DRI); S=R(t,{4:(11,34),6:(8,36),8:(6,38),9:(6,38),10:(9,35)},p); t.ekle(cz((10,6,33,6)),p,4); t.koy([(x,8) for x in range(8,38,2)],p.r[1])
    t.koy([(17,0),(18,0),(19,1),(18,2)],K('dfe6f0')); t.koy([(16,1),(16,2),(17,3)],K('ff4838')); t.koy([(17,2)],K('ffd428')); t.koy([(27,0),(28,1),(28,2),(27,3)],K('dfe6f0')); t.koy([(29,0),(29,1),(30,1)],K('30b8ff')); t.koy([(30,2)],K('ffffff'))
def korsan(t):                                           # üç köşeli şapka: kıvrık ön kanat, altın şerit
    p=GEC; R(t,{-6:(17,27),-5:(15,29),0:(14,31)},p); t.ekle(cz((18,-5,16,-2)),p,4)
    S=set(); us={}
    for x in range(7,38):
        u=(x-21.5)/15.2; a=round(-3.4+5.4*abs(u)**1.6) if abs(u)<.86 else round(-3.4+5.4*.8-(abs(u)-.86)*8); b=round(9.4-3.6*abs(u)**1.8)
        us[x]=a; S|={(x,y) for y in range(a,b+1)}
    R(t,S,p); t.ekle(S,p,3); t.ekle([q for q in S if q[1]>5],p,2); t.ekle([q for q in S if q[0]>29],p,1); t.ekle(cz((10,3,14,0),(11,4,15,1)),p,5)
    t.koy([(x,us[x]) for x in us],ALT.r[3]); t.koy([(x,us[x]+1) for x in us if 7<x<37],ALT.r[1]); t.koy([(x,us[x]) for x in us if 9<x<19],ALT.r[5])
    w=BEY; g,P_=yerles(t,(20,3),[(x,y) for y,(l,m) in {0:(18,22),1:(17,23),2:(17,23),3:(18,22),4:(19,21)}.items() for x in range(l,m+1)]); g.koy(P_,w.r[4])
    for S,c in (([(18,1),(18,2),(19,2),(21,2),(22,2),(22,1)],K('14141e')),([(20,3)],w.r[1]),([(19,5),(21,5)],w.r[3]),([(16,4),(24,4),(15,5),(25,5)],w.r[4])): g,q_=yerles(t,(20,3),S); g.koy(q_,c)
def klozet_arka(t):                                      # kapak kafanın arkasında dik: kişi klozetten çıkmış gibi
    p=ALT; K1=elips(21.5,3,15,17)|ala({3:(7,36),23:(9,34)}); S=R(t,K1,p); t.ekle(S,p,3); I=elips(21.5,3,12,14)|ala({3:(10,33),23:(12,31)}); t.ekle(I,p,2); t.ekle([q for q in elips(21.5,3,12.6,14.6)-elips(21.5,3,11.6,13.6) if q[1]<3 or q[0]<12 or q[0]>31],p,1); t.ekle([q for q in elips(21.5,3,14,16)-elips(21.5,3,13,15) if q[0]<24 and q[1]<6],p,5); t.ekle(cz((14,-6,12,2),(15,-7,13,1)),p,4)
def klozet(t):                                           # oturak halkası boyunda, ön yarısı göğsün önünde
    p=ALT; D=elips(21.5,26,16.5,5.6); H=elips(21.5,24.6,12,3); S={q for q in D-H if q[1]>=25 or q[0]<9 or q[0]>34}; R(t,S,p); t.ekle(S,p,3); d={}
    for x,y in S: d.setdefault(x,[]).append(y)
    for x,l in d.items(): t.ekle([(x,max(l)-1)],p,1); t.ekle([(x,min(l)+1)],p,5 if x<26 else 4)
    t.koy([(10,28),(11,29),(12,29)],K('ffffff'))
def parti(t):                                            # hafif yana eğik küçük külah
    p=PMZ; S=cok((16,3),(30,1),(26,-12),(25,-12))|elips(23,2.4,7.4,2); R(t,S,p); des(t,[q for q in S if (q[1]*2+q[0]+40)//4%3==0],ALT); t.ekle(cz((23,-6,19,1)),p,5); t.ekle(cz((27,-6,29,0)),p,1)
    q_=pal('1c84a8 34b8e0 78e4ff d0f8ff'); R(t,elips(25.5,-13,2.6,2.4)|{(22,-14),(29,-14),(25,-16),(23,-11),(28,-11)},q_); t.ekle([(24,-14),(25,-14)],q_,5); t.ekle([(27,-12),(26,-12)],q_,1)
    t.koy([(16,4),(18,5),(20,5),(22,5),(24,5),(26,4),(28,4),(30,2)],ALT.r[4]); t.koy([(17,4),(19,4),(21,5),(23,4),(25,4),(27,3),(29,3)],ALT.r[2])
def samuray(t):                                          # kafaya oturan tas + ensede iki kat koruma + küçük hilal
    p=GEC
    for c,yy in (((28,11),(33,11),(37,18),(29,18)),17),(((28,6),(32,6),(36,13),(28,13)),12): S=R(t,cok(*c),KIR); t.ekle([q for q in S if q[1]<yy-3],KIR,4); t.koy([(x,yy-1) for x in range(30,37,2) if (x,yy-1) in S and not t.k[x,yy-1]],ALT.r[4])
    S=govde_sap(t,p,{-3:(19,26),-2:(16,28),0:(14,30),2:(13,31),7:(12,32)},7,ry=1.6)
    for a,b in (((19,-1),(15,6)),((22,-2),(21,6)),((25,-1),(27,6)),((28,1),(30,6))): t.ekle(yol(a,b),p,0); t.ekle([(x-1,y) for x,y in yol(a,b)],p,5)
    R(t,elips(22.5,-3.4,2,1.2),ALT)
    S={(x,alt_y(x,8,22,11,1.8)-j) for x in range(11,34) for j in range(3)}; R(t,S,KIR); t.ekle([(x,alt_y(x,8,22,11,1.8)-1) for x in range(12,33)],KIR,4)
    R(t,cok((17,4),(13,0),(12,-6),(13,-6),(15,-2),(18,1)),ALT); R(t,cok((19,4),(23,0),(25,-6),(24,-6),(21,-2),(18,1)),ALT); R(t,disk(18,4,2),ALT); t.koy([(18,4)],KIR.r[3]); t.koy([(17,3)],ALT.r[5])
def agac(t):
    p=YES
    for a,b,w0,w1 in ((-1,8,9,16),(-6,1,6,12),(-11,-4,3,8.5),(-15,-9,.6,6)):
        S={(x,y) for y in range(a,b+1) for x in range(0,46) if abs(x-22.5)<=w0+(w1-w0)*(y-a)/(b-a)}; S-={(x,b) for x in range(0,46) if x%4==1}; R(t,S,p); t.ekle([(x,y) for x,y in S if (x-22.5)<-w0*.2 and (x+y)%5<2],p,5); t.ekle([(x,y) for x,y in S if y>=b-2],p,1)
    for (x,y),c,h in (((14,5),'f03848','ffc0c0'),((22,4),'ffd428','fff8d0'),((30,5),'30b8ff','d0f4ff'),((17,-2),'ff60c8','ffd8f4'),((26,-3),'f03848','ffc0c0'),((20,-7),'30b8ff','d0f4ff'),((24,-11),'ffd428','fff8d0')): t.koy([(x,y),(x+1,y),(x,y+1),(x+1,y+1)],K(c)); t.koy([(x,y)],K(h))
    t.koy([(13,1),(16,2),(19,2),(23,1),(27,0),(30,-1),(18,-5),(21,-5),(24,-6),(26,-7)],K('fff0a0'))
    S={(22,-19),(23,-19),(22,-18),(23,-18),(19,-17),(20,-17),(21,-17),(22,-17),(23,-17),(24,-17),(25,-17),(26,-17),(21,-16),(22,-16),(23,-16),(24,-16),(21,-15),(24,-15),(20,-14),(25,-14)}; t.koy(S,ALT.r[3]); t.koy([(22,-19),(22,-18),(21,-17),(22,-17)],ALT.r[5]); t.koy([(26,-17),(24,-15),(25,-14)],ALT.r[1])
SAP={'sarik':sarik,'bone':bone,'kovboy':kovboy,'silindir':silindir,'asciSapka':asci,'ruloSapka':ruloS,'tesisatciSapka':tesisat,'kahramanSapka':kahraman,'soganKask':sogan,'kareKafa':kare,'uzayKask':uzay_,'ninjaBant':ninja,'hasirSapka':hasir,'buyucuSapka':buyucu,'dedektif':dedektif,'balikciSapka':balikci,'korsanSapka':korsan,'altinKlozet':klozet,'partiSapka':parti,'samurayKask':samuray,'agacSapka':agac}
