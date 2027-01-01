# Üst giyim. U paleti kişinin üst rengiyle boyanır; ten görünen yerler ACIK (ten paleti).
from alti2 import *
U=BOR; TB=ACIK
def bdn(e): return ERK if e else KF
def ten_kol_u(t,e,a=0): S=ala(bdn(e)['uzak'],None,a,54); t.boya(S,TB); t.ekle(S,TB,2); t.ekle([q for q in S if q[1]<40],TB,1)
def ten_kol_y(t,e,a=0): t.boya(ala(bdn(e)['yakin'],None,a,54)|({(30,26),(31,26)} if not a else set()),TB); t.ekle(cz((32+e,38,32+e,48)),TB,4)
def ten_govde(t,e,a=26,b=46): t.boya({q for q in ala(bdn(e)['govde'])|ala({26:(18,27)}) if a<=q[1]<=b},TB); t.koy([(x,28) for x in (17,18,23,24)],TB[1])
def ten_bacak(t,e):
    for k in ('solb','sagb'): t.boya(ala(bdn(e)[k],None,0,89),TB)
    t.ekle(cz((14,69,17,69),(27,71,30,71)),TB,1); t.ekle(cz((13,60,13,66),(13,74,13,80),(26,62,27,67),(28,75,29,82)),TB,4)
KY=[{26:(28,29),27:(28,31),28:(28,32),29:(28,33),33:(28,33),34:(28,34),35:(28,35),36:(28,35),37:(28,34)},{26:(29,30),27:(29,32),28:(29,33),29:(29,34),30:(29,35),33:(29,35),34:(29,36),35:(29,37),36:(29,37),37:(29,36)}]
KU=[{27:(14,16),28:(13,16),29:(12,15),31:(11,15),33:(11,15),34:(10,14),35:(9,14),36:(9,14),37:(10,14)},{27:(13,16),28:(12,16),29:(11,15),31:(10,15),33:(10,15),34:(9,15),35:(9,15),37:(10,15)}]
def kisa_u(t,e,p=None): p=p or U; ten_kol_u(t,e,34); S=R(t,KU[e],p); t.ekle(S,p,2); t.ekle([q for q in S if q[0]>12],p,1); return S
def kisa_y(t,e,p=None):
    p=p or U; ten_kol_y(t,e,34); S=R(t,KY[e],p); t.ekle(cz((30+e,29,30+e,33),(31+e,29,31+e,32)),p,4); t.ekle(cz((29+e,34,31+e,35),(33+e,31,33+e,35)),p,2); t.ekle([(x,36) for x in range(28,37)],p,2); return S
def yaka_y(t,e,p,n=2): t.ekle([(x,27) for x in range(19,28)]+[(18,26),(19,26),(27,26),(28,26)],p,n); t.ekle([(x,28) for x in range(20,27)],p,4)
def kirisik(t,p,bel=52):
    t.ekle(cz((26,34,29,32),(25,41,28,39),(15,33,15,38),(16,46,20,47),(23,48,27,46)),p,1); t.ekle(cz((25,35,28,33),(24,42,27,40),(14,40,16,43),(17,47,21,48)),p,2); t.ekle(cz((17,31,17,36),(18,30,18,34),(16,42,17,44)),p,4); t.ekle(cz((17,32,17,33)),p,5)
# --- tişört
def sokulu(t): t.ekle([(x,46) for x in range(10,32)],U,1); t.ekle([(x,45) for x in range(10,32,2)],U,1); t.ekle([(x,45) for x in range(11,32,4)]+[(x,44) for x in range(12,32,4)],U,2)   # içe sokulan kumaşın büzgüsü
def tisort_g(t,e):
    S=R(t,govde_s(e,47),U); kirisik(t,U); sokulu(t); yaka_y(t,e,U,1)
    t.ekle(cz((22,33,27,33),(22,34,22,38),(27,34,27,37),(23,39,24,39),(25,39,26,38)),U,1); t.ekle(cz((23,34,26,34)),U,4)
