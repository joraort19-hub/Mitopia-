"""Fase 2 de atuendos (tanda 1, cabeza y cara): recorta las capas «delante» (-d) y «detrás» (-t) que JROV dibujó
sobre el maniquí común (lienzo 2048 = 2 × maniquí de 1024) y genera los datos N26 para el motor.
Las cajas quedan en unidades del maniquí de 1024 (coronilla y=185, ojos y=420, cabeza 480 de ancho centrada en x=512)."""
import json,os
from PIL import Image
O='/root/w/atu2/orig/'; S='/root/w/atu2/puestos/'
# pieza: (ranura, archivo delante, archivo detrás)
MAPA={
 'o24_sombrero_de_copa_jardin_secret':('c','0080fa5cb84053af','0080fa5cb84053af_1'),
 'o24_gafas_del_visionario_astral':('o','0080fa5cb84053af_2','0080fa5cb84053af_3'),
 'o24_gafas_de_aviador':('o','0080fa5cb84053af_4','0080fa5cb84053af_5'),
 'o24_mascara_festiva':('o','0080fa5cb84053af_6','0080fa5cb84053af_7'),
 'o24_monoculo_de_cuarzo_rosa':('m','0080fa5cb84053af_8',None),
 'o24_corona_de_coral_abisal':('c','7ca0102e19988a61','7ca0102e19988a61_1'),
 'o24_corona_real':('c','7ca0102e19988a61_2','7ca0102e19988a61_3'),
 'o24_peineta_floral':('c','7ca0102e19988a61_4',None),
 'o24_sombrero_de_paja':('c','7ca0102e19988a61_5','7ca0102e19988a61_6'),
 'o24_corona_de_aurora_boreal':('c','7ca0102e19988a61_7','7ca0102e19988a61_8'),
 'flores':('c','eeda8b7189499933_1','eeda8b7189499933_2'),
 'o24_corona_de_dragon_ancestral':('c','eeda8b7189499933_3','eeda8b7189499933_4'),
 'o24_corona_de_espinas_doradas':('c','eeda8b7189499933_5','eeda8b7189499933_6'),
 'o24_diadema_de_estrellas':('c','eeda8b7189499933_7',None),
}
SIN_USO=['eeda8b7189499933']   # ala morada suelta, sin capa «delante» que le corresponda
ESC=0.75                       # se guarda a 0.75 del lienzo de 2048 (1536)
def capa(f,dest):
    im=Image.open(O+f+'.png').convert('RGBA'); a=im.split()[3]
    bb=a.point(lambda v:255 if v>8 else 0).getbbox(); p=6
    bb=(max(0,bb[0]-p),max(0,bb[1]-p),min(2048,bb[2]+p),min(2048,bb[3]+p))
    c=im.crop(bb); c=c.resize((round(c.width*ESC),round(c.height*ESC)),Image.LANCZOS)
    c.save(S+dest,'WEBP',quality=88,method=6)
    return [round(bb[0]/2,1),round(bb[1]/2,1),round((bb[2]-bb[0])/2,1),round((bb[3]-bb[1])/2,1)]
import numpy as np
ESCALA={'o24_gafas_del_visionario_astral':.72}   # ajuste de tamaño por pieza (1 = como en el maniquí)
def perfil(f,B,n=40):
    a=np.asarray(Image.open(O+f+'.png').split()[3])>40; P=[]
    for j in range(n):
        x0=int((B[0]+B[2]*j/n)*2); x1=max(x0+1,int((B[0]+B[2]*(j+1)/n)*2))
        ys=np.where(a[:,x0:x1].any(1))[0]; P.append(round(ys.max()/2) if len(ys) else -1)
    return P
N26={}
for i,(k,d,t) in MAPA.items():
    N26[i]={'k':k,'d':capa(d,i+'-d.webp'),'t':capa(t,i+'-t.webp') if t else 0}
    # sombreros y coronas: que no tapen más de la quinta parte de arriba del ojo (tope 362 + 23 en el maniquí); a lo más 70 de subida
    # perfil de abajo de la capa «delante»: el punto más bajo de cada una de 40 franjas (unidades del maniquí; -1 = vacía).
    # El motor lo usa para subir la pieza lo justo y que no tape los ojos de cada especie.
    if k=='c': N26[i]['p']=perfil(d,N26[i]['d'])
    if i in ESCALA: N26[i]['e']=ESCALA[i]
json.dump(N26,open('/root/w/atu2/N26.json','w'),ensure_ascii=False,indent=0)
tot=sum(os.path.getsize(S+f) for f in os.listdir(S))
print(len(N26),'piezas,',len(os.listdir(S)),'capas,',round(tot/1024),'KB')
