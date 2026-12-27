# Örnekten ölçülen kurallar: 6 tonlu geçiş, açık renkte yumuşak kontur, aynı kumaşta iç çizgi yok, üst parça alta gölge düşürür
from dort import ac
def rgb(h): h=h.lstrip('#'); return tuple(int(h[i:i+2],16) for i in (0,2,4))
def mix(a,b,k): return tuple(round(x+(y-x)*k) for x,y in zip(a,b))
def lum(c): return (.3*c[0]+.59*c[1]+.11*c[2])/255
class Pal(list): pass
def pal(s,ten=False):
    v=[rgb(x) for x in s.split()]; 
    while len(v)<4: v.append(mix(v[2],(255,255,255),.18))
    L=lum(v[2]); k0=v[0]
    if not ten: v[0]=mix(v[0],v[1],max(0,min(1,(L-.38)/.4))*.5)
    p=Pal(v); p.ten=ten; d=mix(v[1],k0,.38)
    p.r=[d,v[1],mix(v[1],v[2],.5),v[2],mix(v[2],v[3],.5),v[3]]; p.L=L; return p
JAG=(0,0,1,1,0,-1,-1,0,0,1,0,-1,0)
def aralik(S):
    r={}
    for x,y in S: r.setdefault(y,[]).append(x)
    o={}
    for y,xs in r.items():
        xs.sort(); b=xs[0]; q=b
        for x in xs[1:]+[999]:
            if x!=q+1:
                for i in range(b,q+1): o[i,y]=(b,q)
                b=x
            q=x
    return o
class T:
    def __init__(s): s.c={};s.m={};s.k={};s.z=0;s.d=set()
    def ton(s,S,p,ny):
        R=aralik(S); ys=[y for _,y in S]; y0,y1=min(ys),max(ys); h=y1-y0+1; o={}
        for x,y in S:
            a,b=R[x,y]; w=b-a-1; j=JAG[y%13]; sg=b-x; u=(x-a)/max(1,w)
            if p.ten: v=2 if sg==1 and w>3 else 3
            else:
                v=3
                if w>=4 and sg<=max(1,round(w*.32))+j: v=2
                if w>=4 and sg<=max(1,round(w*.14))+(j>0): v=1
                if w>=9 and sg==1: v=0 if p.L<.75 else 1
                if w>=5 and .12<u<.46+j*.05 and y<y0+h*.55 and v==3: v=4
                if h>=8 and y1-y<=2+JAG[(x*2)%13]+(h>25): v=min(v,2) if y1-y>1 else min(v,1)
            o[x,y]=v
        return o
    def boya(s,S,p,golge=2,isik=0,ny=None,parca=None,duz=False):
        S=set(S)
        if not S: return S
        if not isinstance(p,Pal): q=Pal(p); q.ten=False; q.L=lum(p[2]); f=p[3] if len(p)>3 else p[2]; q.r=[p[0],p[1],mix(p[1],p[2],.5),p[2],mix(p[2],f,.5),f]; p=q
        s.z+=1; tn={}
        for P_ in (parca or [S]): tn.update(s.ton(P_&S,p,ny))
        for q in S:
            x,y=q; s.d.discard(q); ke=any(r not in S for r in ((x-1,y),(x+1,y),(x,y-1),(x,y+1)))
            s.m[q]=(id(p),s.z,p); s.k[q]=ke; s.c[q]=p[0] if ke else (p[2] if duz else p.r[tn[q]])
        return S
    def koy(s,pts,v,maske=None):
        for q in pts:
            if maske is None or (q in maske and s.c.get(q)): s.c[q]=v; s.k[q]=False; s.d.add(q)
    def ic(s,S): return {q for q in S if all(r in S for r in ((q[0]-1,q[1]),(q[0]+1,q[1])))}
    def kiv(s,S,p,pts,n=1):
        I=s.ic(S); pts=[q for q in pts if q in I]; P_=set(pts)
        yan=p.r[2] if n==1 else p.r[4]
        for x,y in pts:                                     # yanına ara ton: yumuşak geçiş
            for q in ((x+1,y),(x,y+1)):
                if q in I and q not in P_ and s.c.get(q) in (p.r[3],p.r[2] if n>1 else p.r[4]): s.c[q]=yan
        for q in pts: s.c[q]=p[n]
    def ekle(s,pts,p,n):                                    # tek ton oynat (0..5), sadece bu kumaşta
        for q in pts:
            if q in s.m and s.m[q][2] is p and not s.k[q] and q not in s.d: s.c[q]=p.r[n]
    def bitir(s):
        o=dict(s.c)
        for q,ke in s.k.items():
            x,y=q; mid,z,p=s.m.get(q,(0,0,None))
            if p is None: continue
            if ke:
                kom=[(x-1,y),(x+1,y),(x,y-1),(x,y+1)]
                dis=[r for r in kom if r not in s.c]; yab=[r for r in kom if r in s.m and s.m[r][0]!=mid]
                if not dis and not yab: o[q]=p.r[1] if p.L>.3 else p.r[0]   # aynı kumaşın iç dikişi: yumuşak
                elif not dis and not p.ten: o[q]=mix(p[0],p[1],.30 if p.L>.35 else 0)
                elif dis and p.L>.55 and ((x-1,y) in dis or (x,y-1) in dis): o[q]=mix(p[0],p[1],.28)
            elif q not in s.d or p.ten and s.c[q] in p.r:
                for dy,g in ((1,.85),(2,.45)):
                    r=s.m.get((x,y-dy))
                    if r and r[1]>z and r[0]!=mid: o[q]=mix(s.c[q],p.r[1] if p.L<.8 else p.r[1],g); break
                else:
                    r=s.m.get((x-1,y))
                    if r and r[1]>z and r[0]!=mid: o[q]=mix(s.c[q],p.r[1],.45)
        return o
