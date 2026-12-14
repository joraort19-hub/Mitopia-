# PDF: fichas técnicas del arte que falta (v23.8). Uso: python3 genera.py
import asyncio, html, re, glob, json, gzip, base64, csv, os
from playwright.async_api import async_playwright
W='/root/w/web/mitopia-web'; OUT='/mnt/project-files/mitopia-v23/fichas-arte/'
os.makedirs(OUT,exist_ok=True)
css=open(glob.glob(W+'/portal.*.css')[0]).read()
ICS={m.group(1):m.group(2) for m in re.finditer(r'\.ic-([a-z0-9-]+)\{--i:url\("([^"]+)"\)\}',css)}
# id: (nombre, dónde se ve)
G={'casa':('Inicio','barra de abajo en celular, migas'),'huella':('Criatura / adoptar','menú lateral, barra de abajo'),'mochila':('Mochila','barra de abajo, cajas'),'mapa':('Mapa / explorar','menú lateral, barra de abajo'),
'engrane':('Menú / ajustes','barra de abajo, ajustes'),'control':('Juegos','menú lateral'),'tienda':('Tiendas','menú lateral'),'banco':('Banco MP','menú lateral'),'personas':('Comunidad','menú lateral'),
'ayuda':('Ayuda','menú superior'),'calendario':('Eventos / diarias','menú superior, misiones'),'campana':('Avisos','cabecera (contador rojo)'),'lupa':('Buscar','cabecera, buscador'),
'salir':('Salir','cabecera'),'volver':('Volver','flecha de regresar'),'flecha':('Siguiente','botones y listas'),'cerrar':('Cerrar','ventanas'),
'sol':('Día / soleado','clima, tema claro'),'luna':('Noche','reloj, tema oscuro'),'nube':('Nublado','clima'),'gota':('Lluvia / agua','clima, bañar'),'rayo':('Energía / tormenta','barras, clima'),
'corazon':('Felicidad / cariño','barras, mimar'),'comida':('Comida','alimentar'),'plato':('Platillo','cocina, comedor'),'pastel':('Pastel / fiesta','eventos, cumpleaños'),
'jabon':('Bañar','cuidados'),'zzz':('Dormir','criatura dormida'),'feliz':('Contenta','estado de ánimo'),'triste':('Triste','estado de ánimo'),
'estrella':('Favorito / logro','logros, rareza'),'trofeo':('Trofeo / récord','salón de la fama, logros'),'regalo':('Regalo','regalos, cofres'),'caja':('Caja / almacén','caja fuerte, almacén'),
'bolsa':('Bolsa de MP','compras'),'rueda':('Rueda de premios','ruedas'),'carpa':('Feria / evento','eventos'),'arbol':('Gran Árbol','isla, donaciones'),'isla':('Isla','mapa'),
'hoja':('Jardín','jardín, naturaleza'),'libro':('Libro / biblioteca','biblioteca, libros'),'periodico':('Noticias','El Heraldo'),'pluma':('Escribir / muro','muro, cartas'),
'pincel':('Pincel mágico','pinceles, colorear'),'percha':('Vestidor','vestidor'),'cuadro':('Fondo / foto','fondos, modo foto'),'media':('Calcetín / adviento','calendario de adviento'),
'foco':('Idea / pista','pistas, guía'),'ojo':('Ver','ver detalles'),
'rcabeza':('Cabeza','categoría de accesorio'),'rcara':('Cara','categoría de accesorio'),'rcuello':('Cuello','categoría de accesorio'),'respalda':('Espalda','categoría de accesorio'),
'rmano':('Mano','categoría de accesorio'),'rpies':('Pies','categoría de accesorio'),'raura':('Aura','categoría de accesorio'),'rropa':('Ropa','categoría de accesorio')}
JU={}
for f in sorted(glob.glob(W+'/juego-*.html')):
  i=f.split('juego-')[1][:-5]; t=re.search(r'<h1[^>]*>([^<]*)',open(f).read()); JU[i]=t.group(1) if t else i
