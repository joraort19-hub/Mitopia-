from PIL import Image
D='/mnt/user-data/uploads/GRÁFICOS MITOPIA/OBJETOS/OBJETOS RAROS Y UNICOS, VARIOS POR CAPAS MEJOR RESOLUCION/'
C={'h9':['Cuerpos Principales y Correas (Hoja 9).png','Estampados, Motivos y Detalles (Hoja 9).png'],
   'h10':['Cuerpos Principales y Correas (Hoja 10).png','Estampados, Motivos y Detalles (Hoja 10).png'],
   'h11':['Cuerpos Principales y Correas (Hoja 11).png','Efectos, Caras, Brillos y Detalles Especiales (Hoja 11).png'],
   'h12':['accesorios por capas 12 4.png','accesorios por capas 12 3.png','accesorios por capas 12 5.png']}
for k,fs in C.items():
  base=Image.new('RGBA',(2720,1530),(0,0,0,0))
  for f in fs: base.alpha_composite(Image.open(D+f).convert('RGBA'))
  base.save(k+'.png')
  g=Image.new('RGBA',base.size,(253,246,227,255));g.alpha_composite(base);g=g.convert('RGB');g.thumbnail((1600,900));g.save('/tmp/ver/%s_comp.jpg'%k,quality=85)
