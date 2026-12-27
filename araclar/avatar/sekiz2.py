from PIL import Image, ImageDraw, ImageFont
import glob
from dort import KF,KE,EF,EE,ac
W,H,PX,PY=48,112,3,7
from motor import *
TEN={'acik':pal('9c3a3a e07c6c fdceb0 ffe2cc c0504c',1),'bugday':pal('84302e cc7450 f0b88c f8d0a8 a44840',1),'esmer':pal('4e2222 91492f b96d49 d08c64 742f2a',1),'koyu':pal('2c1418 5a2c22 824c36 9c6650 48201e',1)}
def ala(k,ek=None,y0=-99,y1=999):
    r=ac(k); e=None
    if ek: e=ac(ek); a,b=min(e),max(e)
    S=set()
    for y,(l,m) in r.items():
        if y0<=y<=y1:
            d=e[min(max(y,a),b)] if e else (0,0)
            S|={(x,y) for x in range(l+d[0],m+d[1]+1)}
    return S
def cz(*p):                                                # kısa çizgiler: (x0,y0,x1,y1)
    o=[]
    for a,b,c,d in p:
        n=max(abs(c-a),abs(d-b),1)
        o+=[(round(a+(c-a)*i/n),round(b+(d-b)*i/n)) for i in range(n+1)]
    return o
