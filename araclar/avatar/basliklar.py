# Başlıklar ve aksesuarlar. H = 'baslik' rengi (kişinin seçtiği).
from alti2 import *
H=kp('4c0610 7c0f1c b01c2c d43c44','3a040c'); PEM=pal('a03868 d868a0 ffa8d0 ffd4e8'); FUS=kp('6c0850 b00c84 ff1cb0 ff8cd8','4c0438'); YAP=kp('0c4c20 1c7c34 34b454 7ce08c','08381a'); KAR=pal('5c3c20 8c6038 b88850 dcb078'); ACI=pal('8c6000 d09400 ffd22c fff0a0')
def E_(t,p): return lambda n,*c:t.ekle(cz(*c),p,n)
def disk(cx,cy,r): return {(x,y) for x in range(int(cx-r)-1,int(cx+r)+2) for y in range(int(cy-r)-1,int(cy+r)+2) if (x-cx)**2+(y-cy)**2<=r*r+.8}
def sapka(t):                                         # beyzbol şapkası: siperlik önde (solda)
    R(t,{-2:(19,26),-1:(16,29),1:(14,31),4:(12,32),8:(12,33),10:(30,33)},H); E=E_(t,H)
    E(4,(18,0,15,5),(19,0,17,4)); E(5,(17,1,16,3)); E(1,(24,-1,25,8),(20,-1,18,2),(28,0,30,7),(30,3,31,8)); E(2,(25,-1,26,8),(29,1,31,6)); t.ekle([(x,8) for x in range(13,32)],H,1)
    R(t,{-3:(21,24),-2:(20,25)},H); t.ekle([(22,-3),(22,-2)],H,5)
    S=R(t,{6:(8,17),7:(4,20),8:(2,21),9:(1,20),10:(2,13),11:(4,9)},H); E(5,(6,7,13,7)); E(4,(4,8,14,8),(9,6,15,6)); E(1,(3,9,18,9),(4,10,11,10)); t.koy([(x,8) for x in range(5,19,2)],H.r[1])
    R(t,{1:(16,21),2:(15,22),5:(15,22),6:(16,21)},BEY); t.koy([(17,2),(18,2),(19,2),(17,3),(20,3),(17,4),(18,4),(19,4),(17,5)],H.r[1])
def bere(t):
    S=R(t,{-3:(19,26),-2:(16,29),0:(13,31),4:(11,32),6:(11,33)},H)
    for x0,x1 in ((15,12),(18,16),(21,20),(24,24),(27,28),(29,32)): t.ekle(cz((round(22+(x0-22)*.7),-1,x1,5)),H,1); t.ekle(cz((round(22+(x0-22)*.7)+1,-1,x1+1,5)),H,4)
    C=R(t,{5:(10,33),6:(9,34),10:(9,34),11:(10,33)},H); t.ekle(C,H,3); t.ekle([q for q in C if q[0]%3==0],H,1); t.ekle([q for q in C if q[0]%3==1 and q[0]<26],H,5); t.ekle([(x,10) for x in range(9,35)],H,2)
    P_=R(t,{-10:(21,23),-9:(19,25),-8:(18,26),-5:(18,26),-4:(19,25),-3:(20,24)},BEY); t.ekle([(x,y) for x,y in P_ if (x*2+y)%3==0],BEY,2); t.ekle([(23,-4),(24,-5),(24,-4),(22,-3)],BEY,1); t.ekle([(20,-8),(21,-8),(20,-7),(21,-9)],BEY,5)
def bandana(t):
    R(t,{8:(31,35),9:(32,38),11:(34,40),13:(36,41),15:(38,41)},H); R(t,{10:(31,34),12:(32,36),15:(33,37),18:(34,37),20:(35,36)},H); E_(t,H)(4,(34,10,38,13),(33,12,35,17)); E_(t,H)(1,(33,10,39,14),(34,12,36,18))
    S=R(t,{5:(15,29),6:(13,31),7:(12,32),9:(11,33),10:(11,33),11:(13,31)},H); t.ekle([(x,6) for x in range(14,24)],H,4); t.ekle([(x,10) for x in range(12,33)],H,1)
    for x in (14,19,24,29): t.koy([(x,8),(x+1,7),(x+1,9),(x+2,8)],BEY.r[4]); t.koy([(x+1,8)],H.r[5])
    for x in (17,22,27): t.koy([(x,7),(x,9)],BEY.r[3])
    R(t,disk(32,9,2),H); t.koy([(31,8)],H.r[5])
