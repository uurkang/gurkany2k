# Mağaza şapkaları. Kafa: x12-31, tepe y~1, alın y~9. Yüz sola bakar. KES değerleri avatar-yeni.js'te.
from esyalar import *
import math
LAC=kp('081848 143080 2450b8 5c88e8','061038'); HAS=pal('8c6014 c49434 ecc85c fce89c'); CIM=kp('0c3814 1c6024 34903c 70c468','08280e'); TWD=kp('3c2814 64482c 90704a b89870','2c1c0c'); HAK=kp('343c18 54602c 7c8a48 a4b068','262c10'); GRB=kp('1c2438 34405c 586a90 8c9cc0','141a2c'); PMZ=kp('700c50 b81480 ff2cb0 ff94d8','500838')
def elips(cx,cy,rx,ry): return {(x,y) for x in range(int(cx-rx)-1,int(cx+rx)+2) for y in range(int(cy-ry)-1,int(cy+ry)+2) if ((x-cx)/rx)**2+((y-cy)/ry)**2<=1.02}
def sarik(t):
    p=MAV2; S=R(t,{-7:(20,26),-6:(17,29),-4:(14,32),-1:(12,34),3:(10,34),7:(10,34),9:(12,32)},p)
    for i,(a,b,c) in enumerate((((10,6),(20,1),(33,-2)),((10,8),(22,5),(34,3)),((13,8),(24,9),(34,7)),((13,-1),(20,-5),(29,-5)))):
        o=[(round((1-u)**2*a[0]+2*u*(1-u)*b[0]+u*u*c[0]),round((1-u)**2*a[1]+2*u*(1-u)*b[1]+u*u*c[1])) for u in [k/30 for k in range(31)]]; t.ekle(o,p,1); t.ekle([(x,y+1) for x,y in o],p,4); t.ekle([(x,y+2) for x,y in o[:18]],p,5)
    S=R(t,{-10:(21,24),-9:(20,26),-6:(20,26),-5:(21,25)},p); t.ekle(yol((22,-9),(21,-6)),p,5); t.ekle(yol((24,-9),(24,-6)),p,1)
MAV2=pal('2c6c98 58b0dc 9cdcfc d8f4ff')
def bone(t):                                             # düz siperli siyah şapka
    p=GEC; S=R(t,{-3:(19,26),-2:(16,29),0:(14,31),3:(12,32),8:(12,33)},p); t.ekle(cz((18,-1,15,6),(19,-1,17,4)),p,4); t.ekle(cz((24,-2,25,7),(29,0,31,7)),p,0); t.ekle(cz((25,-2,26,7)),p,3); R(t,{-4:(21,24),-3:(20,25)},p)
    t.koy([(x,7) for x in range(14,32,2)],K('8c8ca4')); S=R(t,{6:(3,18),7:(1,20),8:(1,20)},p,duz=True); t.ekle([(x,7) for x in range(3,16)],p,5); t.koy([(x,8) for x in range(3,19,2)],K('8c8ca4'))
def kenar(t,p,y,x0,x1,kal=3,kiv=2):                       # geniş siperlik: önü aşağı bombeli, uçları hafif kalkık
    cx=(x0+x1)/2; S=set()
    for x in range(x0,x1+1):
        u=(x-cx)/((x1-x0)/2); yy=y+round(kiv*(1-u*u))-round(max(0,abs(u)-.7)*4); k=max(1,round((kal+.4)*(1-u**4)**.6)); S|={(x,yy+j) for j in range(k+1)}
    R(t,S,p); ust={}
    for x,yy in S: ust[x]=min(ust.get(x,99),yy)
    t.ekle([(x,ust[x]+1) for x in ust if x<cx+4],p,5); t.ekle([(x,ust[x]+1) for x in ust if x>=cx+4],p,4); t.ekle([(x,ust[x]+k) for x in ust for k in (3,4)],p,1); return S
