# Mağaza kostümleri. Her kostüm: katmanlar + (varsa) kendi pantolonu ('alt'); kendi pantolonu olanlar avatar-yeni.js PANTLI listesinde.
from sapkalar import *
import ustler as US
from ustler import govde_s,kisa_u,kisa_y,uzun_u,uzun_y,kirisik,ten_govde,TB
from alti import YK,UK
HAV=pal('8a90a8 c0c8dc eef2fa ffffff'); GOK=pal('2c6c98 58a8dc 8cd0f8 d0f0ff'); PIJ=pal('2c4c98 5880d8 84acff bcd4ff'); SAR=pal('946000 d89c04 ffd428 fff08c'); TUR=pal('90280c d04c1c ff7840 ffa878'); KRE=pal('847450 bcac84 ece0c0 fffaec'); TUL=kp('0c1c5c 1c3c9c 3464d4 6c98f4','081444'); BEJ=pal('584828 948058 c8b484 e8d8b0'); ZIR=kp('48060c 8c0c1c c81c30 f45c64','300408'); HAR=pal('5c3c08 987018 cc9c30 f0cc68'); ELF=kp('1c3010 385c20 588838 88b860','142408'); KRL=kp('48060c 880c1c b81828 e04850','300408')
def gvd(t,e,p,alt=54): S=R(t,govde_s(e,alt),p); kirisik(t,p); return S
def pnt(t,p,alt=89): pant2(t,p,alt)
def kemer2(t,p,y=48,toka=ALT):
    S=R(t,{y:(12,29),y+4:(12,29)},p); t.ekle([(x,y+1) for x in range(13,28)],p,5); R(t,{y-1:(17,22),y+5:(17,22)},toka); t.koy(ala({y+1:(19,20),y+3:(19,20)}),p.r[0]); t.koy([(18,y)],toka.r[5])
def vyaka(t,e,uc=36): S=ala({26:(18,26+e),29:(18,25+e),uc:(20,21)}); t.boya(S,TB); t.ekle([q for q in S if q[1]<28],TB,1); return S
def egik(S,taban,sol=2,sag=-2,yay=1.4):                     # etek ucu düz bitmez: öne (sola) doğru iner, ortası bombeli
    xs=[x for x,y in S]; a,b=min(xs),max(xs); h={x:taban+round(sol+(sag-sol)*(x-a)/(b-a)+yay*(1-((2*x-a-b)/(b-a))**2)) for x in range(a,b+1)}
    return {q for q in S if q[1]<=h[q[0]]},h
def fermuar(t,x,y0,y1): t.koy([(x,y) for y in range(y0,y1)],K('dfe4ee')); t.koy([(x,y) for y in range(y0+1,y1,2)],K('8c90a4'))
# ---- bornoz
def bor_g(t,e):
    p=HAV; S,h=egik(ala({47:(12,29),54:(10,32),62:(8,34),73:(7,35),78:(7,35)}),71); R(t,S,p); t.ekle(cz((14,56,11,71),(28,56,31,71)),p,1); t.ekle(cz((15,56,12,71),(27,57,30,71)),p,2); t.koy(cz((21,52,22,72)),p[0]); t.ekle(cz((22,53,23,72)),p,1); des(t,[q for q in S if h[q[0]]-q[1] in(3,4)],GOK)
    G=R(t,govde_s(e,49),p); kirisik(t,p); vyaka(t,e,40)
    R(t,cok((15,26),(18,26),(21,41),(21,47),(18,46),(14,33)),p); R(t,cok((26+e,26),(30,27),(28,34),(23,46),(21,45),(21,41)),p); t.ekle(cz((17,28,20,44),(27,29,23,42)),p,5); t.ekle(cz((15,33,18,45),(28,34,24,44)),p,1)
    R(t,{46:(12,29),50:(12,29)},GOK); t.ekle([(x,47) for x in range(13,27)],GOK,5); R(t,cok((18,50),(20,50),(17,64),(14,63)),GOK); R(t,cok((21,50),(23,50),(24,61),(21,61)),GOK); R(t,{45:(18,22),51:(18,22)},GOK); t.koy([(19,47),(20,47)],GOK.r[5]); R(t,{56:(25,30),62:(25,30)},p); t.ekle([(x,57) for x in range(26,30)],p,5)
