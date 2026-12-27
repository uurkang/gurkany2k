import cift as C, sekiz2 as Z, sys
from sekiz2 import *
from cift import kp,ERK,BT,DR
from dort import KF
K=rgb
ACIK=pal('a0605c e0a090 fbe0d0 fff0e6 b8605c',1); BUG=pal('7e3c28 bc764e e0a67e f0c29e 984a34',1); KOYU=pal('2a130c 4c2614 70401f 8a5630 3a1a0e',1)
KAZ=kp('4c0610 7c0f1c b01c2c d43c44','3a040c'); YES=kp('0c3c1c 14602c 239448 4cc470','0a2c14'); KIR=kp('6c0c14 a81c24 d8303a f4686a','4c0810'); BEY=pal('8a8c9c c2c6d4 f2f4f8 ffffff'); ALT=kp('7c4c08 c88c14 f8c830 fff0a0','5c3808')
SIY=kp('0a0a12 16161f 292a36 454656','05050c'); BOR=kp('2c0c18 4c1626 742c40 96485a','200810'); MAV=kp('0c3078 1c54b4 3480ec 78b4ff','0a2460'); KAH=kp('4c2c10 80502a b07c44 d4a468','3c2008'); BSA=pal('7e8496 b8bed0 e8ecf4 ffffff'); GSA=kp('3c3e46 686b76 969aa6 c4c8d2','2c2e36'); TSA=kp('7c2c04 c85c0c f48c20 ffbc60','5c2004'); MOR=kp('34106c 5c24a4 8c48d8 b880f4','280c54')
def R(t,s,p,**k): return t.boya(ala(s) if isinstance(s,dict) else s,p,**k)
def des(t,pts,p):                                   # desen: kumaşın ışığını takip eder
    for q in pts:
        if q in t.m and not t.k.get(q):
            r=t.m[q][2].r; v=r.index(t.c[q]) if t.c[q] in r else 3; t.c[q]=p.r[v]; t.d.add(q)
def govde_s(e,alt=53):
    d={25:(17,28),26:(15,30),27:(13,31),28:(12,32),30:(12,32),36:(12,31),42:(13,29),48:(12,29),53:(11,30)} if e else {25:(17,27),26:(15,29),27:(14,30),28:(13,31),30:(13,30),36:(13,29),42:(14,27),46:(13,28),47:(12,28),53:(11,30)}
    return ala(d,None,0,alt)-{(x,25) for x in range(20,26+e)}-{(x,26) for x in range(21,25+e)}
YK=[{26:(28,30),27:(28,31),28:(28,32),29:(28,33),38:(28,33),46:(28,34),54:(29,35)},{26:(29,31),27:(29,33),28:(29,34),30:(29,35),38:(30,35),46:(30,36),54:(30,36)}]
UK=[{27:(14,17),28:(12,16),30:(11,15),38:(10,14),46:(9,14),54:(8,13)},{27:(13,16),28:(12,16),30:(11,15),38:(10,15),46:(9,14),54:(9,13)}]
def kiv_kol(t,p,e): t.ekle(cz((31,40,34,42),(30,44,33,43),(31,49,34,50)),p,1); t.ekle(cz((31,41,34,43),(30,45,33,44)),p,2); t.ekle(cz((31,31,31,38),(32,32,32,36),(32,46,32,48)),p,4); t.ekle([(32,33),(32,34)],p,5)
def uzak(t,p,e,mans=None):
    S=R(t,UK[e],p); t.ekle(S,p,2); t.ekle([q for q in S if q[1]<34 or q[0]>12],p,1); t.ekle(cz((10,41,13,43),(9,48,12,49)),p,1)
    if mans: R(t,[q for q in S if q[1]>50],mans)
    return S
