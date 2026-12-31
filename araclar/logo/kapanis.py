#!/usr/bin/env python3
"""Dikey video kapanışı (1080x1920). Kullanım: python3 kapanis.py <Press Start 2P .ttf> <klasör> ["Soru?"]
Logo logo.js'ten gelir (yatay, PISSPOST tek satır; Gürkan'ın kararı)."""
import json, os, subprocess, sys
from PIL import Image, ImageDraw, ImageFont
YAZI, KLASOR = sys.argv[1], sys.argv[2]; SORU = sys.argv[3] if len(sys.argv) > 3 else "Senin dakikan kaç?"
W, H, S, FPS, SN = 180, 320, 6, 30, 4.4
ZEMIN, BEYAZ, NEON = (16, 20, 21), (255, 255, 255), (170, 255, 0)
B = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]]
f8 = ImageFont.truetype(YAZI, 8); N = round(SN * FPS)
kok = os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../logo.js")
T0, SURE = .95, 1.9
js = f"const l=require({json.dumps(kok)}),o=[];for(let f=0;f<{N};f++){{const r=l.ciz({{R:14.5,satir:['PISSPOST'],hucre:3,ara:8,t:(f/{FPS}-{T0})/{SURE}}});o.push([r.w,r.h,Buffer.from(r.p).toString('base64')])}}process.stdout.write(JSON.stringify(o))"
import base64
L = [(w, h, base64.b64decode(p)) for w, h, p in json.loads(subprocess.check_output(["node", "-e", js], text=True))]
def yaz(p, metin, y, renk, gor=1.0, imlec=False, tam=None):
    m = Image.new("1", (W, 12), 0); d = ImageDraw.Draw(m); d.fontmode = "1"; en = len(tam or metin) * 8; x0 = (W - en) // 2 + 1
    d.text((x0, 1), metin, font=f8, fill=1)
    if imlec: d.rectangle([x0 + len(metin) * 8, 1, x0 + len(metin) * 8 + 5, 8], fill=1)
    q = m.load()
    for j in range(12):
        for i in range(W):
            if q[i, j] and gor > (B[j % 4][i % 4] + .5) / 16: p[i, y + j] = renk
ham = bytearray()
for f in range(N):
    t = f / FPS; im = Image.new("RGB", (W, H), ZEMIN); p = im.load()
    n = max(0, min(len(SORU), int((t - .1) * 24))); yaz(p, SORU[:n], 118, BEYAZ, imlec=n < len(SORU) or (t < 3.2 and int(t * 3) % 2 == 0), tam=SORU)
    g = max(0, min(1, (t - .8) / .3)); w, h, d = L[f]; x0, y0 = (W - w) // 2, 146
    for i, v in enumerate(d):
        if v:
            x, y = x0 + i % w, y0 + i // w
            if g > (B[y % 4][x % 4] + .5) / 16: p[x, y] = BEYAZ if v == 1 else NEON
    yaz(p, "pisspost.com", 206, NEON, max(0, min(1, (t - 2.45) / .4)))
    ham += im.tobytes()
    if f == N - 1: im.resize((W * S, H * S), Image.NEAREST).save(f"{KLASOR}/pisspost-kapanis.png")
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-", "-vf", f"scale={W*S}:{H*S}:flags=neighbor", "-c:v", "libx264", "-crf", "12", "-pix_fmt", "yuv420p", "-movflags", "+faststart", f"{KLASOR}/pisspost-kapanis.mp4"], input=bytes(ham), check=True)
