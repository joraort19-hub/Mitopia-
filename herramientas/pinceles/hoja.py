# Hoja nueva de pinceles con los 31 diseños de JROV + datos (v22.9)
import json,glob,re,base64,gzip,os
from PIL import Image
W='/root/w/web/mitopia-web/'; B='/root/w/pinc/bak/'
F={ # archivo -> (id, nombre)
'AGUA':('agua','Pincel Agua'),'ANIVERSARIO':('aniversario','Pincel Aniversario'),'BEBE':('bebe','Pincel Bebé'),
'BOSQUE':('bosque','Pincel Bosque'),'CRISTAL':('abisal','Pincel Cristal'),'DIMENSIONAL':('dimensional','Pincel Dimensional'),
'DULCE':('dulce','Pincel Dulce'),'ESPECTRO':('espectro','Pincel Espectro'),'FARAÓNICO':('faraon','Pincel Faraónico'),
'HADA':('hada','Pincel Hada'),'JUGUETE':('juguete','Pincel Juguete'),'MARINO':('marino','Pincel Marino'),
'MARMOL':('marmol','Pincel Mármol'),'MUÑECO':('muneca','Pincel Muñeco'),'NAVIDAD':('navideno','Pincel Navidad'),
'NIEVE':('nieve','Pincel Nieve'),'NOCHE DE BRUJAS':('brujas','Pincel Noche de Brujas'),'OLEO':('oleo','Pincel Óleo'),
'ORIGAMI':('origami','Pincel Origami'),'PANTANO':('pantano','Pincel Pantano'),'PELUCHE':('peluche','Pincel Peluche'),
'PIRATA':('pirata','Pincel Pirata'),'PREHISTORIA':('prehistorico','Pincel Prehistoria'),'REALEZA':('real','Pincel Realeza'),
'RELIQUIA':('reliquia','Pincel Reliquia'),'SAN VALENTIN':('sanvalentin','Pincel San Valentín'),'SIGILO':('sigilo','Pincel Sigilo'),
'TROPICAL':('tropical','Pincel Tropical'),'VAPOR Y ENGRANES':('vapor','Pincel Vapor y Engranes'),'VIEJITO':('abuelito','Pincel Viejito'),
'VILLANO':('villano','Pincel Villano')}
M={'rojo':'navideno','amarillo':'faraon','azul':'agua','verde':'bosque','morado':'espectro','naranja':'tropical','rosa':'dulce',
'marron':'oleo','blanco':'marmol','plateado':'marmol','dorado':'faraon','gris':'reliquia','sombra':'sigilo','ini_rojo':'navideno',
'ini_azul':'agua','ini_verde':'bosque','ini_amarillo':'faraon','arcoiris':'hada','rayado':'dulce','mitad':'dimensional',
'lunares':'juguete','cuadros':'origami','camuflaje':'bosque','salpicado':'oleo','manchado':'prehistorico','brillante':'hada',
'electrico':'abisal','invisible':'espectro','nube':'nieve','disco':'dimensional','llamas':'villano','boceto':'origami',
'mofeta':'sigilo','fresa':'sanvalentin','estrellado':'dimensional','fantasma':'espectro','galleta':'dulce','zombi':'pantano',
'transparente':'abisal','ocaso':'tropical','pastel':'bebe'}
ids={v[0]:(k,v[1]) for k,v in F.items()}
df=glob.glob(W+'datos.*.js')[0]; s=open(B+os.path.basename(df)).read()
i=s.index('{'); d,end=json.JSONDecoder().raw_decode(s,i)
assert set(d['pin'])==set(ids)|set(M), set(d['pin'])^(set(ids)|set(M))
orden=[k for k in sorted(d['pin'],key=lambda k:(d['pin'][k][1],list(d['pin']).index(k))) if k in ids]
C=384; cols=16; rows=(len(orden)+cols-1)//cols
H=Image.new('RGBA',(C*cols,C*rows),(0,0,0,0))
pin={}
for n,k in enumerate(orden):
    im=Image.open('/root/w/pinc/cut/PINCEL %s.png'%ids[k][0]); m=int(C*0.06); t=C-2*m
    r=min(t/im.width,t/im.height); im=im.resize((max(1,round(im.width*r)),max(1,round(im.height*r))),Image.LANCZOS)
    c,f=n%cols,n//cols; H.alpha_composite(im,(c*C+(C-im.width)//2, f*C+(C-im.height)//2))
    o=d['pin'][k]; pin[k]=[ids[k][1],o[1],o[2],"0",c,f]
H.save(W+'img/objetos/pinceles-0.webp',quality=90,method=6)
H.save(W+'img/objetos/pinceles-0.avif',quality=70) if False else None
d['pin']=pin; d['pinc']={k:v for k,v in d['pinc'].items() if k in pin}
for k in pin: assert k in d['pinc'],k
d['pinM']=M
s2=s[:i]+json.dumps(d,ensure_ascii=False,separators=(',',':'))+s[end:]
open(df,'w').write(s2)
# índice de búsqueda en catalogo
cf=glob.glob(W+'catalogo.*.js')[0]; cs=open(B+os.path.basename(cf)).read()
b=re.search(r'MDAT.cat="([^"]+)"',cs).group(1); cd=json.loads(gzip.decompress(base64.b64decode(b)))
cd['idx']['pin']=[[k,pin[k][0].lower()] for k in orden]
nb=base64.b64encode(gzip.compress(json.dumps(cd,ensure_ascii=False,separators=(',',':')).encode(),9,mtime=0)).decode()
open(cf,'w').write(cs.replace(b,nb))
# tarjetas de pinceles.html
h=open(B+'pinceles.html').read()
a=h.index('<div class="tarjetas">')+len('<div class="tarjetas">'); z=h.index('</div>\n</main>')
def card(k):
    n,p=pin[k][0],pin[k][1]; c,f=pin[k][4],pin[k][5]; t=76; pf=f"{p:,}"
    return (f'<div class="tarjeta comprable" data-t="pin" data-id="{k}" data-p="{p}" data-tienda="pinceles" data-n="{n}" tabindex="0" role="button" aria-label="Comprar {n} por {pf} Mitopuntos">'
     f'<div class="marco-obj"><span class="ico" role="img" aria-label="{n}" style="width:{t}px;height:{t}px;background-image:url(img/objetos/pinceles-0.webp);background-size:{cols*t}px auto;background-position:-{c*t}px -{f*t}px"></span></div>'
     f'<b>{n}</b><small>Pincel mágico</small><small class="exist">&nbsp;</small><span class="precio">{pf} M</span></div>')
h=h[:a]+''.join(card(k) for k in orden)+h[z:]
h=h.replace('Mostrando <b>1–72</b> de 72 objetos','Mostrando <b>1–%d</b> de %d objetos'%(len(orden),len(orden)))
open(W+'pinceles.html','w').write(h)
print(len(orden),'pinceles', H.size)