def kazak(t,a,e):
    if a=='uzak':
        S=uzak(t,KAZ,e,YES); des(t,[(x,y) for x,y in S if y in(36,46) and x%2 or y in (37,47) and x%2==0],BEY)
    if a=='govde':
        S=R(t,govde_s(e),KAZ); t.ekle(cz((26,37,29,36),(25,41,28,40),(15,31,15,36),(16,44,20,45)),KAZ,1); t.ekle(cz((18,30,18,31),(17,33,17,36)),KAZ,4)
        H=[q for q in S if q[1]>=51]; R(t,H,YES); t.ekle([q for q in H if q[0]%2],YES,1)
        zz=[(x,y) for x,y in S if (y==30 and x%2) or (y==31 and x%2==0) or (y==47 and x%2) or (y==48 and x%2==0) or (y in(32,46) and x%4==1)]; des(t,zz,BEY)
        A=[(33,20,20),(34,19,21),(35,18,22),(36,17,23),(37,19,21),(38,18,22),(39,17,23),(40,16,24),(41,18,22),(42,17,23),(43,15,25)]
        ag=[(x,y) for y,l,m in A for x in range(l,m+1)]; des(t,ag,YES); t.koy([(m,y) for y,l,m in A if y>34],YES.r[1]); t.koy([(l,y) for y,l,m in A if y>34],YES.r[4])
        t.koy([(20,33),(19,34),(20,34),(21,34),(20,32)],K('f8c830')); t.koy([(20,33)],K('fff0a0')); t.koy([(20,44),(20,45),(21,44),(21,45)],K('80502a')); t.koy([(18,39),(22,36)],K('ff5fa8')); t.koy([(21,41),(17,42)],K('38d8f8')); t.koy([(19,37),(23,43)],K('f8c830')); t.koy([(16,42),(22,39)],K('f2f4f8'))
    if a=='yakin':
        S=R(t,YK[e],KAZ); kiv_kol(t,KAZ,e); des(t,[(x,y) for x,y in S if (y==36 and x%2) or (y==37 and x%2==0) or (y==46 and x%2) or (y==47 and x%2==0) or (y in(38,45) and x%4==1)],BEY)
        M=[q for q in S if q[1]>=51]; R(t,M,YES); t.ekle([q for q in M if q[0]%2],YES,1)
def pant2(t,p,alt=88,serit=False,sort=False):
    hip=ala({47:(12,28),50:(12,28),53:(12,29),55:(11,30),58:(11,31)}); a=ala({56:(11,20),66:(11,19),76:(11,18),90:(11,18)},None,56,alt); b=ala({56:(18,31),60:(20,31),66:(22,32),74:(24,33),82:(26,34),90:(27,34)},None,56,alt)
    a|={(x,y) for x,y in hip if y>=56 and x<=19}; t.boya(hip|a|b,p,parca=[hip|a|b,hip,{q for q in a if q not in hip},{q for q in b if q not in hip}])
    for y in range(57,alt+1):
        x=min(q[0] for q in b if q[1]==y)
        if (x-1,y) in a: t.koy([(x,y)],p[0])
    t.koy(cz((17,56,18,56),(19,57,20,58)),p[0]); E=lambda n,*c:t.ekle(cz(*c),p,n)
    E(1,(17,58,18,62),(12,66,15,67),(13,69,16,68),(25,68,28,69),(26,71,30,70),(12,84,15,85),(28,83,31,84),(22,58,25,57)); E(2,(12,67,16,68),(25,69,29,70),(12,82,14,83),(29,81,32,82)); E(4,(13,59,13,64),(14,60,14,63),(25,60,26,65),(13,72,13,78),(27,73,29,79)); E(5,(13,60,13,62),(25,61,25,62),(28,75,28,77))
    if serit:
        for y in range(52,alt+1):
            xb=max((q[0] for q in b if q[1]==y),default=None); xa=min((q[0] for q in a if q[1]==y),default=None)
            if xb and y>57: t.koy([(xb-1,y),(xb-2,y)],K('eef0f6')); t.koy([(xb-1,y)],K('b8bccc'))
            if xa and y>57: t.koy([(xa+1,y)],K('dfe2ec'))
def bot2(t,p=BT,taban=True):
    S=R(t,{84:(11,18),88:(11,18),89:(10,18),90:(9,18),91:(6,18),92:(5,18),93:(4,18),94:(4,19),95:(4,20),96:(3,20),98:(3,20),99:(3,18),100:(3,13),101:(4,11)},p,duz=True); E=lambda n,*c:t.ekle(cz(*c),p,n)
    E(0,*[(4,y,19,y) for y in range(85,101)]); E(1,(12,86,12,88),(15,87,15,94),(16,88,16,93),(8,92,12,92),(10,93,10,95),(5,95,9,95),(12,94,14,94)); E(3,(10,90,11,90),(11,91,12,91),(16,89,16,90),(6,93,9,93),(6,94,9,94),(7,92,8,92),(4,97,14,97),(4,98,12,98),(13,96,18,96),(15,95,19,95)); E(4,(7,93,8,93),(6,97,10,97),(16,95,18,95)); E(5,(7,93,7,93),(7,97,9,97)); E(3,(5,99,5,99),(7,99,8,99),(10,99,11,99)); E(2,(13,98,16,98))
    R(t,{84:(28,34),88:(28,35),92:(28,35),93:(27,35),95:(27,36),96:(26,36),100:(26,36),101:(28,35)},p,duz=True)
    E(0,*[(27,y,35,y) for y in range(85,101)]); E(1,(29,87,29,89),(33,89,33,89),(29,92,33,92),(34,93,34,95),(28,96,34,96)); E(3,(30,90,33,90),(29,93,33,93),(30,94,33,94),(28,97,34,97),(28,98,34,98)); E(4,(31,93,32,93),(29,97,33,97)); E(5,(31,93,31,93),(30,97,31,97)); E(3,(29,99,29,99),(31,99,32,99),(34,99,34,99))
