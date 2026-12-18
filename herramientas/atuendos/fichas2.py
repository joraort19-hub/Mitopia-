# Fase 2 de atuendos: fichas para que JROV dibuje las piezas «ya puestas», en dos capas (delante y detrás), sobre un maniquí común.
# Uso: python3 fichas2.py  → PDF, CSV y maniquíes en /mnt/project-files/mitopia-v24/fichas-arte/atuendos-puestos/
import asyncio,json,csv,html,os,base64,io
from collections import Counter
from PIL import Image,ImageDraw,ImageFont
from playwright.async_api import async_playwright
OUT='/mnt/project-files/mitopia-v24/fichas-arte/atuendos-puestos/'; ART='/root/w/web/mitopia-web/img/objetos/arte/'
N=json.load(open('/tmp/accN.json')); E=html.escape
FB='/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'; FN='/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'
# ---------- maniquíes (guías técnicas, no arte final) ----------
GUIA=(214,60,160); CUER=(232,226,240); BORD=(150,140,170)
def base():
    im=Image.new('RGBA',(1024,1024),(255,255,255,0)); return im,ImageDraw.Draw(im)
def marca(d,y,t,x0=40,x1=984):
    for x in range(x0,x1,22): d.line([(x,y),(x+11,y)],fill=GUIA,width=3)
    d.text((x0,y-30),t,fill=GUIA,font=ImageFont.truetype(FB,24))
def busto(frente):
    im,d=base(); dx=0 if frente else -20
    d.polygon([(250,1024),(300,760),(420,690),(604,690),(724,760),(774,1024)],fill=CUER,outline=BORD)   # hombros y pecho
    d.rectangle([412,560,612,720],fill=CUER); d.line([(412,600),(412,700)],fill=BORD,width=3); d.line([(612,600),(612,700)],fill=BORD,width=3)
    d.ellipse([272,185,752,615],fill=CUER,outline=BORD,width=4)                                          # cabeza
    if frente: ojos=[(412,420,46,58),(612,420,46,58)]
    else: ojos=[(372,420,34,56),(552,420,50,58)]                                                         # 3/4 mirando a la izquierda: el ojo lejano es más angosto
    for (x,y,rx,ry) in ojos: d.ellipse([x-rx,y-ry,x+rx,y+ry],fill=(255,255,255),outline=BORD,width=4); d.ellipse([x-rx*.45+dx*.3,y-ry*.45,x+rx*.45+dx*.3,y+ry*.45],fill=(90,80,110))
    if not frente: d.polygon([(300,470),(262,500),(302,520)],fill=CUER,outline=BORD)                      # hociquito, para que se note hacia dónde mira
    marca(d,185,'coronilla'); marca(d,420,'línea de los ojos'); marca(d,640,'cuello'); marca(d,820,'pecho (hasta aquí cuelga un dije)')
    d.text((40,970),'de frente' if frente else '3/4, mirando a la izquierda',fill=GUIA,font=ImageFont.truetype(FB,30))
    return im
def pie():
    im,d=base()
    d.rounded_rectangle([402,120,622,860],radius=60,fill=CUER,outline=BORD,width=4)                       # pata
    d.rounded_rectangle([312,760,652,900],radius=70,fill=CUER,outline=BORD,width=4)                       # pie, apunta a la izquierda
    marca(d,900,'piso'); marca(d,520,'hasta aquí puede subir la caña de la bota')
    d.text((40,970),'pata vista en 3/4, apunta a la izquierda',fill=GUIA,font=ImageFont.truetype(FB,30))
    return im
