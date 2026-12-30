# Sırt süsü gitarlar (30 Aralık 2026, Gürkan): SAP SOL ÜSTTE, GÖVDE SAĞ ALTTA, vücudun arkasında; askı göğüsten çapraz geçer.
# Gövde rengi değişir (gitar / bas paleti). V gövdeli elektro ve ince boynuzlu modern bas; marka adı/logosu yok, birebir kopya değil.
from kostumler import *
GIT=kp('300810 5c1420 8c2430 c46068','1c040a'); BAS=kp('0a0a12 1a1a24 2c2c38 666680','05050c')
GUL=kp('1c0c08 3c2014 5c3420 80502c','100604'); BYZ=pal('8c8894 c4c2d0 f4f2f4 ffffff'); SYH=kp('08080e 16161f 262632 50505f','040408')
GUM=K('d4d8e4'); GUMK=K('888ca0'); TEL=K('b4b8c8')
YON=(2,3)                                                # eğim: 2 yana 3 yukarı
def egri(P,n=10):                                        # noktalardan yumuşak kapalı çizgi
    o=[]; m=len(P)
    for i in range(m):
        a,b,c,d=P[i-1],P[i],P[(i+1)%m],P[(i+2)%m]
        for k in range(n):
            t=k/n; o.append(tuple(.5*(2*b[j]+(c[j]-a[j])*t+(2*a[j]-5*b[j]+4*c[j]-d[j])*t*t+(3*b[j]-a[j]-3*c[j]+d[j])*t**3) for j in(0,1)))
    return o
def icinde(p,O):
    x,y=p; r=False
    for i in range(len(O)):
        (a,b),(c,d)=O[i-1],O[i]
        if (b>y)!=(d>y) and x<(c-a)*(y-b)/(d-b)+a: r=not r
    return r
class Yer:                                               # u: gövde dibinden kafaya, v: sağ üste doğru
    def __init__(s,A):
        n=(YON[0]**2+YON[1]**2)**.5; dx,dy=-YON[0]/n,-YON[1]/n
        s.N={(x,y):((x-A[0])*dx+(y-A[1])*dy,-(x-A[0])*dy+(y-A[1])*dx) for x in range(-5,59) for y in range(-19,90)}
        s.P=lambda u,v:(round(A[0]+u*dx-v*dy),round(A[1]+u*dy+v*dx))
    def S(s,f): return {q for q,w in s.N.items() if f(*w)}
    def alan(s,O): return {q for q,w in s.N.items() if icinde(w,O)}
def govde(t,Y,O,p):
    G=R(t,Y.alan(O),p,duz=True); I=[q for q in G if not t.k[q]]
    t.ekle([q for q in I if (q[0]+1,q[1]) not in I or (q[0],q[1]+1) not in I],p,1); t.ekle([q for q in I if (q[0],q[1]-1) not in I or (q[0]-1,q[1]) not in I],p,4); t.ekle([q for q in I if (q[0],q[1]-1) not in I and Y.N[q][1]>5],p,5)
    return G
def cubuk_(Y,u,g):                                       # sapa dik, basamakları düzgün çizgi
    return cz((*Y.P(u,-g),*Y.P(u,g)))
def manyetik(t,Y,u,g=3.4,ic=GUM):
    a=cubuk_(Y,u,g); t.koy([(x+i,y+j) for x,y in a for i,j in ((0,0),(0,1),(0,-1))],SYH.r[0]); t.koy(a[1:-1],ic)
def kopru_(t,Y,u,g): a=cubuk_(Y,u,g); t.koy(a,GUM); t.koy([(x,y+1) for x,y in a],GUMK)
def sap(t,Y,a,b,w,kopru):
    M=t.boya(Y.S(lambda u,v:a<=u<=b and abs(v)<=w),GUL,duz=True); I=[q for q in M if not t.k[q]]; t.koy(I,GUL.r[3])
    for u in range(int(b)-4,int(a)+1,-4): t.koy([q for q in I if abs(Y.N[q][0]-u)<.42],GUL.r[5])                  # perdeler
    t.koy([q for q in Y.S(lambda u,v:kopru<=u<=b and -.62<v<=.21)],TEL)                                            # teller
def elektro(t):
    Y=Yer((43,68)); p=GIT
    O=[(37,-3.2),(34,-5),(3,-15.4),(.6,-14.8),(0,-12.4),(.6,-9.4),(11,-2),(12,0),(11,2),(.6,9.4),(0,12.4),(.6,14.8),(3,15.4),(34,5),(37,3.2)]
    govde(t,Y,O,p)
    t.koy([q for q in Y.alan([(33,2),(31,3.6),(12,9.4),(12.5,6),(19,2)]) if not t.k.get(q)],BYZ.r[3]); t.koy([Y.P(u,v) for u,v in ((16,5),(14,7.4))],SYH.r[1])
    sap(t,Y,33,65,1.9,17); manyetik(t,Y,29.5); manyetik(t,Y,22); kopru_(t,Y,16.5,2.6)
    kafa(t,Y,65,[(65,-2),(68,-3.6),(74,-2.4),(77,0),(74,2.4),(68,3.6),(65,2)],(67.5,70.5,73.3),(1,-1),4.4)
def bas_(t):
    Y=Yer((44,72)); p=BAS
    O=egri([(-1.6,0),(-.5,6),(2.8,11.4),(8.4,14.6),(14.4,14),(20,10),(25,7),(28.6,7.8),(32,11.2),(35.4,11.6),(35.6,8.8),(32,5.2),(30,2.4),(30,-2.4),(32,-4.2),(38,-6.4),(43,-7.6),(44.6,-10.4),(42,-12.8),(36,-12.4),(31,-10.4),(25.5,-7.8),(20,-10.2),(14.4,-14.4),(8.4,-15),(2.8,-11.7),(-.5,-6.2)])
    govde(t,Y,O,p)
    sap(t,Y,28,74,2,6); manyetik(t,Y,23,3.4,GUMK); manyetik(t,Y,14.5,3.4,GUMK); kopru_(t,Y,5.5,2.8)
    t.koy([Y.P(u,v) for u,v in ((14,9),(9.5,9.8),(5,8.4))],GUM)
    kafa(t,Y,74,[(74,-2),(77,-3.4),(84,-3),(86.5,-1),(85.5,2.6),(77,3.4),(74,2)],(77.5,82),(1,-1),4.8)
def kafa(t,Y,a,O,yer,yan,d):
    M=R(t,Y.alan(O),SYH,duz=True); t.ekle([q for q in M if not t.k[q] and Y.N[q][1]>.5],SYH,4); t.koy(Y.S(lambda u,v:abs(u-a)<.6 and abs(v)<=1.6),K('f4f0e0'))
    for s in yan:
        for u in yer: t.koy([Y.P(u,s*d)],GUM); t.koy([Y.P(u,s*1.3)],GUMK)
def aski(t,e):                                           # sol omuzdan sağ kalçaya (kıyafetin üstünde, kolun altında)
    s=cz((16,25,22,35),(22,35,30+e,46)); t.koy([(x-1,y) for x,y in s],SYH.r[0]); t.koy([(x+1,y) for x,y in s],SYH.r[1]); t.koy(s,SYH.r[4]); t.koy(s[1::4],SYH.r[5])
GITAR={'elektroGitar':(elektro,{'gitar':GIT}),'basGitar':(bas_,{'bas':BAS})}