def kovboy(t):
    p=AHS; S=R(t,{-9:(16,20),-8:(15,22),-7:(15,28),-6:(14,30),0:(13,31),5:(12,32)}|{},p); R(t,{-9:(25,28),-8:(23,29),-7:(22,30)},p); t.ekle(cz((22,-6,22,-1),(21,-7,21,-3),(28,-5,30,1)),p,1); t.ekle(cz((17,-7,16,0)),p,5); t.ekle(cz((18,-7,17,0)),p,4)
    R(t,{2:(12,32),5:(12,32)},DRI); t.koy([(x,3) for x in range(14,31,3)],K('f8c830')); R(t,{2:(17,20),5:(17,20)},ALT); kenar(t,p,4,3,41,3,3)
def silindir(t):
    p=GEC; R(t,{-13:(13,32),-12:(12,33),-6:(13,32),1:(13,32),5:(12,33)},p); t.ekle(cz((15,-11,15,0),(16,-11,16,0)),p,4); t.ekle(cz((15,-10,15,-3)),p,5); t.ekle(cz((30,-11,30,0)),p,0); t.ekle([(x,-12) for x in range(14,32)],p,4)
    S=R(t,{0:(12,33),4:(12,33)},KIR); t.ekle([(x,1) for x in range(14,24)],KIR,5); R(t,ala({4:(8,37),6:(8,37),7:(11,34)})|{(7,3),(8,3),(7,4),(37,3),(38,3),(38,4),(7,5),(38,5)},p); t.ekle([(x,5) for x in range(9,30)],p,5)
def asci(t):
    p=BEY; S=elips(15,-4,6,5)|elips(29,-4,6.5,5)|elips(22,-8,7,5)|ala({-4:(12,32),3:(13,31)}); R(t,S,p); t.ekle(cz((16,-2,17,2),(20,-3,20,2),(24,-3,24,2),(28,-2,27,2)),p,1); t.ekle(cz((17,-1,18,2),(21,-2,21,2),(25,-2,25,2)),p,2); t.ekle(cz((20,-9,17,-7),(26,-7,28,-5),(11,-3,13,1)),p,2)
    S=R(t,{2:(12,32),3:(12,32),9:(12,32)},p); t.ekle([(x,3) for x in range(13,32)],p,5); t.ekle([(x,8) for x in range(13,32)],p,1); t.ekle([(x,y) for x in range(14,32,4) for y in range(4,8)],p,2)
def ruloS(t):
    p=BEY; R(t,{4:(28,33),17:(28,33),18:(29,32)},p); t.koy([(x,11) for x in range(29,33,2)],p.r[1]); t.ekle([(32,y) for y in range(5,17)],p,1)
    S=elips(22,5,11,3.4)|ala({-10:(11,33),5:(11,33)}); R(t,S,p); t.ekle([(x,y) for x in (13,14) for y in range(-7,6)],p,5); t.ekle([(x,y) for x in range(28,33) for y in range(-7,8)],p,2); t.ekle([(x,y) for x in (31,32) for y in range(-7,8)],p,1); t.koy([(x,0+round(1.6*(1-((x-22)/11)**2))) for x in range(13,32,2)],p.r[1])
    S=elips(22,-10,11,3.6); R(t,S,p); t.ekle(S,p,4); t.ekle(elips(22,-10,7.5,2.4)-elips(22,-10,6,1.8),p,2); R(t,elips(22,-10,4.5,1.8),KAR); t.koy(elips(22,-10,3,.9),K('3a2410'))