MAN={'maniqui-busto-3-4.png':busto(False),'maniqui-busto-frente.png':busto(True),'maniqui-pata.png':pie()}
for n,im in MAN.items(): im.save(OUT+n)
# ---------- piezas de la tanda 1 ----------
ARO='El aro o la base se parte en dos: lo que queda por delante de la frente y las orejas va en «delante»; el tramo que rodea la nuca va en «detrás».'
ALA='La copa, el listón y la mitad del ala que queda hacia quien mira van en «delante»; la mitad trasera del ala va en «detrás», para que la cabeza quede metida en el sombrero.'
COR='El cordón o la cadena baja por delante de los hombros y el dije descansa sobre el pecho: todo eso va en «delante». El tramo que pasa por la nuca va en «detrás».'
P={
 'mago':('Sombrero de mago',ALA+' La punta puede caer hacia atrás.'),
 'flores':('Corona de flores',ARO),
 'o24_corona_de_dragon_ancestral':('Corona de dragón ancestral',ARO+' Los picos traseros se asoman detrás de la cabeza.'),
 'o24_corona_de_espinas_doradas':('Corona de espinas doradas',ARO),
 'o24_diadema_de_estrellas':('Diadema de estrellas','Va toda en «delante»: cruza la frente y termina detrás de las orejas. No necesita capa «detrás».'),
 'o24_corona_de_coral_abisal':('Corona de coral abisal',ARO),
 'o24_corona_real':('Corona real',ARO+' El terciopelo interior se ve en «detrás».'),
 'o24_peineta_floral':('Peineta floral','Va toda en «delante», prendida a un lado de la cabeza (el lado que da a quien mira). No necesita capa «detrás».'),
 'o24_sombrero_de_paja':('Sombrero de paja',ALA),
 'o24_corona_de_aurora_boreal':('Corona de aurora boreal',ARO),
 'o24_sombrero_de_copa_jardin_secret':('Sombrero de copa jardín secreto',ALA),
 'o24_gafas_del_visionario_astral':('Gafas del visionario astral','Los dos lentes sobre los ojos del maniquí, el puente y el tramo de correa hasta la sien van en «delante». La correa que da la vuelta por detrás de la cabeza va en «detrás».'),
 'o24_gafas_de_aviador':('Gafas de aviador','Los dos lentes sobre los ojos del maniquí, el puente y el tramo de correa hasta la sien van en «delante». La correa que da la vuelta por detrás de la cabeza va en «detrás».'),
 'o24_mascara_festiva':('Máscara festiva','El antifaz con sus plumas va en «delante», con los huecos justo sobre los ojos del maniquí. El listón que se ata atrás va en «detrás» (opcional).'),
 'o24_monoculo_de_cuarzo_rosa':('Monóculo de cuarzo rosa','El lente va sobre el ojo más cercano a quien mira (el derecho del maniquí en 3/4) y la cadenita cae hacia el cuello. Todo en «delante».'),
 'o24_amuleto_de_ojo_celestial':('Amuleto de ojo celestial',COR),'o24_talisman_del_sol_y_luna':('Talismán del sol y luna',COR),
 'o24_amuleto_del_corazon_sagrado':('Amuleto del corazón sagrado',COR),'o24_amuleto_de_concha':('Amuleto de concha',COR),
 'o24_silbato_de_madera':('Silbato de madera',COR),'o24_medallon_solar':('Medallón solar',COR),
 'o24_bufanda_de_nube_con_arcoiris':('Bufanda de nube con arcoíris','La vuelta delantera, el nudo y las dos puntas que cuelgan van en «delante». La vuelta que pasa por la nuca va en «detrás».'),
 'o24_collar_constelacion_de_la_espe':('Collar constelación',COR.replace('el dije descansa','las estrellas descansan')),
 'o24_botas_de_viajero':('Botas de viajero','Dos archivos: la bota izquierda y la bota derecha, cada una sola, con la suela sobre la línea del piso y la boca de la bota abierta (se ve el interior oscuro, para que la pata parezca entrar).'),
 'o24_botas_de_charco_saltarin':('Botas de charco saltarín','Dos archivos: la bota izquierda y la bota derecha, cada una sola, con la suela sobre la línea del piso y la boca de la bota abierta (se ve el interior oscuro, para que la pata parezca entrar).'),
}
SIN_T={'o24_diadema_de_estrellas','o24_peineta_floral','o24_monoculo_de_cuarzo_rosa'}
RAN={'cabeza':'Cabeza','cara':'Cara','cuello':'Cuello','pies':'Pies'}
filas=[]
for k,(nom,nota) in P.items():
    sl=N[k][0]; assert sl in RAN,(k,sl)
    if sl=='pies': arch=[k+'-izq.png',k+'-der.png']; opc=[]; man='maniqui-pata.png'
    else:
        arch=[k+'-d.png']+([] if k in SIN_T else [k+'-t.png']); opc=[k+'-frente-d.png']+([] if k in SIN_T else [k+'-frente-t.png']); man='maniqui-busto-3-4.png'
    filas.append(dict(id=k,nombre=nom,ranura=RAN[sl],maniqui=man,archivos=arch,opcionales=opc,nota=nota))