def cizme(t,kurk):                                   # uzun siyah çizme
    for s in ({74:(10,19),80:(10,18),88:(11,18)},{74:(24,34),80:(26,35),88:(27,35)}):
        S=R(t,s,BT,duz=True); t.ekle(S,BT,1)
    t.ekle(cz((12,76,12,86),(28,77,29,86)),BT,4); t.ekle(cz((13,76,13,84),(29,78,30,86)),BT,3); t.ekle(cz((15,80,17,81),(13,84,16,85),(31,82,33,83),(29,87,32,86)),BT,0)
    bot2(t); t.koy([],0)
    for q in list(t.c):
        if q[1] in(84,85) and t.m.get(q,(0,0,None))[2] is BT and not (q[0] in (11,18,27,28,35)): t.c[q]=BT.r[1]
    if kurk:
        for x0,x1 in ((8,20),(23,36)):
            S=R(t,{72:(x0+1,x1-1),73:(x0,x1),76:(x0,x1),77:(x0+1,x1-1)},BEY); t.ekle([(x,75+(x%3==0)) for x in range(x0,x1)],BEY,2); t.ekle([(x,76) for x in range(x0,x1,2)],BEY,1)
        for x in (14,30): t.koy([(x,87),(x+1,87),(x,88),(x+1,88)],K('f8c830')); t.koy([(x,87)],K('fff0a0')); t.koy([(x+1,88)],K('a87010'))
def cinayak(t,corap):
    for part,x0,x1 in (('solb',10,18),('sagb',27,34)):
        S=R(t,{78:(x0+(0 if x0==10 else -1),x1),90:(x0+1,x1)},corap); des(t,[q for q in S if q[1]%4 in(0,1)],KIR)
    S=R(t,{88:(10,18),90:(9,18),92:(6,18),93:(4,18),94:(3,19),97:(3,19),98:(4,18),99:(6,16)}|{},YES); S2=R(t,{88:(27,35),92:(27,35),94:(26,36),98:(26,36),99:(27,35),100:(28,34)},YES)
    R(t,{86:(2,4),87:(1,4),88:(1,3),90:(0,3),92:(1,4),94:(2,5)},YES); R(t,{89:(22,24),90:(21,24),92:(21,24),93:(21,25),94:(22,27),96:(23,28),97:(25,29)},YES); t.ekle(cz((3,94,5,94),(4,95,4,96),(25,95,28,95),(27,96,29,96)),YES,3); t.koy([(3,93),(3,94),(4,94)],YES.r[3]); t.koy([(26,94),(26,95),(26,96),(27,95),(27,96),(27,97),(27,94)],YES.r[3])
    t.ekle(cz((6,93,10,93),(5,94,9,94),(29,93,32,93),(29,94,32,94)),YES,5); t.ekle(cz((5,97,17,97),(12,94,13,96),(28,98,34,98),(4,98,15,98)),YES,1); t.ekle(cz((11,91,15,92),(29,91,33,91)),YES,2)
    for x0,x1 in ((9,19),(26,36)):
        Zg={(x,y) for x in range(x0,x1+1) for y in range(86,89+(0 if (x-x0)%4 in(0,) else 1 if (x-x0)%4 in(1,3) else 2))}; R(t,Zg,KIR); t.koy([(x,91) for x in range(x0+2,x1,4)],K('f8c830'))
    for x,y in ((1,83),(21,85)):
        R(t,{y:(x+1,x+2),y+1:(x,x+3),y+2:(x,x+3),y+3:(x+1,x+2)},ALT); t.koy([(x+1,y+1)],K('fff0a0')); t.koy([(x+1,y+2)],K('7c4c08'))
