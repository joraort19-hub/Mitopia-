"""Cambia los nombres de los tenderos viejos por los de JROV en todo el sitio (html + portal.js)."""
import glob,os
W='/root/w/web/mitopia-web/'
R=[('Nébula, la mercader','Kiko, el mercader'),('Nébula','Kiko'),('Don Dublón','Don Oro'),('Chef Merengue','Pelusa Hada'),
   ('Abuela Lanita','Celeste'),('Maestro Pincelín','Pincelito'),('Pincelín','Pincelito'),('Madame Mishi','Pelusi')]
n=0
for f in glob.glob(W+'*.html')+[W+'portal.js']:
    s=open(f).read(); t=s
    for a,b in R: t=t.replace(a,b)
    if t!=s: open(f,'w').write(t); n+=1
print(n,'archivos')