def toka(t):
    for dx,dy in ((0,0),(2,4)):
        R(t,{6+dy:(25+dx,30+dx),7+dy:(24+dx,31+dx),8+dy:(24+dx,31+dx),9+dy:(25+dx,30+dx)},H,duz=True); t.ekle([(x+dx,7+dy) for x in range(25,29)],H,5); t.ekle([(x+dx,8+dy) for x in range(26,31)],H,1)
    R(t,disk(25,7.5,2),H); t.koy([(24,7),(25,7)],H.r[5]); t.koy([(25,8)],ACI.r[3])
def cicek(t):
    R(t,{9:(22,24),10:(20,24),11:(20,23)},YAP); R(t,{9:(33,35),10:(33,37),11:(34,37)},YAP); t.koy([(22,10),(35,10)],YAP.r[5])
    import math as m
    for k in range(5):
        a=-m.pi/2+k*2*m.pi/5; cx,cy=28.5+3.4*m.cos(a),6.5+3.4*m.sin(a); D=R(t,disk(round(cx),round(cy),2.3),H); t.koy([(round(cx),round(cy)-1),(round(cx)-1,round(cy))],H.r[5])
    R(t,disk(28.5,6.5,1.6),ACI); t.koy([(28,6)],ACI.r[5])
def kay(t,f,dy):                                      # çizimi aşağı kaydır
    g=T(); f(g)
    for q in g.c: n=(q[0],q[1]+dy); t.c[n]=g.c[q]; t.k[n]=g.k.get(q,False); g.m.get(q) and t.m.__setitem__(n,(g.m[q][0],g.m[q][1]+t.z,g.m[q][2])); (t.d.add if q in g.d else t.d.discard)(n)
    t.z+=g.z
def tac(t):
    S=ala({0:(14,30),1:(13,31),3:(13,31),4:(14,30)})
    for x,h in ((13,-4),(18,-6),(22,-8),(26,-6),(31,-4)):
        for y in range(h,1): w=(y-h)*.42; S|={(q,y) for q in range(round(x-w),round(x+w)+1)}
    R(t,S,ALT); t.ekle([(x,2) for x in range(14,24)],ALT,5); t.ekle([(x,3) for x in range(14,31)],ALT,1); t.ekle(cz((18,-3,17,0),(22,-5,21,0),(26,-3,25,0)),ALT,5); t.ekle(cz((19,-2,20,0),(23,-4,24,0),(27,-2,28,0)),ALT,1)
    for x,y,c,a in ((16,2,'e02840','ff98a8'),(22,1,'20c8f0','c0f4ff'),(28,2,'30b858','a8f0b8')): t.koy([(x,y),(x+1,y),(x,y-1),(x+1,y-1)],K(c)); t.koy([(x,y-1)],K(a))
    for x,y in ((13,-5),(18,-7),(22,-9),(26,-7),(31,-5)): t.koy([(x,y-1),(x-1,y),(x,y),(x+1,y),(x,y+1)],ALT.r[3]); t.koy([(x-1,y)],ALT.r[5]); t.koy([(x+1,y),(x,y+1)],ALT.r[1]); t.koy([(x-1,y-1),(x+1,y-1),(x,y-2),(x-2,y),(x+2,y),(x-1,y+1),(x+1,y+1)],ALT[0])
def taz(t): # kulak bandı
    S={q for q in ala({-1:(18,27),0:(15,30),2:(13,31),5:(12,32),8:(11,33)}) if q not in ala({1:(18,27),2:(16,29),4:(14,30),8:(13,31)})}; R(t,S,H); t.ekle(cz((15,1,13,4)),H,5)
def kedi(t):
    taz(t)
    for a,b,c,i in (((11,4),(13,-8),(19,0),((14,-4),(13,1),(17,0))),((25,0),(31,-8),(33,4),((30,-4),(27,0),(31,2)))):
        S=cok_(a,b,c); R(t,S,H); t.koy([q for q in cok_(*i) if q in S and not t.k.get(q)],PEM.r[3]); t.ekle([q for q in S if q[0]<=a[0]+3 and q not in cok_(*i)],H,4)
        t.koy([i[0],(i[0][0],i[0][1]+1)],PEM.r[1])
