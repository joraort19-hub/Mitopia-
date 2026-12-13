"""v22.8: tenderos de JROV en Rueda, Adviento y las 4 aldeas de platillos (solo cartel)."""
import re,json,html,os,shutil
from PIL import Image
W='/root/w/web/mitopia-web/'; X='/root/w/extra/'; B=X+'bak/'
os.makedirs(B,exist_ok=True)
T=[('pan','pan','Panadera Miga',None),('sopa','sopa','Abuela Cucharón',None),('gelatina','gelatina','Doña Tembleque',None),
   ('omelette','omelette','Chef Yema',None),('adviento','adviento','Pipín','Santa Claus'),('rueda','rueda','Brinco','Chispas')]
def g(img,p): img.save(p+'.webp',quality=84,method=6); img.save(p+'.avif',quality=60,speed=5)
for i,_,_,_ in T:
    t=Image.open(X+i+'.jpeg').convert('RGB')
    for w in (800,1600,2400): g(t.resize((w,round(w*t.height/t.width)),Image.LANCZOS),W+'img/tenderos22/%s-%d'%(i,w))
def caja_div(s,i):
    d=0
    for m in re.finditer(r'<div\b|</div>',s[i:]):
        d+=1 if m.group(0)=='<div' else -1
        if d==0: return i+m.end()
def srcset(i,ext): return ', '.join('img/tenderos22/%s-%d.%s %dw'%(i,w,ext,w) for w in (800,1600,2400))
SIZES='(max-width:700px) 96vw, (max-width:1100px) 80vw, 900px'
for i,pag,nom,viejo in T:
    if not os.path.exists(B+pag+'.html'): shutil.copy(W+pag+'.html',B+pag+'.html')
    s=open(B+pag+'.html').read()
    m=re.search(r'<div class="interior tendero[^"]*"( data-frases="[^"]*")?',s); a=m.start(); b=caja_div(s,a)
    fr=re.search(r'data-frases="([^"]*)"',m.group(0)).group(1); f0=json.loads(html.unescape(fr))[0]
    tienda=re.search(r'<h1>([^<]*)</h1>',s).group(1); h=round(2400*1312/3061)
    pic=('<picture class="tnd"><source type="image/avif" srcset="%s" sizes="%s"><source type="image/webp" srcset="%s" sizes="%s">'
         '<img src="img/tenderos22/%s-1600.webp" width="2400" height="%d" alt="%s te atiende en %s" decoding="async"></picture>')%(srcset(i,'avif'),SIZES,srcset(i,'webp'),SIZES,i,h,html.escape(nom),html.escape(tienda))
    ten='<div class="interior tendero int-foto" data-frases="%s">%s<p class="dice"><b>%s</b> dice: «<span class="frase">%s</span>»</p></div>'%(fr,pic,html.escape(nom),html.escape(f0))
    s=s[:a]+ten+s[b:]
    if viejo:
        for pat in ('<b>%s</b>','atendido por %s','aria-label="%s"','por %s.','por %s,','%s te'): s=s.replace(pat%viejo,pat%nom)
    open(W+pag+'.html','w').write(s); print(pag,tienda,nom)
