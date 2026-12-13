from PIL import Image
k=1752/1500
im=Image.open('/mnt/project-files/mitopia-v23/ruedas-regalo-cofre/RUEDAS DE LA SUERTE.jpeg').convert('RGB')
B={'clasica':(140,225,670,790),'neon':(828,220,1365,790),'fantasia':(130,830,690,1410),'vip':(825,835,1370,1410),'dulce':(480,1380,1015,1960)}
for n,(a,b,c,d) in B.items():
    r=im.crop(tuple(int(v*k) for v in (a,b,c,d))); r.save('w-'+n+'.png'); print(n,r.size)
