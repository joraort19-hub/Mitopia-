# Recorta las comidas y platillos de JROV y los pone en la hoja img/objetos/comidas-0.webp (celdas de 256 px).
import sys, numpy as np
from PIL import Image, ImageFilter
U='/mnt/project-files/mitopia-v23/comida-jrov/'
def capa(n): return Image.open(U+n).convert('RGBA')
C3,C2,C1=capa('22b7be87-comida_mitopia_3.png'),capa('5626fac2-comida_mitopia_2.png'),capa('6bc0ccbf-comida_mitopia_1.png')
P3,P2,P1=capa('06d02a53-platillos_mitopia_solos_3.png'),capa('54975d8e-platillos_mitopia_solos_2.png'),capa('614b731c-platillos_mitopia_solos_1.png')
def comp(*ls):
    o=Image.new('RGBA',ls[0].size,(0,0,0,0))
    for l in ls: o.alpha_composite(l)
    return o
COM=comp(C3,C2,C1); COMH=comp(C2,C3,C1); PLA=comp(P3,P2,P1)
# hoja de comida: 8 columnas x 5 filas (coordenadas en la imagen de 2720x1530)
K=1.36
cx=[(63+234*(i+.5))*K for i in range(8)]; ry=[138,328,518,708,898,1093]
NOM=[['coco','algodon','ambrosia','baston','baya','bollovapor','chocolate','colacion'],
 ['pz_pan_concha*','sopa','pz_gelatina_galaxia*','elote','empanadamar','ensalada','fresa','galletajengibre'],
 ['galletaluna','hamburguesaveg','heladoarcoiris','huevodino','jugo','fantasma_dulce','mango','manzana'],
 ['manzanacaramelo','maiz','pan','panvolcan','pastelfresa','pz_omelette_corazon*','pescado','ponche'],
 ['ramen','rosca','sushi','taco','tamal','pz_sopa_letras*','te','zanahoria']]
PLN=[['pz_omelette_clasico','pz_omelette_queso','pz_omelette_champi','pz_omelette_corazon','pz_omelette_arco','pz_omelette_oro'],
 ['pz_gelatina_fresa','pz_gelatina_limon','pz_gelatina_uva','pz_gelatina_mosaico','pz_gelatina_galaxia','pz_gelatina_oro'],
 ['pz_sopa_fideos','pz_sopa_verduras','pz_sopa_tortilla','pz_sopa_letras','pz_sopa_estrellas','pz_sopa_luna'],
 ['pz_pan_blanco','pz_pan_integral','pz_pan_concha','pz_pan_mermelada','pz_pan_arco','pz_pan_oro']]
pcx=[(220+311*i)*K for i in range(6)]; pry=[(150,370),(395,620),(630,860),(875,1095)]
def cel(img,x0,y0,x1,y1,caja=200):
    c=img.crop((int(x0),int(y0),int(x1),int(y1))); a=np.array(c)[...,3]
    ys,xs=np.where(a>110); bx0,bx1,by0,by1=xs.min(),xs.max(),ys.min(),ys.max()
    s=min(caja/(bx1-bx0+1),caja/(by1-by0+1),1.0)
    w,h=c.size; c=c.resize((max(1,round(w*s)),max(1,round(h*s))),Image.LANCZOS)
    mx=(bx0+bx1)/2*s; my=(by0+by1)/2*s
    o=Image.new('RGBA',(256,256),(0,0,0,0)); o.alpha_composite(c,(round(128-mx),round(132-my))) if False else o.paste(c,(round(128-mx),round(132-my)),c)
    # desvanecer bordes para que los halos no queden cortados
    m=Image.new('L',(256,256),0); m.paste(255,(14,14,242,242)); m=m.filter(ImageFilter.GaussianBlur(9))
    al=np.minimum(np.array(o)[...,3],np.array(m)); arr=np.array(o); arr[...,3]=al
    return Image.fromarray(arr), s
celdas={}
for r,fila in enumerate(NOM):
    for i,n in enumerate(fila):
        if n.endswith('*'): continue
        src=COMH if n=='huevodino' else COM
        celdas[n]=cel(src,cx[i]-155,ry[r]*K+2,cx[i]+155,ry[r]*K+(ry[r+1]-ry[r])*K-38)
for r,fila in enumerate(PLN):
    for i,n in enumerate(fila):
        celdas[n]=cel(PLA,pcx[i]-200,pry[r][0]*K,pcx[i]+200,pry[r][1]*K-40)
import json,subprocess
pos=json.loads(subprocess.check_output(['node','-e',"global.window=global;require('/root/w/web/mitopia-web/'+require('fs').readdirSync('/root/w/web/mitopia-web').find(f=>/^datos\\.[0-9a-f]+\\.js$/.test(f)));const c=window.MDAT.com,o={};for(const k in c){const r=c[k];o[k]=[r[r.length-2],r[r.length-1],r[0]]}console.log(JSON.stringify(o))"]))
H='/root/w/web/mitopia-web/img/objetos/comidas-0.webp'
hoja=Image.open(sys.argv[1] if len(sys.argv)>1 else H).convert('RGBA')
for n,(im,s) in celdas.items():
    x,y,_=pos[n]; hoja.paste(Image.new('RGBA',(256,256),(0,0,0,0)),(x*256,y*256)); hoja.paste(im,(x*256,y*256))
    print(n,pos[n][2],'escala %.2f'%s)
hoja.save('/root/w/comida/comidas-0.png'); print(len(celdas))
