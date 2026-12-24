"""Interiores de los paquetes 2 y 3: img/interiores/<id>-{640,1280,1920}.{avif,webp} y <id>-2688.avif
(mismos ajustes que herramientas/interiores/imagenes.py: webp q84 método 6, avif q60 velocidad 5).
Uso: python3 imagenes.py <carpeta con p01 p02 p03> <raíz del sitio> [n procesos]"""
import json, os, sys
from multiprocessing import Pool
from PIL import Image, ImageOps
AQ = os.path.dirname(os.path.abspath(__file__))
def uno(a):
    i, src, dst = a
    if os.path.exists(dst + '-2688.avif'): return i
    im = ImageOps.exif_transpose(Image.open(src)).convert('RGB')
    for w in (640, 1280, 1920, 2688):
        r = im if w == im.width else im.resize((w, round(w * im.height / im.width)), Image.LANCZOS)
        if w != 2688: r.save('%s-%d.webp' % (dst, w), quality=84, method=6)
        r.save('%s-%d.avif' % (dst, w), quality=60, speed=5)
    return i
if __name__ == '__main__':
    arte, web = sys.argv[1], sys.argv[2]; n = int(sys.argv[3]) if len(sys.argv) > 3 else 3
    M = json.load(open(os.path.join(AQ, 'mapa.json')))
    J = [(i, os.path.join(arte, v['archivo']), os.path.join(web, 'img/interiores', i)) for i, v in M.items() if i.startswith('int-')]
    with Pool(n) as p:
        for k, i in enumerate(p.imap_unordered(uno, J)): print(k + 1, i, flush=True)
