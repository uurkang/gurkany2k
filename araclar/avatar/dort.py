# Örneğin kendi ızgarasında (g2.npy, 40x104) dört boş beden. Kenarlar: satır -> (sol, sağ), arası doldurulur.
from PIL import Image, ImageDraw, ImageFont
import glob, math
W,H=42,104
C=dict(O=(150,52,56),s=(228,140,116),t=(252,206,170),h=(255,226,200),k=(196,96,84),E=(84,88,112),m=(196,84,80),F=(176,184,204),G=(140,148,174),D=(96,104,134))
KF=dict(
 kafa={4:(19,25),5:(17,27),6:(16,28),7:(15,29),9:(14,30),15:(14,30),17:(14,29),18:(14,28),19:(15,27),20:(15,26),21:(16,24),22:(17,23),23:(18,21)},
 boyun={18:(20,26),24:(20,26),25:(19,26),27:(17,28)},
 govde={26:(18,27),27:(16,29),28:(14,30),30:(13,30),33:(13,30),35:(12,30),37:(12,29),39:(13,28),42:(14,27),45:(14,26),48:(13,27),51:(12,28),55:(11,29),58:(11,30)},
 uzak={27:(14,18),28:(12,17),30:(11,16),38:(11,15),42:(10,14),49:(10,14),51:(9,13),54:(9,13),55:(8,13),59:(8,12),60:(9,12),61:(10,12)},
 yakin={27:(29,31),28:(28,32),30:(28,33),36:(28,33),39:(29,33),42:(30,34),50:(30,34),54:(30,34),55:(29,35),59:(28,35),60:(29,34),61:(30,33)},
 solb={56:(11,20),61:(11,20),66:(12,19),69:(12,19),73:(11,18),78:(11,18),84:(12,17),89:(12,17),91:(11,17),93:(9,18),95:(6,18),96:(5,18),98:(4,18),99:(5,17)},
 sagb={54:(19,29),58:(19,30),61:(20,31),65:(22,32),69:(24,32),73:(25,33),78:(26,34),84:(28,33),90:(28,33),93:(27,34),97:(26,35),100:(26,35),101:(27,34)})
def deg(b,**k):
    n={p:dict(v) for p,v in b.items()}
    for p,v in k.items(): n[p]=v
    return n
KE=deg(KF,
 govde={26:(17,28),27:(15,30),28:(13,31),30:(12,31),34:(11,31),37:(11,30),41:(12,29),45:(12,28),49:(12,28),52:(11,29),55:(10,30),58:(10,31)},
 kafa={**KF['kafa'],18:(14,29),19:(14,28),20:(14,27),21:(15,26),22:(16,24),23:(17,22)},
 boyun={18:(20,27),24:(20,27),25:(19,27),27:(17,29)},
 uzak={27:(13,18),28:(11,17),30:(10,16),38:(9,15),42:(8,14),49:(9,13),51:(8,13),54:(8,12),55:(7,12),59:(7,11),60:(8,11),61:(9,11)},
 yakin={27:(30,32),28:(29,33),30:(29,35),36:(29,35),39:(30,35),42:(30,36),50:(31,36),54:(31,36),55:(30,37),59:(30,37),60:(31,36),61:(32,35)},
 solb={56:(10,20),61:(10,20),66:(11,20),69:(11,19),73:(10,19),78:(10,19),84:(11,18),89:(12,17),91:(11,17),93:(9,18),95:(6,18),96:(5,18),98:(4,18),99:(5,17)},
 sagb={54:(19,30),58:(19,31),61:(20,32),65:(22,33),69:(24,33),73:(25,34),78:(25,35),84:(27,34),90:(28,33),93:(27,34),97:(26,35),100:(26,35),101:(27,34)})