assert len(filas)==25 and Counter(f['ranura'] for f in filas)==Counter({'Cabeza':11,'Cuello':8,'Cara':4,'Pies':2})
with open(OUT+'Mitopia-atuendos-puestos-tanda-1.csv','w',newline='',encoding='utf-8-sig') as fh:
    w=csv.writer(fh); w.writerow(['n','id','nombre','ranura','maniqui','archivos a entregar','vista de frente (opcional)','que va en cada capa'])
    for i,f in enumerate(filas,1): w.writerow([i,f['id'],f['nombre'],f['ranura'],f['maniqui'],' + '.join(f['archivos']),' + '.join(f['opcionales']),f['nota']])
# tanda 2
esp=Counter(n.split()[0] for k,(sl,n) in N.items() if sl=='espalda')
T2=[('Mochila',esp['Mochila'],'Las correas sobre los hombros y el pecho van en «delante»; el cuerpo de la mochila va en «detrás», asomando por un costado.'),
    ('Capa',esp['Capa'],'El cuello de la capa y el broche van en «delante»; toda la tela que cae por la espalda va en «detrás».'),
    ('Caparazón, Concha y Peluche',esp['Caparazón']+esp['Concha']+esp['Peluche']+esp['Jetpack'],'Igual que las mochilas: correas en «delante» y la pieza en «detrás».')]
# ---------- PDF ----------
def uri(im,fmt='PNG'):
    b=io.BytesIO(); im.save(b,fmt); return 'data:image/%s;base64,'%fmt.lower()+base64.b64encode(b.getvalue()).decode()
def mini(k,t=300):
    im=Image.open(ART+k+'.webp').convert('RGBA'); im.thumbnail((t,t)); return uri(im)
def guia(n,t=420):
    im=MAN[n].copy(); bg=Image.new('RGBA',im.size,(255,255,255,255)); bg.alpha_composite(im); bg.thumbnail((t,t)); return uri(bg.convert('RGB'))
