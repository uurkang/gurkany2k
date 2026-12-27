# Şapka küçültme: çizim fonksiyonuna sahte bir tuval verilir, noktalar (cx, cy) çevresinde küçülerek gerçek tuvale gider.
# Kontur ve gölge küçülmüş şekilden yeniden hesaplanır, yani çizgi hep 1 piksel kalır. cy = şapkanın alna oturduğu satır.
class _Goz:                                              # t.k / t.c / t.m gibi sözlükler: koordinatı çevirip okur/yazar
    def __init__(s,ad,g): s.ad=ad; s.g=g
    def _d(s): return getattr(s.g.t,s.ad)
    def get(s,q,y=None): return s._d().get(s.g.n(q),y)
    def __getitem__(s,q): return s._d()[s.g.n(q)]
    def __setitem__(s,q,v): s._d()[s.g.n(q)]=v
    def __contains__(s,q): return s.g.n(q) in s._d()
    def add(s,q): s._d().add(s.g.n(q))
    def discard(s,q): s._d().discard(s.g.n(q))
class Kucuk:
    def __init__(s,t,sx,sy,cx,cy,dx,dy):
        s.t=t; s.a=(sx,sy,cx,cy,dx,dy); s.k,s.c,s.m,s.d=(_Goz(x,s) for x in 'kcmd')
    def n(s,q): sx,sy,cx,cy,dx,dy=s.a; return (round(cx+(q[0]-cx)*sx+dx),round(cy+(q[1]-cy)*sy+dy))
    def cev(s,S): return list(dict.fromkeys(s.n(q) for q in S))
    def boya(s,S,p,golge=2,isik=0,ny=None,parca=None,duz=False): S=set(S); s.t.boya(s.cev(S),p,golge,isik,ny,[set(s.cev(x)) for x in parca] if parca else None,duz); return S
    def koy(s,pts,v,maske=None): s.t.koy(s.cev(pts),v,set(s.cev(maske)) if maske else None)
    def ekle(s,pts,p,n): s.t.ekle(s.cev(pts),p,n)
    def kiv(s,S,p,pts,n=1): s.t.kiv(set(s.cev(S)),p,s.cev(pts),n)
def kucult(f,sx,sy=None,cy=10,cx=21.8,dx=0,dy=0): return lambda t,*a:f(Kucuk(t,sx,sy or sx,cx,cy,dx,dy),*a)
def yerles(t,a,pts):                                     # ince desen (kuru kafa gibi) küçülmez: a noktası nereye taşındıysa oraya aynen konur
    if not isinstance(t,Kucuk): return t,list(pts)
    x,y=t.n(a); return t.t,[(q[0]-a[0]+x,q[1]-a[1]+y) for q in pts]