def tesisat(t):                                          # kırmızı iş kepi, su damlalı (özgün)
    p=KIR; R(t,{-4:(18,28),-3:(15,31),-1:(13,33),2:(12,34),5:(12,33),8:(12,32)},p); t.ekle(cz((17,-2,15,3),(18,-2,17,2)),p,5); t.ekle(cz((19,-2,18,2)),p,4); t.ekle(cz((25,-3,28,4),(30,-1,32,4)),p,1); R(t,{5:(12,33),8:(12,32)},p); t.ekle([(x,6) for x in range(13,32)],p,2)
    R(t,{6:(6,17),7:(3,20),8:(2,20),9:(4,12)},p); t.ekle(cz((5,8,15,8)),p,5); t.koy([(19,-1),(18,0),(19,0),(20,0),(17,1),(18,1),(19,1),(20,1),(21,1),(17,2),(18,2),(19,2),(20,2),(21,2),(18,3),(19,3),(20,3)],K('58c0f4')); t.koy([(18,1),(18,2)],K('e0f6ff')); t.koy([(21,2),(20,3),(19,3)],K('2078c0'))
def kahraman(t):                                         # tüylü avcı şapkası (özgün)
    p=CIM; R(t,{-9:(24,26),-7:(21,28),-4:(17,30),0:(14,32),4:(12,33),7:(12,33)},p); t.ekle(cz((22,-6,16,3),(22,-5,17,3)),p,5); t.ekle(cz((26,-7,29,4)),p,1); t.ekle(cz((25,-7,27,4)),p,2)
    S=R(t,cok((0,9),(14,4),(34,1),(38,-2),(36,6),(30,9),(12,10)),p); t.ekle(cz((4,8,15,5),(15,5,32,3)),p,5); t.ekle(cz((6,9,28,8)),p,1)
    R(t,cok((26,4),(30,-6),(38,-13),(40,-12),(36,-3),(29,5)),KIR); t.ekle(cz((28,3,38,-11)),KIR,5); t.ekle(cz((31,2,37,-6)),KIR,1); t.koy([(33,-5),(35,-3)],K('6c0c14'))
def sogan(t):                                            # soğan gibi yuvarlak çelik kask, tepede yeşil filiz (özgün)
    p=CEL; R(t,cok((22,-7),(17,-15),(18,-16),(23,-9)),YES); R(t,cok((22,-7),(23,-18),(25,-17),(24,-7)),YES); R(t,cok((23,-7),(30,-14),(31,-13),(25,-6)),YES); t.ekle(cz((23,-15,23,-9),(18,-14,21,-9)),YES,5)
    S=ala({-8:(20,25),-6:(17,28),-4:(13,31),0:(10,34),6:(8,36),12:(8,36),17:(10,34),21:(13,31),23:(15,29)}); R(t,S,p)
    t.ekle(cz((20,-6,12,6),(12,6,13,18)),p,5); t.ekle(cz((21,-6,14,6),(14,6,15,18)),p,4); t.ekle(cz((24,-6,29,6),(29,6,28,20)),p,1); t.ekle(cz((25,-6,30,6),(30,6,29,20)),p,4); t.ekle(cz((22,-6,19,6)),p,1)
    R(t,{10:(8,26),11:(8,28),18:(9,27),20:(11,24)},p); t.ekle([(x,11) for x in range(10,27)],p,5); t.koy(cz((10,13,25,13)),K('0c0e18')); t.koy(cz((10,14,25,14)),K('1c2030')); t.koy([(x,y) for x in (12,15,18,21) for y in (16,17,18)],p.r[0]); t.koy([(31,14),(31,8),(30,19)],p.r[5]); R(t,disk(28,14,1.6),p)
def kare(t):                                             # karton kutu kafa, keçeli kalemle çizilmiş yüz (özgün)
    p=KAR2; R(t,cok((28,-3),(35,-6),(35,19),(28,22)),p); t.ekle([(x,y) for x in range(28,36) for y in range(-6,23)],p,1); R(t,cok((8,-3),(15,-6),(35,-6),(28,-3)),p); t.ekle([(x,y) for x in range(8,36) for y in(-5,-4)],p,5); S=R(t,{-3:(8,28),22:(8,28)},p); t.ekle(S,p,3); t.ekle([(x,y) for x in range(9,28) for y in (-2,)],p,5); t.ekle([(x,21) for x in range(9,28)],p,2)
    t.koy([(x,y) for x in range(16,20) for y in range(-2,3)],K('e4c890')); t.koy([(x,-4) for x in range(19,24)],K('e4c890')); k=K('241c1c')
    for x in (12,21): t.koy([(x+i,y) for i in range(3) for y in range(7,11)],k); t.koy([(x,7)],K('ffffff'))
    t.koy(cz((12,14,12,15),(13,16,22,16),(23,14,23,15)),k); t.koy([(10,13),(11,13),(25,13),(26,13)],K('e88070')); t.koy(cz((31,4,33,3),(31,6,33,5)),p.r[0])