css='''@page{size:A4;margin:14mm 13mm}*{box-sizing:border-box}body{font:10.5pt/1.45 "DejaVu Sans",sans-serif;color:#2a1830;margin:0}
h1{font-size:23pt;margin:0 0 2mm;color:#5b3fa6}h2{font-size:14pt;margin:6mm 0 2mm;color:#5b3fa6;border-bottom:1.2pt solid #e4dbf7;padding-bottom:1mm}
p{margin:0 0 2.2mm}.sub{color:#6b5a86;font-size:11pt;margin-bottom:4mm}ul{margin:0 0 2mm 5mm;padding:0}li{margin-bottom:1.2mm}
code{font:9pt "DejaVu Sans Mono",monospace;background:#f3eefc;border-radius:1.2mm;padding:.3mm 1.2mm;color:#3d2a6b;white-space:nowrap}
.caja{background:#f8f5ff;border:1pt solid #e4dbf7;border-radius:3mm;padding:3.5mm 4mm;margin:0 0 3mm}
.guias{display:flex;gap:4mm}.guias figure{flex:1;margin:0;text-align:center}.guias img{width:100%;border:1pt solid #e4dbf7;border-radius:3mm;background:#fff}figcaption{font-size:9pt;color:#6b5a86;margin-top:1mm}
.ficha{display:flex;gap:5mm;border:1pt solid #e4dbf7;border-radius:3mm;padding:3.5mm;margin:0 0 3.2mm;break-inside:avoid;background:#fff}
.ficha .im{width:34mm;height:34mm;flex:none;display:flex;align-items:center;justify-content:center;background:#faf8ff;border-radius:2.5mm}.ficha .im img{max-width:31mm;max-height:31mm}
.ficha h3{margin:0 0 1mm;font-size:12pt}.ficha h3 small{font-weight:normal;color:#6b5a86;font-size:9pt}.eti{display:inline-block;background:#5b3fa6;color:#fff;border-radius:9mm;padding:.2mm 2.5mm;font-size:8.5pt;margin-right:1.5mm}
.arch{margin:1.2mm 0 0;font-size:9.5pt}.salto{break-before:page}table{border-collapse:collapse;width:100%}td,th{border-bottom:1pt solid #e4dbf7;padding:1.6mm 2mm;text-align:left;vertical-align:top}th{color:#5b3fa6}'''
h=['<!doctype html><meta charset="utf-8"><style>'+css+'</style>']
h.append('<h1>Atuendos ya puestos, por capas</h1><p class="sub">Fase 2 de los atuendos de Mitopía · Tanda 1: las 25 piezas de cabeza, cara, cuello y pies</p>')
h.append('<div class="caja"><p><b>Para qué.</b> Desde la versión 24.9 el juego acomoda cada pieza sobre la anatomía de cada Mitpet. Lo que falta es el dibujo: hoy las piezas son ilustraciones de catálogo, vistas de frente y enteras, así que no pueden rodear la cabeza ni el cuello. Con estas piezas dibujadas «ya puestas» y partidas en dos capas, el sombrero abraza la cabeza, la correa de las gafas pasa por detrás y la bufanda da la vuelta al cuello.</p></div>')
h.append('<h2>Cómo dibujar cada pieza</h2><ul>'
 '<li><b>Sobre el maniquí.</b> Abre el maniquí como capa de guía y dibuja la pieza puesta sobre él. No muevas ni cambies de tamaño el lienzo: el juego usa las marcas del maniquí (coronilla, ojos, cuello, pecho y piso) para acomodar la pieza en cada especie. El maniquí no se entrega.</li>'
 '<li><b>Dos capas por pieza.</b> <code>delante</code> es todo lo que queda frente al Mitpet. <code>detrás</code> es lo que pasa por detrás de su cabeza o de su cuello. El juego dibuja primero «detrás», luego al Mitpet y al final «delante».</li>'
 '<li><b>Vista.</b> En 3/4, mirando a la izquierda, igual que el maniquí. El juego la voltea sola para los Mitpets que miran a la derecha.</li>'
 '<li><b>Vista de frente (opcional).</b> Ocho Mitpets miran de frente (Aeris, Brotín, Croac, Flamas, Gordis, Mono, Pipín y Zen). Si quieres que ahí también se vea perfecto, dibuja la misma pieza sobre el maniquí de frente. Si no llega, uso la de 3/4.</li>'
 '<li><b>Formato.</b> PNG de 1024×1024 px con fondo transparente, una capa por archivo. Tu estilo de siempre: contorno morado oscuro, luz arriba a la izquierda, colores de caramelo. Sin sombra en el piso.</li>'
 '<li><b>Nombres de archivo.</b> Los de cada ficha, tal cual: <code>id-d.png</code> (delante), <code>id-t.png</code> (detrás), <code>id-frente-d.png</code> y <code>id-frente-t.png</code> (vista de frente), <code>id-izq.png</code> e <code>id-der.png</code> (botas).</li>'
 '<li><b>El dibujo de catálogo se queda.</b> La ilustración actual sigue usándose en las tiendas, la mochila y el Vestidor. Estas capas son solo para vestir al Mitpet.</li></ul>')
