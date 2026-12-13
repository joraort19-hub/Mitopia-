"""Isla del Gran Árbol (dibujo de JROV): letreros nuevos en español, moneda de Mitopía en las bolsas y versión de noche."""
from PIL import Image, ImageDraw, ImageFont, ImageFilter, ImageEnhance
import json
K = 1.168  # escala de las coordenadas de vista (2000 px) al original (2336 px)
# caja original del letrero (px del original) -> texto nuevo (líneas)
LETREROS = [
    ((1091,130,1301,217), ["Tienda de", "Comida"]),
    ((1416,136,1582,193), ["Librería"]),
    ((118,161,331,218), ["Juguetería"]),
    ((1658,168,1937,225), ["Supermercado"]),
    ((827,181,975,239), ["Banco"]),
    ((458,235,662,322), ["Casa de", "Subastas"]),
    ((2066,315,2278,372), ["Panadería"]),
    ((90,640,230,698), ["Bazar"]),
    ((1869,704,2044,793), ["Centro", "de Arte"]),
    ((505,738,712,828), ["Tienda de", "Mascotas"]),
    ((2077,760,2285,817), ["Floristería"]),
    ((790,809,1009,898), ["Árbol", "del Dinero"]),
    ((1387,947,1578,1036), ["Piscina", "Arcoíris"]),
    ((762,1048,916,1106), ["Centro"]),
    ((305,1115,443,1173), ["Plaza"]),
    ((1005,1334,1161,1392), ["Correo"]),
    ((1580,1412,1775,1470), ["Cafetería"]),
    ((230,1510,439,1602), ["Tienda de", "Magia"]),
    ((2082,1568,2218,1625), ["Hotel"]),
    ((984,1606,1177,1664), ["Farmacia"]),
]
# marcas «NP» que se cambian por la estrella de Mitopía (centro, radio) en px del original
BOLSAS = [(1068,965,17),(1118,972,17),(1162,960,17)]
MONEDAS = [(965,1002),(1008,995),(1145,997),(1197,992),(1163,1020),(982,912),(997,903),(960,917),(1000,925)]
F = ImageFont.truetype('fredoka-600.ttf', 40)

def estrella(d, cx, cy, r, fill, outline):
    import math
    pts = []
    for i in range(10):
        a = -math.pi/2 + i*math.pi/5; rr = r if i % 2 == 0 else r*0.45
        pts.append((cx + rr*math.cos(a), cy + rr*math.sin(a)))
    d.polygon(pts, fill=fill, outline=outline)
    d.line(pts + [pts[0]], fill=outline, width=2)

def moneda_mitopia(im):
    d = ImageDraw.Draw(im)
    for cx, cy, r in BOLSAS:
        cand = [im.getpixel((cx + dx, cy + dy)) for dx, dy in ((0, r+3), (-r+3, r), (r-3, r), (0, -r-2), (-r-8, 4), (r+8, 4))]
        col = max(cand, key=lambda p: sum(p) if p[0] > p[2] + 25 else 0)  # tela clara de la bolsa
        d.ellipse((cx-r-6, cy-r+2, cx+r+6, cy+r-2), fill=col)
        estrella(d, cx, cy, r*0.95, (241,196,72), (110,72,30))
    for cx, cy in MONEDAS:
        d.ellipse((cx-9, cy-6, cx+9, cy+6), fill=(240,198,80), outline=(170,120,40))
        estrella(d, cx, cy, 5, (255,236,150), (170,120,40))
    return im

def letreros(im):
    sombra = Image.new('RGBA', im.size, (0,0,0,0)); ds = ImageDraw.Draw(sombra)
    capa = Image.new('RGBA', im.size, (0,0,0,0)); dc = ImageDraw.Draw(capa)
    cajas = []
    for (x0,y0,x1,y1), lineas in LETREROS:
        lh = 46; tw = max(dc.textlength(l, font=F) for l in lineas)
        h = max(y1-y0, lh*len(lineas)+22); w = max(x1-x0, tw+56)
        cx, cy = (x0+x1)/2, (y0+y1)/2
        cx = min(max(cx, w/2 + 14), im.size[0] - w/2 - 14)
        a, b, c, e = cx-w/2, cy-h/2, cx+w/2, cy+h/2
        rad = min(h/2, 46)
        ds.rounded_rectangle((a+2, b+7, c+2, e+7), rad, fill=(40,30,10,70))
        dc.rounded_rectangle((a, b, c, e), rad, fill=(253,243,214,255), outline=(236,222,188,255), width=2)
        ty = cy - lh*len(lineas)/2 + 2
        for l in lineas:
            dc.text((cx, ty + lh/2), l, font=F, fill=(28,26,22,255), anchor='mm'); ty += lh
        cajas.append([round(a), round(b), round(c), round(e)])
    sombra = sombra.filter(ImageFilter.GaussianBlur(6))
    out = im.convert('RGBA'); out.alpha_composite(sombra); out.alpha_composite(capa)
    return out.convert('RGB'), cajas

def noche(im):
    """Noche: cielo y suelo azulados, más oscuros; los letreros se vuelven a poner encima."""
    base = ImageEnhance.Brightness(im).enhance(0.52)
    base = ImageEnhance.Color(base).enhance(0.75)
    azul = Image.new('RGB', im.size, (40, 60, 125))
    base = Image.blend(base, azul, 0.28)
    # ventanas y faroles: lo que ya era muy claro y cálido brilla un poco
    import numpy as np
    a = np.asarray(im).astype(int); n = np.asarray(base).astype(float)
    luz = ((a[...,0] > 238) & (a[...,1] > 185) & (a[...,2] < 110) & (a[...,0] - a[...,2] > 130)).astype(float)
    luz = np.asarray(Image.fromarray((luz*255).astype('uint8')).filter(ImageFilter.GaussianBlur(3))).astype(float)/255
    calido = np.array([255, 214, 120], float)
    n = n*(1-luz[...,None]*0.85) + calido*luz[...,None]*0.85
    return Image.fromarray(n.clip(0,255).astype('uint8'))

orig = Image.open('original.jpeg').convert('RGB')
dia = moneda_mitopia(orig.copy())
dia_l, cajas = letreros(dia)
noc_l, _ = letreros(noche(dia))
W, H = dia_l.size
for nom, img in (('isla', dia_l), ('isla-n', noc_l)):
    img.resize((1920, round(1920*H/W)), Image.LANCZOS).save(f'{nom}-2x.webp', quality=84, method=6)
    img.resize((960, round(960*H/W)), Image.LANCZOS).save(f'{nom}.webp', quality=86, method=6)
    img.resize((480, round(480*H/W)), Image.LANCZOS).save(f'{nom}-480.webp', quality=82, method=6)
json.dump({'w': W, 'h': H, 'cajas': cajas}, open('cajas.json', 'w'))
print(W, H, round(960*H/W))
