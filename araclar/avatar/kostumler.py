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
def fermuar(t,x,y0,y1): t.koy([(x,y) for y in range(y0,y1)],K('dfe4ee')); t.koy([(x,y) for y in range(y0+1,y1,2)],K('8c90a4'))
# ---- bornoz
def bor_g(t,e):
    p=HAV; S=R(t,{47:(12,29),54:(10,32),62:(8,34),73:(7,35)},p); t.ekle(cz((14,56,11,71),(28,56,31,71)),p,1); t.ekle(cz((15,56,12,71),(27,57,30,71)),p,2); t.koy(cz((21,52,22,72)),p[0]); t.ekle(cz((22,53,23,72)),p,1); des(t,[q for q in S if q[1] in(69,70)],GOK)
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
    p=SAR; S=R(t,{46:(12,29),54:(10,31),66:(7,34),67:(7,34)},p); t.ekle(cz((13,54,10,65),(28,54,31,65)),p,1); t.ekle(cz((16,52,14,64),(25,54,27,64)),p,4); t.ekle([q for q in S if q[1]==65],p,1); gvd(t,e,p,48); t.ekle([(x,47) for x in range(12,29)],p,3); t.koy(cz((20,30,20,66)),p[0]); t.ekle(cz((21,30,21,65)),p,5)
    for y in (33,41,49,57): t.koy([(18,y),(19,y),(20,y),(21,y),(22,y),(23,y)],K('6c4420')); t.koy([(18,y),(23,y)],K('2c1808')); t.koy([(20,y)],K('c89050'))
    for x0 in (10,25): R(t,{54:(x0,x0+6),56:(x0,x0+6)},p); t.ekle([(x,55) for x in range(x0+1,x0+5)],p,5)
def yag_k(t,e): y=US.U; US.U=SAR; US.kapus_k(t,e); US.U=y; t.koy(cz((19,30,19,37),(20,30,20,38),(24,30,24,37),(25,30,25,37)),SAR.r[3])
# ---- deri ceket
def der_g(t,e):
    y=US.U; US.U=GEC; US.ceket_g(t,e); US.U=y; p=GEC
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
def asc_g(t,e):
    p=BEY; gvd(t,e,p); R(t,{24:(18,27),26:(17,28),27:(18,27)},p); t.koy(cz((24,29,23,46)),p[0]); 
    for y in (32,37,42): t.koy([(18,y),(21,y)],K('4c5064')); t.koy([(18,y+1),(21,y+1)],p.r[1])
    S=R(t,{46:(12,29),52:(11,31),60:(10,32),72:(9,33)},p); t.ekle(cz((14,53,12,71),(27,53,30,71)),p,1); t.ekle(cz((18,53,17,71),(23,53,24,71)),p,2); R(t,{46:(12,29),48:(12,29)},KIR); t.ekle([(x,47) for x in range(13,26)],KIR,5); R(t,{55:(15,26),56:(15,26),62:(15,26),63:(16,25)},p); t.ekle([(x,56) for x in range(16,26)],p,5); t.koy(cz((20,57,20,62)),p.r[1]); t.koy([(24,52),(24,53),(24,54),(25,54)],AHS.r[3]); t.koy([(24,51),(25,51),(24,50),(25,50)],CEL.r[3])
# ---- rulo pelerin (alttaki üst görünür)
def rul_a(t,e):
    p=BEY; S=R(t,{26:(13,32),30:(9,36),42:(7,39),62:(5,41),70:(5,41)},p); t.ekle(cz((9,42,7,69),(37,42,39,69),(35,60,36,69)),p,1); t.ekle(cz((8,44,6,68),(38,44,40,66)),p,5)
    for y in (38,50,62): t.koy([(x,y) for x in range(6,41,2) if (x,y) in S and not t.k[x,y]],p.r[1])
    R(t,{70:(34,40),80:(34,40)},p); t.koy([(36,80),(39,80),(35,81)],p.r[2]); t.koy([(x,75) for x in range(35,40,2)],p.r[1])