# ---- pijama
def dik_serit(t,S,ofs=0): des(t,[(x,y) for x,y in S if (x+ofs)%4==0],BEY)
def pij_g(t,e):
    p=PIJ; dik_serit(t,gvd(t,e,p)); vyaka(t,e,33); R(t,cok((14,26),(18,26),(20,33),(15,31)),p); R(t,cok((26+e,26),(30,27),(27,32),(22,33)),p); t.koy(cz((15,30,19,32),(23,32,27,31)),BEY.r[4]); t.koy([(21,y) for y in (37,43,49)],K('ff5048')); R(t,{38:(24,28),43:(24,28)},p); t.koy([(x,38) for x in range(24,29)],BEY.r[4])
def pij_a(t,e):
    pnt(t,PIJ); B=[q for q in t.m if t.m[q][2] is PIJ and not t.k[q] and q[1]>52]
    des(t,[(x,y) for x,y in B if (x-(max(0,y-58)//5 if x>19 else 0))%4==0],BEY); t.ekle([q for q in B if q[1]==87],PIJ,1)
def pij_y(t,e): S=uzun_y(t,e,PIJ); dik_serit(t,[q for q in S if q[1]<50],1)
def pij_u(t,e): S=uzun_u(t,e,PIJ); dik_serit(t,[q for q in S if q[1]<50],1)
# ---- yağmurluk
def yag_g(t,e):
    p=SAR; S,h=egik(ala({46:(12,29),54:(10,31),66:(7,34),72:(6,34)}),66,3,-3); R(t,S,p); t.ekle(cz((13,54,10,65),(28,54,31,65)),p,1); t.ekle(cz((16,52,14,64),(25,54,27,64)),p,4); t.ekle([q for q in S if h[q[0]]-q[1]==3],p,1); gvd(t,e,p,48); t.ekle([(x,47) for x in range(12,29)],p,3); t.koy(cz((20,30,19,h[19]-1)),p[0]); t.ekle(cz((21,30,20,h[20]-1)),p,5)
    for y in (33,41,49,57): t.koy([(18,y),(19,y),(20,y),(21,y),(22,y),(23,y)],K('6c4420')); t.koy([(18,y),(23,y)],K('2c1808')); t.koy([(20,y)],K('c89050'))
    for x0 in (10,25): R(t,{54:(x0,x0+6),56:(x0,x0+6)},p); t.ekle([(x,55) for x in range(x0+1,x0+5)],p,5)
def yag_k(t,e): y=US.U; US.U=SAR; US.kapus_k(t,e); US.U=y; t.koy(cz((19,30,19,37),(20,30,20,38),(24,30,24,37),(25,30,25,37)),SAR.r[3])
# ---- deri ceket
def der_g(t,e):
    y=US.U; US.U=GEC; US.ceket_g(t,e,False); US.U=y; p=GEC
    R(t,cok((13,27),(17,26),(18,31),(16,38),(12,33)),p); R(t,cok((27+e,26),(30,28),(30,34),(25,39),(23,32)),p); t.ekle(cz((14,29,15,35),(28,29,26,36)),p,5); t.koy([(14,31),(29,31),(25,37),(16,36)],K('e8ecf4')); t.koy(cz((25,44,29,41),(13,43,15,46)),K('c8ccd8')); t.koy([(26,43),(28,42),(14,44)],K('7c8094')); t.koy([(29,41),(13,43)],K('ffffff'))
def der_y(t,e): uzun_y(t,e,GEC); t.koy(cz((30+e,47,34+e,46)),K('c8ccd8')); t.ekle([(x,29) for x in range(28,36)],GEC,5)
# ---- hawaii
CIC=((15,33),(24,32),(19,38),(27,41),(14,44),(22,47),(28,50),(16,51))
def cicekler(t,S,li):
    S=set(S)
    for i,(x,y) in enumerate(li):
        a=[(x,y-1),(x-1,y),(x+1,y),(x,y+1)]; t.koy([q for q in a if q in S and not t.k.get(q)],K('fff4e8')); t.koy([(x,y)] if (x,y) in S else [],K('ffd028')); t.koy([q for q in ((x+2,y+1),(x+2,y+2),(x+1,y+2)) if q in S and not t.k.get(q)],K('30a850'))
def haw_g(t,e):
    p=TUR; S=gvd(t,e,p); cicekler(t,S,CIC); vyaka(t,e,34); R(t,cok((14,26),(18,26),(20,33),(15,32)),p); R(t,cok((26+e,26),(30,27),(28,33),(22,33)),p); t.ekle(cz((16,28,18,32),(27,28,24,32)),p,5); t.koy(cz((21,35,20,53)),p.r[0]); t.koy([(22,y) for y in (38,44,50)],K('fff4e8'))
def haw_y(t,e): S=kisa_y(t,e,TUR); cicekler(t,S,((31+e,31),))
def haw_u(t,e): kisa_u(t,e,TUR)
# ---- aşçı
def asc_g(t,e):                                          # sadece mutfak önlüğü: altındaki üst ve kollar görünür
    p=KRE; t.koy(cz((17,27,16,33),(27+e,27,25,33)),KIR.r[3]); t.koy(cz((18,27,17,33),(28+e,27,26,33)),KIR.r[1])
    S,h=egik(ala({33:(15,26),40:(14,27),45:(13,28),48:(12,29),54:(11,30),66:(10,31),74:(10,31)}),68,2,-1); R(t,S,p); t.ekle(S,p,4); t.ekle(cz((13,52,12,68),(27,50,29,67),(26,38,27,44)),p,2); t.ekle(cz((19,54,18,68),(23,54,24,67)),p,3)
    t.koy([(x,34) for x in range(16,26)],KIR.r[3]); t.koy([q for q in S if h[q[0]]-q[1]==2 and not t.k[q]],KIR.r[3]); t.koy([q for q in S if h[q[0]]-q[1]==3 and not t.k[q]],KIR.r[1])
    S=R(t,{46:(12,29),48:(12,29)},KIR); t.ekle([(x,47) for x in range(13,24)],KIR,5); R(t,{53:(14,25),60:(14,25),61:(15,24)},p); t.ekle([(x,54) for x in range(15,25)],p,5); t.koy([(x,55) for x in range(15,25,2)],KIR.r[2])
# ---- rulo pelerin (alttaki üst görünür)
def rul_a(t,e):
    p=BEY; S=R(t,{26:(13,32),30:(9,36),42:(7,39),62:(5,41),70:(5,41)},p); t.ekle(cz((9,42,7,69),(37,42,39,69),(35,60,36,69)),p,1); t.ekle(cz((8,44,6,68),(38,44,40,66)),p,5)
    for y in (38,50,62): t.koy([(x,y) for x in range(6,41,2) if (x,y) in S and not t.k[x,y]],p.r[1])
    R(t,{70:(34,40),80:(34,40)},p); t.koy([(36,80),(39,80),(35,81)],p.r[2]); t.koy([(x,75) for x in range(35,40,2)],p.r[1])
def rul_y(t,e):
    p=BEY; S=omuzluk(t,e,p); t.koy([(x,33+round(1.6*(1-((x-23)/13)**2))) for x in range(12,35,2) if (x,33+round(1.6*(1-((x-23)/13)**2))) in S],p.r[1]); t.ekle(cz((18,28,16,33),(25,29,27,33)),p,2)
    R(t,elips(21.5,29.5,2.4,2.2),KAR); t.koy([(21,29),(22,29),(21,30),(22,30)],K('3a2410'))
def tes_g(t,e):
    gvd(t,e,KIR); p=TUL; R(t,{25:(18,27),26:(18,27)},KIR); ten=ala({25:(20,25+e),26:(21,24+e)}); t.boya(ten,TB); t.ekle(ten,TB,1)
    R(t,cok((14,26),(17,26),(17,36),(14,36)),p); R(t,cok((26,26),(29,26),(28,36),(25,36)),p); S=R(t,{35:(14,28),36:(13,28),46:(11,29),55:(10,31)},p); t.ekle(cz((15,38,14,50)),p,5); t.ekle(cz((26,38,27,52)),p,1); R(t,{39:(17,25),44:(17,25)},p); t.ekle([(x,40) for x in range(18,25)],p,5); t.koy([(15,36),(16,36),(26,36),(27,36),(15,37),(16,37),(26,37),(27,37)],CEL.r[4]); t.koy([(16,37),(27,37)],CEL.r[1])
    t.koy(cz((22,34,22,38),(23,34,23,38)),CEL.r[3]); t.koy([(21,32),(21,33),(24,32),(24,33),(22,34),(23,34)],CEL.r[4]); t.koy([(23,36),(23,37),(24,34)],CEL.r[1])
def tes_a(t,e):                                          # bol paça, dizde ve bilekte yığılma, kıvrık paça
    import altlar as AL
    p=TUL; AL.paca(t,ala({56:(10,20),62:(9,20),84:(8,20),90:(9,19)},None,56,89),ala({56:(18,32),60:(20,33),66:(22,35),84:(24,37),90:(25,36)},None,56,89),ala(AL.HIP),p); E=lambda n,*c:t.ekle(cz(*c),p,n)
    E(1,(18,62,18,83),(33,66,35,83),(10,70,14,72),(11,79,16,81),(25,71,30,73),(27,79,33,81),(9,84,13,85),(26,84,31,85)); E(2,(17,64,17,82),(32,68,34,82),(11,73,15,74),(26,74,31,75)); E(4,(12,59,11,69),(25,61,26,70),(11,74,11,78),(28,75,29,78)); E(5,(13,60,12,67),(26,63,27,69))
    for x0,x1 in ((8,20),(24,37)): S=R(t,{86:(x0,x1),89:(x0+1,x1-1)},p); t.ekle(S,p,4)
def tes_u(t,e): kisa_u(t,e,KIR)
def tes_y(t,e): kisa_y(t,e,KIR)
# ---- kahraman tuniği
def kah_g(t,e):
    p=CIM; S,h=egik(ala({47:(12,29),54:(10,32),64:(7,35),67:(6,36),72:(6,36)}),65); R(t,S,p); t.ekle(cz((14,54,10,65),(20,54,19,65),(27,54,30,65)),p,1); t.ekle(cz((16,54,13,64),(24,54,25,64)),p,5); des(t,[q for q in S if h[q[0]]-q[1] in (2,3)],HAR); gvd(t,e,p,48); vyaka(t,e,33); t.koy([(19,33),(21,31),(20,35),(22,33),(19,31),(22,29)],KRE.r[4])
    R(t,cok((13,27),(16,26),(29,45),(28,48),(25,48)),DRI); t.ekle(cz((15,28,27,46)),DRI,5); t.koy([(20,35),(21,35),(20,36),(21,36)],ALT.r[4]); t.koy([(21,36)],ALT.r[1]); kemer2(t,DRI)
    R(t,{53:(24,30),54:(23,31),59:(23,31),60:(24,30)},DRI); t.ekle([(x,55) for x in range(24,30)],DRI,5); t.koy([(27,57)],ALT.r[4])
def kah_y(t,e):
    uzun_y(t,e,KRE); R(t,[q for q in ala(YK[e]) if q[1]>44],DRI); t.koy([(31+e,46),(33+e,48),(31+e,50),(33+e,46),(32+e,47),(32+e,49)],HAR.r[4]); S=R(t,{26:(28+e,30+e),28:(28+e,33+e),33:(28+e,34+e),34:(29+e,33+e)},CIM); t.ekle(cz((31+e,28,31+e,32)),CIM,5)
def kah_u(t,e): uzun_u(t,e,KRE); R(t,[q for q in ala(UK[e]) if q[1]<35],CIM); R(t,[q for q in ala(UK[e]) if q[1]>44],DRI)
# ---- hayalet avcısı tulumu
def hay_g(t,e):
    p=BEJ; gvd(t,e,p); R(t,cok((14,26),(18,26),(21,32),(15,32)),p); R(t,cok((26+e,26),(30,27),(28,32),(22,32)),p); t.ekle(cz((16,28,18,31),(27,28,25,31)),p,5); fermuar(t,21,33,48); R(t,{36:(24,29),41:(24,29)},p); t.ekle([(x,37) for x in range(25,29)],p,5); R(t,{35:(14,19),37:(14,19)},KIR); t.koy([(15,36),(16,36),(18,36)],K('ffffff')); kemer2(t,GEC,47,CEL)
def hay_a(t,e):
    pnt(t,BEJ)
    for x,y in ((11,69),(26,70)): R(t,{y:(x,x+7),y+1:(x,x+7),y+6:(x,x+7),y+7:(x+1,x+6)},GEC); t.ekle([(i,y+2) for i in range(x+1,x+5)],GEC,5)
def hay_y(t,e): uzun_y(t,e,BEJ); R(t,{40:(30+e,35+e),45:(30+e,35+e)},GEC); t.ekle([(31+e,42),(32+e,42)],GEC,5)
# ---- kırmızı-altın plaka zırh (özgün, güneş armalı); kendi bacak zırhı var
ZIN=kp('14161e 2c303c 484e60 747c94','0a0c12')
def zincirli(t,S): t.ekle([q for q in S if q[1]%3==0 and q[0]%2==0],ZIN,1)
def zir_g(t,e):
    p=ZIR; S=R(t,{46:(12,29),52:(11,30),57:(10,31),58:(10,31)},ZIN); zincirli(t,S)
    for c in ((12,48),(18,48),(16,60),(11,59)),((20,48),(27,48),(29,59),(21,60)): S=R(t,cok(*c),p); t.ekle(yol((c[0][0]+2,50),(c[3][0]+2,57)),p,5); y1=max(y for x,y in S); t.ekle([q for q in S if q[1]==y1-3],p,0); t.koy([q for q in S if q[1]==y1-1 and not t.k[q]],ALT.r[4])
    S=R(t,govde_s(e,47),p); t.ekle(S,p,3); t.ekle([q for q in S if q[0]>25],p,2); t.ekle([q for q in S if q[0]>27],p,1)
    for y in (41,44): t.koy([(x,y+round(1.2*(1-((x-20)/9)**2))) for x in range(14,29) if (x,y) in S and not t.k[x,y]],p.r[0]); t.ekle([(x,y+1+round(1.2*(1-((x-20)/9)**2))) for x in range(14,23)],p,5)
    t.ekle(cz((15,29,15,37),(16,29,16,36)),p,5); t.ekle(cz((17,30,17,35)),p,4); t.ekle(cz((21,31,21,39)),p,1)
    t.koy([(x,40-round(2.2*abs((x-20)/8)**2)) for x in range(14,29)],ALT.r[3]); t.koy([(x,41-round(2.2*abs((x-20)/8)**2)) for x in range(14,29)],ALT.r[1])
    t.koy([(20,31),(20,37),(17,34),(23,34),(18,32),(22,32),(18,36),(22,36)],ALT.r[3]); R(t,disk(20,34,1.8),ALT); t.koy([(19,33)],ALT.r[5])
    R(t,{23:(19,26+e),24:(18,27+e),26:(18,27+e)},ALT); t.ekle([(x,24) for x in range(19,24)],ALT,5); S=R(t,{46:(12,29),48:(12,29)},ALT); t.ekle([(x,47) for x in range(13,22)],ALT,5)
def zir_a(t,e):
    pnt(t,ZIN); zincirli(t,[q for q in t.m if t.m[q][2] is ZIN]); p=ZIR
    for x,dx in ((11,0),(24,1)):
        R(t,{60:(x-dx*2,x+8-dx),66:(x,x+7)},p); t.ekle(cz((x+2,60,x+2,65)),p,5); S=R(t,{74:(x+dx*2,x+7+dx*2),89:(x+dx*3,x+7+dx*3)},p); t.ekle(cz((x+2+dx*2,75,x+2+dx*3,87)),p,5); t.ekle(cz((x+3+dx*2,75,x+3+dx*3,87)),p,4); t.ekle(cz((x+6+dx*2,75,x+6+dx*3,87)),p,1)
        R(t,elips(x+3.5+dx,70,4.6,3.6),ALT); t.koy([(x+2+dx,68),(x+1+dx,69)],ALT.r[5]); t.ekle([(i,70) for i in range(x,x+9)],ALT,1)
def zir_kol(t,k,e,on):
    p=ZIR; S=R(t,ala(k),ZIN); zincirli(t,S); a=[q for q in S if q[1]<38]; b=[q for q in S if q[1]>43]; R(t,a,p); R(t,b,p); x=min(x for x,y in S if y==46)
    if not on: t.ekle(a,p,1); t.ekle(b,p,2)
    else: t.ekle(cz((x+2,46,x+2,52)),p,5)
    c=(x+max(q[0] for q in S if q[1]==46))/2; M=R(t,elips(c,42.5,3.6,2.8),ALT); t.ekle(M,ALT,3 if on else 1); on and t.koy([(round(c)-1,41)],ALT.r[5])
def zir_y(t,e):
    zir_kol(t,YK[e],e,1); p=ZIR; x=30.5+e
    R(t,{35:(28+e,35+e),37:(29+e,34+e)},p); t.koy([(i,36) for i in range(29+e,35+e)],ALT.r[4])
    S=R(t,{(a,b) for a,b in elips(x+.5,30.5,5,5) if b<=34},p); t.ekle([q for q in S if q[0]<x+2],p,4); t.ekle(cz((28+e,28,30+e,27),(28+e,29,29+e,28)),p,5); t.ekle([q for q in S if q[0]>x+3],p,1); t.koy([(i,33) for i in range(28+e,35+e)],ALT.r[4]); t.koy([(i,34) for i in range(28+e,35+e)],ALT.r[1])
def zir_u(t,e): zir_kol(t,UK[e],e,0); S=R(t,{27:(12,16),28:(11,16),30:(10,16),33:(10,15),34:(11,14)},ZIR); t.ekle(S,ZIR,2); t.koy([(x,33) for x in range(11,15)],ALT.r[1])
# ---- pelerinler
def pel_ark(p,uc=None,alt=92):
    def f(t,e):
        S=R(t,{25:(14,31),28:(9,36),40:(7,39),60:(5,41),alt-6:(4,42),alt:(4,42)},p); t.ekle(cz((8,40,6,alt-2),(11,56,10,alt-1),(38,40,40,alt-2),(35,60,36,alt-1),(22,64,22,alt-1)),p,1); t.ekle(cz((7,50,5,alt-5),(39,46,41,alt-6),(24,66,25,alt-2)),p,4); t.ekle(cz((12,60,12,alt-2),(34,62,34,alt-2)),p,5)
        if uc: M=[q for q in S if q[1]>alt-4]; R(t,M,uc)
    return f
def omuzluk(t,e,p,alt=35,ac_=1):                       # iki omzu da saran pelerin yakası (kolun ÜSTÜNE çizilir)
    S={q for q in ala({23:(26+e,29),24:(17,30),25:(15,31),26:(14,32+e),28:(12,34+e),31:(10,35+e),alt:(10,36+e),alt+3:(10,36+e)}) if not(20<=q[0]<=25+e and q[1]<27)}
    c=(46+e)/2; S={(x,y) for x,y in S if y<=alt+round(2.4*(1-((x-c)/13.5)**2)) and not(y>30 and abs(x-21)<=(y-30)*.45*ac_)}; R(t,S,p); t.ekle(S,p,3); t.ekle([q for q in S if q[0]>31+e],p,1); t.ekle([q for q in S if 28+e<q[0]<=31+e],p,2); return S
def elf_y(t,e):
    p=ELF; omuzluk(t,e,p); t.ekle(cz((16,27,12,34),(17,28,14,35)),p,5); t.ekle(cz((19,29,17,36),(24,29,27,35),(28,27,31,35)),p,1); t.ekle(cz((25,28,28,35),(27+e,25,29,26)),p,5); t.ekle(cz((18,25,19,28),(26+e,27,24,28)),p,1)
    t.koy([(22,27),(21,28),(22,28),(20,29),(21,29),(22,29),(20,30),(21,30),(22,30),(21,31)],K('50c868')); t.koy([(22,27),(21,28),(20,29)],K('b8ffc4')); t.koy([(22,30),(21,31),(22,29)],K('1c7034')); t.koy([(20,32)],CEL.r[4])
def kral_y(t,e):
    p=BEY; S=omuzluk(t,e,p,34); t.ekle([q for q in S if q[0]<20],p,4); t.ekle(cz((15,28,12,33),(17,29,15,35)),p,5)
    for x,y in ((13,30),(16,33),(17,28),(25,33),(26,29),(29,32),(30,27),(33,31)): t.koy([q for q in ((x,y),(x,y+1),(x+1,y+1)) if q in S],K('1c1c28'))
    R(t,disk(21.5,29.5,2.3),ALT); t.koy([(21,29),(22,29),(21,30),(22,30)],K('e02840')); t.koy([(21,29)],K('ffc0c8'))
# ---- hobbit yeleği
def hob_g(t,e):
    gvd(t,e,KRE); vyaka(t,e,33); R(t,cok((15,26),(18,26),(20,32),(16,31)),KRE); R(t,cok((26+e,26),(29,26),(26,31),(22,32)),KRE); G=govde_s(e,54); p=HAR
    a={q for q in G if q[0]<=20 and (q[1]>38 or q[0]<=14+(q[1]-28)*.6) and q[0]>=12 and q[1]>27}; b={q for q in G if q[0]>=21 and (q[1]>38 or q[0]>=27-(q[1]-28)*.6) and q[1]>27}
    for S in (a,b): R(t,S,p)
    t.ekle(cz((14,33,14,48)),p,5); t.ekle(cz((27,36,28,50)),p,1); t.koy([(19,y) for y in (40,44,48,52)],ALT.r[4]); t.koy([(19,y+1) for y in (40,44,48,52)],p.r[0]); t.koy(cz((24,46,28,45),(13,46,17,47)),p.r[0]); t.koy(cz((20,44,24,46)),ALT.r[3])
# ---- Noel Baba
def kurk(t,S): R(t,S,BEY); t.ekle(S,BEY,4); y1=max(y for x,y in S); t.ekle([q for q in S if q[1]>=y1-1 or q[0]%5==0 and q[1]%3==1],BEY,2); t.ekle([q for q in S if q[0]%5==2 and q[1]<y1-1],BEY,5)
def kurk2(t,S,h): R(t,S,BEY); t.ekle(S,BEY,4); t.ekle([q for q in S if h[q[0]]-q[1]==1 or q[0]%5==0 and h[q[0]]-q[1]==3],BEY,2)
def noe_g(t,e):
    p=KIR; S,h=egik(ala({47:(12,29),54:(10,31),62:(8,33),64:(7,34),72:(7,34)}),65); R(t,S,p); t.ekle(cz((13,54,11,62),(27,54,30,62)),p,1); kurk2(t,{q for q in S if h[q[0]]-q[1]<=4},h); gvd(t,e,p,48); kurk(t,ala({28:(19,22),46:(18,21)})); kurk(t,ala({53:(18,21),62:(18,22)})); kurk(t,ala({23:(18,27+e),24:(16,29),28:(16,29),29:(18,27)})); kemer2(t,GEC,47)
def noe_y(t,e): uzun_y(t,e,KIR); S=[q for q in ala({47:(29+e,36+e),48:(28+e,37+e),52:(28+e,37+e)})]; kurk(t,S)
def noe_u(t,e): uzun_u(t,e,KIR); kurk(t,ala({48:(8,14),52:(7,14)}))
def noe_a(t,e): pnt(t,KIR)
# ---- Noel cini
def disli(t,y,x0,x1,p,n=4,b=4): S={(x,y+j) for x in range(x0,x1+1) for j in range(1+b-abs((x-x0)%n*2-n)*b//n)}; R(t,S,p); return [(x,y+b+1) for x in range(x0+n//2,x1,n)]
def cin_g(t,e):
    p=YES; R(t,{47:(12,29),54:(9,32),59:(8,33)},p); t.ekle(cz((13,53,11,58),(27,53,30,58)),p,1); z=disli(t,59,8,33,p,5,5); t.koy(z,ALT.r[4]); t.koy([(x,y+1) for x,y in z],ALT.r[1]); gvd(t,e,p,48); t.koy(cz((20,34,20,47)),p[0]); t.koy([(19,y) for y in (38,43)],ALT.r[5]); t.koy([(19,y+1) for y in (38,43)],ALT.r[1])
    z=disli(t,27,13,31,KIR,6,5); t.koy(z,ALT.r[4]); R(t,{24:(18,27+e),27:(17,28+e)},KIR); t.ekle([(x,25) for x in range(19,26)],KIR,5); kemer2(t,GEC,47)
def cin_a(t,e): pnt(t,BEY); des(t,[q for q in t.m if t.m[q][2] is BEY and q[1]>58 and q[1]%6<3],KIR)
def cin_y(t,e): uzun_y(t,e,YES); R(t,{49:(29+e,36+e),52:(29+e,36+e)},KIR); t.ekle([(x,50) for x in range(30+e,35+e)],KIR,5)
def cin_u(t,e): uzun_u(t,e,YES); R(t,{49:(8,14),52:(8,14)},KIR)
# ---- kaban: diz altı düz kesim, tek sıra 3 düğme, çentikli yaka, eğik cepler. Rengi avatar.kabanRenk. V yakada kişinin kendi üstü görünür
KBN=kp('0a0a12 1c1c28 343446 5c5c74','05050c')
def kab_g(t,e):                                          # karakter sola dönük: sol kenar gövdeye yapışık ve dik iner (Gürkan), kumaş sağa/arkaya düşer; ön kapanış solda
    p=KBN; S,h=egik(ala({44:(13,29),50:(12,30),58:(12,31),68:(11,33),84:(11,34)}),79,1,-2,.8)
    V={(x,y) for y in range(22,39) for x in range(0,50) if 17+(y-26)*.12<=x<=26+e-(y-26)*.55}
    R(t,S|{q for q in govde_s(e,50) if q not in V},p); kirisik(t,p)      # tek parça: belde dikiş yok
    t.ekle(cz((28,54,31,77)),p,1); t.ekle(cz((26,57,28,77)),p,2); t.ekle(cz((22,56,23,76)),p,4); t.ekle(cz((14,56,13,76)),p,4); t.ekle([q for q in S if h[q[0]]-q[1]==2],p,1); t.ekle([q for q in S if h[q[0]]-q[1]==3 and q[0]<29],p,4)
    on=[(18 if y<60 else 17,y) for y in range(39,h[17])]; t.koy(on,p.r[0]); t.ekle([(x+1,y) for x,y in on],p,4)     # ön kapanış
    R(t,cok((15,29),(17,28),(18,34),(19,40),(16,37),(13,32)),p); R(t,cok((26+e,28),(30,29),(28,34),(20,40),(19,39),(23,33)),p)
    t.ekle(cz((15,31,17,37),(27,31,21,38)),p,4); t.ekle(cz((14,32,16,36),(28,33,21,39)),p,5)
    R(t,cok((16,24),(18,24),(17,29),(14,30),(14,27)),p); R(t,cok((26+e,24),(29,25),(31,28),(30,31),(25,29)),p); t.ekle(cz((16,26,15,28),(28,26,29,28)),p,5); t.koy([(13,31),(14,31),(30,32),(29,32)],p.r[0])
    for y in (43,52,61): t.boya({(20,y),(21,y),(20,y+1),(21,y+1),(22,y),(22,y+1),(20,y+2),(21,y+2),(22,y+2)},p); t.koy([(21,y+1)],K('8a8ea2')); t.koy([(20,y),(21,y)],K('d8dce8')); t.koy([(22,y+1),(21,y+2)],K('20202a'))
    Q=R(t,cok((26,54),(28,55),(26,63),(24,62)),p); t.ekle([q for q in Q if not t.k[q]],p,4)
def kab_y(t,e):
    p=KBN; S=uzun_y(t,e,p,99); t.ekle([(x,50) for x in range(28,39)],p,1); t.koy([(35+e,47),(35+e,49)],K('b8bccb')); t.koy([(35+e,48)],p.r[0])
def kab_u(t,e): S=uzun_u(t,e,KBN,99); t.ekle(S,KBN,1); t.ekle([q for q in S if q[0]<12],KBN,2)
kl=lambda p:dict(uzak=lambda t,e:uzun_u(t,e,p),yakin=lambda t,e:uzun_y(t,e,p))
KOS={'bornoz':{**kl(HAV),'govde':bor_g},'pijama':dict(uzak=pij_u,govde=pij_g,yakin=pij_y,alt=pij_a),'yagmurluk':{**kl(SAR),'govde':yag_g,'yaka':yag_k},'derict':dict(uzak=lambda t,e:uzun_u(t,e,GEC),govde=der_g,yakin=der_y),'hawaii':dict(uzak=haw_u,govde=haw_g,yakin=haw_y),
'asciOnluk':{'yaka':asc_g},'kaban':dict(uzak=kab_u,govde=kab_g,yakin=kab_y),'ruloPelerin':dict(arka=rul_a,el=rul_y),'tesisatciTulum':dict(uzak=tes_u,govde=tes_g,yakin=tes_y,alt=tes_a),'kahramanTunik':dict(uzak=kah_u,govde=kah_g,yakin=kah_y),'hayaletTulum':dict(uzak=lambda t,e:uzun_u(t,e,BEJ),govde=hay_g,yakin=hay_y,alt=hay_a),
'zirh':dict(uzak=zir_u,govde=zir_g,yakin=zir_y,alt=zir_a),'elfPelerin':dict(arka=pel_ark(ELF),el=elf_y),'kralPelerin':dict(arka=pel_ark(KRL,ALT),el=kral_y),'hobbitYelek':{**kl(KRE),'govde':hob_g},'noelKostum':dict(uzak=noe_u,govde=noe_g,yakin=noe_y,alt=noe_a),'cinKostum':dict(uzak=cin_u,govde=cin_g,yakin=cin_y,alt=cin_a)}