KAR2=pal('6c4820 a47840 cca064 e8c890')
def uzay(t):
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
    p=HAS; S=R(t,{-7:(18,27),-6:(15,30),-4:(13,32),1:(12,33),5:(12,33)},p); orgu_s(t,S,p); R(t,{0:(12,33),4:(12,33)},LAC); t.ekle([(x,1) for x in range(14,24)],LAC,5); S=kenar(t,p,3,2,42,3,3); t.koy([(x,min(y for xx,y in S if xx==x)+2) for x in range(5,40,3)],p.r[1])
def buyucu(t):
    p=GRB; R(t,{-18:(33,35),-17:(31,36),-15:(28,36),-13:(25,34),-10:(22,31),-6:(19,30),-2:(16,31),2:(13,32),5:(12,33)},p); t.ekle(cz((29,-14,22,-6),(22,-6,16,3)),p,5); t.ekle(cz((30,-14,23,-6),(23,-6,17,3)),p,4); t.ekle(cz((31,-12,28,-5),(28,-5,30,3),(24,-9,28,-7),(20,-3,26,-1)),p,1)
    R(t,{1:(13,32),4:(12,33)},MOR); t.ekle([(x,2) for x in range(14,24)],MOR,5); R(t,{0:(17,21),1:(17,21),5:(17,21)},ALT); t.koy([(18,2),(19,2),(20,2),(18,3),(19,3),(20,3)],GRB.r[0])
    for x,y in ((21,-3),(27,-11)): t.koy([(x,y-1),(x-1,y),(x,y),(x+1,y),(x,y+1)],K('ffe060')); t.koy([(x,y)],K('ffffff'))
    kenar(t,p,4,2,42,3,3)
def dedektif(t):
    p=TWD; R(t,{9:(28,33),17:(28,33),19:(29,32)},p); t.ekle([(x,y) for x in range(28,34) for y in range(10,20) if x%3==0 or y%4==0],p,1)
    S=R(t,{-4:(19,26),-3:(16,29),-1:(13,31),3:(12,33),8:(12,33)},p); kare_=[(x,y) for x,y in S if (x+1)%5==0 or y%4==0]; t.ekle(kare_,p,1); t.ekle([(x,y) for x,y in S if (x+1)%5==0 and y%4==0],p,0); t.ekle([(x,y) for x,y in S if (x+1)%5 in(1,2) and y%4 in(1,2) and x<24],p,5)
    for B in ({7:(4,16),8:(2,19),9:(2,18),10:(4,10)},{7:(31,37),8:(30,40),9:(33,41),10:(37,41)}): S=R(t,B,p); t.ekle([q for q in S if q[1]==8],p,5)
    for c in ((15,-8),(20,-5),(17,-3)),((29,-8),(24,-5),(27,-3)): R(t,cok(*c),KIR)
    R(t,disk(22,-5,1.6),KIR); t.koy([(21,-6)],KIR.r[5])