PRIO=['casa','huella','mochila','mapa','engrane','control','tienda','banco','personas','campana','lupa','volver']
TND=[('adviento','Pipín','Calendario de adviento'),('arbol','Monedita','Árbol de donaciones'),('arte','Pincelito','Pinceles de Pincelito'),('banco','Don Oro','Banco del Gran Árbol'),('bazar','Kiko','Bazar de Kiko'),('cafeteria','Misha','Cafetería / Cocina'),('centro','Don Sabio','El Heraldo de Mitopía'),('comida','Chispita','Comedor de los Gigantes'),('correo','Pipo','Correo / Mundo en línea'),('farmacia','Dr. Herbita','El Baúl de las Curiosidades'),('floristeria','Pétalo','Jardín'),('gelatina','Doña Tembleque','Reino de Gelatina'),('hotel','Aullo Espectro','Hotel / Mis criaturas'),('jugueteria','Pogu Peluche','Salón de juegos'),('libreria','Aeris Origami','Biblioteca'),('magia','Pelusi','Boutique de Pelusi'),('mascotas','Celeste','Refugio de criaturas'),('omelette','Chef Yema','Colina del Omurice'),('pan','Panadera Miga','Villa del Pan'),('panaderia','Pelusa Hada','Pastel gigante'),('piscina','Aria','Piscina Arcoíris'),('plaza','Peco Aniversario','Plaza en vivo'),('rueda','Brinco','Rueda del Gran Árbol'),('sopa','Abuela Cucharón','Valle de la Sopa'),('subastas','Barnaby','Tiendas de jugadores'),('supermercado','Nutro','Supermercado de Nutro')]
s=open(glob.glob(W+'/catalogo.*.js')[0]).read()
d=json.loads(gzip.decompress(base64.b64decode(re.search(r'MDAT.cat="([^"]+)"',s).group(1))))
RZ=["Legendario","Mega raro","Muy raro","Mágico","Normal","Poco común","Raro","Súper raro","Ultra legendario","Ultra raro","Único"]
CAT=['cabeza','cara','cuello','espalda','mano','pies','aura','ropa']
def fuente(f):
  f=str(f); return 'Boutique de Pelusi' if f.startswith('b:') else 'Bazar de Kiko' if f=='z' else 'Premio' if f=='p' else 'Colección '+f[2:] if f.startswith('r:') else f
ORD={'Boutique de Pelusi':0,'Bazar de Kiko':1,'Premio':2}
filas=[]
for k in CAT:
  for x in d['acc'][k]: filas.append([x[0],x[1],k,fuente(x[6]),RZ[x[3]] if x[3]<len(RZ) else x[3],x[2]*100])