def atki(t,p,q_,tur,ux=15,boy=44):
    U=R(t,{30:(ux,ux+5),boy-3:(ux-1,ux+5),boy:(ux-1,ux+5)},p)
    B=R(t,{24:(18,28),25:(16,29),26:(15,30),29:(15,30),30:(17,29)},p); t.ekle(cz((17,28,27,28),(18,27,20,27),(24,29,28,28)),p,1); t.ekle(cz((18,25,24,25),(17,26,20,26)),p,4)
    if tur=='serit': des(t,[z for z in U if (z[1]-28)//3%2],q_); des(t,[z for z in B if ((z[0]+z[1]//2))//3%2],q_)
    else: t.koy([z for z in [(x,26+(x//3)%2*2) for x in range(17,30,3)]+[(ux+1+(y//4)%2*2,y) for y in range(30,boy-2,4)] if not t.k.get(z)],K('f2f6ff')); t.koy([(ux+2+(y//4)%2*2,y+1) for y in range(30,boy-3,4)],p.r[4])
    t.koy([(x,boy+1) for x in range(ux-1,ux+6,2)],p.r[3] if tur!='serit' else BEY.r[3]); t.koy([(x,boy+2) for x in range(ux-1,ux+6,2)],p.r[1] if tur!='serit' else BEY.r[1])
def noelsapka(t):
    R(t,{-5:(18,26),-4:(15,30),-3:(14,33),-1:(12,35),2:(12,36),6:(12,37),9:(12,37),11:(32,37)},KIR)
    t.ekle(cz((16,-3,14,1),(17,-3,15,1),(18,-2,16,2),(22,-3,20,1)),KIR,4); t.ekle(cz((16,-2,14,2)),KIR,5); t.ekle(cz((24,-3,27,1),(27,1,30,6),(29,-2,32,4),(20,3,24,6),(33,2,34,9)),KIR,1); t.ekle(cz((25,-3,28,1),(28,1,31,6),(21,4,25,7)),KIR,2)
    S=R(t,{6:(12,31),7:(10,32),10:(10,32),11:(11,32)},BEY); t.ekle(cz((12,10,30,10)),BEY,2); t.ekle([(x,10-(x%4==0)) for x in range(12,32,2)],BEY,1); t.ekle([(x,8) for x in range(12,24,3)],BEY,5)
    P_=R(t,{10:(34,37),11:(33,38),12:(32,39),15:(32,39),16:(33,38),17:(34,37)},BEY); t.ekle(cz((34,15,37,15),(37,12,37,14)),BEY,2); t.ekle(cz((35,16,36,16),(38,13,38,14)),BEY,1)
def cinsapka(t):
    S=R(t,{-14:(24,25),-12:(23,26),-8:(21,27),-4:(18,29),0:(15,30),4:(13,31),7:(12,32)},YES); des(t,[q for q in S if (q[1]+(q[0]-14)//5+20)%7<3],KIR); t.ekle(cz((20,-4,17,3)),YES,5)
    B={(x,y) for x in range(10,34) for y in range(6,10+(1 if x%4 in(0,2) else 2 if x%4==1 else 0))}; R(t,B,KIR); t.ekle([(x,7) for x in range(12,24)],KIR,4); t.koy([(x,11) for x in range(13,33,4)],K('f8c830')); t.koy([(x,12) for x in range(13,33,4)],K('a87010'))
    R(t,{-17:(24,25),-16:(23,26),-15:(23,26),-14:(24,25)},ALT); t.koy([(24,-16)],K('fff0a0'))
def cinkulak(t,p):
    R(t,{9:(33,35),10:(31,35),11:(29,34),12:(27,34),13:(25,33),14:(25,32),15:(25,31),16:(25,29),17:(25,27)},p); t.ekle(cz((27,14,32,11),(27,15,30,13)),p,1); t.ekle(cz((26,14,26,16)),p,3)
def kisi6(e,p,giy,yuz,sac=None,sapka=None,kulak=True,son=None,arka=None,ten_el=None):
    B=ERK if e else KF; t=T()
    if arka: arka(t)
    t.boya(ala(B['uzak'],None,52),p); t.ekle(ala(B['uzak'],None,52),p,2)
    giy(t,'uzak',e); giy(t,'bacak',e)
    t.boya(ala(B['boyun']),p); giy(t,'govde',e); G={q for q in t.c if q[1]>=25 and t.m.get(q,(0,0,None))[2] is not p}
    giy(t,'once',e); t.boya(ala(B['yakin'],None,48),p); d=min(x for x,y in ala(B['yakin']) if y==58)
    t.koy([(d+3,56),(d+3,57),(d+3,58)],p[4]); t.koy([(d+3,55),(d+5,59)],p.r[2]); t.koy(cz((d+2,60,d+4,60)),p[1])
    giy(t,'yakin',e); giy(t,'el',e)
    KFA={y:v for y,v in B['kafa'].items() if y<17}; KFA.update({17:(14,29),18:(14,28),19:(14,27),20:(15,26),21:(16,24),22:(17,22)}); YUZ=ala(KFA)
    atk={q for q in t.c if q[1]<28 and t.m.get(q,(0,0,None))[2] not in (p,None)}
    t.boya(YUZ,p); S0={q for q in YUZ}
    for q in ala(B['boyun']): 
        if q not in YUZ and q not in atk and not t.k.get(q): t.c[q]=p[1]
    yuz(t,p); SAC=sac(t) if sac else set()
    if kulak=='cin': cinkulak(t,p)
    if sapka: sapka(t)
    ust={q for q in t.c if t.m.get(q,(0,0,None))[2] is not p}
    t.c=t.bitir(); c=t.c; n0,n1=20,25+e
    for q in [q for q in t.m if t.m[q][2] is p and 17<q[1]<28 and q not in YUZ and 15<q[0]<30]:
        if not(n0<=q[0]<=n1): c.pop(q,None)
    for y in range(18,27):
        for x in range(n0,n1+1):
            q=(x,y)
            if q in YUZ or q in ust or q in atk: continue
            g=y+(x<=n0+1)-(x>=n1-1); c[q]=mix(p[0],p[1],.35) if x in(n0,n1) and y<25 else p[1] if g<24 else mix(p[1],p[2],.32) if g<25 else mix(p[1],p[2],.62)
    for q in ((17,22),(18,22),(19,22),(20,22),(21,22),(22,22),(23,21),(24,21),(25,20),(26,20),(27,19),(28,18)):
        if q not in ust and t.m[q][2] is p and q not in t.d: c[q]=mix(p[0],p[1],.2)
    if kulak is True:
        for y,r in ((14,'ttsss'),(15,'tsttk'),(16,'tstsk'),(17,'tttsk')):
            for i,ch in enumerate(r):
                if (23+i,y) not in ust and (23+i,y) not in t.d: c[23+i,y]={'t':p[2],'s':p.r[2],'k':p.r[1]}[ch]
    if son: son(t)
    return t
kr=K('140c14')
def goz(t,p,tur,ren,kas,iki=True):
    for x in (16,21):
        if tur=='uykulu': t.koy([(x-1,15),(x,15),(x+1,15),(x+2,15)] if x==21 else [(x-1,15),(x,15),(x+1,15)],kr); t.koy([(x,16),(x+1,16)],K(ren)); t.koy([(x,16)],mix(K(ren),kr,.45)); t.koy([(x,17),(x+1,17)],p.r[2]); t.koy([(x,14),(x+1,14)],p.r[2])
    k=K(kas); return k
def tup(t,p,x): t.koy([(18,18)],p.r[2])

def cubuk(a,b,w):
    (x0,y0),(x1,y1)=a,b; S=set()
    if abs(y1-y0)>=abs(x1-x0):
        for y in range(min(y0,y1),max(y0,y1)+1):
            x=round(x0+(x1-x0)*(y-y0)/(y1-y0)); S|={(x+i,y) for i in range(-(w//2),w-w//2)}
    else:
        for x in range(min(x0,x1),max(x0,x1)+1):
            y=round(y0+(y1-y0)*(x-x0)/(x1-x0)); S|={(x,y+i) for i in range(-(w//2),w-w//2)}
    return S
def yumruk(t,p,yon):
    for q in ((34,55),(34,56),(34,57),(34,58),(36,59),(33,55)):
        if not t.k.get(q): t.koy([q],p[2])
    if yon=='dik': t.koy(cz((31,57,34,57),(31,59,34,59)),p[1]); t.koy([q for q in ((35,56),(35,58),(35,60)) if q in t.c],p.r[2])
    else: t.koy(cz((32,56,32,60),(34,56,34,60)),p[1]); t.koy([q for q in ((33,60),(35,60),(31,60)) if q in t.c],p.r[2])
