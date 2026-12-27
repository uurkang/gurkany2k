# Kalan göz, kaş, ağız, makyaj, sakal ve gözlükler. DUDAK ve SP (saç) paletleri kişiye göre boyanır.
from alti2 import *
SP=BSA; W1=K('fbfbff'); DUDAK=pal('3c1014 5c1c22 7c2c30 a84c50')
def iri(t,G):
    for x in (15,21):
        t.koy([(x,14),(x+1,14),(x+2,14),(x,15),(x,16)],kr); t.koy([(x+1,15)],W1); t.koy([(x+2,15)],G[1]); t.koy([(x+1,16),(x+2,16)],G[2]); t.koy([(x+1,17),(x+2,17)],G[3]); t.koy([(x,17)],mix(G[1],kr,.4))
def mutlu(t):
    for x in (15,21): t.koy([(x,16),(x+1,15),(x+2,16)],kr); t.koy([(x+1,16)],ACIK.r[2])
def saskin(t,G):
    for x in (15,21):
        t.koy([(x,13),(x+1,13),(x+2,13)],kr); t.koy([(i,j) for i in range(x,x+3) for j in (14,15,16,17)],W1); t.koy([(x+1,15)],kr); t.koy([(x+1,16)],G[2]); t.koy([(x,17),(x+1,17),(x+2,17)],K('c4c8d8'))
def acik(t): t.koy([(17,19),(18,19),(19,19),(20,19),(17,20),(20,20),(18,21),(19,21)],DUDAK[2]); t.koy([(18,19),(19,19)],W1); t.koy([(18,20),(19,20)],K('3c0c14')); t.koy([(18,21),(19,21)],K('e8707c'))
def somurt(t): t.koy([(18,20),(19,20),(17,21),(20,21)],DUDAK[2]); t.koy([(18,21),(19,21)],ACIK.r[2])
def biyik(t):
    S=R(t,ala({18:(17,20),19:(15,22),20:(14,16)})|{(21,20),(22,20),(23,20)},SP,duz=True); t.koy([(18,18)],ACIK.r[2]); t.koy([(17,19),(19,19),(20,19)],SP.r[3]); t.koy([(18,19)],SP.r[1]); t.koy([(16,19)],SP.r[4])
def keci(t): S=R(t,{21:(17,20),22:(16,22),23:(17,22),24:(17,21),25:(18,20),26:(19,19)},SP,duz=True); t.ekle([(18,22),(18,23),(18,24)],SP,4); t.ekle([(20,23),(21,22),(20,24)],SP,2)
def sakal_y(t):
    S=R(t,ala({14:(27,28),16:(26,28),18:(25,28),19:(23,27),20:(15,27),21:(15,26),22:(16,25),23:(17,24),24:(18,22)})|{(x,19) for x in range(16,23)},SP,duz=True)
    t.ekle([(17,22),(18,23),(20,22),(22,21),(24,20)],SP,4); t.ekle([(25,20),(24,21),(23,22),(22,23),(26,19),(27,17)],SP,1); t.ekle([(19,22),(21,22),(23,21),(21,23)],SP,2); t.ekle([(x,19) for x in range(17,22)],SP,3)
# Gözlükler: iki cam AYRI durur, aralarında ten görünür, sadece tek piksellik köprüyle bağlanır (Gürkan'ın kararı, camları yapıştırma).
CAM=((13,18),(20,25))                                     # sol ve sağ camın dış kenarları; gözler (15-17, 21-23) içeride kalır
def cerceve(t,c,kose=1,ust=1):                            # kose: dış köşeler dolu; iç (burun tarafı) köşeler hep yuvarlak
    for n,(a,b) in enumerate(CAM):
        y0=13 if ust else 15
        t.koy(cz((a+1,18,b-1,18),(a,y0+1 if ust else y0,a,17),(b,y0+1 if ust else y0,b,17)),c)
        if ust: t.koy(cz((a+1,13,b-1,13)),c)
        if kose: d=a if n==0 else b; t.koy([(d,18)]+([(d,13)] if ust else []),c)
def cam(t): t.koy([(14,14),(21,14)],K('f8fcff'))          # camda tek parlama; gözün yanına beyaz koyma, göz akı sanılıyor
def gozluk(t): c=K('3a3a58'); cam(t); cerceve(t,c); t.koy(cz((14,13,17,13),(21,13,24,13)),K('5c5c84')); t.koy([(19,14)],c)
def yuvarlak(t): cam(t); cerceve(t,K('c08a20'),0); t.koy([(14,13),(15,13),(21,13),(22,13),(13,14),(20,14)],K('f8d868')); t.koy([(19,14)],K('c08a20'))
def altcerceve(t):                                        # sadece altı çerçeveli: üstü açık
    c=K('8c1838'); cam(t); cerceve(t,c,0,0); t.koy(cz((14,18,17,18),(21,18,24,18)),K('c83858')); t.koy([(19,15)],c)
def gunes(t):
    c=K('08080e')
    for a,b in ((13,17),(20,25)):
        t.koy(cz((a,13,b,13),(a,14,a,17),(b,14,b,17),(a+1,18,b-1,18)),c)
        for j,r in ((14,'14141f'),(15,'20202e'),(16,'32324a'),(17,'4a4a68')): t.koy([(i,j) for i in range(a+1,b)],K(r))
        t.koy([(a+1,15),(a+2,14)],K('a8b4d8')); t.koy([(a+1,16)],K('6c7898'))
    t.koy([(18,14),(19,14)],c)
def kalp(t):
    for x in (14,20):
        S={(x+i,y) for y,r in ((13,(1,3)),(14,range(0,5)),(15,range(0,5)),(16,range(0,5)),(17,(1,2,3)),(18,(2,))) for i in r}
        t.koy(S,K('ff2c6c')); t.koy([(x,14),(x,15),(x,16),(x+1,17),(x+2,18),(x+3,17),(x+4,16),(x+4,15),(x+4,14),(x+1,13),(x+3,13),(x+2,14)],K('a01040')); t.koy([(x+1,14),(x+1,15)],K('ffc0d8')); t.koy([(x+3,16)],K('d81c54'))
    t.koy([(19,15)],K('8c0c34'))
SAPI={'gozluk':('3a3a58',14),'yuvarlak':('c08a20',14),'gunes':('08080e',14),'kalp':('8c0c34',15),'altcerceve':('8c1838',15)}   # gözlük sapı saçın altında kalır
def sap(t,k): c,y=SAPI[k]; t.koy(cz((25,y,28,y)),K(c))