def kisi(B,ten,goz,sac,giy,kadin=1,agiz='#b8443f',kas=None,arka=None,sonra=None):
    t=T(); p=TEN[ten]
    if arka: arka(t)
    t.boya(ala(B['uzak']),p); giy('uzak',t,B)
    S=t.boya(ala(B['solb']),p); S=t.boya(ala(B['sagb']),p)
    G=ala(B['govde']); t.boya(G,p,2)
    giy('bacak',t,B)
    N={q for q in ala(B['boyun'])}; t.boya(N,p,1); t.koy([q for q in N if q[1]>25 and q in G],p[2])
    t.koy([(x,y) for x,y in N if y<26 and t.c[x,y]!=p[0]],p[1])
    t.koy([(18,29),(17,29),(16,29),(23,28),(24,28)],p[1])
    giy('govde',t,B)
    t.boya(ala(B['yakin']),p,1)
    d=min(x for x,y in ala(B['yakin']) if y==58); t.koy([(d+3,57),(d+3,58)],p[4])
    giy('yakin',t,B)
    K=ala(B['kafa']); t.boya(K,p,2)
    t.koy([(x,y) for x in(24,25,26) for y in(14,15,16,17)],p[2]); t.koy([(24,13),(25,13),(26,13),(27,14),(27,15),(27,16),(26,17),(25,18),(24,18)],p[4]); t.koy([(25,15),(25,16)],p[1])
    g=rgb(goz); kr=rgb('1a1420')
    for x in (16,21):
        t.koy([(x,15),(x+1,15),(x,16),(x+1,16),(x,17)],kr); t.koy([(x+1,17)],g)
        t.koy([(x+1,16)],g)
        if kadin: t.koy([(x,14),(x+1,14)],kr); t.koy([(15 if x==16 else 23,14)],kr)
        t.koy([(x,12),(x+1,12)]+([(x+2,12)] if x==21 else []),rgb(kas) if kas else p[4])
    t.koy([(18,18)],p[1]); t.koy([(18,20),(19,20)],rgb(agiz))
    if kadin: t.koy([(15,18),(16,18),(22,18),(23,18)],tuple((a*2+b)//3 for a,b in zip(p[2],rgb('f05c68'))))
    t.koy([(16,21),(19,21)],p.r[2]) if kadin else None; t.koy([(17,19)],p.r[2]); t.koy([(19,20)],mix(rgb(agiz),p[2],.35))
    if sonra: sonra(t)
    sac(t); giy('son',t,B); t.c=t.bitir()
    if giy is g6: [t.c.pop(q) for q in list(t.c) if 66<q[1]<80 and q[0]>29 and t.c[q][0]>120 and t.c[q][2]<100]
    return t
# ---------- saç ----------
def tutam(t,dis,alt,p,isik=(),koyu=(),eksi=(),arti=()):
    S={(x,y) for x,y in ala(dis) if y<=alt.get(x,-9)}; S-=set(eksi); S|=set(arti)
    t.boya(S,p,0,duz=True); y0={}
    for x,y in S: y0[x]=min(y0.get(x,99),y)
    TEL=(0,1,0,-1,0,0,1,0,-1,-1,0,1,0,0,-1,0,1,1,0,-1)
    for x,y in S:
        if t.k[x,y]: continue
        e=x+(1 if x<19 else -1)*((y-y0[x])//5); d=TEL[e%20]; al=alt[x]-y
        v=3+(d if (y+e*3)%11>2 else 0)
        if y-y0[x]<=1 or x>=max(y0)-2: v-=1
        if al<=2 and y>16: v-=1
        if 3<=y<=8 and d>0: v+=1
        t.c[x,y]=p.r[max(1,min(5,v))]
    t.kiv(S,p,cz(*koyu),1); t.kiv(S,p,cz(*isik),3); t.ekle([(x,y+1) for x,y in cz(*koyu)][::3],p,0); return S
def L(x0,s): return {x0+i:int(v) for i,v in enumerate(s.split())}
def s_uzun(t):
    p=pal('0c0814 1a1226 2a1f3a 5a4a80')
    tutam(t,{2:(19,26),3:(16,28),4:(15,30),6:(13,31),9:(12,32),18:(11,33),27:(11,34),42:(12,34)},L(11,'31 35 37 34 13 12 13 13 12 13 13 12 13 15 21 30 36 40 43 41 44 42 39 35'),p,
     [(16,7,15,9),(18,5,17,9),(21,5,21,8),(24,5,25,9),(27,7,28,11),(29,9,30,15),(28,24,28,31),(31,20,32,28),(13,20,13,26)],[(19,6,19,12),(22,6,23,12),(26,8,27,20),(29,18,30,38),(27,30,27,36),(12,24,12,31)])
    t.koy(cz((13,28,13,36),(32,30,32,41),(33,30,33,38)),rgb('ff4f9a')); t.koy(cz((12,30,12,34)),rgb('c42c74'))
def s_topuz(t):
    p=pal('54160e 9c3418 d4582a f49050')
    for d in (0,16):
        S=t.boya(ala({-3:(12+d,16+d),-2:(10+d,18+d),0:(9+d,18+d),3:(9+d,18+d),5:(11+d,17+d),6:(13+d,15+d)}),p,2); t.kiv(S,p,cz((12+d,-1,14+d,-1),(11+d,0,11+d,2)),3); t.kiv(S,p,cz((13+d,2,16+d,3),(12+d,4,14+d,5)),1)
    tutam(t,{2:(18,27),3:(16,28),4:(15,30),6:(13,31),9:(13,31),24:(12,31)},L(12,'26 27 23 16 13 11 9 7 7 8 10 11 13 17 23 26 24 18 16 13'),p,
     [(17,4,15,8),(16,9,14,13),(23,4,26,8),(26,9,28,13),(28,6,29,9),(13,17,13,21)],[(19,3,19,6),(20,3,20,6),(18,6,16,11),(23,7,25,13),(26,14,26,20)])
def kivircik(t,liste,p):
    S=set()
    for x,y,r in liste: S|={(x+i,y+j) for i in range(-r,r+1) for j in range(-r,r+1) if i*i+j*j<=r*r+1}
    t.boya(S,p,0)
    for x,y,r in liste:
        t.kiv(S,p,[(x-r+1,y),(x-r+1,y-1),(x-r+2,y-r+1),(x-r+3,y-r+1)],3); t.kiv(S,p,[(x+r-1,y+1),(x+r-1,y),(x+r-2,y+r-1),(x+r-3,y+r-1),(x+r,y)],1)
KIV=pal('1c0e10 38201c 5a3428 8c5a3c')
def s_kivir_arka(t): kivircik(t,[(10,24,4),(12,28,3),(33,26,4),(35,21,4),(30,29,3)],KIV)
def s_kivir(t):
    kivircik(t,[(22,0,4),(16,2,4),(28,1,4),(12,6,4),(32,5,4),(9,11,4),(35,10,4),(8,17,4),(36,16,4),(10,22,3),(34,22,4),(30,25,3),(29,10,3),(28,15,3),(30,20,3),(12,14,2),(12,19,2),(32,16,3),(32,21,3),(15,8,3),(20,7,3),(25,7,3)],KIV)
def s_kut(t):
    p=pal('5c1440 b03478 ec5fa4 ffa4cc')
    tutam(t,{2:(19,26),3:(16,28),4:(14,30),6:(12,32),9:(11,33),14:(10,34),21:(9,35),26:(10,34)},L(9,'21 22 21 24 23 22 15 13 12 11 11 10 11 12 13 16 21 24 23 25 24 26 24 25 23 24 22'),p,
     [(16,6,14,9),(19,4,17,8),(24,4,28,8),(28,8,30,13),(31,13,32,18),(12,13,12,18)],[(21,4,24,10),(25,9,27,17),(29,14,29,22),(14,10,13,18),(18,8,17,11),(32,19,32,22)])
def s_daginik(t):
    p=pal('2c1812 5c3420 8a5432 b87c4c')
    tutam(t,{2:(18,26),3:(16,28),5:(13,30),8:(12,32),12:(12,32),19:(13,31)},L(12,'11 15 13 11 13 11 12 10 13 12 10 12 11 12 12 13 18 20 19 15 12'),p,
     [(16,5,14,8),(20,3,18,6),(18,7,17,9),(23,4,22,7),(26,4,28,7),(29,8,30,11)],[(19,6,19,9),(21,5,21,11),(24,6,25,10),(27,9,28,16),(14,9,14,12)],arti=[(19,1),(20,1),(21,1),(21,0),(27,2),(28,2),(29,2),(30,2),(31,5),(32,5),(33,6),(32,6),(33,7),(33,11),(34,12),(12,6),(11,7),(12,7),(11,8),(15,3),(14,3),(14,4)])
def s_mullet(t):
    p=pal('0a3440 14707c 24aeb0 7ce4d4')
    tutam(t,{-1:(19,21),0:(17,24),2:(14,27),5:(13,30),9:(13,31),16:(13,32),22:(26,33),30:(27,35),35:(28,36)},L(13,'12 13 11 12 10 11 9 11 9 10 11 12 12 13 14 23 28 31 33 32 34 33 30 31'),p,
     [(17,3,15,7),(20,1,18,5),(22,3,21,7),(25,4,26,8),(28,7,29,12),(30,18,31,25),(32,24,33,29)],[(19,5,19,8),(23,4,24,10),(27,8,27,12),(29,16,30,28),(31,26,32,31)],arti=[(15,1),(14,1),(16,1),(13,2),(14,3),(13,3),(24,-1),(25,-1),(26,0),(25,0),(28,1),(29,1),(27,2),(28,2),(28,3),(30,4),(31,4),(31,5)])
def s_kisa(t):
    p=pal('100a10 1c141c 2a2028 40343c')
    tutam(t,{3:(19,25),4:(17,27),5:(16,28),7:(14,30),17:(14,30)},L(14,'10 9 8 8 8 8 8 8 8 8 10 11 11 12 14 14 13'),p,[(18,5,20,5),(17,6,17,7),(23,5,25,5)],[(28,8,28,12)])
    t.koy([(27,13),(28,15),(28,16),(29,15)],rgb('5c3024'))
def sakal(t):
    p=pal('100a10 1c141c 2a2028 40343c'); S=ala({17:(27,28),18:(25,28),19:(15,27),20:(15,26),21:(15,26),22:(16,24),23:(17,23),24:(18,22)})
    t.boya(S,p,0); t.koy([(17,20),(18,20),(19,20)],rgb('a85048')); t.koy([(16,18),(17,18),(19,18),(20,18)],p[2])
def s_topuzlu(t):
    p=pal('5a3414 a86c28 dca448 f8d080')
    S=t.boya(ala({-4:(26,30),-3:(24,32),-1:(23,33),1:(23,33),3:(24,32),4:(26,31)}),p,2); t.kiv(S,p,cz((26,-2,28,-2),(25,-1,25,1)),3); t.kiv(S,p,cz((27,1,31,-1),(26,3,30,2)),1)
    tutam(t,{3:(18,27),4:(16,28),5:(15,29),7:(14,30),18:(13,30)},L(13,'17 16 9 8 7 7 6 6 7 7 8 10 12 12 14 18 19 16'),p,[(16,6,20,4),(18,6,23,4),(22,7,27,5)],[(17,7,22,5),(24,8,28,6),(27,11,28,15),(20,6,25,4)])
def sakal2(t):
    p=pal('7c4c1c b87c34 d49c48 f0c070'); S=ala({17:(26,27),19:(24,27),20:(16,26),21:(15,25),22:(16,24),23:(17,23),24:(18,21)})
    t.boya(S,p,0); t.koy([(18,20),(19,20)],rgb('b8443f')); t.koy([(17,19),(18,19),(19,19),(20,19)],p[1])
# ---------- kıyafet parçaları ----------
def kol(t,B,taraf,p,alt,bol=1,mansset=None):
    k={27:(-1,1),alt:(-bol,bol)} if taraf=='yakin' else {27:(-1,0),alt:(-bol,bol)}
    S=t.boya(ala(B[taraf],k,0,alt)|({(x,26) for x in range(30,32)} if taraf=='yakin' else set()),p,2)
    if alt>45: t.kiv(S,p,cz((31,40,34,41),(30,43,33,42),(12,41,14,42),(31,48,33,49)),1); t.ekle(cz((31,30,31,37),(32,31,32,34),(31,45,31,47)),p,4); t.ekle([(32,32),(32,33)],p,5)
    if mansset:
        M=[q for q in S if q[1]>alt-3]; t.boya(M,mansset,1)
    return S
def ust(t,B,p,alt,bol=1,yaka='yuvarlak',etek=None):
    S=ala(B['govde'],{26:(0,0),30:(-1,1),alt:(-bol,bol)},26,alt)
    hole={(x,26) for x in range(18,27)}|{(x,27) for x in range(19,26)}
    if yaka=='genis': hole|={(x,y) for y in range(26,31) for x in range(17-(y<29),27)}
    if yaka=='v': hole|={(x,28) for x in range(19,24)}|{(x,29) for x in range(20,23)}
    S-=hole; t.boya(S,p,3); w=ac(B['govde']); t.ekle(cz((27,30,28,36),(26,36,28,37),(15,30,15,33),(14,36,16,38),(24,41,27,40),(16,alt-4,19,alt-3)),p,2); t.ekle(cz((28,31,28,37),(27,38,28,38),(14,31,14,34),(26,42,27,42)),p,1); t.ekle([(x,28 if 19<=x<=23 else 27) for x in range(17,27)],p,2); return S
def pant(t,B,p,sol,sag,alt=85,bel=50,kivrim=True):
    hip=ala(B['govde'],{50:(-1,1),58:(-1,0)},bel,58)
    duz=lambda pr,ek:ala({y:(ac(B[pr])[y][0]+d[0],ac(B[pr])[y][1]+d[1]) for y,d in ek.items()},None,56,alt)
    a=duz('solb',sol); b=duz('sagb',sag); a|={(x,y) for x,y in hip if y>=56 and x<=20}; U=hip|a|b
    t.boya(U,p,3,parca=[U,hip,{q for q in a if q[1]>55 and q not in hip},{q for q in b if q[1]>55 and q not in hip}])
    ls={y:min(x for x,yy in b if yy==y) for y in range(56,alt+1)}
    for y,x in ls.items():                                   # öndeki bacağın kenarı
        if (x-1,y) in a: t.c[x,y]=p[0]; t.k[x,y]=False; t.d.add((x,y))
    m=ls[61]; t.koy(cz((m-1,56,m,60)),p[0]); t.ekle(cz((m-4,55,m-2,56),(m-2,57,m-1,60),(m-3,57,m-2,61)),p,1); t.ekle(cz((m-5,55,m-5,55),(m-4,56,m-3,59)),p,2)
    if not kivrim: t.ekle(cz((13,62,13,68),(26,64,27,69)),p,2); return hip,a,b
    # kasık ve diz kıvrımları, ağarma, kumaş lekeleri (elle)
    t.ekle(cz((m+2,57,m+6,55),(m+2,59,m+5,58),(12,56,15,57),(12,66,15,67),(12,69,16,68),(25,69,28,70),(26,72,30,71),(29,68,31,67)),p,1)
    t.ekle(cz((12,67,16,68),(13,65,14,65),(25,70,29,71),(26,73,29,72),(12,60,13,60),(14,61,15,62),(28,61,29,61),(13,73,14,73),(16,71,16,73),(27,76,28,76),(30,75,31,76)),p,2)
    t.ekle(cz((14,58,14,64),(15,59,15,63),(14,70,14,74),(15,71,15,73),(25,60,26,65),(26,61,27,64),(27,74,28,79),(28,74,29,77)),p,4); t.ekle(cz((14,60,14,62),(14,71,14,72),(26,62,26,63),(28,75,28,76)),p,5)
    for x in range(5,40):                                    # paça ucu: kırık kenarlı koyulaşma
        k=(5,7,4,8,6,3,7,5,9,4,6)[x%11]; t.ekle([(x,y) for y in range(alt-k,alt)],p,2); t.ekle([(x,y) for y in range(alt-k//2,alt)],p,1)
    return hip,a,b
def kotdetay(t,B,p,bel,dugme='e8c878'):
    G=ac(B['govde']); l,mm=G[bel+1]; o=l+7
    t.ekle([(x,bel+3) for x in range(l,mm+1)],p,1); t.ekle([(x,bel+1) for x in range(l+1,o+3)],p,4)
    for x in (l+3,o+4,mm-3): t.ekle(cz((x,bel+1,x,bel+3)),p,1); t.ekle([(x+1,bel+1),(x+1,bel+2)],p,4)
    t.ekle(cz((o,bel+4,o,bel+8)),p,1); t.ekle(cz((o+2,bel+4,o+2,bel+7),(o+1,bel+8,o+2,bel+8)),p,2)
    t.ekle(cz((mm-1,bel+4,mm-4,bel+6),(mm-4,bel+6,mm-7,bel+6)),p,1); t.ekle(cz((mm-1,bel+5,mm-4,bel+7)),p,4)
    t.ekle(cz((l,bel+6,l+2,bel+6),(l+2,bel+4,l+3,bel+5)),p,1); t.koy([(o,bel+2)],rgb(dugme))
def spor(t,p,taban,bag='#ffffff',bilek=0):
    u=84 if bilek else 89
    for k,y in (({u:(11,18),90:(11,18),92:(9,19),94:(6,19),96:(4,19),100:(4,19)},100),({u:(27,34),90:(27,34),93:(26,35),96:(25,36),101:(25,36)},101)):
        S=t.boya(ala(k),p,2); T_=[q for q in S if q[1]>=y-2]; t.boya(T_,taban,0)
        t.ekle(cz((14,90,17,91),(12,95,17,96),(7,97,16,97)) if y==100 else cz((27,97,34,97),(27,92,27,96),(33,91,34,96)),p,2); t.ekle(cz((6,95,9,95),(8,94,9,94)) if y==100 else cz((28,96,31,96)),p,4); t.ekle(cz((13,93,13,96)) if y==100 else [],p,1); t.koy([q for q in T_ if q[1]==y-1 and q[0]%4==0 and not t.k[q]],taban[1])
        b=rgb(bag); t.koy(cz((10,91,12,91),(8,93,10,93)) if y==100 else cz((29,91,31,91),(28,93,31,93),(28,95,31,95)),b)
        if bilek: t.koy(cz((12,86,13,86),(12,88,13,88)) if y==100 else cz((29,86,31,86),(29,88,31,88)),b)
def bot(t,p,taban):
    for k,y in (({80:(11,18),88:(11,18),90:(9,19),92:(6,19),94:(4,20),97:(3,20),101:(3,20)},101),({80:(27,34),89:(27,34),92:(26,35),95:(25,36),102:(25,36)},102)):
        S=t.boya(ala(k),p,2); T_=[q for q in S if q[1]>=y-3]; t.boya(T_,taban,0); t.koy([q for q in T_ if q[1]==y-1 and q[0]%3],taban[2]); t.koy([q for q in T_ if q[1]==y-1 and q[0]%3==1 and not t.k[q]],mix(taban[2],(255,255,255),.15)); t.ekle(cz((6,95,12,95),(12,88,15,88),(8,96,10,96),(13,91,16,92)) if y==101 else cz((27,96,33,96),(29,88,32,88),(29,92,32,92),(29,86,30,86)),p,4); t.ekle(cz((7,95,9,95)) if y==101 else cz((28,96,30,96),(30,92,31,92)),p,5); t.ekle(cz((13,85,16,85),(12,90,17,89),(10,92,17,94)) if y==101 else cz((28,85,33,85),(28,90,33,90),(27,94,34,94)),p,1)
        t.koy([(13,84),(13,87),(12,89)] if y==101 else [(30,84),(30,87),(30,90)],rgb('d8d8e4')); t.kiv(S,p,cz((7,94,10,93)) if y==101 else cz((28,94,31,94)),3)
def kemer(t,B,y=50):
    S=ala(B['govde'],{50:(-1,1),51:(-1,1)},y,y+2); t.boya(S,pal('08080d 14141c 20202a'),0); t.koy([(16,y),(17,y),(18,y),(19,y),(16,y+1),(19,y+1),(16,y+2),(17,y+2),(18,y+2),(19,y+2)],rgb('e8e8f0'))
KOT=pal('16223a 34557e 5a8abb 88b2d8'); KOTA=pal('2a4060 6c94bc 9cc0dc c8e0f0'); SIY=pal('08080e 14141e 262632 3c3c4c'); BEY=pal('9a7884 dccad2 f8f2f4 ffffff'); TAB=pal('4a4456 b0a8b4 f0ecee ffffff')
def kulak(t,p):
    t.boya(ala({12:(25,27),13:(24,28),16:(24,28),17:(25,27),18:(25,26)}),[p[4],p[1],p[2],p[3]],1); t.koy([(24,14),(24,15),(24,16)],p[2]); t.koy([(26,15)],p[1])
def g1(a,t,B):
    p=pal('4a2c6c 9468bc c49ce4 e0c4f4')
    if a=='uzak': kol(t,B,a,p,53,1)
    if a=='bacak': spor(t,BEY,TAB,'#c49ce4'); pant(t,B,KOTA,{56:(-1,0),70:(-1,2),86:(-3,3),91:(-4,3)},{56:(0,1),70:(-1,1),86:(-3,3),92:(-3,4)},91,48)
    if a=='govde':
        S=ust(t,B,p,46,1); t.koy([q for q in S if q[1]>=44 and q[0]%2 and t.c[q]!=p[0]],p[1]); t.kiv(S,p,cz((15,33,16,36),(17,40,22,41)),1)
        for y,xs in ((33,(17,18,21,22)),(34,range(16,24)),(35,range(16,24)),(36,range(17,23)),(37,range(18,22)),(38,(19,20))): t.koy([(x,y) for x in xs],rgb('ff4f9a'))
    if a=='yakin': kol(t,B,a,p,54,1,p)
def g2(a,t,B):
    p=pal('14301c 2c6438 4c9c54 80c878'); r=pal('3c0c14 8c1c2c c8343c e86058')
    if a=='uzak': kol(t,B,a,p,52,1)
    if a=='bacak':
        for part,l in (('solb',-9),('sagb',-9)): S=t.boya(ala(B[part],{70:(0,0),71:(0,0)},70,92),BEY,2); t.koy([q for q in S if q[1] in(72,74) and t.c[q]!=BEY[0]],r[2])
        bot(t,SIY,pal('08080d 14141c 3c3c4c'))
    if a=='govde':
        E=ala({47:(12,28),51:(10,30),57:(8,32),64:(6,34),66:(6,34)}); t.boya(E,r,2)
        t.kiv(E,r,[q for q in E if q[1] in (52,53,59,60)],1); t.kiv(E,r,[(x+round((y-47)*(x-20)/26),y) for x in (13,17,21,25,28) for y in range(48,66)],1); t.kiv(E,r,[(x,y) for x,y in E if y in(56,63)],3)
        S=ust(t,B,SIY,47,0,'genis'); t.koy([(17,27),(17,28),(26,28)],SIY[2])
        G=ala(B['govde'],{26:(0,0),28:(-1,1),48:(-2,2)},26,49); 
        a1={q for q in G if q[0]<=15-(q[1]>40)}; b1={q for q in G if q[0]>=23+(q[1]<30)}
        t.boya(a1,p,0); t.boya(b1,p,2); t.boya({q for q in a1|b1 if q[1]>46},pal('0c1c10 1c4424 2c6438'),0)
        t.koy(cz((24,29,23,33)),rgb('f0c040'))
    if a=='yakin': S=kol(t,B,a,p,53,2,pal('0c1c10 1c4424 2c6438')); t.koy([(31,32),(32,32),(31,33),(32,33)],rgb('f0c040'))
def g3(a,t,B):
    p=pal('8a5410 dc9c24 f8cc48 ffe88c')
    if a=='uzak': kol(t,B,a,p,37,1)
    if a=='bacak': spor(t,pal('5c1018 a8202c d8383c f07068'),TAB)
    if a=='govde':
        S=ust(t,B,p,50,1); t.kiv(S,p,cz((14,34,15,37),(24,40,27,38),(15,45,18,46)),1)
        for y,(l,m) in {31:(16,22),32:(15,23),33:(15,23),34:(15,23),35:(15,23),36:(15,23),37:(16,22)}.items(): t.koy([(x,y) for x in range(l,m+1)],rgb('f47838') if y%2 else rgb('d84c28'))
        pant(t,B,KOT,{56:(-1,1),70:(-1,2),85:(-3,3),90:(-3,4)},{56:(0,1),70:(-1,1),85:(-3,2),91:(-3,3)},90,47); t.koy(cz((12,49,28,49)),KOT[0]); t.koy([(17,48),(18,48)],rgb('f0d070'))
    if a=='yakin': kol(t,B,a,p,38,1)
    if a=='son':
        k=rgb('f0d070')
        for x in (14,20): t.koy(cz((x+1,13,x+4,13),(x+1,18,x+4,18),(x,14,x,17),(x+5,14,x+5,17)),k)
def g4(a,t,B):
    p=pal('200c1c 4c1c3c 742c54 9c4c74'); m=pal('16223a 34557e 5a8abb 88b2d8')
    if a=='uzak': kol(t,B,a,m,51,1)
    if a=='bacak':
        for x in ('solb','sagb'): t.boya(ala(B[x],None,56,92),pal('08080d 14141c 262632'),2)
        bot(t,pal('200c1c 4c1c3c 6c2848 9c4c74'),pal('08080d 14141c 3c3c4c'))
    if a=='govde':
        ust(t,B,p,50,0,'v'); E=ala({46:(11,29),50:(9,31),58:(7,34),68:(5,36),71:(5,36)}); t.boya(E,p,3); t.kiv(E,p,cz((14,52,11,69),(20,53,19,70),(26,52,29,70)),1); t.kiv(E,p,cz((16,54,14,66),(23,54,24,66)),3)
        t.koy([q for q in E if q[1]==69 and t.c[q]!=p[0]],rgb('f0b8cc'))
        for x,y in ((17,35),(20,40),(16,43),(12,60),(17,62),(22,58),(25,64),(30,62),(9,66),(21,67),(32,67)): t.koy([(x,y),(x+1,y)],rgb('f0b8cc'))
        G=ala(B['govde'],{26:(0,0),28:(-1,1),48:(-2,2)},26,46); a1={q for q in G if q[0]<=14}; b1={q for q in G if q[0]>=23}
        t.boya(a1,m,0); S=t.boya(b1,m,2); t.kiv(S,m,cz((25,34,28,34)),0); t.koy([(24,31),(24,38),(24,43)],rgb('f0d070'))
        t.boya(ala({26:(15,18),28:(15,18),30:(16,17)}),m,0); t.boya(ala({26:(24,29),28:(23,28),30:(23,26)}),m,0)
    if a=='yakin': kol(t,B,a,m,51,1,pal('16223a 34557e 88b2d8'))
def g5(a,t,B):
    p=pal('24303c 5c7080 8ca0ac b4c4cc'); 
    if a=='uzak': kol(t,B,a,p,54,1)
    if a=='bacak':
        spor(t,pal('14141c 3c3c4c f4f4f8 ffffff'),pal('4a1c10 c44c20 f47c38'),'#f47c38',1); k=pal('1c2014 3c4428 5c6840 7c8858')
        h,l,r=pant(t,B,k,{56:(-1,1),70:(-2,2),82:(-2,2),88:(-1,2)},{56:(0,2),70:(-1,2),82:(-2,2),88:(-1,1)},87,50)
        S={(x,y) for x in range(28,34) for y in range(66,74)}; t.boya(S,k,1); t.koy(cz((28,68,33,68)),k[0]); S={(x,y) for x in range(9,13) for y in range(65,73)}; t.boya(S,k,1); t.koy(cz((9,67,12,67)),k[0])
        for q in(l,r): t.koy([z for z in q if z[1]>=85],k[1]); t.koy([z for z in q if z[1] in(84,87)],k[0])
    if a=='govde':
        S=ust(t,B,p,54,1); t.koy([q for q in S if q[1] in (52,53) and t.c[q]!=p[0]],p[1]); t.kiv(S,p,cz((13,36,14,39),(25,40,28,38)),1)
        t.boya(ala({43:(15,23),44:(14,24),49:(13,25),51:(13,25)}),p,2)
        t.boya(ala({24:(19,28),25:(16,29),27:(15,30),29:(17,28),30:(19,25)})-{(x,y) for x in range(19,26) for y in (24,25,26)},p,2); t.koy(cz((18,30,18,36),(22,31,22,35)),rgb('f4f4f8'))
    if a=='yakin': kol(t,B,a,p,54,1,pal('24303c 465866 5c7080'))
    if a=='son':
        bt=pal('14141c c44c20 f47c38 ffb070'); t.koy(cz((18,1,26,1),(27,2,28,2),(29,3,29,3),(30,4,30,5),(31,6,31,9)),bt[0]); t.koy(cz((18,2,26,2),(27,3,28,3),(29,4,29,5),(30,6,30,10)),bt[2]); t.koy(cz((19,2,22,2)),bt[3])
        t.boya(ala({11:(26,30),12:(25,31),17:(25,31),18:(26,30)}),SIY,2); t.boya(ala({12:(25,28),13:(24,29),16:(24,29),17:(25,28)}),bt,2,1); t.koy(cz((26,14,27,14),(26,15,26,15)),bt[3])
def g6(a,t,B):
    j=pal('08080d 181820 2c2c3a 58586c')
    if a=='uzak': kol(t,B,a,j,53,1)
    if a=='bacak':
        bot(t,SIY,pal('08080d 14141c 565869')); h,l,r=pant(t,B,pal('0c0c14 24242e 3c3c4a 545464'),{56:(-1,0),70:(-1,1),83:(-1,1)},{56:(0,1),70:(-1,1),83:(-1,1)},83,50)
        te=TEN['acik']
        for x,y in ((13,66),(26,70)): t.koy(cz((x,y,x+4,y)),rgb('d8d8e4')); t.koy(cz((x,y+1,x+4,y+1)),te[1]); t.koy(cz((x+1,y+2,x+3,y+2)),rgb('d8d8e4'))
    if a=='govde':
        S=ust(t,B,BEY,49,0); 
        for y,l,m in ((33,18,20),(34,17,19),(35,16,18),(36,16,21),(37,18,20),(38,17,19),(39,17,18),(40,16,17)): t.koy([(x,y) for x in range(l,m+1)],rgb('e8344c'))
        kemer(t,B,49)
        G=ala(B['govde'],{26:(0,0),28:(-1,1),48:(-1,2)},26,50); t.boya({q for q in G if q[0]<=14},j,0); S=t.boya({q for q in G if q[0]>=23},j,2); t.kiv(S,j,cz((25,33,25,46)),3); t.koy(cz((26,42,28,41)),rgb('b8b8c8'))
        t.boya(ala({26:(14,18),29:(13,17),33:(13,15)}),j,0); t.boya(ala({26:(25,30),29:(23,29),33:(23,27),35:(23,25)}),j,0); t.koy([(15,28),(15,29),(26,28),(26,29),(25,31)],j[3])
    if a=='yakin': S=kol(t,B,a,j,54,1); t.kiv(S,j,cz((30,30,30,36),(31,44,31,49)),3); t.koy([(33,52),(34,52)],rgb('b8b8c8'))
    if a=='son': kulak(t,TEN['acik']); t.koy([(29,y) for y in range(69,73) if 0],0); t.koy(cz((18,29,20,31),(20,31,22,29)),rgb('b8b8c8')); t.koy([(25,19)],rgb('f0f0f8')); [t.c.pop(q) for q in list(t.c) if q[1]>66 and q[0]>30 and t.c[q]==TEN['acik'][0]]
def g7(a,t,B):
    p=pal('3c0c10 8c1c20 c43430 e06850')
    def kare(S): 
        t.koy([q for q in S if (q[1]%6 in(0,1)) and t.c[q]!=p[0]],p[1]); t.koy([q for q in S if q[0]%6 in(0,1) and t.c[q]!=p[0]],p[1]); t.koy([q for q in S if q[1]%6 in(0,1) and q[0]%6 in (0,1) and t.c[q]!=p[0]],rgb('5c1014'))
    if a=='uzak': kare(kol(t,B,a,p,46,1))
    if a=='bacak': bot(t,pal('3c1c0c 80481c b87030 d89850'),pal('1c1010 3c2418 5c3c28')); pant(t,B,KOT,{56:(-1,1),70:(-1,1),86:(-1,2)},{56:(0,1),70:(0,1),86:(-2,2)},86,50)
    if a=='govde':
        ust(t,B,BEY,52,0); G=ala(B['govde'],{26:(0,0),28:(-1,1),54:(-2,2)},26,56); G|={(x,y) for x,y in ala({55:(9,32),57:(10,32)})}
        for S in ({q for q in G if q[0]<=14},{q for q in G if q[0]>=22}): t.boya(S,p,0); kare(S)
        t.boya(ala({26:(14,18),28:(14,18),30:(15,17)}),p,0); t.boya(ala({26:(25,30),28:(23,29),31:(23,26)}),p,0)
    if a=='yakin': kare(kol(t,B,a,p,45,1,None)); 
def g8(a,t,B):
    p=pal('141c4c 283c8c 4060c4 6c8ce4'); kr=pal('8c8078 dcd0bc f8f0dc ffffff')
    if a=='uzak': kol(t,B,a,kr,53,1)
    if a=='bacak':
        for part in ('solb','sagb'): S=t.boya(ala(B[part],None,76,92),BEY,2); t.koy([q for q in S if q[1] in(78,79,82) and t.c[q]!=BEY[0]],p[2])
        spor(t,pal('141c4c 283c8c 4060c4 6c8ce4'),TAB); k=pal('4c3c28 9c8460 ccb488 e4d0a8')
        h,l,r=pant(t,B,k,{56:(-1,1),71:(-2,2)},{56:(0,2),71:(-2,2)},71,50,False); t.kiv(l,k,cz((13,62,13,68)),1); t.kiv(r,k,cz((25,64,26,69)),1)
    if a=='govde':
        ust(t,B,SIY,50,0); G=ala(B['govde'],{26:(0,0),28:(-1,1),50:(-1,1)},26,53); a1={q for q in G if q[0]<=15}; b1={q for q in G if q[0]>=20}
        t.boya(a1,p,0); t.boya(b1,p,3)
        for S in (a1,b1): t.koy([q for q in S if q[1]==51 and t.c[q]!=p[0]],kr[2])
        for y in (33,38,43,48): t.koy([(21,y)],kr[2])
        t.koy(cz((24,32,24,37),(25,32,27,32),(25,34,26,34),(27,33,27,33)),kr[2]); t.boya(ala({25:(26,29),27:(24,29),28:(23,27)}),pal('141c4c 283c8c f8f0dc'),0); t.boya(ala({26:(14,18),28:(14,17)}),pal('141c4c 283c8c f8f0dc'),0)
    if a=='yakin': kol(t,B,a,kr,54,1,pal('141c4c 283c8c 4060c4'))
_g8=g8
def g8(a,t,B):
    _g8(a,t,B)
    if a=='son': kulak(t,TEN['acik'])
def ek1(a,t,B):
    if a=='bacak': kotdetay(t,B,KOTA,48); 
    if a=='govde': t.koy([(17,33),(21,33),(16,34)],rgb('ff94c4')); t.koy([(23,35),(22,36),(21,37),(20,38)],rgb('c42c74'))
    if a=='yakin': t.koy(cz((31,56,33,56)),rgb('e8c050'))
    if a=='son': t.koy(cz((20,24,25,24)),rgb('1a1226')); t.koy([(21,25)],rgb('f0d070'))
def ek2(a,t,B):
    if a=='bacak': t.koy([(12,71),(15,71),(27,71),(30,71)],rgb('ffffff'))
    if a=='govde':
        t.koy(cz((11,47,14,47)),rgb('80c878')); t.koy(cz((23,31,23,45)),rgb('d8a838')); t.koy([(23,y) for y in range(32,46,2)],rgb('8c6818')); t.koy([(18,30),(19,31),(21,31),(22,30)],rgb('b89838')); t.koy([(20,32),(20,33)],rgb('f0d880')); t.koy(cz((25,40,27,39)),rgb('14301c'))
        t.koy(cz((13,49,26,49)),rgb('14141c')); t.koy([(19,49),(20,49)],rgb('e8e8f0'))
    if a=='son': t.koy([(17,18),(21,18),(22,19),(16,19)],rgb('d87858')); t.koy([(26,19),(26,20)],rgb('f0d070')); t.koy(cz((13,5,17,5),(27,5,30,5)),rgb('4c9c54'))
def ek3(a,t,B):
    if a=='govde': kotdetay(t,B,KOT,47); t.koy(cz((17,31,20,31),(16,33,18,33)),rgb('ffb060')); t.koy(cz((20,36,23,36)),rgb('b83c1c')); t.koy(cz((12,62,15,62)),KOT[1])
    if a=='yakin': t.koy(cz((32,51,35,51),(32,53,35,53)),rgb('f0d070')); t.koy([(33,51),(34,53)],rgb('d84c28'))
    if a=='son': t.koy([(17,14),(23,14)],rgb('ffffff')); t.koy([(28,20),(27,21),(29,21),(27,22),(29,22),(28,23)],rgb('f0d070'))
def ek4(a,t,B):
    if a=='govde':
        t.koy(cz((25,34,28,34),(12,36,14,36)),rgb('16223a')); t.koy([(26,35),(13,37)],rgb('f0d070')); t.koy(cz((24,45,30,45),(11,45,14,45)),rgb('88b2d8')); t.koy(cz((13,49,27,49),(13,50,27,50)),rgb('2c1020')); t.koy(cz((17,49,18,49),(17,50,17,50)),rgb('f0d070'))
        t.koy([(x,70) for x in range(7,35,3)],rgb('f0b8cc')); t.koy([(19,30),(20,31),(21,30)],rgb('f0d8e4'))
    if a=='yakin': t.koy([(33,50)],rgb('f0d070'))
    if a=='son': t.koy([(24,18),(24,19)],rgb('f0f0f8'))
def ek5(a,t,B):
    p=None
    if a=='bacak':
        t.koy([(30,69),(11,68)],rgb('9cac70')); t.koy(cz((18,50,18,55)),rgb('3c4428'))
    if a=='govde':
        t.koy(cz((15,44,14,48),(23,44,24,48)),rgb('465866')); t.koy([(18,37),(22,36)],rgb('f47c38')); t.koy(cz((25,33,28,33),(25,34,26,34),(25,35,28,35)),rgb('f47c38')); t.koy([(x,53) for x in range(13,30,2)],rgb('4c606e'))
    if a=='yakin': t.koy([(x,53) for x in range(31,36,2)],rgb('36444e'))
def ek6(a,t,B):
    if a=='bacak': t.koy([(17,51),(18,51)],rgb('08080d'))
    if a=='govde':
        t.koy([(x,50) for x in (13,22,25,28)],rgb('d8d8e4')); t.koy([(19,33),(18,34),(18,37)],rgb('ff8090')); t.koy(cz((23,34,23,47)),rgb('9898a8')); t.koy([(23,y) for y in range(35,47,2)],rgb('484858')); t.koy([(26,27),(28,28),(14,27),(27,30)],rgb('d8d8e4')); t.koy(cz((11,40,13,41)),rgb('b8b8c8'))
        t.koy([(22,52),(23,53),(24,54),(25,55),(26,55),(27,55),(28,54)],rgb('d8d8e4')); t.koy([(22,53),(23,54),(24,55),(28,55)],rgb('08080d'))
    if a=='yakin': t.koy([(31,29),(33,29),(32,30)],rgb('d8d8e4')); t.koy([(32,60)],rgb('d8d8e4'))
def ek7(a,t,B):
    if a=='bacak': kotdetay(t,B,KOT,50)
    if a=='govde': t.koy([(22,y) for y in range(33,55,5)],rgb('f0e0d0')); t.koy(cz((25,35,28,35),(25,36,25,40),(28,36,28,40),(25,40,28,40)),rgb('5c1014')); t.koy([(26,37)],rgb('f0e0d0')); t.koy(cz((19,31,19,34),(18,40,17,46)),rgb('dccad2')); t.koy(cz((18,51,20,51)),rgb('dccad2'))
    if a=='yakin': t.koy(cz((33,51,36,51),(33,52,36,52)),rgb('20202a')); t.koy([(34,51),(35,51),(34,52)],rgb('8cd0e8'))
def ek8(a,t,B):
    if a=='bacak':
        t.koy(cz((13,53,16,53),(26,53,30,55)),rgb('9c8460')); t.koy(cz((18,54,18,58)),rgb('9c8460')); t.koy([(17,53)],rgb('4c3c28')); t.koy([(x,69) for x in list(range(12,19,2))+list(range(26,34,2))],rgb('b09870'))
    if a=='govde': t.koy(cz((26,42,28,44)),rgb('141c4c')); t.koy(cz((13,40,13,43)),rgb('141c4c')); t.koy(cz((24,38,28,38)),rgb('f0c040')); t.koy([(17,31),(18,32),(19,31)],rgb('e8c050'))
    if a=='yakin': t.koy(cz((33,33,35,33),(33,34,33,35),(35,34,35,35),(33,36,35,36)),rgb('4060c4')); t.koy([(34,34),(34,35)],rgb('f0c040'))
for _n in range(1,9):
    def _s(g,e): return lambda a,t,B:(g(a,t,B),e(a,t,B))
    globals()[f'g{_n}']=_s(globals()[f'g{_n}'],globals()[f'ek{_n}'])
def hepsi():
    return [(kisi(KF,'acik','#7c5cc8',s_uzun,g1,kas='#2a1f3a'),'Kadın · zayıf'),(kisi(KF,'acik','#3c9c58',s_topuz,g2,kas='#9c3418'),'Kadın · zayıf'),
     (kisi(KE,'esmer','#7c4c28',s_kivir,g3,kas='#1c0e10',arka=s_kivir_arka,agiz='#8c2c30'),'Kadın · balık etli'),(kisi(KE,'bugday','#4888c0',s_kut,g4,kas='#8c3458'),'Kadın · balık etli'),
     (kisi(EF,'bugday','#6c8c3c',s_daginik,g5,0,kas='#4c2818'),'Erkek · zayıf'),(kisi(EF,'acik','#2c8c94',s_mullet,g6,0,kas='#14606c'),'Erkek · zayıf'),
     (kisi(EE,'koyu','#5c3018',s_kisa,g7,0,kas='#100a10',sonra=sakal),'Erkek · balık etli'),(kisi(EE,'acik','#4888c0',s_topuzlu,g8,0,kas='#a86c28',sonra=sakal2),'Erkek · balık etli')]
if __name__=='__main__':
    s=8; cw,ch=W*s+8,H*s+56; o=Image.new('RGB',(cw*4,ch*2),(143,192,228)); d=ImageDraw.Draw(o)
    f=ImageFont.truetype(sorted(glob.glob('/usr/share/fonts/**/DejaVuSans-Bold.ttf',recursive=True))[0],24)
    for i,(t,ad) in enumerate(hepsi()):
        X,Y=i%4*cw,i//4*ch
        def kut(x,y,v): d.rectangle([X+(x+PX)*s,Y+(y+PY)*s,X+(x+PX)*s+s-1,Y+(y+PY)*s+s-1],fill=v)
        for a,b,y in ((1,40,100),(4,38,101),(8,34,102)):
            for x in range(a,b): kut(x,y,(111,159,198))
        for (x,y),v in t.c.items(): kut(x,y,v)
        d.text((X+cw//2,Y+ch-26),f'{i+1}. {ad}',font=f,fill=(20,32,46),anchor='mm')
    o.save('../avatar-sekiz-karakter-v2.png')