def rul_y(t,e):
    p=BEY; S=R(t,ala({24:(17,28),25:(15,30),27:(13,32+e),31:(12,33+e),35:(14,32),37:(18,27)}),p); t.koy([(x,31+(2 if 16<x<28 else 0)) for x in range(13,33,2)],p.r[1]); t.ekle(cz((15,27,17,33),(26,27,29,30)),p,2); R(t,{24:(18,27),27:(18,27)},p); t.ekle([(x,25) for x in range(19,26)],p,5); R(t,disk(22,31,2.6),KAR); t.koy([(22,31),(21,31),(22,30),(22,32),(23,31)],K('3a2410'))
# ---- tesisatçı tulumu
def tes_g(t,e):
    S=gvd(t,e,BEY); des(t,[q for q in S if q[1]%5 in(0,1)],TUR); p=TUL
    R(t,cok((14,26),(17,26),(17,36),(14,36)),p); R(t,cok((26,26),(29,26),(28,36),(25,36)),p); S=R(t,{35:(14,28),36:(13,28),46:(12,28),55:(11,30)},p); t.ekle(cz((15,38,14,50)),p,5); t.ekle(cz((26,38,27,52)),p,1); R(t,{39:(17,25),44:(17,25)},p); t.ekle([(x,40) for x in range(18,25)],p,5); t.koy([(15,36),(16,36),(26,36),(27,36),(15,37),(16,37),(26,37),(27,37)],CEL.r[4]); t.koy([(16,37),(27,37)],CEL.r[1])
    t.koy(cz((22,34,22,38),(23,34,23,38)),CEL.r[3]); t.koy([(21,32),(21,33),(24,32),(24,33),(22,34),(23,34)],CEL.r[4]); t.koy([(23,36),(23,37),(24,34)],CEL.r[1])
