import sekiz2 as Z
from sekiz2 import *
from dort import KF,deg

def kp(s,k): p=pal(s); p[0]=rgb(k); p.r[0]=mix(p[1],p[0],.3); return p
SK=pal('7f6673 cdb8c4 fbf7fa ffffff'); SK[0]=rgb('8a7280'); SK.r=[rgb(x) for x in ('b8a2b0','d2bfca','e9dee5','fdfbfd','ffffff','ffffff')]
JN=kp('0a1024 2f4c78 5a8bb6 78a8d0','04060f'); JN.r=[rgb(x) for x in ('263f6a','355683','4877a4','5a8bb6','689ac4','84b2d8')]
MN=kp('0a1020 77829d b2c2da d2e0f2','05060f'); BT=kp('01010d 0a0a16 1c1d2a 3c3f50','02020c'); BT.r=[rgb(x) for x in ('05050f','0c0c18','161722','20212e','333546','4a4d60')]
DR=kp('01010d 08080f 14141e 34343f','02020c'); SC=kp('01010c 0a0c18 171b29 45526b','01010c'); SC.r=[rgb(x) for x in ('04040e','090a16','111420','1a1f2d','2c3548','4b5a74')]
TN=TEN['acik']
ERK=deg(KF,
 kafa={**KF['kafa'],19:(14,28),20:(14,27),21:(15,26),22:(16,24),23:(17,22)}, boyun={18:(19,27),24:(19,27),25:(18,27),27:(16,29)},
 uzak={y:(a-(y<54),b) for y,(a,b) in KF['uzak'].items()}, yakin={y:(a+(1 if y>50 else 1),b+2-(y>50)) for y,(a,b) in KF['yakin'].items()})
