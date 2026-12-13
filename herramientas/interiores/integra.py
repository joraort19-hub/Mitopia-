"""v22.7: interiores y tenderos de JROV en los 20 edificios de la Isla del Gran Árbol."""
import re,sys,json,html,os
from PIL import Image
sys.path.insert(0,'/root/w/interiores'); from datos import L
W='/root/w/web/mitopia-web/'; B='/root/w/interiores/bak/'
def ancho(p): return Image.open(W+p).size[0]
def srcset(base,ws,ext):
    vis={}
    for w in ws:
        f='%s-%d.%s'%(base,w,ext)
        if os.path.exists(W+f): vis.setdefault(ancho(f),f)
    return ', '.join('%s %dw'%(f,w) for w,f in sorted(vis.items()))
def picture(base,ws,sizes,alt,wh,cls,lazy):
    big=max(ws); w,h=wh
    fb=[f for f in ('%s-%d.webp'%(base,x) for x in ws) if os.path.exists(W+f)]
    mid=[f for f in fb if ancho(f)>=1200][:1] or fb[-1:]
    return ('<picture class="%s"><source type="image/avif" srcset="%s" sizes="%s"><source type="image/webp" srcset="%s" sizes="%s">'
            '<img src="%s" width="%d" height="%d" alt="%s" decoding="async"%s></picture>')%(cls,srcset(base,ws,'avif'),sizes,srcset(base,ws,'webp'),sizes,mid[0],w,h,html.escape(alt,True),' loading="lazy"' if lazy else ' fetchpriority="high"')
def caja_div(s,i):
    """devuelve fin del <div> que empieza en i (balanceando divs)"""
    d=0
    for m in re.finditer(r'<div\b|</div>',s[i:]):
        d+=1 if m.group(0)=='<div' else -1
        if d==0: return i+m.end()
    raise ValueError
SIZES='(max-width:700px) 96vw, (max-width:1100px) 80vw, 900px'
hechas=[]
for (i,pag,fi,ft,nom,viejo,frases,alt) in L:
    s=open(B+pag+'.html').read()
    ia=Image.open(W+'img/interiores/%s-2720.webp'%i).size; it=Image.open(W+'img/tenderos22/%s-2400.webp'%i).size
    tienda=re.search(r'<h1>([^<]*)</h1>',s).group(1)
    esc='<figure class="escena22">'+picture('img/interiores/'+i,(640,1280,1920,2720),SIZES,alt,ia,'esc',False)+'</figure>'
    fr=html.escape(json.dumps(frases,ensure_ascii=False),True)
    ten=('<div class="interior tendero int-foto" data-frases="%s">'%fr+picture('img/tenderos22/'+i,(800,1600,2400),SIZES,'%s te atiende en %s'%(nom,tienda),it,'tnd',True)+
         '<p class="dice"><b>%s</b> dice: «<span class="frase">%s</span>»</p></div>'%(html.escape(nom),html.escape(frases[0])))
    m=re.search(r'<div class="interior tendero[^"]*"',s)
    if m:
        a=m.start(); b=caja_div(s,a); s=s[:a]+esc+ten+s[b:]
    else:
        n=s.index('<nav class="ir-a"'); e=s.index('</nav>',n)+6
        s=s[:e]+esc+ten+s[e:]
    if viejo:
        for pat in ('<b>%s</b>','atendido por %s','aria-label="%s"','por %s.','por %s,','%s te'):
            s=s.replace(pat%viejo,pat%nom)
    open(W+pag+'.html','w').write(s); hechas.append(pag)
print(len(hechas),'páginas')
# sub-páginas: el mismo tendero de JROV (sin la escena, para no alargar las páginas de estantes)
import glob
D={x[0]:x for x in L}
subs=[(os.path.basename(f)[:-5],'magia') for f in sorted(glob.glob(B+'boutique-*.html'))]+[('mercado-2','supermercado'),('mercado-3','supermercado')]
for pag,i in subs:
    s=open(B+pag+'.html').read(); _,_,_,_,nom,viejo,frases,_=D[i]
    m=re.search(r'<div class="interior tendero[^"]*"( data-frases="[^"]*")?',s); a=m.start(); b=caja_div(s,a)
    fr=re.search(r'data-frases="([^"]*)"',m.group(0)); fr=fr.group(1) if fr else html.escape(json.dumps(frases,ensure_ascii=False),True)
    f0=json.loads(html.unescape(fr))[0]
    tienda=re.search(r'<h1>([^<]*)</h1>',s).group(1); it=Image.open(W+'img/tenderos22/%s-2400.webp'%i).size
    ten=('<div class="interior tendero int-foto" data-frases="%s">'%fr+picture('img/tenderos22/'+i,(800,1600,2400),SIZES,'%s te atiende en %s'%(nom,tienda),it,'tnd',False)+
         '<p class="dice"><b>%s</b> dice: «<span class="frase">%s</span>»</p></div>'%(html.escape(nom),html.escape(f0)))
    s=s[:a]+ten+s[b:]
    for pat in ('<b>%s</b>','atendido por %s','aria-label="%s"','por %s.','por %s,','%s te'):
        s=s.replace(pat%viejo,pat%nom)
    open(W+pag+'.html','w').write(s)
print(len(subs),'sub-páginas')
