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
def cerceve(t,c,kose=True):
    for x in (14,19):
        t.koy(cz((x+1,13,x+4,13),(x+1,18,x+4,18),(x,14,x,17),(x+5,14,x+5,17)),c)
        if kose: t.koy([(x,13),(x+5,13),(x,18),(x+5,18)],c)
def gozluk(t): c=K('16161f'); cerceve(t,c); t.koy(cz((15,13,18,13),(20,13,23,13)),K('34344a')); t.koy([(18,14),(23,14)],K('e8f4ff'))
def yuvarlak(t): cerceve(t,K('c08a20'),False); t.koy([(15,13),(16,13),(20,13),(21,13),(14,14),(14,15)],K('f8d868')); t.koy([(18,14),(23,14)],K('f0f8ff'))
def gunes(t):
    cerceve(t,K('08080e'))
    for x in (15,20):
        for j,c in ((14,'14141f'),(15,'20202e'),(16,'32324a'),(17,'4a4a68')): t.koy([(i,j) for i in range(x,x+4)],K(c))
        t.koy([(x,15),(x+1,14)],K('a8b4d8')); t.koy([(x,16)],K('6c7898'))
def kalp(t):
    for x in (13,19):
        S={(x+i,y) for y,r in ((13,(1,2,4,5)),(14,range(0,7)),(15,range(0,7)),(16,range(1,6)),(17,range(2,5)),(18,(3,))) for i in r}
        t.koy(S,K('8c0c34')); t.koy([(x+1,14),(x+2,14),(x+3,14),(x+4,14),(x+5,14),(x+1,15),(x+2,15),(x+3,15),(x+4,15),(x+5,15),(x+2,16),(x+3,16),(x+4,16),(x+3,17)],K('ff2c6c')); t.koy([(x+2,14),(x+1,14)],K('ffc0d8')); t.koy([(x+4,16),(x+5,15),(x+3,17)],K('c8144c'))
SAPI={'gozluk':'16161f','yuvarlak':'c08a20','gunes':'08080e','kalp':'8c0c34'}   # gözlük sapı saçın altında kalır
def sap(t,k): t.koy(cz((25,14,28,14)),K(SAPI[k]))