def cok_(*nk):
    from saclar import cok; return cok(*nk)
def tavsan(t):
    B=BEY; S={q for q in ala({-1:(18,27),0:(15,30),2:(13,31),5:(12,32),8:(11,33)}) if q not in ala({1:(18,27),2:(16,29),4:(14,30),8:(13,31)})}; R(t,S,B)
    R(t,{-18:(14,16),-16:(12,17),-10:(12,18),-3:(14,19),1:(15,19)},B); t.koy(ala({-14:(14,15),-9:(14,16),-3:(16,17)}),PEM.r[3]); t.koy(cz((16,-9,17,-3)),PEM.r[1])
    R(t,{-15:(27,31),-13:(26,33),-9:(26,32),-3:(25,30),1:(25,29)},B); R(t,{-15:(31,36),-14:(30,39),-12:(32,40),-8:(35,40),-6:(37,39)},B); t.koy(ala({-9:(28,29),-3:(27,28)}),PEM.r[3]); t.koy(cz((34,-12,37,-9)),PEM.r[3]); t.ekle(cz((31,-12,33,-11)),B,1)
def kulaklik(t):
    D=SIY; S={q for q in ala({-2:(18,27),-1:(15,30),1:(13,32),4:(12,33),11:(12,33)}) if q not in ala({0:(18,27),1:(15,30),3:(14,31),11:(14,31)}) and (q[0]>22 or q[1]<8)}; R(t,S,D); t.ekle(cz((18,-1,24,-1)),D,5)
    R(t,{10:(27,32),11:(26,33),18:(26,33),19:(27,32)},D); R(t,{11:(25,29),12:(24,30),17:(24,30),18:(25,29)},FUS); t.koy(ala({13:(26,28),16:(26,28)}),FUS.r[4]); t.koy([(26,13),(27,13),(26,14)],FUS.r[5]); t.koy([(28,16),(27,16)],FUS.r[1])
    R(t,{9:(10,12),10:(9,12),17:(9,12),18:(10,12)},FUS); t.koy(cz((19,20,16,21),(20,19,24,18)),K('16161f')); t.koy([(16,21),(15,21)],K('3a3a4a'))
def kupe(t): t.koy([(27,18),(27,19),(26,20),(27,20),(28,20),(27,21)],K('f8c830')); t.koy([(27,18),(26,20)],K('fff0a0')); t.koy([(27,21),(28,20)],K('b07810'))
def atki2(t): atki(t,KIR,ALT,'serit',21,46)
def kagit(t):
    R(t,{70:(34,40),86:(34,40)},BEY); t.koy([(x,78) for x in range(35,40,2)],BEY.r[1]); t.ekle([(39,y) for y in range(71,86)],BEY,1); t.ekle([(35,y) for y in range(71,86)],BEY,5); t.koy([(35,85),(37,85),(39,85)],BEY[0])
    G=R(t,{57:(31,38),58:(28,40),60:(27,41),71:(27,41),73:(28,40),74:(31,38)},BEY); t.ekle([q for q in G if q[0]>=38],BEY,1); t.ekle([q for q in G if q[0] in(36,37)],BEY,2); t.ekle([(x,y) for x,y in G if y>=72],BEY,1)
    F=R(t,{58:(28,32),59:(27,34),61:(26,35),70:(26,35),72:(27,34),73:(28,32)},BEY); t.ekle(F,BEY,3); t.koy([q for q in ala({61:(29,32),62:(28,33),69:(28,33),70:(29,32)})-ala({62:(29,32),63:(29,32),68:(29,32),69:(29,32)})],BEY.r[1])
    R(t,{63:(29,32),64:(29,32),67:(29,32),68:(29,32)},KAR); t.koy(ala({64:(30,31),67:(30,31)}),K('3a2410')); t.koy([(30,67),(31,67)],KAR.r[1])
BAS={'sapka':sapka,'bere':bere,'bandana':bandana,'toka':toka,'cicek':cicek,'tac':lambda t:kay(t,tac,2),'kedi':lambda t:kay(t,kedi,2),'tavsan':lambda t:kay(t,tavsan,2)}
