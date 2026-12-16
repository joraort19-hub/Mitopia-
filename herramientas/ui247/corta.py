"""v24.7 · recorta las 50 hojas «objetos premium y gráficos que faltaban» de JROV.
Cada grupo: hoja base (dibujo limpio), hoja de efecto y, en escudos, hoja de listones.
Los objetos se encuentran por componentes en la hoja base y cada uno se recorta en su zona
(punto medio entre vecinos), así sirve para filas de 3, 4 o 5.
Salida: out/<id>.png (base), out/<id>-fx.png, out/<id>-cinta.png y caja.json (fx relativo al objeto)."""
import numpy as np, json, os
from PIL import Image
from scipy import ndimage as nd
R='/home/user/mitopia-arte-jrov/objetos-premium-y-faltantes/'; OUT='/root/w/ui247/out/'
FS=sorted(os.listdir(R))
def L(i): return np.asarray(Image.open(R+FS[i]).convert('RGBA'))
G=[ # (ids por filas, base, efecto, final, cinta)
 (['ic-hoja','ic-huella','ic-isla','ic-jabon','ic-libro','ic-luna','ic-lupa','ic-mapa','ic-media','ic-mochila'],1,2,0,None),
 (['ic-nube','ic-ojo','ic-pastel','ic-percha','ic-periodico','ic-personas','ic-pincel','ic-plato','ic-pluma','ic-rayo'],4,5,3,None),
 (['ic-regalo','ic-rueda','ic-salir','ic-sol','ic-tienda','ic-triste','ic-trofeo','ic-volver','ic-zzz','ic-raura'],8,9,7,None),
 (['ic-jvagoneta','ic-jvuelohada','ic-jdunas','ic-jtorre'],11,13,10,None),
 (['esc-ant-001','esc-ant-003','esc-ant-007','esc-ant-014','esc-ant-021','esc-ant-030','esc-ant-045','esc-ant-060','esc-ant-090','esc-ant-100'],15,17,14,16),
 (['esc-ant-150','esc-ant-200','esc-ant-300','esc-ant-365'],19,12,18,20),
 (['ic-rcabeza','ic-rcara','ic-rcuello','ic-respalda','ic-rmano','ic-rpies','ic-rropa','ic-jascenso','ic-jasteroides','ic-jcalaveritas'],22,23,21,None),
 (['ic-jcoco','ic-jcoro','ic-jespiritus','ic-jfantasmas','ic-jguardianes','ic-jjuguetes','ic-jlava','ic-jluciernagas','ic-jmemoplaza','ic-jmemorama'],25,26,24,None),
 (['ic-jmeteoritos','ic-jnado','ic-jpatinaje','ic-jpelota','ic-jpetalos','ic-jrebotecoco','ic-jrebotelago','ic-jritmo','ic-jsaltos','ic-jtrineo'],28,29,27,None),
 (['log-marco-bronce','log-marco-plata','log-marco-oro','log-comidas','log-sabores','log-partidas','log-carino','log-recetas','log-misiones','log-fiel'],31,32,30,None),
 (['log-viajero','log-album','log-sorpresas','log-familia','log-moda','log-ahorro','log-suerte','rng-0','rng-1','rng-2'],34,35,33,None),
 (['rng-3','rng-4','pas-primer-hogar','pas-familia-grande','pas-primeros-pasos','pas-vuelta-al-mundo','pas-buen-ojo','pas-vitrina-completa','pas-a-jugar','pas-salon-de-la-fama'],37,38,36,None),
 (['rng-3-gris','rng-4-gris','pas-primer-hogar-gris','pas-familia-grande-gris','pas-primeros-pasos-gris','pas-vuelta-al-mundo-gris','pas-buen-ojo-gris','pas-vitrina-completa-gris','pas-a-jugar-gris','pas-salon-de-la-fama-gris'],39,None,39,None),
 (['app-icono','app-icono-noche','app-favicon','app-compartir','mp-moneda','mp-pila','mp-bolsa'],40,43,40,None),
 (['ic-arbol','ic-ayuda','ic-banco','ic-bolsa','ic-caja','ic-calendario','ic-campana','ic-carpa','ic-casa','ic-cerrar'],45,46,44,None),
 (['ic-comida','ic-control','ic-corazon','ic-cuadro','ic-engrane','ic-estrella','ic-feliz','ic-flecha','ic-foco','ic-gota'],48,49,47,None),
]
def objetos(a,n):
  al=a[...,3]>60; lab,k=nd.label(nd.binary_dilation(al,iterations=6))
  sz=nd.sum(al,lab,range(1,k+1)); idx=np.argsort(sz)[::-1][:n]+1
  bb=[]
  for i in idx:
    ys,xs=np.where(lab==i); bb.append([xs.min(),ys.min(),xs.max()+1,ys.max()+1])
  # filas: agrupar por centro y
  bb.sort(key=lambda b:(b[1]+b[3])/2); filas=[]
  for b in bb:
    cy=(b[1]+b[3])/2
    if filas and abs(cy-np.mean([(c[1]+c[3])/2 for c in filas[-1]]))<200: filas[-1].append(b)
    else: filas.append([b])
  return [sorted(f,key=lambda b:b[0]) for f in filas]
