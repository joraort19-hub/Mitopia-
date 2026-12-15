"""Cajas de dibujo (coordenadas locales de espalda) para el arte de JROV, por familia de objeto."""
import json,unicodedata,re
from PIL import Image
W='/root/w/web/mitopia-web/'
A=json.load(open('espalda.json'))
cat=json.load(open('cat_actual.json'))
nom={x[0]:x[1] for x in cat['acc']['espalda']}; nom.update({x[0]:x[1] for x in A['nuevos']})
def nz(t): return ''.join(ch for ch in unicodedata.normalize('NFD',t.lower()) if unicodedata.category(ch)!='Mn')
def caja(n,asp):
  # devuelve (cx,cy,ancho máx,alto máx)
  if n.startswith(('alas','abanico')) or 'alas de' in n: return (100,100,232,140)
  if n.startswith(('capa',)): return (100,150,200,150)
  if n.startswith(('halo',)): return (100,58,200,200)
  if n.startswith('globos'): return (160,32,100,140)
  if n.startswith('estandarte'): return (170,80,90,180)
  if n.startswith(('aljaba','porta-pergaminos','funda','arco')): return (146,105,100,120)
  if n.startswith('escudo'): return (40,125,95,95)
  if n.startswith(('concha','caparazon')): return (100,125,170,120)
  if n.startswith(('propulsores','jetpack','mochila cohete','tanque')): return (100,118,190,120)
  return (146,112,96,96)   # mochilas, peluches: asoman por el hombro
art={}
for i in A['art']:
  im=Image.open(W+'img/objetos/arte/%s.webp'%i); asp=im.width/im.height
  cx,cy,mw,mh=caja(nz(nom[i]),asp)
  w=mw; h=w/asp
  if h>mh: h=mh; w=h*asp
  art[i]=[round(cx-w/2,1),round(cy-h/2,1),round(w,1),round(h,1)]
A['art']=art; json.dump(A,open('espalda.json','w'),ensure_ascii=False)
print(len(art))