filas.sort(key=lambda r:(ORD.get(r[3],3),r[3],CAT.index(r[2]),r[1]))
# hojas de 40 (8×5), celdas de 256
with open(OUT+'Mitopia-accesorios-lista.csv','w',newline='',encoding='utf-8-sig') as fh:
  w=csv.writer(fh); w.writerow(['n','hoja','celda','id','nombre','dónde se pone','dónde se consigue','rareza','precio MP'])
  for n,r in enumerate(filas,1): w.writerow([n,(n-1)//40+1,(n-1)%40+1]+r)
from collections import Counter
cnt=Counter((r[3] if not r[3].startswith('Colección') else 'Colecciones',r[2]) for r in filas)
fuentes=['Boutique de Pelusi','Bazar de Kiko','Premio','Colecciones']
hojas=-(-len(filas)//40)
from PIL import Image as _I
os.makedirs('/root/w/fichas/th',exist_ok=True)
def img(p):
  o='/root/w/fichas/th/'+p.replace('/','_')+'.png'
  if not os.path.exists(o):
    im=_I.open(W+'/'+p).convert('RGBA');im.thumbnail((180,180));im.save(o,optimize=True)
  return 'file://'+o
E=html.escape
ic=lambda i:'<span class="ic" style="--i:url(\'%s\')"></span>'%ICS[i] if i in ICS else '<span class="nv">nuevo</span>'
gen=[i for i in ICS if not i.startswith('j')]
juegos=sorted(JU)
H=['''<!DOCTYPE html><html lang="es"><meta charset="utf-8"><style>
@page{size:A4;margin:14mm}body{font:10.5pt/1.45 "DejaVu Sans",sans-serif;color:#2b2140}
h1{font-size:24pt;color:#7a3fb0;margin:0 0 4mm}h2{font-size:15pt;color:#7a3fb0;border-bottom:2px solid #f3b7d6;padding-bottom:1mm;margin:0 0 3mm}h3{font-size:11.5pt;margin:4mm 0 1.5mm;color:#4a2c80}
.pag{page-break-after:always}.caja{background:#fff6fb;border:1.5px solid #f3b7d6;border-radius:4mm;padding:3mm 4mm;margin:2mm 0}
table{border-collapse:collapse;width:100%;font-size:9pt}td,th{border:1px solid #e3d4f0;padding:1.2mm 1.6mm;text-align:left;vertical-align:middle}th{background:#f4ecfb}
.ic{display:inline-block;width:26px;height:26px;background:#5b3a8c;-webkit-mask:var(--i) center/contain no-repeat}
.grid{display:grid;grid-template-columns:repeat(4,1fr);gap:1.6mm}.it{border:1px solid #e3d4f0;border-radius:2mm;padding:1.4mm 2mm;display:flex;gap:2mm;align-items:center;font-size:8.3pt;break-inside:avoid}.it b{display:block;font-size:8.8pt}.it code{color:#a0397a;font-size:7.8pt}.it.pri{background:#fff1c9;border-color:#e9c45c}
.tg{display:grid;grid-template-columns:repeat(3,1fr);gap:2mm}.t{border:1px solid #e3d4f0;border-radius:2mm;padding:1.5mm;font-size:8.3pt;display:flex;gap:2mm;align-items:center;break-inside:avoid}.t img{width:54px;height:54px;object-fit:cover;border-radius:2mm}
.eg{display:grid;grid-template-columns:repeat(9,1fr);gap:1.5mm}.e{text-align:center;font-size:7pt}.e img{width:100%;aspect-ratio:1;object-fit:contain;background:#f8f3fd;border-radius:2mm}
.capas{display:flex;gap:2mm;flex-wrap:wrap}.capa{border:1.5px dashed #b48ad8;border-radius:2mm;padding:1.5mm 2.5mm;font-size:8.5pt;background:#fbf8ff}
small{color:#6b5a85}.nv{display:inline-flex;width:26px;height:26px;flex:none;align-items:center;justify-content:center;border:1.5px dashed #b48ad8;border-radius:2mm;font-size:5.5pt;color:#7a3fb0}</style><body>''']
H.append('''<section class="pag"><h1>Mitopía · Fichas del arte que falta</h1><p><b>Para:</b> JROV · <b>Versión:</b> 23.8 (Imagen) · 14 de diciembre de 2026</p>
<div class="caja"><b>Qué es esto.</b> La v23.8 ya trae los mapas con vida, el clima y la noche por tierra, el zoom, la carta de objeto nuevo con su rareza, los sonidos de cada tierra, los colores por tierra y la mochila en cuadrícula. Lo que falta de esa tanda es <b>arte</b>, y el arte de Mitopía lo haces tú: aquí está exactamente qué dibujo hace falta, de qué tamaño y cómo entregarlo. Nada de esto se inventa: hasta que llegue, el sitio sigue con lo que hay hoy.</div>
<table><tr><th>Paquete</th><th>Cuántos</th><th>Formato</th><th>Prioridad</th></tr>
<tr><td>1. Iconos del menú y de los botones</td><td>%d generales + %d de juegos</td><td>PNG 512×512 transparente, uno por archivo</td><td><b>Alta</b> (los 12 del menú, primero)</td></tr>
<tr><td>2. Accesorios redibujados</td><td>%d (en %d hojas de 40)</td><td>Hoja PNG 2048×1280, celdas de 256 (como las comidas)</td><td>Media, por tandas (empieza por la Boutique)</td></tr>
<tr><td>3. Tenderos animados</td><td>26</td><td>Capas PNG o PSD del cartel que ya hiciste</td><td>Media</td></tr>
<tr><td>4. Parpadeo y sonrisa de las especies</td><td>45 × 2 capas</td><td>PNG del mismo tamaño que la ilustración</td><td>Baja (opcional)</td></tr></table>
<h3>Reglas para todo</h3><ul><li>Mismo estilo kawaii de tus comidas y especies: contorno suave, colores de caramelo, brillo blanco arriba a la izquierda.</li>
<li>Fondo <b>transparente</b> (PNG o PSD). Nada de marcas, logos ni texto dentro del dibujo.</li>
<li>Nombra cada archivo con el <code>id</code> de esta ficha (ejemplo: <code>ic-mochila.png</code>, <code>tnd-banco-ojos.png</code>). Si no, también sirve en orden: yo los acomodo.</li>
<li>Puedes mandar por partes: cada paquete que llegue se sube en la siguiente versión.</li></ul>
<p><small>Archivos que acompañan este PDF: <code>Mitopia-accesorios-lista.csv</code> (los %d accesorios con su hoja y su celda) y <code>plantilla-accesorios.png</code> (la cuadrícula de 8×5).</small></p></section>'''%(len(gen),len(juegos),len(filas),hojas,len(filas)))
# iconos
H.append('<section class="pag"><h2>1 · Iconos del menú y de los botones</h2><div class="caja"><b>Medida:</b> PNG de <b>512×512</b>, fondo transparente, el dibujo ocupa el centro dejando ~40 px de aire en cada orilla. Se verá chiquito (de 16 a 48 px), así que: <b>formas grandes y simples</b>, contorno grueso, pocos detalles, que se reconozca en una mancha de 20 px. A color (ya no serán de una sola tinta) y que se lean igual sobre fondo claro y oscuro (contorno oscuro o borde blanco).<br>Los que tienen fondo amarillo son los <b>12 del menú</b>: si solo mandas unos, que sean esos.</div><p><small>A la izquierda, el icono de línea que se usa hoy (solo para que veas qué representa).</small></p><div class="grid">')
for i in PRIO+[g for g in gen if g not in PRIO]:
  n,u=G.get(i,(i,''))
  H.append('<div class="it%s">%s<div><b>%s</b><code>ic-%s.png</code><br><small>%s</small></div></div>'%(' pri' if i in PRIO else '',ic(i),E(n),i,E(u)))
H.append('</div></section><section class="pag"><h2>1b · Iconos de los juegos</h2><div class="caja">Mismo formato (512×512). Se ven en el Salón de juegos, en las tarjetas de cada tierra y en los logros. Que cada icono cuente el juego en un vistazo (un trineo, una concha, una gelatina…).</div><div class="grid">')
for i in juegos:
  H.append('<div class="it">%s<div><b>%s</b><code>ic-j%s.png</code></div></div>'%(ic('j'+i),E(JU[i]),i))
H.append('</div></section>')
# accesorios
H.append('<section class="pag"><h2>2 · Accesorios redibujados</h2><div class="caja">Hoy los accesorios usan dibujos viejos de 128 px. La idea es redibujarlos con tu estilo, igual que hiciste con las 116 comidas. Son muchos, así que van <b>por tandas de hojas</b>: cada hoja trae 40 accesorios (8 columnas × 5 filas) en el orden del archivo <code>Mitopia-accesorios-lista.csv</code> (columna <i>hoja</i> y <i>celda</i>).</div>')
H.append('<h3>Medidas</h3><ul><li>Hoja: <b>2048×1280 px</b>, fondo transparente, celdas de <b>256×256</b> (usa <code>plantilla-accesorios.png</code> como guía y quítala al exportar).</li><li>Cada objeto <b>de frente</b>, centrado en su celda, ocupando ~85 %. Sin la criatura: solo el objeto.</li><li>Regla de las comidas: <b>un dibujo para un solo objeto</b>, y que coincida con su nombre.</li></ul>')
H.append('<h3>Cómo se acomoda cada tipo sobre la criatura</h3><table><tr><th>Dónde se pone</th><th>Cómo dibujarlo en la celda</th></tr>'+''.join('<tr><td>%s</td><td>%s</td></tr>'%(a,b_) for a,b_ in [('Cabeza','Apoyado abajo al centro (la base del sombrero o la diadema toca la orilla de abajo de la celda).'),('Cara','Centrado; lentes y antifaces a la altura de los ojos, de lado a lado.'),('Cuello','Collares y moños centrados, con la parte que rodea el cuello arriba.'),('Espalda','Alas, mochilas y capas abiertas, simétricas, centradas.'),('Mano','El objeto inclinado a 45°, con el mango abajo a la izquierda (como si lo sostuviera).'),('Pies','En par, apoyados abajo.'),('Aura','Brillo, chispas o halo que envuelve: puede llenar toda la celda, con partes semitransparentes.'),('Ropa','Prenda de frente, extendida, sin cuerpo.')])+'</table>')
H.append('<h3>Cuántos hay</h3><table><tr><th>Dónde se consigue</th>'+''.join('<th>%s</th>'%c.capitalize() for c in CAT)+'<th>Total</th></tr>')
for f_ in fuentes:
  t=sum(cnt[(f_,c)] for c in CAT); H.append('<tr><td>%s</td>'%f_+''.join('<td>%d</td>'%cnt[(f_,c)] for c in CAT)+'<td><b>%d</b></td></tr>'%t)
H.append('<tr><th>Total</th>'+''.join('<th>%d</th>'%sum(cnt[(f_,c)] for f_ in fuentes) for c in CAT)+'<th>%d</th></tr></table>'%len(filas))
nb=sum(cnt[('Boutique de Pelusi',c)] for c in CAT)
H.append('<p>Sugerencia de orden: <b>Boutique de Pelusi</b> primero (hojas 1 a %d, es lo que más se compra), luego el Bazar de Kiko, los premios y al final las colecciones.</p></section>'%(-(-nb//40)))
# tenderos
H.append('<section class="pag"><h2>3 · Tenderos animados</h2><div class="caja">La v23.8 ya hace que cada tendero «respire» (sube y baja suave). Para que además <b>parpadee y hable</b> cuando te saluda, hace falta separar su cartel en capas. Usa <b>el mismo cartel que ya hiciste</b> (3060×1312), sin moverlo: cada capa del mismo tamaño, transparente donde no hay nada.</div><h3>Capas por tendero</h3><div class="capas">'+''.join('<span class="capa">%s</span>'%c for c in ['<b>fondo</b> · el interior sin el personaje','<b>cuerpo</b> · el personaje con ojos abiertos y boca cerrada','<b>ojos-cerrados</b> · solo los párpados cerrados','<b>boca-a</b> · boca abierta chica','<b>boca-o</b> · boca abierta redonda','<b>brazo</b> · (opcional) el brazo que saluda, aparte'])+'</div><p><small>Nombres: <code>tnd-&lt;id&gt;-fondo.png</code>, <code>tnd-&lt;id&gt;-cuerpo.png</code>… Un PSD con esas capas también sirve.</small></p><div class="tg">')
for k,n,l in TND:
  r=W+'/img/tenderos22/%s-retrato.webp'%k; src=img('img/tenderos22/%s-retrato.webp'%k) if os.path.exists(r) else img('img/tenderos22/%s-800.webp'%k)
  H.append('<div class="t"><img src="%s"><div><b>%s</b><br><small>%s</small><br><code>tnd-%s</code></div></div>'%(src,E(n),E(l),k))
H.append('</div></section>')
# especies
esp=sorted(os.path.basename(p)[:-5] for p in glob.glob(W+'/img/especies/*.webp') if not re.search(r'-(ojos|2x)',p))
H.append('<section><h2>4 · Parpadeo y sonrisa de las especies (opcional)</h2><div class="caja">Hoy las 45 criaturas ya tienen su capa de ojos (para que los pinceles no los pinten). Si quieres que <b>parpadeen</b> y <b>sonrían</b> al comer o al recibir un mimo, por cada especie hacen falta 2 capas del <b>mismo tamaño que su ilustración</b>: <code>&lt;id&gt;-parpado.png</code> (ojos cerrados, en forma de arco feliz) y <code>&lt;id&gt;-sonrisa.png</code> (boca abierta contenta). Transparente donde no hay nada.</div><div class="eg">')
for e in esp: H.append('<div class="e"><img src="%s"><br>%s</div>'%(img('img/especies/%s.webp'%e),e))
H.append('</div><p style="margin-top:6mm"><small>Cualquier duda de medidas: con mandarlo en el tamaño que te sea cómodo y con fondo transparente, yo lo ajusto sin cambiar tu dibujo.</small></p></section></body></html>')
open('/root/w/fichas/fichas.html','w').write(''.join(H))
# plantilla
from PIL import Image,ImageDraw,ImageFont
im=Image.new('RGBA',(2048,1280),(0,0,0,0));dr=ImageDraw.Draw(im);ft=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',22)
for r in range(5):
  for c in range(8):
    x,y=c*256,r*256;dr.rectangle([x,y,x+255,y+255],outline=(180,140,220,255),width=2);dr.rectangle([x+19,y+19,x+236,y+236],outline=(240,180,214,160),width=1);dr.text((x+8,y+6),str(r*8+c+1),fill=(150,110,200,255),font=ft)
im.save(OUT+'plantilla-accesorios.png')
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--allow-file-access-from-files'])
    pg=await b.new_page();await pg.goto('file:///root/w/fichas/fichas.html');await pg.wait_for_timeout(1500)
    await pg.pdf(path=OUT+'Mitopia-fichas-arte-v23.8.pdf',format='A4',print_background=True,margin={'top':'14mm','bottom':'14mm','left':'14mm','right':'14mm'})
    await b.close()
asyncio.run(main())
print('ok',len(gen),len(juegos),len(filas),hojas,len(esp))