caja={}
for ids,ib,ifx,ifin,icin in G:
  B=L(ib); F=L(ifx) if ifx is not None else None; C=L(icin) if icin is not None else None
  H,W=B.shape[:2]
  if len(ids)==10:  # hojas de 5×2 celdas de 544×765
    filas=[[[c*544,r*765,(c+1)*544,(r+1)*765] for c in range(5)] for r in range(2)]
  else: filas=objetos(B,len(ids))
  plano=[b for f in filas for b in f]
  assert len(plano)==len(ids),(ids[0],len(plano))
  # zonas
  ycs=[np.mean([(b[1]+b[3])/2 for b in f]) for f in filas]
  k=0
  for fi,f in enumerate(filas):
    y0=0 if fi==0 else int((ycs[fi-1]+ycs[fi])/2); y1=H if fi==len(filas)-1 else int((ycs[fi]+ycs[fi+1])/2)
    for ci,b in enumerate(f):
      x0=0 if ci==0 else int((f[ci-1][2]+b[0])/2); x1=W if ci==len(f)-1 else int((b[2]+f[ci+1][0])/2)
      if len(ids)==10: x0,y0,x1,y1=b
      id_=ids[k]; k+=1
      o=B[y0:y1,x0:x1].copy()
      # solo el objeto principal (y sus piezas cercanas)
      al=o[...,3]>30; lab,n=nd.label(nd.binary_dilation(al,iterations=10 if len(ids)!=10 else 22))
      if n>1:
        s=nd.sum(al,lab,range(1,n+1)); big=int(np.argmax(s))+1; o[lab!=big,3]=0
      o[o[...,3]<8,3]=0
      oi=Image.fromarray(o); bo=oi.getbbox(); oi.crop(bo).save(OUT+id_+'.png')
      w,h=bo[2]-bo[0],bo[3]-bo[1]; ent={'w':w,'h':h}
      if F is not None:
        fx=F[y0:y1,x0:x1].copy(); fx[fx[...,3]<10,3]=0; fi_=Image.fromarray(fx); bf=fi_.getbbox()
        if bf:
          fi_.crop(bf).save(OUT+id_+'-fx.png'); ent['fx']=[round((bf[0]-bo[0])/w*100,1),round((bf[1]-bo[1])/h*100,1),round((bf[2]-bf[0])/w*100,1),round((bf[3]-bf[1])/h*100,1)]
      if C is not None:
        c=C[y0:y1,x0:x1].copy(); c[c[...,3]<10,3]=0; ci_=Image.fromarray(c); bc=ci_.getbbox()
        if bc: ci_.crop(bc).save(OUT+id_+'-cinta.png'); ent['cinta']=[round((bc[0]-bo[0])/w*100,1),round((bc[1]-bo[1])/h*100,1),round((bc[2]-bc[0])/w*100,1),round((bc[3]-bc[1])/h*100,1)]
      caja[id_]=ent
json.dump(caja,open(OUT+'caja.json','w'),indent=0)
print(len(caja))