def ciz(e,f=0):
    B=ERK if e else KF; t=T(); K=lambda h:rgb(h)
    t.boya(ala(B['uzak']),TN); t.ekle(cz((9-e,56,9-e,59)),TN,3); t.koy([(10-e,60),(10-e,58)],TN[1])
    # --- botlar
    BTE=lambda n,*c:t.ekle(cz(*c),BT,n)
    # sol bot: topuk geride, taban arkaya doğru yükselip daralıyor
    t.boya(ala({84:(11,18),88:(11,18),89:(10,18),90:(9,18),91:(6,18),92:(5,18),93:(4,18),94:(4,19),95:(4,20),96:(3,20),98:(3,20),99:(3,18),100:(3,13),101:(4,11)}),BT,duz=True)
    BTE(0,*[(4,y,19,y) for y in range(86,101)])
    BTE(1,(12,86,12,88),(15,87,15,94),(16,88,16,93),(8,92,12,92),(10,93,10,95),(5,95,9,95),(12,94,14,94))
    BTE(3,(10,90,11,90),(11,91,12,91),(16,89,16,90),(6,93,9,93),(6,94,9,94),(7,92,8,92),(13,93,14,93)); BTE(4,(7,93,8,93),(12,91,12,91),(6,94,7,94)); BTE(5,(7,93,7,93))
    BTE(3,(4,97,14,97),(4,98,12,98),(13,96,18,96),(15,95,19,95)); BTE(4,(6,97,10,97),(7,98,10,98),(16,95,18,95)); BTE(5,(7,97,9,97)); BTE(2,(15,97,18,97),(13,98,16,98),(4,97,4,98))
    BTE(3,(5,99,5,99),(7,99,8,99),(10,99,11,99),(13,99,13,99)); BTE(2,(16,98,16,98),(18,97,18,97),(5,100,5,100),(8,100,8,100))
    # sağ bot: karşıdan, tabanı alttan yuvarlak
    t.boya(ala({84:(28,34),87:(28,34),88:(28,35),92:(28,35),93:(27,35),95:(27,36),96:(26,36),100:(26,36),101:(28,35)}),BT,duz=True)
    BTE(0,*[(27,y,35,y) for y in range(86,101)])
    BTE(1,(29,87,29,89),(33,89,33,89),(29,92,33,92),(28,94,28,95),(34,93,34,95),(28,96,34,96)); BTE(2,(30,88,30,88),(33,88,34,88),(29,91,29,91),(33,91,34,91))
    BTE(3,(30,90,33,90),(29,93,33,93),(30,94,33,94),(31,95,32,95)); BTE(4,(31,93,32,93),(31,90,32,90)); BTE(5,(31,93,31,93))
    BTE(3,(28,97,34,97),(28,98,34,98)); BTE(4,(29,97,33,97),(30,98,32,98)); BTE(5,(30,97,31,97)); BTE(2,(27,97,27,98),(35,97,35,98)); BTE(3,(29,99,29,99),(31,99,32,99),(34,99,34,99)); BTE(2,(31,100,32,100))
    for x,y in ((13,87),(13,89),(31,87),(31,89)): t.koy([(x,y)],K('f2f2f8')); t.koy([(x+1,y)],K('8c8ea0'))
    # --- kot
    hip=ala({49:(12,28),52:(12,29),55:(11,30),58:(11,31)}); a=ala({56:(11,20),62:(11,20),64:(10,20),82:(10,20)}); b=ala({56:(18,31),60:(20,32),64:(22,32),68:(23,33),72:(24,34),76:(24,35),82:(25,35)})
    a|={(x,y) for x,y in hip if y>=56 and x<=19}
    t.boya(hip|a|b,JN,parca=[hip|a|b,hip,{q for q in a if q[1]>55 and q not in hip},{q for q in b if q[1]>55 and q not in hip}])
    for y in range(57,82):
        x=min(q[0] for q in b if q[1]==y)
        if (x-1,y) in a: t.koy([(x,y)],JN[0])
    t.koy(cz((17,56,18,56),(19,57,20,58)),JN[0])
    E=lambda n,*c:t.ekle(cz(*c),JN,n)
    E(2,(18,60,18,80),(17,70,17,80),(12,54,14,54),(26,61,28,62),(22,60,22,62),(13,61,15,61),(14,62,15,63),(13,70,13,72),(29,64,30,66),(30,72,31,74),(24,55,25,56))
    E(1,(19,59,19,80),(18,58,18,63),(16,50,16,55),(19,50,19,54),(15,55,22,55),(14,54,24,54),(17,57,18,58),(12,68,13,69),(25,70,26,71))
    E(0,(19,62,19,72),(19,76,19,80),(16,55,20,55),(31,63,31,66)); E(4,(13,51,13,60),(14,57,14,60),(24,58,25,62),(26,63,27,65),(14,70,14,73),(27,73,28,76),(17,50,17,53)); E(5,(14,51,14,53),(25,60,25,61),(28,74,28,75),(13,57,13,58))
    for x in range(11,36):                      # paça ucu, kırık kenarlı
        k=(6,9,4,7,11,8,3,5,10,6,4,8)[x%12]; t.ekle([(x,y) for y in range(82-k,82)],JN,2); t.ekle([(x,y) for y in range(82-k//2-1,82)],JN,1)
    E(0,(12,79,13,80),(15,80,17,80),(27,79,28,80),(31,80,33,80))
    E(1,(26,51,24,53),(24,53,21,53)); E(4,(26,52,24,54)); E(1,(13,53,14,51)); t.koy([(13,52),(26,50)],K('d8a860'))
    # yırtıklar
    for x,y in ((11,64),(25,69)):
        t.koy(cz((x+1,y,x+5,y),(x,y+1,x,y+1),(x+6,y+1,x+6,y+1),(x+1,y+2,x+5,y+2)),K('f6f8fc')); t.koy(cz((x+1,y+1,x+5,y+1)),K('dc7068')); t.koy([(x+3,y+1)],K('f2a48c')); t.koy([(x+2,y+3),(x+3,y+3)],K('f6f8fc')); t.koy([(x+3,y+4),(x+5,y+3)],K('9cc0e0')); t.koy([(x+4,y+2)],K('c8d8ea'))
    for (x0,x1) in ((9,21),(24,36)):             # kıvrılmış paça
        S=t.boya(ala({81:(x0,x1),84:(x0,x1),85:(x0+1,x1-1)}),MN,duz=True)
        t.ekle(cz((x0+1,82,x0+3,82),(x0+1,83,x0+2,83),(x0+1,84,x0+3,84),(x1-2,82,x1-1,82),(x1-3,83,x1-1,83),(x1-2,84,x1-1,84)),MN,2); t.ekle(cz((x0+2,83,x0+3,83),(x1-1,82,x1-1,84),(x0+7,83,x0+8,83)),MN,1); t.ekle(cz((x0+5,82,x0+8,82),(x0+5,84,x0+7,84),(x0+4,83,x0+5,83)),MN,5)
    # --- kemer
    S=t.boya(ala({44:(14,26),45:(13,27),46:(12,28),49:(12,28)}),DR); t.ekle(cz((22,46,26,46),(13,46,14,46)),DR,5)
    t.koy(cz((16,45,20,45)),K('ffffff')); t.koy(cz((15,46,15,48),(21,46,21,48)),K('e4d8de')); t.koy(cz((16,49,20,49)),K('d4c4cc')); t.koy(cz((16,46,20,46),(16,47,20,47),(16,48,20,48)),DR[0]); t.koy([(17,47),(18,47)],K('ffffff')); t.koy([(19,47)],K('b8a8b0')); t.koy([(13,47),(25,47)],K('f0f0f6')); t.koy([(13,48),(25,48)],K('8a8a98'))
    # zincir
    Zn=[(23,49),(23,50),(24,51),(25,52),(26,53),(27,54),(28,54),(29,53)]
    t.koy([(x-1,y+1) for x,y in Zn[2:]]+[(x,y+1) for x,y in Zn[2:]],JN.r[0]); t.koy(Zn,K('f4f4fa')); t.koy(Zn[1::2],K('a8a4b4')); t.koy([(24,50)],K('dc3048'))
    # --- gövde tişört altı ten + boyun
    t.boya(ala(B['boyun']),TN); t.koy([(x,y) for x,y in ala(B['boyun']) if y<26 and not t.k.get((x,y))],TN.r[1]); t.ekle(cz((20,26,24,26)),TN,2)
    # --- yakın kol
    t.boya(ala(B['yakin']),TN); d=min(x for x,y in ala(B['yakin']) if y==58)
    t.koy([(d+3,56),(d+3,57),(d+3,58)],TN[4]); t.koy([(d+3,55),(d+5,59)],TN.r[2]); t.koy(cz((d+2,60,d+4,60)),TN[1]); t.ekle(cz((d+3,41,d+3,49)),TN,4)
    q=d+1
    W_=t.boya(ala({51:(q,q+7),54:(q,q+7)}),DR); t.koy([(q+1,52),(q+4,52),(q+6,52)],K('f8f8fc')); t.koy([(q+1,53),(q+4,53),(q+6,53)],K('8c8c9c')); t.koy([(q+8,52)],DR[0])
    # --- tişört (kol + gövde tek parça, örnekteki gibi)
    o=2 if e else 0; u=2 if e else 0
    TS={25:(17,27),26:(15,29),27:(14,31),28:(13,32),29:(12,33),30:(12,33),31:(11,33),33:(11,33),34:(10,34),35:(9,35),36:(9,35),37:(10,34)}
    if e: TS={25:(16,28),26:(15,30),27:(13,32),28:(12,33),29:(11,34),30:(11,35),31:(10,35),33:(10,35),34:(9,36),35:(9,37),36:(9,37),37:(10,36)}
    GV={38:(13,29),40:(13,28),41:(14,27),42:(14,26),43:(15,25)}
    if e: GV[38]=(12,30); GV[39]=(12,29)
    S=ala(TS)|ala(GV); S-={(x,25) for x in range(20,26+e+f)}|{(x,26) for x in range(21,25+e+f)}
    S-={z for z in S if z[1]==37 and z[0] in (12-u,13-u,31+u)} if 0 else set()
    S_tis=set(S); t.boya(S,SK,duz=True); A=lambda n,*c:t.ekle(cz(*c),SK,n)
    sl,sr=13-e,28+e
    A(1,*(() if e else ((sl,30,sl,35),(sl+1,28,sl,30))),(sr,31,sr,38),(sr-1,35,sr+2,35),(sr-1,36,sr+1,36),(27,38,27,40),(26,40,26,41),(25,42,16,42),(15,40,15,41),(sr+2,29,sr+1,30))
    A(2,(sl-1,31,sl-1,34),(sl+1,31,sl+1,36),(sr-1,31,sr-1,34),(sr+1,33,sr+1,34),(26,37,26,39),(25,39,25,41),(17,41,24,41),(16,40,17,41),(20,28,23,28),(18,27,19,27),(25,27,26,26),(sr+2,30,sr+3,31),(16,36,15,38),(sr+3,37,sr+5,37),(24,29,26,28))
    A(0,(sr,36,sr,38),(27,39,27,40),(16,42,17,42),(24,42,25,42)); A(1,(19,27,24,27))
    # omuz eğrisi: basamakların içine ara ton, köşe konturu açık
    for x,y in list(S):
        if y>32 or t.k.get((x,y)): continue
        for a in (-1,1):
            if t.k.get((x+a,y)) and t.k.get((x,y-1)): t.koy([(x,y)],SK.r[1])
            elif t.k.get((x+a,y)) and t.k.get((x+a,y-1)) is None: t.koy([(x,y)],SK.r[2])
    # baskı: kurukafa
    d_=['..kkkkkk..','.kiikkkkk.','kiikkkkkkk','kikkkkkkkk','kwwwkkwwwk','kwwgkkwwgk','kkwkwkkwkk','.kkkkkkkk.','..kwkkwkk.','..kwkkwk..']
    if e: d_=['..kkkkkk..','.kiikkwkk.','kiikkwkkkk','kikkkkwkkk','kwwkkkkwwk','kwwwkkwwwk','kkwkwwkwkk','.kkkkkkkk.','.kwkwkwkk.','..k.k.kk..']
    for j,r in enumerate(d_):
        for i,c in enumerate(r):
            if c!='.': t.koy([(15+i,30+j)],{'k':K('05060f'),'i':K('2a3146'),'w':K('ffffff'),'g':K('cbbec8')}[c])
    if not e:
        t.koy(cz((20,28,20,31),(21,29,21,31),(22,29,22,30),(26,28,26,31),(25,29,25,31),(24,29,24,30)),K('e03050')); t.koy([(23,29),(23,30)],K('8c1428')); t.koy([(20,28),(21,29),(25,29),(26,28)],K('ff7a90')); t.koy([(21,31),(22,30),(25,31),(24,30)],K('b01c38'))
    # --- kafa
    # çene örnekteki gibi: kısa, geniş, altı düz ve köşeleri yumuşak
    KFA={y:v for y,v in B['kafa'].items() if y<18}; KFA.update({17:(14,29),18:(14,28),19:(14,28 if f else 27),20:(14 if f else 15,27 if f else 26),21:(15 if f else 16,26 if f else 24),22:(17,24 if f else 22)})
    t.boya(ala(KFA),TN); kr=K('120c18')
    for x in (16,21):
        t.koy([(x,15),(x+1,15),(x,16),(x,17)],kr); t.koy([(x+1,16)],K('4a5878')); t.koy([(x+1,17)],K('8898b8'))
        if not e: t.koy([(x,14),(x+1,14),(15 if x==16 else 23,14)],kr)
    if e: t.koy(cz((15,13,17,13),(21,13,23,13)),K('171b29'))
    else: t.koy([(15,18),(16,18),(22,18),(23,18)],mix(TN[2],K('f05c68'),.35))
    t.koy([(18,18)],TN.r[2]); t.koy([(18,20),(19,20)],K('b8443f') if not e else K('a85048'))
    if e: t.koy([(24,14),(25,14),(24,15),(25,15),(26,15),(24,16),(25,16),(24,17),(25,17)],TN[2]); t.koy([(25,15),(25,16)],TN[1]); t.koy([(25,19)],K('e8e8f2'))
    # --- saç
    S_sac=None
    if e:
        SAC=S_sac=tutam(t,{1:(19,25),2:(17,27),3:(15,29),5:(13,30),7:(12,31),10:(11,32),13:(10,33),14:(11,32),19:(12,32),23:(25,31)},L(10,'13 15 17 19 16 12 11 13 12 11 13 12 13 11 13 12 13 14 21 23 22 20 17 13'),SC,
          [(15,6,13,9),(18,4,16,8),(21,5,20,9),(24,4,24,8),(27,6,28,10),(29,9,30,13)],[(17,8,17,11),(22,4,22,11),(26,8,27,12)],arti=[(18,0),(19,0),(26,1),(27,1),(28,1),(13,4),(12,4),(31,5),(32,5),(9,14),(10,14),(34,13),(33,14)])
    else:
        SAC=tutam(t,{2:(18,26),3:(16,28),4:(15,29),5:(13,30),6:(12,31),8:(11,32),10:(10,33),14:(10,33),15:(9,34),16:(8,35),17:(10,33),20:(10,33),24:(11,33)},L(8,'16 16 20 22 24 21 23 13 13 12 13 13 12 13 12 13 15 20 23 21 24 22 25 21 23 21 16 16'),SC,
          [(16,6,14,9),(19,5,18,9),(22,5,22,10),(25,5,27,9),(28,8,29,13),(13,12,12,16)],[(17,8,17,12),(20,4,20,11),(24,7,25,12),(30,11,31,18)],arti=[(16,2),(17,2),(28,2),(9,11),(34,11)])
        t.koy(cz((20,24,25,24)),DR[0]); t.koy([(22,24)],K('6a6c80')); t.koy([(21,25)],K('e8e8f2')); t.koy(cz((28,14,28,20),(29,17,29,22)),K('b01c38')); t.koy([(28,15),(29,19)],K('e84860'))
    # omuzdan taşan kol konturu ve havada kalan pikseller
    TU=S_tis
    for q in list(t.c):
        if 24<q[1]<33 and q not in TU and t.m.get(q,(0,0,None))[2] is TN and (q[0]<16-e*2 or q[0]>29+e): t.c.pop(q); t.m.pop(q,None)
    t.c=t.bitir(); c=t.c
    # boyun: ince, sadece iki ton (gölge + ten), tek renk çene çizgisi
    n0,n1=20,25+e+f; YUZ=ala(KFA)
    for q in [q for q in t.m if t.m[q][2] is TN and 17<q[1]<28 and q not in YUZ and q not in S and 15<q[0]<30 and q not in (S_sac or ())]:
        if n0<=q[0]<=n1 and q[1]>=18: continue
        c.pop(q,None)
    for y in range(18,27):
        for x in range(n0,n1+1):
            q=(x,y)
            if q in YUZ or q in SAC or q in S or (not e and y==24): continue
            if f and not e and x==26 and y>21: c[26,24]=DR[0]
            g=y+(1 if x<=n0+1 else 0)-(1 if x>=n1-1 else 0)       # gölge sola doğru erken açılır
            ara=mix(TN[1],TN[2],.32); acik=mix(TN[1],TN[2],.62)
            c[q]=mix(TN[0],TN[1],.35) if x in (n0,n1) and y<25 else (TN[1] if g<24 else ara if g<25 else acik if g<27 else mix(TN[1],TN[2],.8))
    for q in (((15,21),(16,21),(17,22),(18,22),(19,22),(20,22),(21,22),(22,22),(23,22),(24,22),(25,21),(26,21),(27,20),(28,19)) if f else ((17,22),(18,22),(19,22),(20,22),(21,22),(22,22),(23,21),(24,21),(25,20),(26,20),(27,19),(28,18))):
        if q not in SAC: c[q]=K('a8443f')
    for q in YUZ:
        if q[1]>18 and q not in SAC and not t.k.get(q) and q not in ((18,20),(19,20)) and c[q]!=K('f6f6fc'): c[q]=TN[2]
    if e:                                          # uzak omuz: göğsün arkasında, gölgede
        for x,y in S:
            if x<12 and 26<y<38 and not t.k.get((x,y)): c[x,y]=SK.r[1] if x==11 or y<30 else SK.r[2]
        for y in range(28,38): c[12,y]=mix(SK[0],SK.r[0],.35)
        for y in range(30,37): c[13,y]=SK.r[2]
        for y in range(38,62):
            for x in range(8,13):
                if t.m.get((x,y),(0,0,None))[2] is TN and not t.k.get((x,y)): c[x,y]=TN.r[1] if y<40 or (x>=12-(y>50) and y<54) else mix(TN[2],TN[1],.28)
    for x,y in S:
        if 25<y<30 and t.k.get((x,y)) and (x,y-1) not in S and ((x-1,y) not in S or (x+1,y) not in S): t.c[x,y]=mix(SK[0],SK.r[1],.45)
    if e:
        c=t.c
        for y,r in ((14,'ttsss'),(15,'tsttk'),(16,'tstsk'),(17,'tttsk')):
            for i_,ch in enumerate(r):
                if S_sac is None or (23+i_,y) not in S_sac: c[23+i_,y]={'t':TN[2],'s':TN.r[2],'m':TN.r[2],'k':TN.r[1]}[ch]
        c[26,18]=K('f6f6fc'); c[25,18]=TN[2]
    for q in list(t.c):
        if q[1]<30 and not any((q[0]+a,q[1]+b) in t.c for a,b in ((1,0),(-1,0),(0,1),(0,-1))): t.c.pop(q)
    return t
def etli(t,e):
    # bedene satır satır sütun eklenir: kontur 1 piksel kalır, desen ve detay bozulmaz
    ko=32+e; o={}
    def ek(y):
        l=[];r_=[]
        if 28<=y<=54: r_.append(ko if y<51 else ko-1)                  # yakın kol kalınlığı
        if 39<=y<=50: l.append((12 if y<42 else 11)-e)                    # uzak kol
        g={33:(0,1),34:(0,1),35:(0,1),36:(1,1),37:(1,1),38:(1,2),39:(1,2),40:(1,2),41:(1,3),42:(2,3),43:(2,3)}
        if y in g: a,b=g[y]; l+=[16,17][:a] if y>39 else [14][:a]; r_+=[25,26,24][:b]
        elif 44<=y<=49: l+=[14,14]; r_+=[23,24,22]
        elif 50<=y<=56: l+=[14,15]; r_+=[21,22,22]
        elif 57<=y<=63: l+=[14,16]; r_+=[24,26,25] if y<61 else [25,26]
        elif 64<=y<=67: l+=[18,18]; r_+=[26,28]
        elif y==68: l+=[14,16]; r_+=[26,28]
        elif 69<=y<=73: l+=[14]+([16] if y<71 else []); r_+=[32,32] if y<73 else [28,30]
        elif 74<=y<=80: l+=[14]; r_+=[28]
        elif 81<=y<=85: l+=[14]; r_+=[29]
        return l,r_
    for y in range(-3,104):
        l,r_=ek(y); k=0
        for x in range(20,48):
            v=t.c.get((x,y))
            if v: o[x+k,y]=v
            for _ in range(r_.count(x)):
                k+=1
                if v: o[x+k,y]=v
        k=0
        for x in range(19,-6,-1):
            v=t.c.get((x,y))
            if v: o[x-k,y]=v
            for _ in range(l.count(x)):
                k+=1
                if v: o[x-k,y]=v
    t.c=o; return t
if __name__=='__main__':
    s=11; w=46; H_=108; o=Image.new('RGB',(w*s*4,H_*s+70),(125,184,225)); d=ImageDraw.Draw(o)
    f=ImageFont.truetype(sorted(glob.glob('/usr/share/fonts/**/DejaVuSans-Bold.ttf',recursive=True))[0],30)
    for n,(e,k,m) in enumerate(((0,0,'Kadın · zayıf'),(0,1,'Kadın · balık etli'),(1,0,'Erkek · zayıf'),(1,1,'Erkek · balık etli'))):
        def kt(x,y,v): d.rectangle([(n*w+x+2)*s,(y+3)*s,(n*w+x+3)*s-1,(y+4)*s-1],fill=v)
        for a,b,y in ((20,27,97),(20,27,98),(1,40,99),(3,38,100),(12,29,101)):
            for x in range(a,b): kt(x,y,(74,126,170))
        t=ciz(e,k); t=etli(t,e) if k else t
        for (x,y),v in t.c.items(): kt(x,y,v)
        d.text((n*w*s+w*s//2,H_*s+30),m,font=f,fill=(14,24,38),anchor='mm')
    o.save('../avatar-cift-balik-etli.png')
