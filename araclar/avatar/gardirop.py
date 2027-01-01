# "Gardırop" reyonu 1 (1 Ocak 2027, Gürkan): ayrı ayrı pantolonlar, şortlar, üstler. Renkleri sabittir.
# Alt giyim 'bottom' yuvasına girer (equipped.bottom) ve temel altın yerine çizilir; hepsinin kendi kemeri/lastiği var.
from kostumler import *
import altlar as AL, ustler as US, sokak as SO
from sokak import acik,lastik as ribana
MVK=kp('14284c 2c4c80 4c78b4 8cb4e0','0e1c38'); AKT=pal('4c6c94 84a8cc b4d0e8 e8f4ff'); SYK=kp('0c0c14 20202c 383846 60607a','06060c'); KOT2=kp('101c38 1c3058 30508c 6084c0','0a1228')
HKI=kp('2c3018 4c5228 747c40 a0a868','1c2010'); KMF=kp('28301c 444e2c 68743c 909c5c','1a2010'); KMF2=kp('1c1810 342c1c 4c4028 6c5c3c','120e08'); KMF3=pal('5c5838 8c8458 b4ac78 d4cc9c')
EKO=kp('4c0a10 84141c c02430 ec5c60','34060a'); DER2=kp('08080c 15151c 24242e 74748c','040408'); HDL=pal('7c4c08 b47814 dca02c f8d070'); LCV=kp('0c1228 1a2444 2c3a64 5468a0','080c1c'); TRK=kp('083c40 106468 1c9498 60d0cc','062a2c')
KRMZ=kp('5c0c10 981820 d82c30 ff7068','400608'); TRN2=pal('8c3408 d06010 ff8c28 ffc078'); MRC=pal('a03c30 dc6c58 ff9c84 ffd0c0'); LIM=pal('4c7c08 84c014 b8f030 e8ffa0'); YSL=kp('0c3420 145c38 249058 64cc90','082416')
MRR=kp('2c1450 4c2484 7844bc b088ec','1e0c38'); KRM3=pal('84784c bcae80 ece0bc fffcec'); BRD=kp('34081c 5c1030 8c2048 c05c80','240414'); LEO=pal('8c5c20 c08c3c ecbc68 ffe4a8'); ZYT=kp('242814 3c4420 5c6830 8c9c54','181c0c'); KBL=kp('0c1c6c 1834a8 2c58e8 78a4ff','081450'); GRK=pal('50546c 888ca8 b8bcd0 e4e8f4')
def ton(t,p): return lambda n,*c:t.ekle(cz(*c),p,n)
def dolu(t,p,ymin=0): return [q for q in t.m if t.m[q][2] is p and not t.k[q] and q[1]>=ymin]
# ---- paça kalıpları
DUZ=({56:(11,20),64:(10,20),90:(10,20)},{56:(18,31),60:(20,32),64:(22,32),68:(23,33),76:(24,35),90:(25,35)})
BOL=({56:(10,20),62:(9,20),80:(7,20),90:(7,20)},{56:(18,32),60:(20,33),66:(21,35),80:(23,38),90:(23,38)})
ISP=({56:(11,20),66:(11,19),73:(11,18),80:(9,19),90:(5,21)},{56:(18,31),60:(20,31),66:(22,32),73:(24,33),80:(23,35),90:(22,40)})
def pac(t,p,kal,alt=89): AL.paca(t,ala(kal[0],None,56,alt),ala(kal[1],None,56,alt),ala(AL.HIP),p)
def kirik(t,p,bol=False):                                # diz arkası, kasık ve bilek kırışıkları
    E=ton(t,p); E(1,(14,54,12,57),(28,54,26,56),(26,56,23,56),(12,67,15,68),(25,69,28,70),(27,71,31,70),(18,64,18,86),(33,74,33,86)); E(2,(12,68,16,69),(25,70,30,71),(16,70,17,86),(31,73,32,86)); E(4,(13,58,13,66),(24,60,26,66),(13,71,13,79),(28,74,29,82)); E(5,(14,60,14,62),(26,63,26,65),(14,73,14,76))
    if bol: E(1,(10,78,14,80),(9,84,15,86),(26,79,33,81),(25,85,34,86)); E(2,(10,79,15,81),(26,80,34,82)); E(4,(9,81,9,83),(25,82,25,84))
def dikis(t,p,c='e0a850',y=87): k=K(c); S=set(dolu(t,p)); t.koy([(13,55),(13,57),(27,55),(25,57),(23,57)],k); t.koy([(x,y) for x in range(5,40,2) if (x,y) in S],k)
def kmr(t,p,d=DRI,toka=ALT,**k): AL.kemer(t,d,toka,'000000',p,**k)
def yirt(t,p,x,y,w,h,ip=2):                              # yırtık: altından ten görünür, beyaz iplikler yatay sarkar
    S=set(dolu(t,p)); D=[(i,j) for j in range(y,y+h) for i in range(x+(j in(y,y+h-1)),x+w-(j in(y,y+h-1))) if (i,j) in S]
    t.koy(D,TB.r[3]); t.koy([q for q in D if q[1]==y],TB.r[1]); t.koy([q for q in D if q[0]==max(a for a,b in D if b==q[1])],TB.r[2])
    t.koy([q for q in D if (q[1]-y)%ip==1 and h>2],K('e8eef8')); t.koy([(i,j) for i,j in ((x-1,y+1),(x+w,y+h-2),(x+1,y+h),(x+w-2,y-1)) if (i,j) in S],p.r[5])
