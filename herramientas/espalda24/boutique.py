"""v24.2 · agrega los objetos de espalda nuevos (Boutique) a las páginas boutique-espalda-N.html (parte de las copias en bak/)."""
import json,re,html,pathlib
R=pathlib.Path('/root/w/web/mitopia-web'); B=pathlib.Path('/root/w/v242/bak')
A=json.load(open('/root/w/v242/espalda.json'))
RZN=["Legendario","Mega raro","Muy raro","Mágico","Normal","Poco común","Raro","Súper raro","Ultra legendario","Ultra raro","Único en su tipo"]
TIER={4:0,5:1,6:2,2:2,7:3,3:3}
def carta(x):
  i,n,p,r,_,_,f,hoja,col,fila=x; P=p*100; e=html.escape(n,quote=True)
  return ('<div class="tarjeta comprable nuevo242" data-t="acc" data-id="%s" data-p="%d" data-tienda="boutique" data-n="%s" data-rz="%d" tabindex="0" role="button" aria-label="Comprar %s por %s Mitopuntos">'
   '<div class="marco-obj"><span class="ico" role="img" aria-label="%s" style="width:76px;height:76px;background-image:url(img/objetos/accesorios-espalda-%d.webp);background-size:1216px auto;background-position:-%dpx -%dpx"></span></div>'
   '<b>%s</b><small><i class="ic ic-respalda" aria-hidden="true"></i>Espalda · %s</small><small class="serie nueva" title="Arte nuevo de v24.2"><i></i>Nuevo</small><small class="exist">&nbsp;</small><span class="precio">%s MP</span></div>')%(
   i,P,e,TIER[r],e,'{:,}'.format(P),e,hoja,col*76,fila*76,e,RZN[r],'{:,}'.format(P))
pags={}
for k in (1,2,3):
  s=(B/('boutique-espalda-%d.html'%k)).read_text()
  nuevos=[x for x in A['nuevos'] if x[6]=='b:espalda-%d'%k]
  m=s.rfind('</div><div class="resumen">'); s=s[:m]+''.join(carta(x) for x in nuevos)+s[m:]
  pags[k]=s
cuenta={k:len(re.findall(r'class="tarjeta comprable',s)) for k,s in pags.items()}; tot=sum(cuenta.values()); a=1
for k in (1,2,3):
  s=re.sub(r'Mostrando <b>[^<]*</b> de \d+','Mostrando <b>%d–%d</b> de %d'%(a,a+cuenta[k]-1,tot),pags[k]); a+=cuenta[k]
  (R/('boutique-espalda-%d.html'%k)).write_text(s)
print(cuenta,tot)