def balikci(t):
    p=HAK; S=R(t,{-4:(17,28),-3:(15,30),0:(13,31),4:(12,33)},p); t.ekle(cz((17,-2,15,3),(18,-2,16,3)),p,4); t.ekle(cz((26,-3,28,3)),p,1); t.koy([(x,-2) for x in range(17,29,2)],p.r[1]); R(t,{2:(12,33),4:(12,33)},DRI); S=R(t,{4:(11,34),6:(8,36),8:(6,38),9:(6,38),10:(9,35)},p); t.ekle(cz((10,6,33,6)),p,4); t.koy([(x,8) for x in range(8,38,2)],p.r[1])
    t.koy([(17,0),(18,0),(19,1),(18,2)],K('dfe6f0')); t.koy([(16,1),(16,2),(17,3)],K('ff4838')); t.koy([(17,2)],K('ffd428')); t.koy([(27,0),(28,1),(28,2),(27,3)],K('dfe6f0')); t.koy([(29,0),(29,1),(30,1)],K('30b8ff')); t.koy([(30,2)],K('ffffff'))
def korsan(t):
    p=GEC; S=R(t,{-9:(18,27),-8:(14,31),-6:(10,34),-3:(7,37),1:(4,40),3:(3,41),5:(5,39),7:(9,35),8:(13,31)},p); t.ekle(cz((14,-6,8,1),(15,-6,10,1)),p,4); t.ekle(cz((33,-4,38,3)),p,0)
    al={};
    for x,y in S: al[x]=max(al.get(x,-99),y)
    t.koy([(x,al[x]-1) for x in al if 4<x<40],ALT.r[3]); t.koy([(x,al[x]-1) for x in al if 8<x<22],ALT.r[5]); t.koy([(x,al[x]) for x in al if 4<x<40],ALT.r[1])
    w=BEY; t.koy(ala({-5:(19,24),-4:(18,25),-1:(18,25),0:(19,24)}),w.r[4]); t.koy([(20,1),(21,1),(22,1),(23,1)],w.r[3]); t.koy([(25,-3),(25,-2),(24,0),(24,-1)],w.r[1]); t.koy([(19,-3),(20,-3),(19,-2),(20,-2),(23,-3),(24,-3),(23,-2),(24,-2),(21,0),(22,0)],K('14141e')); t.koy(cz((15,-3,17,-1),(26,-1,28,-3),(15,3,18,1),(25,1,28,3)),w.r[4]); t.koy([(14,-3),(15,-4),(29,-3),(28,-4),(14,3),(29,3)],w.r[4])
def klozet(t):
    p=ALT; R(t,{-16:(17,28),-15:(14,31),-13:(12,33),-7:(12,33),-5:(13,32)},p); t.ekle(cz((15,-13,14,-7),(16,-13,15,-7)),p,5); t.ekle(cz((30,-13,30,-7),(31,-12,31,-7)),p,1); t.ekle(cz((18,-14,26,-14)),p,5); R(t,{-6:(15,18),-3:(15,18)},p); R(t,{-6:(27,30),-3:(27,30)},p)
    S=elips(22,3,15,6.5); D=elips(21.5,2,9.5,3.2); R(t,S-D,p); t.ekle([q for q in elips(22,3,13,5.2)-elips(22,3,11.8,4.4) if q[0]<27],p,5); t.ekle([q for q in S-elips(22,2,14.6,5.9)],p,1); t.koy([(9,2),(9,3),(10,1)],K('ffffff'))