def cebi(t,p,x,y,w=7,h=9):                               # körüklü kargo cebi
    R(t,{y:(x,x+w),y+h:(x,x+w)},p); t.ekle([(i,y+h-1) for i in range(x+1,x+w)],p,1); R(t,{y:(x,x+w),y+2:(x,x+w),y+3:(x+1,x+w-1)},p); t.ekle([(i,y+1) for i in range(x+1,x+w)],p,5); t.koy([(x+w//2,y+2)],K('d8d0a8'))
def ekose(t,S,p2,p3,ac=None,a=7,ox=0,oy=0):              # ekose: iki yönde bant, kesişimi daha koyu, arada ince açık çizgi
    d=[q for q in S if (q[0]+ox)%a<2]; y=[q for q in S if (q[1]+oy)%a<2]; k=set(d)&set(y)
    if ac: des(t,[q for q in S if (q[0]+ox)%a==4 or (q[1]+oy)%a==4],ac)
    des(t,[q for q in d+y if q not in k],p2); des(t,list(k),p3)
# ---- pantolonlar
def yirtikKot(t,e): p=AKT; pac(t,p,DUZ); kirik(t,p); dikis(t,p,'c88838'); yirt(t,p,12,66,6,6); yirt(t,p,25,67,7,7); yirt(t,p,13,78,4,3); yirt(t,p,24,59,4,2); kmr(t,p,KAH)
def siyahYirtik(t,e):
    p=SYK; pant2(t,p,89); yirt(t,p,12,60,5,3); yirt(t,p,12,67,5,6); yirt(t,p,25,66,6,7); yirt(t,p,27,79,5,3); kmr(t,p,DR,CEL,zimba=CEL)
def bolKot(t,e): p=MVK; pac(t,p,BOL); kirik(t,p,True); dikis(t,p); t.ekle([q for q in dolu(t,p,62) if q[1]<76 and abs(q[0]-(12 if q[0]<20 else 27))<2],p,4); kmr(t,p,DR,CEL)
def ispanyol(t,e):
    p=KOT2; pac(t,p,ISP); kirik(t,p); E=ton(t,p); E(1,(11,76,9,87),(17,77,19,87),(27,77,26,87),(33,77,37,87)); E(4,(13,76,12,87),(30,77,31,87),(25,80,24,86)); E(5,(13,80,13,85),(30,80,30,85)); dikis(t,p); kmr(t,p,KAH)
def kargo(t,e):
    p=HKI; pac(t,p,BOL); kirik(t,p,True); cebi(t,p,24,66,8,9); S=R(t,cok((8,67),(13,66),(13,76),(8,77)),p); t.ekle([q for q in S if q[1]<70],p,4); t.koy([(10,70)],K('d8d0a8')); t.ekle([(x,87) for x in range(6,40)],p,1); kmr(t,p,ZYT,CEL)
def kamuflaj(t,e):
    p=KMF; pac(t,p,DUZ); S=dolu(t,p,52)
    for L,q_ in ((((13,57,4,2),(25,60,5,2.6),(14,72,4,3),(29,76,4,3),(12,84,3,2),(27,86,4,2)),KMF2),(((17,62,3.4,2),(29,68,4,2.2),(12,66,3,2),(26,81,3,2),(16,79,3,2.4),(21,55,4,1.6),(32,84,3,2)),KMF3)):
        des(t,[(x,y) for x,y in S if any(((x-a)/c)**2+((y-b)/d)**2+.35*((x*3+y*2)%4==0)<=1 for a,b,c,d in L)],q_)
    cebi(t,p,25,66,7,9); des(t,[(27,70),(28,71),(29,71),(28,72),(30,73)],KMF2); ton(t,p)(1,(18,64,18,86)); kmr(t,p,DR,CEL)
def ekosePant(t,e):
    p=EKO; pant2(t,p,89); ekose(t,dolu(t,p,52),SYK,DR,HDL,7,1,2); t.koy(cz((18,58,18,62)),p[0]); kmr(t,p,DR,CEL,zimba=CEL)
def deriPant(t,e):
    p=DER2; pant2(t,p,89); E=ton(t,p); E(5,(13,58,13,66),(13,72,13,82),(25,60,27,67),(28,73,30,83)); E(4,(14,58,14,66),(14,72,14,82),(26,60,28,67),(29,73,31,83),(12,69,15,70),(25,70,29,71)); E(0,(12,70,16,71),(26,72,31,72)); t.koy([(13,60),(13,61),(13,75),(13,76),(26,63),(26,64),(29,77),(29,78)],K('c8c8dc')); kmr(t,p,DR,CEL)
    t.koy(cz((27,54,24,56)),K('c8ccd8'))
def kadife(t,e):
    p=HDL; pac(t,p,DUZ); S=dolu(t,p,52); kirik(t,p)
    t.ekle([(x,y) for x,y in S if (x-(max(0,y-58)//7 if x>19 else 0))%2==0 and t.c[x,y] in (p.r[3],p.r[4],p.r[5])],p,2); t.ekle([q for q in S if q[1]==87],p,1); kmr(t,p,KAH)
def cizgiliPant(t,e):
    p=LCV; pac(t,p,BOL); S=dolu(t,p,52); kirik(t,p); t.koy([(x,y) for x,y in S if (x-(max(0,y-58)//7 if x>19 else 0))%4==1],K('9cacd4')); t.ekle(cz((14,54,14,86),(27,58,31,86)),p,5); AL.bel(t,p); t.koy([(21,49)],K('d8dce8'))
def ciftSerit(t,e):
    p=TRK; pac(t,p,DUZ); kirik(t,p)
    for y in range(54,89):
        b=[x for x,yy in t.m if yy==y and t.m[x,yy][2] is p]; B=max(b); t.koy([(B-1,y),(B-4,y)],K('f4f6fc')); t.koy([(B-2,y)],p.r[1]); t.koy([(B-3,y)],p.r[2])
        if y>57: t.koy([(min(b)+1,y)],K('f4f6fc'))
    S=R(t,{86:(9,20),89:(9,20)},p); t.ekle([q for q in S if q[0]%2],p,1); S=R(t,{86:(24,36),89:(24,36)},p); t.ekle([q for q in S if q[0]%2],p,1); AL.lastik(t,p); AL.ip(t)
def yamali(t,e):
    p=MVK; pac(t,p,DUZ); kirik(t,p); dikis(t,p)
    for (x,y,w,h),q_,tip in (((11,65,7,8),EKO,'k'),((25,58,6,6),HDL,'n'),((25,74,8,8),KRM3,'c'),((12,79,6,6),YSL,'n')):
        S=R(t,{y:(x,x+w),y+h:(x,x+w)},q_,duz=True); I=[q for q in S if not t.k[q]]; tip=='k' and des(t,[q for q in I if (q[0]-x)%3==0 or (q[1]-y)%3==0],SYK); tip=='n' and t.koy([q for q in I if (q[0]-x)%3==2 and (q[1]-y)%3==2],K('fff8e0')); tip=='c' and t.koy([(x+4,y+2),(x+3,y+3),(x+5,y+3),(x+4,y+4)],K('f05c8c')); tip=='c' and t.koy([(x+4,y+3)],K('ffd840'))
        t.koy([(i,j) for i in range(x,x+w+1,2) for j in (y-1,y+h+1)],K('f4f0e0'))
    kmr(t,p,KAH)
def ikiRenk(t,e):
    pac(t,SYK,DUZ); S=[q for q in t.m if t.m[q][2] is SYK and (q[0]>19+(q[1]>58) )]; kirik(t,SYK); L=[q for q in S if q[0]>=(20 if q[1]<57 else min([a for a,b in S if b==q[1]]))]
    k={q:t.c[q] for q in L}; R(t,set(L),AKT); kirik(t,AKT); dikis(t,AKT,'c88838'); t.koy([(x,87) for x in range(12,20,2)],K('8c8ca8')); kmr(t,SYK,DR,CEL)
def bagcikli(t,e):                                       # paraşüt pantolon: yanında lastik ip, dizde dikiş, bilekte büzgü
    p=GRK; pac(t,p,({56:(10,20),62:(8,20),80:(7,20),86:(9,19),90:(10,18)},{56:(18,32),60:(20,34),66:(21,36),80:(23,38),86:(25,36),90:(26,35)})); kirik(t,p,True); E=ton(t,p); E(1,(10,68,18,70),(23,70,34,71)); E(5,(10,69,17,71),(24,71,33,72));
    for a,b in ((10,18),(26,35)): S=R(t,{86:(a-1,b+1),89:(a,b)},p); t.ekle([q for q in S if q[0]%2],p,1)
    AL.lastik(t,p); AL.ip(t)
# ---- şortlar
def srt(t,p,alt=69,gen=0): AL.paca(t,ala({56:(11,20),alt+1:(9-gen,20)},None,56,alt),ala({56:(18,31),60:(20,32),alt+1:(22,34+gen)},None,56,alt),ala(AL.HIP),p); E=ton(t,p); E(1,(14,54,12,57),(28,54,26,57),(16,60,15,alt-3),(29,60,31,alt-3),(24,62,24,alt-3)); E(4,(13,58,12,alt-3),(24,58,26,alt-5)); E(5,(13,60,13,63))
def paca_ucu(t,p,alt,n1=1,n2=3): t.ekle([(x,alt-2) for x in range(4,40)],p,n1); t.ekle([(x,alt-1) for x in range(4,40)],p,n2)
def kotSort(t,e):
    p=AKT; srt(t,p,64); dikis(t,p,'c88838',99); t.koy([(x,65+(x*7%3==0)) for x in range(10,20)]+[(x,65+(x*5%3==0)) for x in range(23,33)],K('f0f4fc')); t.koy([(x,64) for x in range(11,20,2)]+[(x,64) for x in range(23,33,2)],K('dce8f4')); t.koy([(x,66) for x in (12,17,25,30)],K('c4d4e8')); yirt(t,p,24,58,4,3); kmr(t,p,KAH)
def kargoSort(t,e): p=KMF3; srt(t,p,74,1); cebi(t,p,26,62,7,8); S=R(t,cok((8,62),(12,61),(12,70),(7,71)),p); t.ekle([q for q in S if q[1]<65],p,4); paca_ucu(t,p,74); kmr(t,p,KAH)
def basketSort(t,e):
    p=KRMZ; srt(t,p,76,2); S=dolu(t,p,54)
    for y in range(54,76):
        b=[x for x,yy in t.m if yy==y and t.m[x,yy][2] is p]; B=max(b); t.koy([(B-1,y),(B-2,y)],K('f8f8ff')); t.koy([(B-3,y)],K('181824')); y>57 and t.koy([(min(b)+1,y)],K('f8f8ff'))
    t.koy([(x,74) for x,y in dolu(t,p,74)],K('f8f8ff')); t.koy([(x,73) for x,y in dolu(t,p,73)],K('181824')); t.ekle([(x,y) for x,y in S if (x+y*2)%5==0 and t.c[x,y]==p.r[3]],p,2); AL.lastik(t,p); AL.ip(t)
def cicekSort(t,e):
    p=TRK; srt(t,p); S=set(dolu(t,p,53))
    for (x,y),c,o in (((13,58),'ff7cb0','ffe060'),((17,65),'fff4e8','ffb030'),((26,58),'fff4e8','ffb030'),((31,64),'ff7cb0','ffe060'),((25,66),'ffa04c','fff0a0'),((11,65),'ffa04c','fff0a0')):
        t.koy([q for q in ((x,y-1),(x-1,y),(x+1,y),(x,y+1),(x-1,y-1),(x+1,y+1)) if q in S],K(c)); t.koy([(x,y)],K(o)); t.koy([q for q in ((x+2,y),(x+3,y-1),(x+2,y-1)) if q in S],K('a8f0a0'))
    AL.lastik(t,p); AL.ip(t)
def bermuda(t,e): p=KRM3; srt(t,p,74); ekose(t,dolu(t,p,52),LCV,LCV,KRMZ,7,2,3); AL.bel(t,p); t.koy([(21,49)],K('5c4420'))
def bisiklet(t,e):
    p=SYK; B=bdn_(e); AL.paca(t,ala(B['solb'],None,56,73),ala(B['sagb'],None,56,73),ala(AL.HIP),p); E=ton(t,p); E(4,(13,58,13,66),(24,60,26,67)); E(5,(14,59,14,65),(25,61,27,67)); E(1,(17,62,17,70),(30,62,31,70)); S=dolu(t,p,58); t.koy([(x,y) for x,y in S if 30<=x<=31 and y<71 or x==12 and y<71],LIM.r[3]); t.koy([q for q in S if q[1]==71],LIM.r[3]); E(1,*[(8,70,35,70)])
    S=R(t,{47:(12,28),52:(12,29)},p); t.ekle(S,p,2); t.koy([(x,49) for x in range(13,28)],LIM.r[3])
def bdn_(e): return US.bdn(e)
def boksSort(t,e):
    p=KBL; srt(t,p,72,3); E=ton(t,p); E(5,(11,60,9,69),(26,60,28,69)); E(4,(12,60,10,69),(27,60,29,69)); E(1,(15,58,13,69),(18,62,18,70),(31,60,34,69)); t.koy([q for q in dolu(t,p,69) if q[1]==70],ALT.r[4]); t.koy([q for q in dolu(t,p,69) if q[1]==69],ALT.r[2])
    S=R(t,{46:(12,29),53:(11,30)},BEY); t.ekle([q for q in S if q[0]%2],BEY,2); t.koy([(x,48) for x in range(13,29)],ALT.r[3]); t.koy([(x,51) for x in range(12,30)],ALT.r[3]); AL.ip(t); t.koy([(18,49),(19,49),(20,49),(21,49),(18,50)],K('1834a8')); t.koy([(x,49) for x in (14,16,24,26)],K('d8303a'))
def kosuSort(t,e):
    p=TRN2; AL.paca(t,ala({56:(11,20),62:(9,20)},None,56,61),ala({56:(18,31),60:(20,33),62:(21,34)},None,56,61),ala(AL.HIP),p); S=dolu(t,p,54); alt={}
    for x,y in t.m:
        if t.m[x,y][2] is p: alt[x]=max(alt.get(x,0),y)
    t.koy([(x,alt[x]-1) for x in alt if alt[x]>59],BEY.r[4]); t.koy([(x,y) for y in range(54,61) for x in (max(a for a,b in t.m if b==y and t.m[a,b][2] is p)-1,)],BEY.r[4]); ton(t,p)(4,(13,55,12,59),(24,57,26,59)); AL.lastik(t,p); AL.ip(t)
def ekoseEtek(t,e):                                      # okul eteği: kalçaya oturur, dümdüz pili pili iner, hafif açılır (kabarık DEĞİL; Gürkan)
    p=EKO; W=ala({47:(12,28),52:(11,30),58:(10,31),66:(9,32),70:(9,32)}); ar={}
    for x,y in W: a,b=ar.get(y,(99,-99)); ar[y]=(min(a,x),max(b,x))
    N=4; kx=lambda k,y:round(ar[y][0]+(ar[y][1]-ar[y][0])*k/N); egim=lambda x:1 if 12<x<29 else 0
    S={(x,y) for x,y in W if y<=68+egim(x)}; R(t,S,p); I={q for q in S if not t.k[q] and q[1]>51}
    for x,y in I: u=(x-ar[y][0])/(ar[y][1]-ar[y][0])*N%1; t.ekle([(x,y)],p,4 if u<.45 and x<26 else 3 if u<.85 else 2)
    yy=lambda q:q[1]-egim(q[0]); yat={q for q in I if yy(q) in(56,57,64,65)}; dik={(kx(k+.5,y)+i,y) for y in range(53,69) for k in range(N) for i in(0,1)}&I   # her pilinin ortasında tek bant
    des(t,list(yat^dik),SYK); des(t,list(yat&dik),DR); des(t,[q for q in I if yy(q)==61 and q not in dik],HDL)
    t.koy([q for q in ((kx(k,y),y) for y in range(54,69) for k in range(1,N)) if q in I],p.r[0]); kmr(t,p,DR,CEL)          # pili kıvrımları
def kotEtek(t,e):
    p=MVK; S=R(t,{47:(12,28),52:(11,30),58:(9,32),68:(8,33)},p); E=ton(t,p); E(1,(13,56,10,66),(27,55,30,66),(31,58,32,66)); E(4,(15,55,13,65),(23,55,24,65)); E(5,(15,57,14,62)); dikis(t,p,y=99); t.koy([(x,65) for x in range(9,33,2)],K('e0a850')); t.koy(cz((20,53,19,67)),p.r[0]); t.koy([(21,y) for y in (54,58,62)],K('e0c070')); t.koy([(x,69+(x%3==0)) for x in range(9,33)],K('dce8f4')); R(t,{54:(24,29),58:(24,29)},p); kmr(t,p,KAH)
PANT={'yirtikKot':yirtikKot,'siyahYirtik':siyahYirtik,'bolKot':bolKot,'ispanyolPaca':ispanyol,'kargoPant':kargo,'kamuflajPant':kamuflaj,'ekosePant':ekosePant,'deriPant':deriPant,'kadifePant':kadife,'cizgiliPant':cizgiliPant,'seritliEsofman':ciftSerit,'yamaliKot':yamali,'ikiRenkKot':ikiRenk,'parasutPant':bagcikli}
SORT={'kotSort':kotSort,'kargoSort':kargoSort,'basketSort':basketSort,'cicekliSort':cicekSort,'ekoseBermuda':bermuda,'bisikletSort':bisiklet,'boksSort':boksSort,'kosuSort':kosuSort,'ekoseEtek':ekoseEtek,'kotEtek':kotEtek}
# ---- üstler
def ile(p,f):                                            # temel üst çizimini sabit renkle çizer
    def g(t,e):
        y=US.U; US.U=p
        try: return f(t,e)
        finally: US.U=y
    return g
def yakali(t,e,p,uc=34): vyaka(t,e,uc); R(t,cok((14,26),(18,26),(20,33),(15,32)),p); R(t,cok((26+e,26),(30,27),(28,33),(22,33)),p); t.ekle(cz((16,28,18,32),(27,28,24,32)),p,5)
def dugme(t,p,c='f4f0e8',ys=(38,44,50)): t.koy(cz((21,35,20,53)),p.r[0]); t.koy([(22,y) for y in ys],K(c))
def ic_(t,S): return [q for q in S if not t.k.get(q)]
def odu_g(t,e): p=KRMZ; S=gvd(t,e,p); ekose(t,ic_(t,S),SYK,DR,None,7,0,2); yakali(t,e,p); dugme(t,p)
def odu_y(t,e): S=uzun_y(t,e,KRMZ); ekose(t,ic_(t,S),SYK,DR,None,7,4,2)
def odu_u(t,e): S=uzun_u(t,e,KRMZ); ekose(t,ic_(t,S),SYK,DR,None,7,4,2)
GOKK=[pal('a01868 e03c98 ff6cc0 ffc0e4'),pal('a04c08 e88018 ffac38 ffdc98'),pal('a08808 e8c81c fff050 fffcc0'),pal('187c38 30b85c 6ce88c c8ffd0'),pal('1c4ca0 3080e0 64b4ff c8e8ff'),pal('50249c 8048d8 b080ff e0ccff')]
def batik(t,S,cx=20,cy=39):
    for x,y in ic_(t,S):
        a=math.atan2(y-cy,x-cx)/(2*math.pi); r=((x-cx)**2+(y-cy)**2)**.5; des(t,[(x,y)],GOKK[int((a*6+r*.42)%6)])
def bat_g(t,e): p=GOKK[4]; S=R(t,govde_s(e,52),p); batik(t,S); US.yaka_y(t,e,p,1)
def bat_y(t,e): batik(t,kisa_y(t,e,GOKK[4]))
def bat_u(t,e): batik(t,kisa_u(t,e,GOKK[4]))
def rakam(t,x,y,s,c,g):                                  # 3x5 rakamlar, 2 kat kalın
    F={'0':'757','1':'','7':'','8':'','9':''}; H={'0':('###','#.#','#.#','#.#','#.#','###'),'7':('###','..#','..#','.#.','.#.','.#.'),'1':('.#.','##.','.#.','.#.','.#.','###'),'3':('###','..#','.##','..#','..#','###'),'4':('#.#','#.#','###','..#','..#','..#')}
    for i,h in enumerate(s):
        for j,r in enumerate(H[h]):
            for k,ch in enumerate(r):
                if ch=='#': t.koy([(x+i*5+k,y+j)],K(c)); t.koy([(x+i*5+k+1,y+j)],K(g))
        for j,r in enumerate(H[h]): t.koy([(x+i*5+k,y+j) for k,ch in enumerate(r) if ch=='#'],K(c))
def frm_g(t,e):
    p=BEY; S=R(t,govde_s(e,52),p); kirisik(t,p); des(t,[q for q in ic_(t,S) if (q[0]-13)%6<3],MRR); US.yaka_y(t,e,p,1); S=R(t,{26:(16,18),27:(17,20)},MRR); t.koy([(x,28) for x in range(19,26)],MRR.r[3]); S=R(t,{33:(16,24),42:(16,24)},MRR); rakam(t,18,35,'7','ffffff','c8b8e8'); t.koy([(26,33),(27,33),(26,34)],ALT.r[4])
def frm_y(t,e): S=kisa_y(t,e,MRR); t.koy([q for q in ic_(t,S) if q[1]==35],BEY.r[4])
def frm_u(t,e): kisa_u(t,e,MRR)
def bsk_g(t,e):
    p=TRN2; ile(p,US.atlet_g)(t,e); t.koy([(17,28),(17,29),(17,30),(18,31),(19,32),(20,33),(21,34),(22,34),(23,34),(24,33),(25,32),(26,31),(26+e,30),(26+e,29),(26+e,28)],BEY.r[4]); rakam(t,16,37,'03','ffffff','7c2c04'); S=dolu(t,p,33); t.koy([(x,45) for x,y in S if y==45],K('2c1c5c')); t.koy([(x,44) for x,y in S if y==44],BEY.r[4])
def acik_cek(p,alt=54,ic=None):                          # önü açık ceket gövdesi; altındaki üst görünür
    def f(t,e):
        a,b=acik(e,alt)
        for S in (a,b): R(t,S,p,duz=True)
        t.ekle([q for q in a if q[0]>=14],p,2); t.ekle([q for q in b if q[0]>=28],p,1); t.ekle(cz((24,34,24,45),(13,33,13,42)),p,4); return a,b
    return f
def bom_g(t,e):
    p=ZYT; a,b=acik_cek(p)(t,e); t.koy([(16-(y<31)+(y>45),y) for y in range(28,50)]+[(22+(y<32)-(y>45),y) for y in range(28,50)],K('ff7c20')); E=ton(t,p); E(1,(25,38,29,36),(13,40,15,42),(25,45,28,44)); E(4,(25,37,29,35),(13,39,15,41)); t.koy(cz((26,42,28,46)),K('c8ccd8'))
    for S in (a,b): H=[q for q in S if q[1]>49]; ribana(t,H,KMF2)
    for s in ({25:(17,19),26:(15,19),28:(14,18),30:(15,17)},{25:(26+e,28),26:(25+e,30),28:(24,30),30:(24,27)}): S=R(t,s,KMF2); t.ekle([q for q in S if q[0]%2],KMF2,1)
def bom_y(t,e): S=uzun_y(t,e,ZYT); ribana(t,[q for q in S if q[1]>49],KMF2); R(t,{36:(31+e,35+e),40:(31+e,35+e)},ZYT); t.koy([(33+e,37),(33+e,38)],K('ff7c20'))
def bom_u(t,e): S=uzun_u(t,e,ZYT); ribana(t,[q for q in S if q[1]>49],KMF2)
def kck_g(t,e):
    p=MVK; d=K('e0a850'); a,b=acik_cek(p,51)(t,e); t.koy([(x,35) for x in (13,14,24,26,28)],d); R(t,{36:(24,29),41:(24,29)},p); t.koy([(x,37) for x in range(25,29,2)],d); t.koy([(26,39)],K('e8d8a8')); ton(t,p)(1,(25,43,25,49),(14,38,14,48))
    for S in (a,b): H=[q for q in S if q[1]>48]; R(t,H,p); t.ekle(H,p,4)
    t.koy([(23-(y>45),y) for y in (33,38,43,48)],K('e8d8a8'))
    for s in ({24:(17,19),26:(14,20),30:(13,19),32:(14,17)},{24:(26+e,29),26:(25+e,31),30:(24,31),32:(24,28)}): S=R(t,s,KRM3); t.ekle([(x,y) for x,y in S if (x*2+y*3)%5==0],KRM3,2); t.ekle([(x,y) for x,y in S if (x*2+y*3)%5==2],KRM3,5)
def kck_y(t,e): S=uzun_y(t,e,MVK); H=[q for q in S if q[1]>49]; R(t,H,MVK); t.ekle(H,MVK,4); t.koy([(33+e,52)],K('e8d8a8')); t.koy([(31+e,y) for y in range(30,48,2)],K('e0a850'))
def kck_u(t,e): uzun_u(t,e,MVK,99)
def bogum(t,S,p,ofs=0,a=6):                              # şişme mont boğumları
    for x,y in ic_(t,S): v=(y+ofs+(x-20)//7)%a; t.ekle([(x,y)],p,(0,5,4,3,2,1)[v] if v!=0 else 0)
def mnt_g(t,e):
    p=KRMZ; S=govde_s(e,54); S|={(x+d,y) for x,y in S for d in (-1,1) if 31<y<54}; S=R(t,S,p); bogum(t,S,p); t.koy(cz((20,30,19,53)),K('dfe4ee')); t.koy([(x,y) for x,y in cz((20,31,19,53)) if y%2],K('8c90a4')); t.koy(cz((21,30,20,53)),p.r[0])
def mnt_k(t,e): p=KRMZ; S=R(t,{21:(19,28+e),22:(18,29+e),25:(17,30+e),28:(18,28+e)},p); t.ekle([(x,22) for x in range(19,26)],p,5); t.ekle([(x,25) for x in range(18,30)],p,0); t.ekle([(x,26) for x in range(18,27)],p,5); t.koy(cz((20,22,20,28)),K('dfe4ee'))
def mnt_y(t,e): p=KRMZ; S=ala(YK[e]); S|={(x+1,y) for x,y in S if 29<y<53}; S=R(t,S,p); bogum(t,S,p,2); ribana(t,[q for q in S if q[1]>52],SYK)
def mnt_u(t,e): p=KRMZ; S=ala(UK[e]); S|={(x-1,y) for x,y in S if 30<y<52}; S=R(t,S,p); bogum(t,S,p,2); t.ekle([q for q in S if q[0]>12],p,1)
def bkl_g(t,e):
    p=YSL; S=gvd(t,e,p); I=ic_(t,S); k=lambda x:round((x-20)/8); f=lambda x,y:abs(x-20-8*k(x))/4+abs((y-30)%12-6)/6; D=[q for q in I if f(*q)<=.86 and q[1]<50]; des(t,[q for q in D if k(q[0])==0],KRM3); des(t,[q for q in D if k(q[0])],BRD); H=[q for q in S if q[1]>50]; ribana(t,H,p)
    vyaka(t,e,33); R(t,cok((15,25),(18,25),(20,32),(16,31)),BEY); R(t,cok((26+e,25),(29,26),(27,31),(22,32)),BEY); t.koy([(20,33),(21,34),(22,33),(19,32),(23,32)],p.r[1])
def bkl_y(t,e): uzun_y(t,e,YSL)
def bkl_u(t,e): uzun_u(t,e,YSL)
def leo(t,S,li):
    S=set(ic_(t,S)); kk=K('2c1808')
    for i,(x,y) in enumerate(li):
        a=[(x,y-1),(x+1,y-1),(x-1,y),(x-1,y+1),(x+2,y),(x+1,y+2)] if i%2 else [(x-1,y),(x,y-1),(x+2,y),(x+2,y+1),(x,y+2),(x+1,y+2)]; t.koy([q for q in a if q in S],kk); t.koy([q for q in ((x,y),(x+1,y),(x,y+1),(x+1,y+1)) if q in S],K('a8682c'))
def lgo_g(t,e): p=LEO; S=gvd(t,e,p); leo(t,S,((14,33),(23,31),(18,36),(26,36),(13,40),(22,41),(17,45),(27,43),(13,50),(23,47),(18,51),(27,50))); yakali(t,e,SYK); dugme(t,p,'2c1808')
def lgo_y(t,e): leo(t,kisa_y(t,e,LEO),((30+e,29),(33+e,33)))
def lgo_u(t,e): leo(t,kisa_u(t,e,LEO),((12,32),))
def sms_g(t,e):
    p=SYK; ile(p,US.kapus_g)(t,e); S=cok((21,29),(25,29),(22,34),(25,34),(18,42),(20,36),(17,36)); t.koy(S,K('ffe028')); t.koy([q for q in S if (q[0]-1,q[1]) not in S],K('fff8a8')); t.koy([(x+1,y) for x,y in S if (x+1,y) not in S],K('b07808'))
def grn_g(t,e):
    p=MRR; S=gvd(t,e,p); des(t,[q for q in ic_(t,S) if (q[1]+1)//4%2],SYK); H=[q for q in S if q[1]>50]; ribana(t,H,SYK); yaka_(t,e,SYK)
    for x,y,w,h in ((15,42,4,3),(24,35,3,3),(22,47,4,2)): delik(t,x,y,w,h)
def yaka_(t,e,p): S=R(t,{25:(17,19),26:(17,20),27:(18,26+e),28:(19,25+e)}|{},p); t.ekle(S,p,2)
def delik(t,x,y,w,h): D=[(i,j) for j in range(y,y+h) for i in range(x,x+w)]; t.koy(D,TB.r[3]); t.koy([q for q in D if q[1]==y],TB.r[1]); t.koy([(x-1,y+1),(x+w,y),(x+1,y+h)],MRR.r[5])
def grn_y(t,e): S=uzun_y(t,e,MRR); des(t,[q for q in ic_(t,S) if (q[1]+1)//4%2 and q[1]<51],SYK); delik(t,31+e,41,3,3)
def grn_u(t,e): S=uzun_u(t,e,MRR); des(t,[q for q in ic_(t,S) if (q[1]+1)//4%2 and q[1]<51],SYK)
def esf_g(t,e):
    p=TRK; S=gvd(t,e,p); des(t,[(x,y) for x,y in ic_(t,S) if 34<=y-abs(x-20)*.25<38],BEY); des(t,[(x,y) for x,y in ic_(t,S) if 38<=y-abs(x-20)*.25<40],TRN2); ribana(t,[q for q in S if q[1]>50],p); fermuar(t,20,30,51); t.koy([(21,y) for y in range(30,51)],p.r[1])
def esf_k(t,e): p=TRK; S=R(t,{22:(19,27+e),23:(18,28+e),27:(18,28+e),28:(19,27+e)},p); t.koy([(x,24) for x in range(19,28+e)],BEY.r[4]); t.ekle([(x,23) for x in range(19,25)],p,5); t.koy([(20,y) for y in range(23,29)],K('dfe4ee'))
def esf_y(t,e): S=uzun_y(t,e,TRK); t.koy([(32+e+(y>44),y) for y in range(28,51)]+[(34+e+(y>44)-(y<30),y) for y in range(28,51)],BEY.r[4])
def esf_u(t,e): uzun_u(t,e,TRK)
def plo_g(t,e): p=MRC; S=R(t,govde_s(e,52),p); kirisik(t,p); des(t,[q for q in ic_(t,S) if 35<=q[1]<=37],BEY); des(t,[q for q in ic_(t,S) if 39<=q[1]<=40],LCV); vyaka(t,e,31); R(t,cok((15,25),(18,25),(20,31),(16,30)),BEY); R(t,cok((26+e,25),(29,26),(27,30),(22,31)),BEY); t.koy(cz((21,32,21,38)),p.r[1]); t.koy([(22,33),(22,37)],K('ffffff'))
def plo_y(t,e): S=kisa_y(t,e,MRC); des(t,[q for q in ic_(t,S) if q[1]>34],BEY)
def plo_u(t,e): kisa_u(t,e,MRC)
k3=lambda u,g,y,**k:dict(uzak=u,govde=g,yakin=y,**k)
UST={'oduncuGomlek':k3(odu_u,odu_g,odu_y),'batikTisort':k3(bat_u,bat_g,bat_y),'cubukluForma':k3(frm_u,frm_g,frm_y),'basketForma':k3(US.ten_kol_u,bsk_g,US.ten_kol_y),'bomberCeket':k3(bom_u,bom_g,bom_y),'kotCeket':k3(kck_u,kck_g,kck_y),'sismeMont':k3(mnt_u,mnt_g,mnt_y,yaka=mnt_k),
'baklavaKazak':k3(bkl_u,bkl_g,bkl_y),'leoparGomlek':k3(lgo_u,lgo_g,lgo_y),'simsekKapuson':k3(ile(SYK,uzun_u),sms_g,ile(SYK,uzun_y),yaka=ile(SYK,US.kapus_k)),'yirtikKazak':k3(grn_u,grn_g,grn_y),'retroEsofman':k3(esf_u,esf_g,esf_y,yaka=esf_k),'poloTisort':k3(plo_u,plo_g,plo_y)}
