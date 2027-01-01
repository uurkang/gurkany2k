# parcalar.py'deki çizimleri sitenin okuduğu avatar-parca.js dosyasına çevirir.  Çalıştır: python3 cikar.py
import json, os
from parcalar import *
HARF=''.join(chr(c) for c in range(35,127) if chr(c) not in '\\|')+''.join(chr(c) for c in range(0xC0,0x250) if c not in(0xD7,0xF7))
sabit={}; sabitL=[]
hx=lambda c:'%02x%02x%02x'%tuple(c)
def tonlar(p):
    t=list(p.r)+[p[0],p[4] if len(p)>4 else p[0],mix(p[0],p[1],.2),mix(p[0],p[1],.35),mix(p[1],p[2],.32),mix(p[1],p[2],.62)]
    o={}
    for i,c in enumerate(t): o.setdefault(tuple(c),i)
    return o
def sabit_no(p):
    k=' '.join([hx(p[0])]+[hx(c) for c in p.r])+(' t' if p.ten else '')
    if k not in sabit: sabit[k]=len(sabitL); sabitL.append(k)
    return sabit[k]
def kaydet(deg,fn,taban,e):
    t=T()
    for b in taban: P['ten:beden'][1][b](t,e)
    once=(dict(t.c),dict(t.m),dict(t.k),set(t.d)); fn(t,e)
    adlar={id(p):a for a,p in deg.items()}; ren={a:tonlar(p) for a,p in deg.items()}
    kod={}; tablo=[]; h={}
    for q,c in t.c.items():
        yeniM=t.m.get(q)!=once[1].get(q)
        if not yeniM and once[0].get(q)==c and t.k.get(q)==once[2].get(q) and (q in t.d)==(q in once[3]): continue
        m=t.m.get(q); pal_=-1; z=0
        if yeniM: p=m[2]; pal_=adlar.get(id(p)) or sabit_no(p); z=m[1]
        ref=None
        if m and yeniM:
            T_=tonlar(m[2]); 
            if tuple(c) in T_: ref=[pal_,T_[tuple(c)]]
        if ref is None:
            for a,d in ren.items():
                if tuple(c) in d: ref=[a,d[tuple(c)]]; break
        k=(json.dumps(ref) if ref else hx(c),pal_,z,1 if t.k.get(q) else 0,1 if q in t.d else 0)
        if k not in kod: kod[k]=len(tablo); tablo.append([ref if ref else hx(c),pal_,z,k[3],k[4]])
        h[q]=kod[k]
    if not h: return None
    zs=sorted({r[2] for r in tablo}); 
    for r in tablo: r[2]=zs.index(r[2])
    x0=min(x for x,y in h); y0=min(y for x,y in h); y1=max(y for x,y in h); sat=[]
    for y in range(y0,y1+1):
        l=[(x,n) for (x,yy),n in h.items() if yy==y]; s=''
        if l:
            d=dict(l); s=''.join(HARF[d[x]] if x in d else ' ' for x in range(x0,max(d)+1))
        sat.append(s)
    assert len(tablo)<=len(HARF)
    return [x0,y0,tablo,'|'.join(sat)]
def main():
    V={}
    for ad,(deg,kat) in P.items():
        V[ad]={}
        for k,fn in kat.items():
            iki=[kaydet(deg,fn,TABAN.get(k,()),e) for e in (0,1)]
            V[ad][k]=iki if json.dumps(iki[0])!=json.dumps(iki[1]) else [iki[0]]
    js='// OTOMATİK DOSYA: araclar/avatar/cikar.py üretir, elle değiştirme.\nwindow.AVATAR_PARCA='+json.dumps({'harf':HARF,'renk':sabitL,'parca':V,'esyaRenk':{a:'#'+hx(p[2]) for a,p in G2.RENKLI.items()}},ensure_ascii=False,separators=(',',':'))+';\n'
    yol=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../avatar-parca.js'); open(yol,'w').write(js); print(len(js)//1024,'KB',len(V),'parça',len(sabitL),'sabit palet')
if __name__=='__main__': main()