EF=deg(KF,
 kafa={**KF['kafa'],19:(14,28),20:(14,27),21:(15,26),22:(16,24),23:(16,22)},
 boyun={18:(19,27),24:(19,27),25:(18,27),27:(16,29)},
 govde={26:(17,28),27:(14,30),28:(12,31),30:(11,31),34:(11,31),38:(12,30),43:(13,29),48:(13,28),53:(12,28),58:(12,30)},
 uzak={27:(12,17),28:(10,16),30:(9,15),36:(9,15),40:(9,14),44:(9,14),49:(9,13),51:(8,13),54:(8,12),55:(7,13),59:(7,12),60:(8,12),61:(9,11)},
 yakin={27:(29,33),28:(29,34),30:(29,35),36:(29,35),40:(30,35),44:(30,35),50:(31,35),54:(31,35),55:(30,36),59:(29,36),60:(30,35),61:(31,34)},
 solb={**KF['solb'],56:(12,20),61:(12,20),66:(12,19)})
EE=deg(EF,
 kafa=KE['kafa'],boyun={18:(19,28),24:(19,28),25:(18,28),27:(16,30)},
 govde={26:(16,29),27:(13,31),28:(11,32),30:(10,32),34:(10,32),38:(10,31),42:(9,31),46:(9,31),50:(9,31),54:(10,30),58:(11,31)},
 uzak={27:(11,17),28:(9,16),30:(8,15),36:(7,15),42:(6,14),48:(7,13),51:(6,12),54:(6,11),55:(5,12),59:(5,11),60:(6,11),61:(7,10)},
 yakin={27:(30,34),28:(30,35),30:(30,37),36:(30,37),42:(31,38),48:(32,38),50:(32,37),54:(32,37),55:(31,38),59:(31,38),60:(32,37),61:(33,36)},
 solb={**KE['solb'],56:(11,20),61:(11,20)},sagb=KE['sagb'])
def ac(k):
    ys=sorted(k); r={}
    for a,b in zip(ys,ys[1:]):
        for y in range(a,b+1):
            f=(y-a)/(b-a); r[y]=tuple(int(math.floor(k[a][i]+(k[b][i]-k[a][i])*f+.5)) for i in (0,1))
    return r
def parca(c,k,acik=(),golge=0,isik=0,ton='t'):
    r=ac(k); S={(x,y) for y,(a,b) in r.items() for x in range(a,b+1)}; y0,y1=min(r),max(r)
    for x,y in S:
        n=[(x-1,y),(x+1,y),(x,y-1),(x,y+1)]
        dis=[q for q in n if q not in S and not('ust' in acik and q[1]<y0) and not('alt' in acik and q[1]>y1)]
        a,b=r[y]; v=ton
        if b-x<=golge and golge: v='s'
        if isik and x-a<=isik: v='h'
        c[y][x]='O' if dis else v
