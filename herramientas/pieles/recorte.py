from PIL import Image
D='/mnt/project-files/'
F={'principal':'PORTAL PRINCIPAL.jpeg','bosque':'TEMAS PORTAL 1.jpeg','aurora':'TEMAS PORTAL 2.jpeg','real':'TEMAS PORTAL 3.jpeg',
   'jengibre':'TEMAS PORTAL NAVIDAD 1.jpeg','nochebuena':'TEMAS PORTAL NAVIDAD 2.jpeg','nevada':'TEMAS PORTAL NAVIDAD 4.jpeg'}
k=2720/1400
B={'principal':(68,52,1332,218),'bosque':(316,56,1347,228),'aurora':(24,58,1376,212),'real':(64,44,1336,224),
   'jengibre':(0,0,1400,140),'nochebuena':(12,52,1388,214),'nevada':(64,44,1336,224)}
import sys
for n,b in B.items():
    im=Image.open(D+F[n]).convert('RGB'); c=im.crop(tuple(round(v*k) for v in b)); c.save(f'b-{n}.png'); print(n,c.size)
