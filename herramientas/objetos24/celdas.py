# Recorta cada objeto de las 9 hojas (zona del dibujo, sin rótulo) -> celdas/<hoja>-<n>.png
import os
from PIL import Image
os.makedirs('celdas',exist_ok=True)
H={
 'ul':('src/50 OBJETOS ULTRA RAROS Y ÚNICOS.jpeg',[70+258*i for i in range(11)],[226+252*i for i in range(6)],(6,4,192)),
 'c1':('src/Gemini_Generated_Image_vu4f7yvu4f7yvu4f.jpeg',[83,338,594,849,1104,1360,1615,1870,2126,2381,2636],[208+258*i for i in range(6)],(6,6,212)),
 'c2':('src/Gemini_Generated_Image_tv8vtjtv8vtjtv8v.jpeg',[83,338,594,849,1104,1360,1615,1870,2126,2381,2636],[208+258*i for i in range(6)],(6,6,212)),
}
for k,(f,X,Y,(mx,my,lab)) in H.items():
  im=Image.open(f).convert('RGB'); n=0
  for r in range(5):
    for c in range(10):
      n+=1; x0,x1,y0=X[c],X[c+1],Y[r]
      im.crop((x0+mx,y0+my,x1-mx,y0+lab)).save('celdas/%s-%02d.png'%(k,n))
print('ok')
F={'f1':'familia uno objetos de casa mitopia.jpeg','f2':'Alta costura para criaturas (objetos 11–20).jpeg','f3':'Autómatas y juguetes de colección (objetos 21–30).jpeg','f4':'Reliquias del Gran Árbol (objetos 31–40).jpeg','f5':'Gemini_Generated_Image_5ukhf35ukhf35ukh.jpeg','f6':'Gemini_Generated_Image_5ukhf35ukhf35ukh_2.jpeg'}
XB=[40,583,1100,1617,2135,2680]; YB=[(195,728),(838,1356)]
for k,f in F.items():
  im=Image.open('src/'+f).convert('RGB'); n=0
  for r in range(2):
    for c in range(5):
      n+=1; im.crop((XB[c],YB[r][0],XB[c+1],YB[r][1])).save('celdas/%s-%02d.png'%(k,n))
print('fam ok')
