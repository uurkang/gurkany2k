#!/usr/bin/env python3
"""YouTube kanal resmi (2560x1440). Kullanım: python3 banner.py <Press Start 2P .ttf> <klasör>
Arkadaki kutular 60x24 = 1440 dakika. Yazı ve logo ortadaki 1546x423 alanda durur (her cihazda görünen yer)."""
import base64, json, math, os, random, subprocess, sys
from PIL import Image, ImageDraw, ImageFont
W, H, S = 320, 180, 8; ZEMIN, BEYAZ, NEON = (16, 20, 21), (255, 255, 255), (170, 255, 0); BOS = (27, 34, 36)
RENK = [NEON, NEON, (0, 240, 255), (255, 60, 172), (255, 214, 10), (255, 107, 26), (150, 92, 255), (45, 125, 255), (255, 59, 59), (0, 214, 143)]
kok = os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../logo.js")
w, h, d = json.loads(subprocess.check_output(["node", "-e", f"const r=require({json.dumps(kok)}).ciz({{R:14.5,satir:['PISSPOST'],hucre:3,ara:8,t:1}});process.stdout.write(JSON.stringify([r.w,r.h,Buffer.from(r.p).toString('base64')]))"], text=True)); d = base64.b64decode(d)
im = Image.new("RGB", (W, H), ZEMIN); p = im.load(); random.seed(1440)
lx, ly = (W - w) // 2, 90 - 20
for s in range(24):
    for k in range(60):
        x, y = 10 + k * 5, 30 + s * 5
        if lx - 9 <= x + 4 and x <= lx + w + 8 and ly - 7 <= y + 4 and y <= ly + h + 5: continue
        u = min(1, abs(x + 2 - W / 2) / 150); v = max(0, u - .42) / .58          # kenara doğru dolar
        r = random.random(); dolu = r < v * .8; soluk = not dolu and r < v * .8 + .1 * u
        renk = random.choice(RENK)
        for j in range(4):
            for i in range(4):
                if dolu: p[x + i, y + j] = renk
                elif soluk: p[x + i, y + j] = renk if (i + j) % 2 == 0 else ZEMIN
                else: p[x + i, y + j] = BOS
for i, v in enumerate(d):
    if v: p[lx + i % w, ly + i // w] = BEYAZ if v == 1 else NEON
m = Image.new("1", (W, H), 0); g = ImageDraw.Draw(m); g.fontmode = "1"; g.text((lx + 39, ly + 30), "Dakikanı kap", font=ImageFont.truetype(sys.argv[1], 8), fill=1); q = m.load()
for y in range(H):
    for x in range(W):
        if q[x, y]: p[x, y] = BEYAZ
b = im.resize((W * S, H * S), Image.NEAREST); b.save(f"{sys.argv[2]}/pisspost-youtube-banner.png", optimize=True)
