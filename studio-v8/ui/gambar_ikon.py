#!/usr/bin/env python3
"""Studio v8 — ui/gambar_ikon.py: satu sumber gambar untuk ikon aplikasi dan layar pembuka studio.
Pakai: python3 studio-v8/ui/gambar_ikon.py  -> menulis ulang ikon-180/192/512.png dan bagian <!--IKON--> di index.html.
Latar ikon = background_color di MANIFEST (worker.js), supaya di layar pembuka Android tidak tampak kotak. Butuh: fonttools, google-chrome."""
import os, re, subprocess, tempfile
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
SINI = os.path.dirname(os.path.abspath(__file__)); LATAR = '#0b1020'; W, H = 600, 104

def tulisan(t, ukuran, cx, y):
    f = TTFont(os.path.join(SINI, '../aset/font/Anton-Regular.ttf')); g = f.getGlyphSet(); peta = f.getBestCmap(); s = ukuran / f['head'].unitsPerEm
    lebar = sum(g[peta[ord(c)]].width for c in t) * s; x = cx - lebar / 2; d = ''
    for c in t:
        p = SVGPathPen(g, ntos=lambda v: str(round(v))); g[peta[ord(c)]].draw(p)
        d += f'<path transform="translate({x:.1f} {y}) scale({s:.4f} {-s:.4f})" d="{p.getCommands()}"/>'; x += g[peta[ord(c)]].width * s
    return f'<g fill="#fff">{d}</g>'

def belang(arah):
    lb = W / 9; k = H * .55 * arah
    return '<path fill="#171a26" d="' + ''.join(f'M{i*lb+k:.0f} 0H{i*lb+k+lb:.0f}L{i*lb-k+lb:.0f} {H}H{i*lb-k:.0f}Z' for i in range(-2, 11, 2)) + '"/>'

def isi():
    return ('<defs><radialGradient id="ig"><stop offset="0" stop-color="#2c3a78"/><stop offset=".55" stop-color="#18214a"/><stop offset="1" stop-color="%s"/></radialGradient>'
      '<linearGradient id="ik" x2="0" y2="1"><stop stop-color="#ffd966"/><stop offset="1" stop-color="#ffbe1f"/></linearGradient>'
      '<linearGradient id="ib" x2="0" y2="1"><stop stop-color="#3a4a8f"/><stop offset="1" stop-color="#26326a"/></linearGradient>'
      f'<clipPath id="ic"><rect width="{W}" height="{H}" rx="26"/></clipPath><clipPath id="id"><path d="M26 0H{W-26}Q{W} 0 {W} 26V{H}H0V26Q0 0 26 0Z"/></clipPath></defs>' % LATAR
      + '<circle cx="512" cy="512" r="500" fill="url(#ig)"/><g transform="translate(512 512) scale(.9) translate(-512 -477)">'
      + f'<g transform="translate(212 408)"><path d="M0 60H{W}V340Q{W} 392 {W-52} 392H52Q0 392 0 340Z" fill="url(#ib)"/><g clip-path="url(#id)"><rect width="{W}" height="{H}" fill="url(#ik)"/>{belang(1)}</g>{tulisan("v8", 236, 300, 346)}</g>'
      + f'<g transform="translate(236 400)"><g class="lengan" transform="rotate(-15)"><g transform="translate(-24 -{H})" clip-path="url(#ic)"><rect width="{W}" height="{H}" fill="url(#ik)"/>{belang(-1)}</g></g></g><circle cx="248" cy="392" r="15" fill="#fff"/></g>')

def svg(px): return f'<svg xmlns="http://www.w3.org/2000/svg" width="{px}" height="{px}" viewBox="0 0 1024 1024" aria-hidden="true">{isi()}</svg>'

if __name__ == '__main__':
    with tempfile.TemporaryDirectory() as t:
        for px in (180, 192, 512):
            h = os.path.join(t, 'i.html'); open(h, 'w').write(f'<!doctype html><style>html,body{{margin:0;background:{LATAR};overflow:hidden}}svg{{display:block}}</style>{svg(px)}')
            subprocess.run(['google-chrome', '--headless=new', '--no-sandbox', '--disable-gpu', '--hide-scrollbars', '--force-device-scale-factor=1', f'--window-size={px},{px}', f'--screenshot={SINI}/ikon-{px}.png', 'file://' + h], check=True, capture_output=True)
    p = os.path.join(SINI, 'index.html'); s = open(p, encoding='utf-8').read()
    baru, n = re.subn(r'<!--IKON-->.*?<!--/IKON-->', lambda m: '<!--IKON-->' + svg(277) + '<!--/IKON-->', s, flags=re.S)
    assert n == 1, 'penanda <!--IKON--> harus tepat satu'; open(p, 'w', encoding='utf-8').write(baru); print('ikon 180/192/512 dan layar pembuka ditulis')