# --- çizgili tişört
def serit(t,S,p,ofs=0): des(t,[q for q in S if (q[1]+ofs)%6 in(0,1)],BEY)
def cizgili_g(t,e): S=R(t,govde_s(e,47),U); kirisik(t,U); serit(t,S,U); sokulu(t); yaka_y(t,e,U,1)
def cizgili_u(t,e): serit(t,kisa_u(t,e),U)
def cizgili_y(t,e): serit(t,kisa_y(t,e),U)
# --- kapüşonlu
def kapus_g(t,e):
    S=R(t,govde_s(e,54),U); kirisik(t,U); H=[q for q in S if q[1]>50]; R(t,H,U); t.ekle(H,U,1); t.ekle([q for q in H if q[0]%2],U,2)
    R(t,{42:(16,24),43:(15,25),47:(13,26),50:(13,26)},U); t.ekle(cz((15,44,13,47),(25,44,26,47)),U,0); t.ekle(cz((17,43,23,43)),U,4); t.ekle(cz((14,49,25,49)),U,2)
def kapus_k(t,e):
    S={q for q in ala({23:(19,30),24:(18,31),25:(17,31),27:(17,31),28:(17,30),29:(18,29),30:(19,27),31:(20,25)})|{(x,22) for x in range(27+e,30)} if not(20<=q[0]<=25+e and q[1]<27)}; R(t,S,U); t.ekle(S,U,2)
    t.ekle(cz((18,25,18,27),(19,28,21,29),(28+e,23,30,25)),U,4); t.ekle(cz((20,28,26,28),(27+e,24,28,27)),U,0); t.ekle(cz((19,30,26,30),(30,26,29,28)),U,1)
    t.koy(cz((19,30,19,37),(24,30,24,36)),K('f2f4fa')); t.koy(cz((20,31,20,37),(25,31,25,36)),K('b4b8c8')); t.koy([(19,38),(24,37)],K('8c90a4'))
def uzun_y(t,e,p=None,m=50):
    p=p or U; S=R(t,YK[e],p); kiv_kol(t,p,e); M=[q for q in S if q[1]>m]; R(t,M,p); t.ekle(M,p,1); t.ekle([q for q in M if q[0]%2],p,3); return S