def parti(t):
    p=PMZ; S={(x,y) for y in range(-12,6) for x in range(8,38) if abs(x-22.5)<=.6+(y+12)*.5}; R(t,S,p); des(t,[q for q in S if (q[1]*2+q[0])//5%3==0],ALT); t.ekle(cz((20,-4,17,3)),p,5)
    for x,y in ((21,-3),(26,1),(18,2),(23,-7)): t.koy([(x,y),(x+1,y),(x,y+1),(x+1,y+1)],K('48d8ff')); t.koy([(x,y)],K('d8f8ff'))
    q_=pal('1c84a8 34b8e0 78e4ff d0f8ff'); S=R(t,elips(22.5,-14,4,3.4)|{(18,-15),(27,-15),(22,-18),(19,-11),(26,-11)},q_); t.ekle([(20,-15),(21,-16),(23,-15),(20,-13)],q_,5); t.ekle([(25,-13),(24,-12),(22,-13)],q_,1); t.koy(cz((13,8,14,14),(14,14,16,21)),K('f0f2f8')); R(t,{5:(13,32),6:(12,33),7:(13,32)},ALT)
def samuray(t):
    p=GEC; 
    for i,y in enumerate((8,11,14)): S=R(t,{y:(27-i*0,35+i*2),y+3:(27,37+i*2)},KIR); t.ekle([q for q in S if q[1]==y+1],KIR,5); t.koy([(x,y+2) for x in range(29,36+i*2,3)],ALT.r[3])
    for c in ((19,0),(12,-6),(9,-16),(11,-17),(16,-8),(22,-2)),((25,0),(32,-6),(35,-16),(33,-17),(28,-8),(22,-2)): R(t,cok(*c),ALT)
    t.ekle(cz((11,-14,14,-7),(33,-14,30,-7)),ALT,5)
    S=R(t,{-5:(18,27),-4:(15,30),-2:(13,32),2:(11,34),7:(11,34)},p)
    for x0,x1 in ((17,14),(20,18),(24,24),(27,29),(30,32)): t.ekle(yol((x0,-3),(x1,5)),p,5); t.ekle(yol((x0+1,-3),(x1+1,5)),p,0)
    R(t,cok((10,5),(34,5),(35,8),(8,10),(7,9)),KIR); t.ekle(cz((10,7,30,6)),KIR,5); R(t,disk(21,1,3),ALT); t.koy([(20,0),(20,1)],ALT.r[5]); t.koy([(21,1),(22,1),(21,2)],KIR.r[3])
def agac(t):
    p=YES
    for a,b,w0,w1 in ((-1,8,9,16),(-6,1,6,12),(-11,-4,3,8.5),(-15,-9,.6,6)):
        S={(x,y) for y in range(a,b+1) for x in range(0,46) if abs(x-22.5)<=w0+(w1-w0)*(y-a)/(b-a)}; S-={(x,b) for x in range(0,46) if x%4==1}; R(t,S,p); t.ekle([(x,y) for x,y in S if (x-22.5)<-w0*.2 and (x+y)%5<2],p,5); t.ekle([(x,y) for x,y in S if y>=b-2],p,1)
    for (x,y),c,h in (((14,5),'f03848','ffc0c0'),((22,4),'ffd428','fff8d0'),((30,5),'30b8ff','d0f4ff'),((17,-2),'ff60c8','ffd8f4'),((26,-3),'f03848','ffc0c0'),((20,-7),'30b8ff','d0f4ff'),((24,-11),'ffd428','fff8d0')): t.koy([(x,y),(x+1,y),(x,y+1),(x+1,y+1)],K(c)); t.koy([(x,y)],K(h))
    t.koy([(13,1),(16,2),(19,2),(23,1),(27,0),(30,-1),(18,-5),(21,-5),(24,-6),(26,-7)],K('fff0a0'))
    S={(22,-19),(23,-19),(22,-18),(23,-18),(19,-17),(20,-17),(21,-17),(22,-17),(23,-17),(24,-17),(25,-17),(26,-17),(21,-16),(22,-16),(23,-16),(24,-16),(21,-15),(24,-15),(20,-14),(25,-14)}; t.koy(S,ALT.r[3]); t.koy([(22,-19),(22,-18),(21,-17),(22,-17)],ALT.r[5]); t.koy([(26,-17),(24,-15),(25,-14)],ALT.r[1])
SAP={'sarik':sarik,'bone':bone,'kovboy':kovboy,'silindir':silindir,'asciSapka':asci,'ruloSapka':ruloS,'tesisatciSapka':tesisat,'kahramanSapka':kahraman,'soganKask':sogan,'kareKafa':kare,'uzayKask':uzay,'ninjaBant':ninja,'hasirSapka':hasir,'buyucuSapka':buyucu,'dedektif':dedektif,'balikciSapka':balikci,'korsanSapka':korsan,'altinKlozet':klozet,'partiSapka':parti,'samurayKask':samuray,'agacSapka':agac}