def tes_a(t,e): pnt(t,TUL); R(t,{68:(12,18),74:(12,18)},TUL); t.ekle([(x,69) for x in range(13,18)],TUL,5); t.koy([(13,71),(17,71),(13,73),(17,73)],K('f0c060'))
def tes_u(t,e): S=kisa_u(t,e,BEY); des(t,[q for q in S if q[1]%5 in(0,1)],TUR)
def tes_y(t,e): S=kisa_y(t,e,BEY); des(t,[q for q in S if q[1]%5 in(0,1)],TUR)
# ---- kahraman tuniği
def kah_g(t,e):
    p=CIM; S=R(t,{47:(12,29),54:(10,32),64:(7,35),67:(6,36)},p); S2={(x,y) for x,y in S if not(y>64 and (x//3)%2==0 and y>65)}; t.ekle(cz((14,54,10,65),(20,54,19,65),(27,54,30,65)),p,1); t.ekle(cz((16,54,13,64),(24,54,25,64)),p,5); t.ekle([q for q in S if q[1]==65],HAR,4); des(t,[q for q in S if q[1] in (63,64)],HAR); gvd(t,e,p,48); vyaka(t,e,33); t.koy([(19,33),(21,31),(20,35),(22,33),(19,31),(22,29)],KRE.r[4])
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
# ---- kırmızı-altın zırh (güneş armalı şövalye)
def zir_g(t,e):
    p=ZIR; S=R(t,{47:(12,29),53:(11,31),58:(9,33),63:(9,33)},p); 
    for x in (9,15,21,27): R(t,{53:(x,x+6),62:(x,x+6),64:(x+1,x+5)},p); t.ekle([(x+1,y) for y in range(54,62)],p,5); t.koy([(i,61) for i in range(x+1,x+6)],ALT.r[3])
    gvd(t,e,p,48); R(t,{23:(18,27+e),24:(17,28+e),27:(17,28+e)},p); t.koy([(x,24) for x in range(18,28)],ALT.r[4]); t.ekle(cz((15,30,14,40),(16,30,15,42)),p,5); t.ekle(cz((20,30,20,34),(20,42,20,46)),p,0); t.koy(cz((13,44,17,46),(17,46,20,47),(20,47,24,46),(24,46,29,43)),ALT.r[3])
    t.koy(cz((20,32,20,44),(14,38,26,38),(16,34,24,42),(16,42,24,34)),ALT.r[1]); R(t,disk(20,38,3.2),ALT); t.koy([(19,36),(18,37),(19,37)],ALT.r[5]); kemer2(t,DRI,48,ALT)
def zir_kol(t,S0,x,e,on):
    p=ZIR; S=R(t,S0,p); t.ekle(S,p,3 if on else 2); 
    for y in (37,42): des(t,[q for q in S if q[1]==y],ALT); t.ekle([q for q in S if q[1]==y+1],p,0)
    M=[q for q in S if q[1]>45]; R(t,M,CEL); R(t,[q for q in M if q[1]<49],ALT); t.ekle([q for q in M if q[1]==51],CEL,1); on and t.ekle(cz((x+2,49,x+2,53)),CEL,5)
def zir_y(t,e): zir_kol(t,ala(YK[e]),30+e,e,1); t.ekle(cz((31+e,38,31+e,41)),ZIR,5); S=R(t,{25:(28,31+e),26:(27,33+e),27:(27,34+e),29:(27,35+e),32:(28,35+e),34:(29,34+e),35:(30,33+e)},ZIR); t.ekle(cz((29,27,33+e,27)),ZIR,5); t.ekle([(x,31) for x in range(28,36)],ZIR,0); t.koy([(x,34) for x in range(30,34+e)],ALT.r[3])
def zir_u(t,e): zir_kol(t,ala(UK[e]),10,e,0); S=R(t,{26:(13,16),27:(12,16),28:(11,16),30:(10,16),33:(10,15),34:(11,14)},ZIR); t.ekle(S,ZIR,2); t.koy([(x,33) for x in range(11,15)],ALT.r[1])
# ---- pelerinler
def pel_ark(p,uc=None,alt=92):
    def f(t,e):
        S=R(t,{25:(14,31),28:(9,36),40:(7,39),60:(5,41),alt-6:(4,42),alt:(4,42)},p); t.ekle(cz((8,40,6,alt-2),(11,56,10,alt-1),(38,40,40,alt-2),(35,60,36,alt-1),(22,64,22,alt-1)),p,1); t.ekle(cz((7,50,5,alt-5),(39,46,41,alt-6),(24,66,25,alt-2)),p,4); t.ekle(cz((12,60,12,alt-2),(34,62,34,alt-2)),p,5)
        if uc: M=[q for q in S if q[1]>alt-4]; R(t,M,uc)
    return f
def elf_y(t,e):
    p=ELF; U=R(t,{q for q in ala({19:(17,31),21:(16,32),24:(15,33),26:(14,34),28:(13,34+e),32:(13,34+e),34:(14,18)}) if not(20<=q[0]<=25+e and q[1]<27) and not(q[1]>30 and 17<q[0]<28)},p); t.ekle(cz((16,25,15,31),(29,22,31,30)),p,5); t.ekle(cz((18,22,18,29),(27+e,22,27+e,28)),p,1); t.ekle(cz((12,31,16,33),(29,31,34,31)),p,1)
    t.koy([(21,27),(22,27),(20,28),(21,28),(22,28),(23,28),(20,29),(21,29),(22,29),(23,29),(21,30),(22,30),(22,31)],K('50c868')); t.koy([(21,28),(20,29)],K('c8ffd0')); t.koy([(22,28),(22,29),(22,30)],K('1c7034')); t.koy([(20,27),(23,27),(19,28),(24,28),(20,30),(23,30),(21,31),(22,32)],CEL.r[4])
def kral_y(t,e):
    p=BEY; S=R(t,{q for q in ala({22:(15,31),24:(13,33),27:(11,34+e),32:(10,35+e),35:(12,34),37:(16,29)}) if not(20<=q[0]<=25+e and q[1]<26)},p); t.ekle([q for q in S if (q[0]+q[1]*2)%7==0],p,2)
    for x,y in ((13,30),(17,34),(23,34),(28,33),(32,29),(15,26),(29,26)): t.koy([(x,y),(x,y+1),(x+1,y+1)],K('1c1c28'))
    R(t,disk(22,29,2.4),ALT); t.koy([(22,29),(21,29),(22,28)],K('e02840')); t.koy([(21,28)],K('ffc0c8'))
# ---- hobbit yeleği
def hob_g(t,e):
    gvd(t,e,KRE); vyaka(t,e,33); R(t,cok((15,26),(18,26),(20,32),(16,31)),KRE); R(t,cok((26+e,26),(29,26),(26,31),(22,32)),KRE); G=govde_s(e,54); p=HAR
    a={q for q in G if q[0]<=20 and (q[1]>38 or q[0]<=14+(q[1]-28)*.6) and q[0]>=12 and q[1]>27}; b={q for q in G if q[0]>=21 and (q[1]>38 or q[0]>=27-(q[1]-28)*.6) and q[1]>27}
    for S in (a,b): R(t,S,p)
    t.ekle(cz((14,33,14,48)),p,5); t.ekle(cz((27,36,28,50)),p,1); t.koy([(19,y) for y in (40,44,48,52)],ALT.r[4]); t.koy([(19,y+1) for y in (40,44,48,52)],p.r[0]); t.koy(cz((24,46,28,45),(13,46,17,47)),p.r[0]); t.koy(cz((20,44,24,46)),ALT.r[3])
# ---- Noel Baba
def kurk(t,S): R(t,S,BEY); t.ekle(S,BEY,4); y1=max(y for x,y in S); t.ekle([q for q in S if q[1]>=y1-1 or q[0]%5==0 and q[1]%3==1],BEY,2); t.ekle([q for q in S if q[0]%5==2 and q[1]<y1-1],BEY,5)
def noe_g(t,e):
    p=KIR; S=R(t,{47:(12,29),54:(10,31),62:(8,33),66:(8,33)},p); t.ekle(cz((13,54,11,62),(27,54,30,62)),p,1); kurk(t,ala({62:(8,33),63:(7,34),66:(7,34)})); gvd(t,e,p,48); kurk(t,ala({28:(19,22),46:(18,21)})); kurk(t,ala({53:(18,21),62:(18,22)})); kurk(t,ala({23:(18,27+e),24:(16,29),28:(16,29),29:(18,27)})); kemer2(t,GEC,47)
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
kl=lambda p:dict(uzak=lambda t,e:uzun_u(t,e,p),yakin=lambda t,e:uzun_y(t,e,p))
KOS={'bornoz':{**kl(HAV),'govde':bor_g},'pijama':dict(uzak=pij_u,govde=pij_g,yakin=pij_y,alt=pij_a),'yagmurluk':{**kl(SAR),'govde':yag_g,'yaka':yag_k},'derict':dict(uzak=lambda t,e:uzun_u(t,e,GEC),govde=der_g,yakin=der_y),'hawaii':dict(uzak=haw_u,govde=haw_g,yakin=haw_y),
'asciOnluk':{**kl(BEY),'govde':asc_g},'ruloPelerin':dict(arka=rul_a,yaka=rul_y),'tesisatciTulum':dict(uzak=tes_u,govde=tes_g,yakin=tes_y,alt=tes_a),'kahramanTunik':dict(uzak=kah_u,govde=kah_g,yakin=kah_y),'hayaletTulum':dict(uzak=lambda t,e:uzun_u(t,e,BEJ),govde=hay_g,yakin=hay_y,alt=hay_a),
'zirh':dict(uzak=zir_u,govde=zir_g,yakin=zir_y),'elfPelerin':dict(arka=pel_ark(ELF),yaka=elf_y),'kralPelerin':dict(arka=pel_ark(KRL,ALT),yaka=kral_y),'hobbitYelek':{**kl(KRE),'govde':hob_g},'noelKostum':dict(uzak=noe_u,govde=noe_g,yakin=noe_y,alt=noe_a),'cinKostum':dict(uzak=cin_u,govde=cin_g,yakin=cin_y,alt=cin_a)}