def uzun_u(t,e,p=None,m=50): p=p or U; S=uzak(t,p,e); M=[q for q in S if q[1]>m]; R(t,M,p); t.ekle(M,p,1); return S
# --- kazak: balıkçı yaka, örgü
def kazak_g(t,e):
    S=R(t,govde_s(e,54),U); kirisik(t,U)
    for x in (16,21,26):
        for y in range(31,50):
            k=(y//2)%4; t.ekle([(x+(k if k<3 else 1)-1,y)],U,1); t.ekle([(x+(2-k if k<3 else 1)+1-1,y)],U,4)
        t.ekle([(x-2,y) for y in range(31,50)]+[(x+3,y) for y in range(31,50)],U,2)
    H=[q for q in S if q[1]>49]; R(t,H,U); t.ekle(H,U,1); t.ekle([q for q in H if q[0]%2],U,3)
def kazak_k(t,e):
    S=R(t,{23:(19,26+e),24:(18,27+e),27:(18,28+e),28:(19,27+e)},U); t.ekle([q for q in S if q[0]%2],U,4); t.ekle([(x,24) for x in range(19,28)],U,2); t.ekle([(x,27) for x in range(19,28)],U,1)
# --- ceket: açık, içinde beyaz tişört
def ceket_g(t,e,ic=True):                                # ic=False: dış giyim, içinde kişinin kendi üstü görünür
    if ic: R(t,govde_s(e,47),BEY); t.ekle(cz((18,40,20,46),(20,30,19,36)),BEY,2); t.ekle([(x,27) for x in range(19,27)],BEY,1)
    G=govde_s(e,54)
    a={q for q in G if q[0]<=16-(q[1]<31)+(q[1]>45)}; b={q for q in G if q[0]>=22+(q[1]<32)-(q[1]>45)}
    for S in (a,b): R(t,S,U,duz=True)
    t.ekle([q for q in a if q[0]>=14],U,2); t.ekle([q for q in b if q[0]>=27],U,2); t.ekle([q for q in b if q[0]>=29],U,1); t.ekle(cz((24,33,24,44),(25,33,25,40)),U,4); t.ekle(cz((14,32,14,40)),U,4); t.ekle(cz((25,42,28,40),(13,44,15,46)),U,1)
    for S in (a,b): H=[q for q in S if q[1]>50]; R(t,H,U); t.ekle([q for q in H if q[0]%2],U,1)
    t.koy([(22-(y>45)+(y<32),y) for y in range(30,51)],K('c8ccd8')); t.koy([(22-(y>45)+(y<32),y) for y in range(31,51,2)],K('7c8094')); t.koy([(22,42),(22,43)],K('f8d050'))
    t.ekle(cz((25,46,28,44),(13,48,15,47)),U,0); t.ekle(cz((25,47,28,45)),U,4)
    for s in ({25:(17,19),26:(15,19),28:(14,18),30:(15,17)},{25:(26+e,28),26:(25+e,30),28:(24,30),30:(24,27)}): S=R(t,s,U); t.ekle(S,U,4)
# --- atlet / crop
def ust_ten(t,e): ten_govde(t,e)
def atlet_g(t,e):
    ten_govde(t,e); G=govde_s(e,47); m=lambda *a:a
    ask={26:((17,18),(26+e,28+e)),27:((16,18),(26+e,29)),28:((16,18),(26+e,29)),29:((15,18),(25+e,30)),30:((15,19),(25+e,30)),31:((14,20),(24+e,30)),32:((14,30),)}
    S={q for q in G if q[1]>=33}|{(x,y) for y,ar in ask.items() for a,b in ar for x in range(a,b+1)}
    R(t,S,U); kirisik(t,U); t.ekle([(19,31),(20,32),(24,32),(25,31),(21,33),(22,33),(23,33)],U,1); t.ekle([(17,28),(17,29),(17,30),(18,31),(19,32),(27+e,28),(27+e,29),(26+e,30)],U,4)
    t.ekle([(x,y) for x in range(12,31,3) for y in range(36,45)],U,2); sokulu(t)
def crop_g(t,e):
    ten_govde(t,e); t.koy([(18,45)],TB[4]); S=R(t,govde_s(e,41),U); t.ekle(cz((26,34,29,32),(15,33,15,38)),U,1); t.ekle(cz((17,31,17,36),(18,30,18,34)),U,4); yaka_y(t,e,U,1); t.ekle([(x,39) for x in range(12,30)],U,2); t.ekle([(x,40) for x in range(12,30)],U,1)
    t.koy([(18,34),(19,33),(20,34),(21,33),(22,34),(18,35),(19,35),(20,35),(21,35),(22,35),(19,36),(20,36),(21,36),(20,37)],U.r[5]); t.koy([(22,35),(21,36),(20,37)],U.r[4])
# --- elbiseler
def etekli(t,e,alt,g,katman=0):
    E=ala({45:(13,27),49:(11,29),56:(9-g//2,32+g//2),alt-6:(7-g,34+g),alt:(6-g,35+g)}); R(t,E,U)
    t.ekle(cz((14,52,10-g//2,alt-2),(20,53,19,alt-2),(26,52,30,alt-2),(30,56,33,alt-2)),U,1); t.ekle(cz((15,52,12-g//2,alt-2),(21,53,20,alt-2),(27,52,31,alt-2)),U,2); t.ekle(cz((17,54,15,alt-4),(24,54,25,alt-4)),U,4); t.ekle(cz((17,56,16,alt-10),(24,56,24,alt-10)),U,5); return E
def elbise_g(t,e):
    E=etekli(t,e,71,0); t.ekle([q for q in E if q[1]==69],U,4); t.ekle([q for q in E if q[1]==70],U,1)
    S=R(t,govde_s(e,47),U); t.ekle(cz((26,34,28,33),(25,42,27,41),(15,33,15,38)),U,1); t.ekle(cz((17,33,17,38),(18,32,18,36)),U,4)
    B=ala({45:(14-e,27+e),47:(13,28)}); R(t,B,U); t.ekle(B,U,1); t.ekle([(x,46) for x in range(15,22)],U,3); R(t,{44:(21,23),45:(20,24),47:(20,24),48:(21,23)},U); t.ekle(cz((21,46,22,46)),U,5)
    R(t,{26:(17,20),28:(16,20),30:(17,19)},BEY); R(t,{26:(25+e,28),28:(24,28),30:(25,27)},BEY); t.koy([(22,y) for y in (32,36,40)],K('f4f6fb')); t.koy([(22,y+1) for y in (32,36,40)],U.r[1])
def elbise_y(t,e):
    ten_kol_y(t,e,34); S=R(t,{26:(28+e,30+e),27:(28+e,32+e),28:(28+e,33+e),30:(28+e,34+e),34:(28+e,34+e),35:(29+e,33+e)},U); t.ekle(cz((30+e,28,30+e,33),(33+e,29,33+e,33)),U,2); t.ekle(cz((31+e,28,31+e,32)),U,4); R(t,{35:(28+e,34+e),37:(28+e,34+e)},BEY)
def elbise_u(t,e): ten_kol_u(t,e,34); S=R(t,{27:(13,16),28:(12-e,16),34:(11-e,15),35:(11-e,14)},U); t.ekle(S,U,1); R(t,{35:(10-e,14),37:(10-e,14)},BEY)
def askili_g(t,e):
    ten_govde(t,e); E=etekli(t,e,68,1)
    for i,x in enumerate(range(4,38,4)): R(t,{66:(x,x+4),68:(x,x+4),70:(x+1,x+3)},U); t.ekle([(x+2,67),(x+2,68)],U,4); t.ekle([(x+3,68)],U,1)
    S=R(t,{q for q in govde_s(e,47) if q[1]>=33 or q[1]==32 and q[0] not in(21,22) or q[1]==31 and (15<=q[0]<=19 or 24<=q[0]<=27)},U)
    sol=cz((18,26,15,31)); sag=cz((27+e,26,27,31)); t.koy(sol+sag,U.r[2]); t.koy([sol[1],sol[2],sag[1],sag[2]],U.r[4]); t.koy([(15,31),(27,31)],U.r[5])
    t.ekle(cz((25,42,28,40),(15,36,15,42)),U,1); t.ekle(cz((17,34,17,40),(18,34,18,38)),U,4); t.ekle([(x,34+(x%2)) for x in range(14,29)],U,2)
    B=ala({45:(14-e,27+e),46:(13,28)}); R(t,B,BEY)
    for x,y in ((11,55),(17,60),(23,57),(29,61),(13,64),(20,52),(26,51),(32,58)): t.koy([(x,y),(x+1,y),(x,y+1),(x+1,y+1)],BEY.r[4]); t.koy([(x+1,y+1)],BEY.r[2])
f=lambda g:lambda t,e:g(t,e)
UST_={'tisort':dict(uzak=kisa_u,govde=tisort_g,yakin=kisa_y),'cizgili':dict(uzak=cizgili_u,govde=cizgili_g,yakin=cizgili_y),
 'kapusonlu':dict(uzak=uzun_u,govde=kapus_g,yaka=kapus_k,yakin=uzun_y),'kazak':dict(uzak=uzun_u,govde=kazak_g,yaka=kazak_k,yakin=uzun_y),'ceket':dict(uzak=uzun_u,govde=ceket_g,yakin=uzun_y),
 'atlet':dict(uzak=ten_kol_u,govde=atlet_g,yakin=ten_kol_y),'crop':dict(uzak=kisa_u,govde=crop_g,yakin=kisa_y),
 'elbise':dict(uzak=elbise_u,bacak=ten_bacak,govde=elbise_g,yakin=elbise_y),'askili':dict(uzak=ten_kol_u,bacak=ten_bacak,govde=askili_g,yakin=ten_kol_y)}