def beden(B,kadin,etli):
    c=[[None]*W for _ in range(H)]
    def n(y,xs,v):
        for x in xs:
            if c[y][x] and c[y][x]!='O': c[y][x]=v
    parca(c,B['uzak'],golge=2)                       # uzak kol: her şeyin ARKASINDA
    for y in range(27,34): n(y,range(8,18),'s')
    parca(c,B['solb'],('ust',),golge=2)
    parca(c,B['sagb'],('ust',),golge=2)
    for y in (67,68): n(y,(13,),'s')
    n(69,range(14,18),'s'); n(71,range(27,31),'s')   # dizler
    parca(c,B['govde'],('ust','alt'),golge=2)
    parca(c,B['boyun'],('ust','alt'),golge=1)
    for y in range(22,26): n(y,range(19,27),'s')     # çene gölgesi
    for x,y in ((19,28),(18,28),(17,29),(16,29),(23,28),(24,28),(25,29),(26,29)): n(y,(x,),'s')
    g=ac(B['govde'])
    if kadin:
        for y in range(32,39):                        # üst bant
            for x in range(g[y][0]+1,g[y][1]): c[y][x]='F' if x<g[y][1]-2 else 'G'
        n(38,range(14,19),'G'); n(38,range(21,27),'G'); n(36,(19,),'G'); n(37,(19,20),'G')
    else:
        n(37,range(13,18),'s'); n(37,range(20,26),'s'); n(36,(18,19),'s')
    if etli: n(50,range(15,20),'s')
    n(47,(18,),'k')
    for y in range(53,62):                            # şort
        L=ac(B['solb']).get(y); R=ac(B['sagb']).get(y,(0,0)); a=min(g[y][0] if y in g else 99,L[0] if L else 99); b=max(R[1],g[y][1] if y in g else 0)
        for x in range(a+1,b):
            if L and y>58 and L[1]<x<R[0]: continue
            c[y][x]='D' if y==53 else ('G' if x>=b-2 or (y>56 and x in (19,20)) else 'F')
        c[y][a]=c[y][b]='D'
    for y,(a,b) in g.items():                         # çift konturu teke indir
        u=ac(B['uzak']).get(y); k=ac(B['yakin']).get(y)
        if u and y<53:
            for x in range(u[0]+1,a):
                if c[y][x]=='O' and x>=a-2: c[y][x]='s'
        if k and y<53 and c[y][b]=='O' and k[0]-1==b: c[y][b]='s'
    parca(c,B['yakin'],golge=1)                       # yakın kol: önde
    for y in (28,29): n(y,range(29,32),'t')
    for q in ((57,31),(58,31)): 
        if c[q[0]][q[1]+(2 if etli else 0)]: c[q[0]][q[1]+(2 if etli else 0)]='k'
    parca(c,B['kafa'],golge=2)
    for y,xs in ((14,(25,26)),(15,(27,)),(16,(27,)),(17,(26,)),(18,(25,))): n(y,xs,'k')
    for y in (15,16,17): n(y,(24,25,26) if y<17 else (24,25),'t')
    n(16,(25,),'s')
    for y in (15,16,17): n(y,(16,17),'E'); n(y,(21,22),'E')
    n(18,(18,),'s'); n(20,(18,19),'m')
    for y in (12,): n(y,(16,17),'s'); n(y,(21,22,23),'s')
    return c
def kare(c,s,alt=None,sadece=False):
    o=Image.new('RGB',(W*s,H*s),(143,192,228)); d=ImageDraw.Draw(o)
    if alt is None:
        for a,b,y in ((2,38,100),(5,36,101),(9,32,102)): d.rectangle([a*s,y*s,b*s-1,y*s+s-1],fill=(111,159,198))
    else: o.paste(alt,(0,0))
    for y in range(H):
        for x in range(W):
            v=c[y][x] if c else None
            if v and (not sadece or v=='O'): d.rectangle([x*s,y*s,x*s+s-1,y*s+s-1],fill=(255,60,140) if sadece else C[v])
    return o
if __name__=='__main__':
    s=9; g=np.load('g2.npy'); G=np.zeros((H,W,3),np.uint8); G[:]=(125,183,224); G[:102,:40]=g[:102]
    ref=Image.fromarray(G).resize((W*s,H*s),0)
    B=[beden(KF,1,0),beden(KE,1,1),beden(EF,0,0),beden(EE,0,1)]
    P=[(kare(None,s,ref),'Senin örneğin'),(kare(B[0],s),'Kadın · zayıf'),(kare(B[1],s),'Kadın · balık etli'),(kare(B[0],s,ref,True),'Üst üste kontrol'),(kare(B[2],s),'Erkek · zayıf'),(kare(B[3],s),'Erkek · balık etli')]
    cw,ch=W*s+30,H*s+70; o=Image.new('RGB',(cw*3,ch*2),(143,192,228)); d=ImageDraw.Draw(o)
    f=ImageFont.truetype(sorted(glob.glob('/usr/share/fonts/**/DejaVuSans-Bold.ttf',recursive=True))[0],26)
    for i,(p,t) in enumerate(P):
        x,y=i%3*cw,i//3*ch; o.paste(p,(x+15,y+5)); d.text((x+cw//2,y+ch-32),t,font=f,fill=(20,32,46),anchor='mm')
    o.save('../avatar-dort-beden.png')
