"""v24.7 · prepara los gráficos de JROV para el sitio (en /root/w/ui247/site/, que v247.py copia al sitio).
iconos img/ic/<id>.webp 160 px (cuadrados, contain); img/ui/<id>.webp a 2× del tamaño en pantalla;
iconos de la app (png) y compartir.jpg (1200×630) desde las versiones ampliadas con Real-ESRGAN (x2/)."""
import json,os
from PIL import Image, ImageFilter
import numpy as np
O='/root/w/ui247/out/'; X='/root/w/ui247/x2/'; S='/root/w/ui247/site/'
os.makedirs(S+'img/ic',exist_ok=True); os.makedirs(S+'img/ui',exist_ok=True)
caja=json.load(open(O+'caja.json'))
def cuadro(im,n):
  w,h=im.size; s=max(w,h); c=Image.new('RGBA',(s,s),(0,0,0,0)); c.paste(im,((s-w)//2,(s-h)//2)); return c.resize((n,n),Image.LANCZOS)
def alto(im,n):
  w,h=im.size; return im.resize((max(1,round(w*n/h)),n),Image.LANCZOS)
def webp(im,p,q=90): im.save(p,'WEBP',quality=q,method=6)
n=0
for k in caja:
  if k.startswith('ic-'):
    webp(cuadro(Image.open(O+k+'.png'),160),S+'img/ic/%s.webp'%k[3:]); n+=1
# escudos: 192 px de alto (se ven a ~96); medallas de logros, rangos y pasaporte: 176; moneda 168
for k,v in caja.items():
  if k.startswith('ic-') or k.startswith('app-'): continue
  H=192 if k.startswith('esc-') else 168 if k.startswith('mp-') else 176
  im=Image.open(O+k+'.png'); webp(alto(im,H),S+'img/ui/%s.webp'%k); n+=1
  if 'fx' in v: webp(alto(Image.open(O+k+'-fx.png'),max(8,round(H*v['fx'][3]/100))),S+'img/ui/%s-fx.webp'%k,85); n+=1
  if 'cinta' in v: webp(alto(Image.open(O+k+'-cinta.png'),max(8,round(H*v['cinta'][3]/100))),S+'img/ui/%s-cinta.webp'%k); n+=1
# icono de la app
def rellena(im):
  """el arte trae esquinas redondeadas transparentes: para iconos «maskable» y de iPhone se rellenan
  con el degradado del propio fondo (cada renglón toma el color de su orilla interior)"""
  a=np.asarray(im.convert('RGBA')).astype(float); h,w=a.shape[:2]; m=int(w*0.16)
  out=a.copy()
  for y in range(h):
    l=a[y,m,:3]; r=a[y,w-m-1,:3]
    t=np.linspace(0,1,w)[:,None]; fila=l*(1-t)+r*t
    al=a[y,:,3:4]/255.0; out[y,:,:3]=a[y,:,:3]*al+fila*(1-al); out[y,:,3]=255
  return Image.fromarray(out.astype('uint8'))
ic=Image.open(X+'app-icono.png'); icq=cuadro(ic,1024)
icq.resize((512,512),Image.LANCZOS).save(S+'icon-512.png',optimize=True)
icq.resize((192,192),Image.LANCZOS).save(S+'icon-192.png',optimize=True)
full=rellena(icq)
full.resize((180,180),Image.LANCZOS).convert('RGB').save(S+'apple-touch-icon.png',optimize=True)
# maskable: el arte completo cabe en la zona segura (80 %)
full.resize((512,512),Image.LANCZOS).convert('RGB').save(S+'icon-maskable-512.png',optimize=True)  # la figura ya cabe en la zona segura
cuadro(Image.open(X+'app-icono-noche.png'),192).save(S+'icon-noche.png',optimize=True)
cuadro(Image.open(X+'app-favicon.png'),48).save(S+'favicon-48.png',optimize=True)
# tarjeta para compartir 1200×630: sin las esquinas redondeadas
cp=Image.open(X+'app-compartir.png').convert('RGBA'); w,h=cp.size
x0=int(w*0.02); x1=w-x0; ww=x1-x0; hh=int(ww*630/1200); y0=(h-hh)//2
cp.crop((x0,y0,x1,y0+hh)).resize((1200,630),Image.LANCZOS).convert('RGB').save(S+'compartir.jpg',quality=88,optimize=True)
json.dump(caja,open(S+'caja247.json','w'),separators=(',',':'))
print('archivos',n)
