"""v22.5: fondo del portal = Mitopía Central de JROV ampliada 4× (Real-ESRGAN x4plus-anime) con los letreros del sitio
(mismos textos y posiciones que /root/w/central/retoca.py, dibujados a 4×) y exportada en varios tamaños."""
from PIL import Image, ImageDraw, ImageFont, ImageFilter
Image.MAX_IMAGE_PIXELS=None
K=4; F=ImageFont.truetype('/root/w/central/fredoka-600.ttf', 37*K)
L = [((311,470,561,534), "Isla Draco"), ((1144,480,1549,545), "Aldea Aurora"), ((350,933,725,1003), "Pueblo Cempasúchil"),
     ((1224,929,1509,999), "Isla del Gran Árbol"), ((2112,915,2437,985), "Caldera de Engranes"), ((317,1353,617,1421), "Ciudad Coralina"),
     ((1996,1356,2346,1426), "Oasis Espejismo"), ((1983,550,2208,625), "Villa Dulce"), ((1205,1387,1535,1457), "Ciudad de los Héroes")]
im = Image.open('/root/w/fondo23/up4.png').convert('RGBA'); W, H = im.size; print(W,H)
sh = Image.new('RGBA', im.size, (0,0,0,0)); ds = ImageDraw.Draw(sh)
cp = Image.new('RGBA', im.size, (0,0,0,0)); d = ImageDraw.Draw(cp)
for (x0,y0,x1,y1), t in L:
    x0,y0,x1,y1=[v*K for v in (x0,y0,x1,y1)]
    tw = d.textlength(t, font=F); w = max(x1-x0+20*K, tw+124*K); h = y1-y0+6*K
    cx, cy = (x0+x1)/2, (y0+y1)/2; a, b, c, e = cx-w/2, cy-h/2, cx+w/2, cy+h/2
    ds.rounded_rectangle((a+30*K, b+8*K, c-30*K, e+8*K), 10*K, fill=(40,25,10,90))
    for s in (-1, 1):
        xo = a if s < 0 else c; xi = a+46*K if s < 0 else c-46*K
        pts = [(xi, b+14*K), (xo, b+14*K), (xo + (18*K if s<0 else -18*K), cy+7*K), (xo, e+4*K), (xi, e+4*K)]
        d.polygon(pts, fill=(214,193,152,255)); d.line(pts+[pts[0]], fill=(118,84,50,255), width=3*K, joint='curve')
    d.rounded_rectangle((a+34*K, b, c-34*K, e-6*K), 9*K, fill=(242,229,198,255), outline=(118,84,50,255), width=3*K)
    d.text((cx, cy-3*K), t, font=F, fill=(48,34,22,255), anchor='mm')
sh = sh.filter(ImageFilter.GaussianBlur(6*K)); im.alpha_composite(sh); im.alpha_composite(cp); out = im.convert('RGB')
out.resize((W//2,H//2),Image.LANCZOS).save('/root/w/fondo23/central-maestra-5440.png')
D='/root/w/web/mitopia-web/img/fondo/'; import os; os.makedirs(D,exist_ok=True)
def guarda(img,n):
    img.save(D+n+'.webp',quality=86,method=6); img.save(D+n+'.avif',quality=62,speed=4)
    print(n,img.size,os.path.getsize(D+n+'.webp')//1024,'KB webp',os.path.getsize(D+n+'.avif')//1024,'KB avif')
for w in (1280,1920,2560,3840): guarda(out.resize((w,round(w*H/W)),Image.LANCZOS),'central-%d'%w)
cw=round(H*9/16); x0=W//2-cw//2; v=out.crop((x0,0,x0+cw,H))
for w in (720,1080,1620): guarda(v.resize((w,round(w*16/9)),Image.LANCZOS),'central-v-%d'%w)