h.append('<h2 class="salto">Los maniquíes</h2><p>Van junto a este PDF como PNG de 1024×1024 px con fondo transparente, listos para usarse como capa de guía. Las líneas rosas son las marcas que usa el juego: dibuja el sombrero apoyado en la coronilla, los lentes sobre los ojos, el collar a la altura del cuello y la suela de la bota sobre el piso.</p><div class="guias">'+''.join('<figure><img src="%s"><figcaption><code>%s</code><br>%s</figcaption></figure>'%(guia(n),n,t) for n,t in [('maniqui-busto-3-4.png','Cabeza, cara y cuello'),('maniqui-busto-frente.png','Vista de frente (opcional)'),('maniqui-pata.png','Botas')])+'</div>')
orden=['Cabeza','Cara','Cuello','Pies']; n=0
for r in orden:
    fs=[f for f in filas if f['ranura']==r]
    h.append('<h2 class="salto">%s · %d pieza%s</h2>'%(r,len(fs),'s' if len(fs)>1 else ''))
    for f in fs:
        n+=1
        h.append('<div class="ficha"><div class="im"><img src="%s"></div><div><h3>%d. %s <small>así se ve hoy en el catálogo</small></h3><p><span class="eti">%s</span><code>%s</code></p><p>%s</p><p class="arch"><b>Entregar:</b> %s%s</p></div></div>'%(
          mini(f['id']),n,E(f['nombre']),f['ranura'],f['id'],E(f['nota']),' '.join('<code>%s</code>'%a for a in f['archivos']),(' &nbsp; <b>De frente, opcional:</b> '+' '.join('<code>%s</code>'%a for a in f['opcionales'])) if f['opcionales'] else ''))
tot=sum(len(f['archivos']) for f in filas); opc=sum(len(f['opcionales']) for f in filas)
h.append('<h2>Resumen de la tanda 1</h2><table><tr><th>Ranura</th><th>Piezas</th><th>Archivos</th><th>De frente (opcional)</th></tr>'+''.join('<tr><td>%s</td><td>%d</td><td>%d</td><td>%d</td></tr>'%(r,len([f for f in filas if f['ranura']==r]),sum(len(f['archivos']) for f in filas if f['ranura']==r),sum(len(f['opcionales']) for f in filas if f['ranura']==r)) for r in orden)+'<tr><th>Total</th><th>25</th><th>%d</th><th>%d</th></tr></table>'%(tot,opc))
h.append('<p style="margin-top:3mm">La lista completa con los nombres de archivo va en <code>Mitopia-atuendos-puestos-tanda-1.csv</code>.</p>')
h.append('<h2 class="salto">Lo que sigue: tanda 2, la espalda</h2><p>Son más piezas, así que conviene ver primero cómo queda la tanda 1 en el juego. La idea es la misma, sobre el maniquí de busto:</p><table><tr><th>Tipo</th><th>Piezas</th><th>Qué va en cada capa</th></tr>'+''.join('<tr><td>%s</td><td>%d</td><td>%s</td></tr>'%(a,b,E(c)) for a,b,c in T2)+'</table>')
h.append('<p style="margin-top:3mm">Las %d alas, los halos, los globos, los estandartes y los escudos ya se ven bien detrás del Mitpet y no necesitan redibujarse.</p>'%esp['Alas'])
open('/tmp/fichas2.html','w').write(''.join(h))
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome'); pg=await b.new_page()
        await pg.goto('file:///tmp/fichas2.html'); await pg.pdf(path=OUT+'Mitopia-atuendos-puestos-tanda-1.pdf',format='A4',print_background=True,prefer_css_page_size=True)
        await b.close()
asyncio.run(main())
print('ok',tot,opc,T2,os.path.getsize(OUT+'Mitopia-atuendos-puestos-tanda-1.pdf'))
