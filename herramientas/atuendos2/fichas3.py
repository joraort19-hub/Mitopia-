# Paquete 2 de atuendos «ya puestos»: lo que falta de la tanda 1 (Mago delante, 8 de cuello, 2 pares de botas)
# y la tanda 2 completa (196 piezas de espalda), en un solo PDF con maniquíes, reglas y fichas.
# Uso: python3 fichas3.py  → /mnt/project-files/mitopia-v24/fichas-arte/atuendos-paquete-2/
import asyncio,json,csv,html,os,re,base64,io
from collections import Counter,OrderedDict
from PIL import Image,ImageDraw,ImageFont
from playwright.async_api import async_playwright
OUT='/mnt/project-files/mitopia-v24/fichas-arte/atuendos-paquete-2/'; os.makedirs(OUT,exist_ok=True)
ART='/root/w/web/mitopia-web/img/objetos/arte/'; ORIG='/root/w/atu2/orig/'
N=json.load(open('/root/w/atu2/accN.json')); E=html.escape
FB='/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
GUIA=(214,60,160); CUER=(232,226,240); BORD=(150,140,170); ROJO=(230,70,90)

# ---------- maniquíes ----------
def base():
    im=Image.new('RGBA',(1024,1024),(255,255,255,0)); return im,ImageDraw.Draw(im)
def marca(d,y,t,x0=40,x1=984,c=GUIA):
    for x in range(x0,x1,22): d.line([(x,y),(x+11,y)],fill=c,width=3)
    d.text((x0,y-30),t,fill=c,font=ImageFont.truetype(FB,24))
def vmarca(d,x,t,y0=140,y1=930):
    for y in range(y0,y1,22): d.line([(x,y),(x,y+11)],fill=GUIA,width=3)
    d.text((x+8,y0),t,fill=GUIA,font=ImageFont.truetype(FB,22))
def ojo(d,x,y,rx,ry,dx=0):
    d.ellipse([x-rx,y-ry,x+rx,y+ry],fill=(255,255,255),outline=BORD,width=4); d.ellipse([x-rx*.45+dx,y-ry*.45,x+rx*.45+dx,y+ry*.45],fill=(90,80,110))
def busto(frente):
    """el mismo maniquí de la tanda 1 (no cambia nada de lugar) con una línea nueva: el tope de los ojos"""
    im,d=base(); dx=0 if frente else -6
    d.polygon([(250,1024),(300,760),(420,690),(604,690),(724,760),(774,1024)],fill=CUER,outline=BORD)
    d.rectangle([412,560,612,720],fill=CUER); d.line([(412,600),(412,700)],fill=BORD,width=3); d.line([(612,600),(612,700)],fill=BORD,width=3)
    d.ellipse([272,185,752,615],fill=CUER,outline=BORD,width=4)
    for o in ([(412,420,46,58),(612,420,46,58)] if frente else [(372,420,34,56),(552,420,50,58)]): ojo(d,*o,dx)
    if not frente: d.polygon([(300,470),(262,500),(302,520)],fill=CUER,outline=BORD)
    marca(d,185,'coronilla'); marca(d,362,'tope de los ojos: un sombrero no baja de aquí',c=ROJO); marca(d,420,'línea de los ojos'); marca(d,640,'cuello'); marca(d,820,'pecho (hasta aquí cuelga un dije)')
    d.text((40,970),'de frente' if frente else '3/4, mirando a la izquierda',fill=GUIA,font=ImageFont.truetype(FB,30))
    return im
def pata():
    im,d=base()
    d.rounded_rectangle([402,120,622,860],radius=60,fill=CUER,outline=BORD,width=4)
    d.rounded_rectangle([312,760,652,900],radius=70,fill=CUER,outline=BORD,width=4)
    marca(d,900,'piso'); marca(d,520,'hasta aquí puede subir la caña de la bota')
    d.text((40,970),'pata vista en 3/4, apunta a la izquierda',fill=GUIA,font=ImageFont.truetype(FB,30))
    return im
def cuerpo():
    """Mitpet de pie, 3/4 mirando a la izquierda: la espalda queda a la derecha"""
    im,d=base()
    d.rounded_rectangle([395,700,475,925],radius=36,fill=CUER,outline=BORD,width=4)      # pata lejana
    d.ellipse([360,420,700,790],fill=CUER,outline=BORD,width=4)                           # cuerpo
    d.rounded_rectangle([470,700,560,935],radius=40,fill=CUER,outline=BORD,width=4)      # pata cercana
    d.ellipse([440,905,600,955],fill=CUER,outline=BORD,width=4)
    d.ellipse([300,140,620,440],fill=CUER,outline=BORD,width=4)                           # cabeza
    ojo(d,380,300,22,34,-4); ojo(d,488,300,32,36,-4); d.polygon([(306,330),(278,350),(308,362)],fill=CUER,outline=BORD)
    d.rounded_rectangle([350,500,420,680],radius=32,fill=CUER,outline=BORD,width=4)      # brazo cercano (por delante)
    marca(d,470,'hombros: aquí pasan las correas y el broche de la capa'); marca(d,600,'centro de la espalda: aquí va el cuerpo de la mochila')
    marca(d,760,'cadera'); marca(d,950,'piso: hasta aquí puede llegar una capa larga'); vmarca(d,690,'espalda')
    d.text((40,985),'de pie, 3/4 mirando a la izquierda',fill=GUIA,font=ImageFont.truetype(FB,30))
    return im
def lomo():
    """Mitpet en cuatro patas, 3/4 mirando a la izquierda (Brinco, Burbu, Celeste, Draco, Jabato, Keta, Peco, Pintas, Rino)"""
    im,d=base()
    for x in (360,700): d.rounded_rectangle([x+40,640,x+110,880],radius=32,fill=CUER,outline=BORD,width=4)   # patas lejanas
    d.ellipse([300,430,860,720],fill=CUER,outline=BORD,width=4)                                               # cuerpo
    for x in (330,660): d.rounded_rectangle([x,650,x+90,900],radius=40,fill=CUER,outline=BORD,width=4)      # patas cercanas
    d.ellipse([120,240,420,520],fill=CUER,outline=BORD,width=4); ojo(d,210,370,20,32,-4); ojo(d,312,370,30,34,-4)
    d.polygon([(126,400),(96,420),(128,432)],fill=CUER,outline=BORD)
    marca(d,450,'lomo: aquí se apoya la mochila o el manto'); marca(d,720,'panza: el manto llega hasta aquí'); marca(d,900,'piso')
    vmarca(d,440,'cruz (broche)'); vmarca(d,780,'grupa')
    d.text((40,965),'cuatro patas, 3/4 mirando a la izquierda',fill=GUIA,font=ImageFont.truetype(FB,30))
    return im
MAN=OrderedDict([('maniqui-busto-3-4.png',busto(False)),('maniqui-busto-frente.png',busto(True)),('maniqui-pata.png',pata()),
                 ('maniqui-cuerpo-3-4.png',cuerpo()),('maniqui-lomo-3-4.png',lomo())])
for n,im in MAN.items(): im.save(OUT+n)

# ---------- parte 1: lo que falta de la tanda 1 ----------
COR='El cordón o la cadena baja por delante de los hombros y el dije descansa sobre el pecho: todo eso va en «delante». El tramo que pasa por la nuca va en «detrás».'
BOTA='Dos archivos: la bota izquierda y la bota derecha, cada una sola, con la suela sobre la línea del piso y la boca de la bota abierta (que se vea el interior oscuro, para que la pata parezca entrar).'
P1=[('mago','Sombrero de mago','Cabeza','Ya llegó la parte de atrás del ala (morada). Falta «delante»: la copa, el listón y la mitad del ala que da hacia quien mira, dibujados sobre el mismo maniquí para que encajen con la parte de atrás que ya mandaste. La punta puede caer hacia atrás.',['mago-d.png'],['mago-frente-d.png + mago-frente-t.png'])]
for k,nom,nota in [('o24_amuleto_de_ojo_celestial','Amuleto de ojo celestial',COR),('o24_talisman_del_sol_y_luna','Talismán del sol y luna',COR),
    ('o24_amuleto_del_corazon_sagrado','Amuleto del corazón sagrado',COR),('o24_amuleto_de_concha','Amuleto de concha',COR),
    ('o24_silbato_de_madera','Silbato de madera',COR),('o24_medallon_solar','Medallón solar',COR),
    ('o24_bufanda_de_nube_con_arcoiris','Bufanda de nube con arcoíris','La vuelta delantera, el nudo y las dos puntas que cuelgan van en «delante». La vuelta que pasa por la nuca va en «detrás».'),
    ('o24_collar_constelacion_de_la_espe','Collar constelación',COR.replace('el dije descansa','las estrellas descansan'))]:
    P1.append((k,nom,'Cuello',nota,[k+'-d.png',k+'-t.png'],[k+'-frente-d.png + '+k+'-frente-t.png']))
for k,nom in [('o24_botas_de_viajero','Botas de viajero'),('o24_botas_de_charco_saltarin','Botas de charco saltarín')]:
    P1.append((k,nom,'Pies',BOTA,[k+'-izq.png',k+'-der.png'],[]))
for p in P1: assert N[p[0]][1].split()[0]==p[1].split()[0] or p[0]=='o24_collar_constelacion_de_la_espe',p

# ---------- parte 2: tanda 2 (espalda) ----------
TIPOS=OrderedDict([
 ('Capa',dict(nom='Capas',lomo='recomendada',regla='El cuello de la capa y el broche, sobre los hombros, van en «delante». Toda la tela que cae por la espalda va en «detrás» y puede bajar hasta la línea del piso. Que la tela asome un poco por el lado de la espalda (a la derecha del maniquí), con su forro visible, para que se lea como capa y no como mancha.',
   lomo_regla='En cuatro patas la capa se vuelve manto: el broche va en la cruz y la tela cubre el lomo y cae por los costados hasta la línea de la panza.')),
 ('Mochila',dict(nom='Mochilas',lomo='opcional',regla='Las correas que pasan por los hombros y bajan por el pecho van en «delante». El cuerpo de la mochila va en «detrás», centrado en la línea del centro de la espalda y asomando por el lado de la espalda. El adorno (la fresa, la estrella…) va en la cara de la mochila que da hacia quien mira.',
   lomo_regla='En cuatro patas la mochila va sobre el lomo como alforja: el cuerpo encima, entre la cruz y la grupa, y la correa en «delante» rodeando la panza.')),
 ('Caparazón',dict(nom='Caparazones',lomo='opcional',regla='El caparazón entero va en «detrás», pegado a la espalda. En «delante» solo lo que se ve por encima del hombro o las correas, si las tiene; si no tiene nada por delante, entrega solo «detrás».',
   lomo_regla='En cuatro patas el caparazón cubre el lomo como una tortuga, de la cruz a la grupa.')),
 ('Concha',dict(nom='Conchas de caracol',lomo='opcional',regla='La espiral va en «detrás», sobre la espalda, con la boca de la concha hacia abajo. «Delante» solo si tiene correas o algo que pase por el pecho.',
   lomo_regla='En cuatro patas la concha va sobre el lomo, como un caracol.')),
 ('Peluche',dict(nom='Peluches de espalda',lomo='opcional',regla='Igual que una mochila: los bracitos del peluche (o las correas) que abrazan los hombros van en «delante»; el cuerpo del peluche va en «detrás», asomando la carita por encima del hombro.',
   lomo_regla='En cuatro patas el peluche va acostado sobre el lomo, abrazándolo.')),
 ('Otros',dict(nom='Otras piezas que se cargan en la espalda',lomo='opcional',regla='Correa o arnés en «delante», cruzando el pecho en diagonal; el objeto (jetpack, aljaba, funda, porta-pergaminos) en «detrás», en diagonal sobre la espalda, con el mango o la boca asomando por encima del hombro.',
   lomo_regla='En cuatro patas el objeto va atado sobre el lomo, a lo largo.')),
])
def tipo(n):
    t=n.split()[0]
    return t if t in TIPOS else 'Otros'
FAM=[r'^Capa de ondas',r'^Concha de caracol',r'^Capa de aurora',r'^Caparazón de hada',r'^Mochila cohete',r'^Mochila con alitas',r'^Mochila de conejito',r'^Mochila de nube']
def familia(n):
    for f in FAM:
        if re.match(f,n): return re.match(f,n).group(0)
    return re.sub(r' color .+$','',n)
T2=[(k,n) for k,(s,n) in N.items() if s=='espalda' and n.split()[0] in ('Mochila','Capa','Caparazón','Concha','Peluche','Jetpack','Aljaba','Porta-pergaminos','Funda','Arco')]
assert len(T2)==196,len(T2)
G=OrderedDict((t,OrderedDict()) for t in TIPOS)
for k,n in sorted(T2,key=lambda x:(familia(x[1]),x[1])): G[tipo(n)].setdefault(familia(n),[]).append((k,n))
cnt={t:sum(len(v) for v in G[t].values()) for t in G}; fams={t:len(G[t]) for t in G}
print(cnt,fams,sum(fams.values()))
def arch2(k,t):
    a=([k+'-t.png'] if t in ('Caparazón','Concha') else [k+'-d.png',k+'-t.png'])
    o=([k+'-d.png (si tiene correas)'] if t in ('Caparazón','Concha') else [])+[k+'-lomo-d.png + '+k+'-lomo-t.png']
    return a,o

# ---------- CSV ----------
with open(OUT+'Mitopia-paquete-2-lista.csv','w',newline='',encoding='utf-8-sig') as fh:
    w=csv.writer(fh); w.writerow(['n','parte','ranura o tipo','familia','id','nombre','archivos a entregar','opcionales','maniquí'])
    i=0
    for k,nom,ran,nota,a,o in P1:
        i+=1; w.writerow([i,'Falta de la tanda 1',ran,'',k,nom,' + '.join(a),' / '.join(o),'maniqui-pata.png' if ran=='Pies' else 'maniqui-busto-3-4.png'])
    for t,fs in G.items():
        for f,its in fs.items():
            for k,n in its:
                i+=1; a,o=arch2(k,t); w.writerow([i,'Tanda 2',TIPOS[t]['nom'],f,k,n,' + '.join(a),' / '.join(o),'maniqui-cuerpo-3-4.png (y maniqui-lomo-3-4.png)'])
TOT=i

# ---------- PDF ----------
def uri(im,fmt='PNG',q=None):
    b=io.BytesIO(); im.save(b,fmt,**({'quality':q} if q else {})); return 'data:image/%s;base64,'%fmt.lower()+base64.b64encode(b.getvalue()).decode()
def mini(k,t=220):
    im=Image.open(ART+k+'.webp').convert('RGBA'); im.thumbnail((t,t)); return uri(im,'WEBP',82)
def guia(n,t=440):
    im=MAN[n].copy(); bg=Image.new('RGBA',im.size,(255,255,255,255)); bg.alpha_composite(im); bg.thumbnail((t,t)); return uri(bg.convert('RGB'),'JPEG',88)
def recibido():
    im=Image.open(ORIG+'eeda8b7189499933.png').convert('RGBA'); bg=Image.new('RGBA',im.size,(255,255,255,255))
    m=MAN['maniqui-busto-3-4.png'].resize(im.size); bg.alpha_composite(m); bg.alpha_composite(im); bg.thumbnail((300,300)); return uri(bg.convert('RGB'),'JPEG',85)
css='''@page{size:A4;margin:13mm 12mm}*{box-sizing:border-box}body{font:10.2pt/1.45 "DejaVu Sans",sans-serif;color:#2a1830;margin:0}
h1{font-size:24pt;margin:0 0 2mm;color:#5b3fa6}h2{font-size:14pt;margin:5mm 0 2mm;color:#5b3fa6;border-bottom:1.2pt solid #e4dbf7;padding-bottom:1mm}
h3.fam{font-size:10.5pt;margin:3.5mm 0 1.6mm;color:#3d2a6b}h3.fam small{font-weight:normal;color:#8a6aa8}
p{margin:0 0 2.2mm}.sub{color:#6b5a86;font-size:11pt;margin-bottom:4mm}ul,ol{margin:0 0 2mm 5mm;padding:0}li{margin-bottom:1.2mm}
code{font:8.6pt "DejaVu Sans Mono",monospace;background:#f3eefc;border-radius:1.2mm;padding:.2mm 1.1mm;color:#3d2a6b;word-break:break-all}
.caja{background:#f8f5ff;border:1pt solid #e4dbf7;border-radius:3mm;padding:3.5mm 4mm;margin:0 0 3mm}.rosa{background:#fff3f7;border-color:#f6cfe0}
.guias{display:flex;flex-wrap:wrap;gap:4mm}.guias figure{width:calc(33.3% - 3mm);margin:0;text-align:center}.guias.dos figure{width:calc(50% - 2mm)}.guias img{width:100%;border:1pt solid #e4dbf7;border-radius:3mm;background:#fff}figcaption{font-size:8.8pt;color:#6b5a86;margin-top:1mm}
.ficha{display:flex;gap:5mm;border:1pt solid #e4dbf7;border-radius:3mm;padding:3.2mm;margin:0 0 3mm;break-inside:avoid;background:#fff}
.ficha .im{width:32mm;height:32mm;flex:none;display:flex;align-items:center;justify-content:center;background:#faf8ff;border-radius:2.5mm}.ficha .im img{max-width:29mm;max-height:29mm}
.ficha h4{margin:0 0 1mm;font-size:11.5pt}.ficha h4 small{font-weight:normal;color:#6b5a86;font-size:8.8pt}
.eti{display:inline-block;background:#5b3fa6;color:#fff;border-radius:9mm;padding:.2mm 2.5mm;font-size:8.3pt;margin-right:1.5mm}.eti.ok{background:#2f9e6e}
.arch{margin:1.2mm 0 0;font-size:9.2pt}.salto{break-before:page}table{border-collapse:collapse;width:100%}td,th{border-bottom:1pt solid #e4dbf7;padding:1.5mm 2mm;text-align:left;vertical-align:top}th{color:#5b3fa6}
.famb{break-inside:avoid}h3.fam{break-after:avoid}.rej{display:grid;grid-template-columns:repeat(3,1fr);gap:2.4mm;margin-bottom:1mm}
.t{border:1pt solid #e4dbf7;border-radius:2.5mm;padding:2mm;break-inside:avoid;background:#fff;display:flex;gap:2.5mm;align-items:center}
.t .im{width:19mm;height:19mm;flex:none;display:flex;align-items:center;justify-content:center;background:#faf8ff;border-radius:2mm}.t img{max-width:18mm;max-height:18mm}
.t b{display:block;font-size:8.6pt;line-height:1.25}.t span{display:block;font-size:7.4pt;color:#6b5a86;margin-top:.6mm;word-break:break-all}.t i{font-style:normal;color:#b03a7a}
.lado{display:flex;gap:5mm;align-items:flex-start}.lado>div{flex:1}.lado img{width:62mm;border:1pt solid #e4dbf7;border-radius:3mm}'''
h=['<!doctype html><meta charset="utf-8"><style>'+css+'</style>']
nfam=sum(fams.values())
h.append('<h1>Paquete de ilustración 2</h1><p class="sub">Atuendos de Mitopía «ya puestos», por capas · Lo que falta de la tanda 1 y la tanda 2 completa (la espalda)</p>')
h.append('<div class="caja"><p><b>Qué hay en este paquete.</b></p><ul>'
 '<li><b>Parte 1 · Lo que falta de la tanda 1</b> (11 piezas): el frente del Sombrero de mago, las 8 piezas de cuello y los 2 pares de botas.</li>'
 '<li><b>Parte 2 · Tanda 2, la espalda</b> (196 piezas): %d capas, %d mochilas, %d caparazones, %d conchas de caracol, %d peluches de espalda y %d piezas más que se cargan en la espalda (jetpack, aljaba, fundas con espada, arco y carcaj, porta-pergaminos).</li>'
 '<li><b>Buena noticia:</b> muchas piezas son la misma mochila o capa en otro color o material. Las 196 se agrupan en <b>%d diseños</b>: dibuja la base una vez y saca las variantes recoloreando.</li></ul></div>'%(cnt['Capa'],cnt['Mochila'],cnt['Caparazón'],cnt['Concha'],cnt['Peluche'],cnt['Otros'],nfam))
h.append('<h2>Resumen</h2><table><tr><th>Parte</th><th>Grupo</th><th>Piezas</th><th>Diseños base</th><th>Maniquí</th></tr>'
 '<tr><td>1</td><td>Sombrero de mago (solo «delante»)</td><td>1</td><td>1</td><td>busto 3/4</td></tr><tr><td>1</td><td>Cuello</td><td>8</td><td>8</td><td>busto 3/4</td></tr><tr><td>1</td><td>Botas</td><td>2</td><td>2</td><td>pata</td></tr>'
 +''.join('<tr><td>2</td><td>%s</td><td>%d</td><td>%d</td><td>cuerpo 3/4 (y lomo, %s)</td></tr>'%(TIPOS[t]['nom'],cnt[t],fams[t],TIPOS[t]['lomo']) for t in TIPOS)
 +'<tr><th></th><th>Total</th><th>%d</th><th>%d</th><th></th></tr></table>'%(TOT,nfam+11))
h.append('<p style="margin-top:2.5mm">La lista completa con cada nombre de archivo va en <code>Mitopia-paquete-2-lista.csv</code>, junto a este PDF, con los 5 maniquíes en PNG.</p>')
h.append('<h2 class="salto">Lo que aprendimos de la tanda 1</h2><div class="caja rosa"><ul>'
 '<li><b>Quedó muy bien:</b> cada capa en su propio archivo, sobre el maniquí, sin mover el lienzo. El juego la acomodó sola en las 37 especies. Sigue igual.</li>'
 '<li><b>Los nombres de archivo.</b> Llegaron con el nombre que pone Gemini y tuve que reconocer cada pieza a ojo. Antes de mandarlos, renómbralos como dice cada ficha (<code>id-d.png</code>, <code>id-t.png</code>…). Si no puedes renombrar, mándalos en una carpeta o ZIP por pieza con el nombre de la pieza.</li>'
 '<li><b>Los ojos.</b> Varios sombreros bajaban hasta media altura del ojo. El juego ya los sube solo, pero queda mejor desde el dibujo: en el maniquí de busto hay una línea roja nueva, <b>tope de los ojos</b>. La parte «delante» de un sombrero o corona no baja de esa línea. Las gafas, la máscara y el monóculo sí van sobre los ojos.</li>'
 '<li><b>Tamaño del lienzo.</b> Mandaste PNG de 2048×2048 y funcionan perfecto. Sirve 1024 o 2048, siempre cuadrado y con el maniquí ocupando todo el lienzo.</li>'
 '<li><b>Un dibujo por archivo.</b> Llegó un ala morada sola, sin nombre. Era la parte de atrás del mago y ya la usé. Si una pieza no está completa, dímelo en el mensaje.</li></ul></div>')
h.append('<h2>Cómo dibujar cada pieza</h2><ul>'
 '<li><b>Sobre el maniquí.</b> Ábrelo como capa de guía y dibuja la pieza puesta encima. No muevas ni cambies el tamaño del lienzo: el juego usa las marcas rosas para acomodarla en cada especie. El maniquí no se entrega.</li>'
 '<li><b>Dos capas por pieza.</b> <code>delante</code> es lo que queda frente al Mitpet. <code>detrás</code> es lo que pasa por detrás de su cabeza, su cuello o su espalda. El juego dibuja primero «detrás», luego al Mitpet y al final «delante».</li>'
 '<li><b>Vista.</b> 3/4 mirando a la izquierda, como los maniquíes. El juego la voltea sola para los Mitpets que miran a la derecha.</li>'
 '<li><b>Formato y estilo.</b> PNG con fondo transparente, una capa por archivo. Tu estilo de siempre: contorno morado oscuro, luz arriba a la izquierda, colores de caramelo, sin sombra en el piso.</li>'
 '<li><b>Familias de color.</b> Cuando una ficha dice «misma base», el dibujo es idéntico y solo cambia el color o el material del nombre. Dibuja la base, guarda una copia por color y renombra cada una con su id.</li>'
 '<li><b>El dibujo de catálogo se queda.</b> La ilustración actual sigue en las tiendas, la mochila y el Vestidor. Estas capas son solo para vestir al Mitpet.</li></ul>')
h.append('<h2 class="salto">Los maniquíes</h2><p>Van junto a este PDF como PNG de 1024×1024 px con fondo transparente. El de busto y el de pata son los mismos de la tanda 1 (no cambia nada de lugar); el de busto solo suma la línea roja del tope de los ojos. Los de cuerpo y lomo son nuevos, para la espalda.</p><div class="guias">'
 +''.join('<figure><img src="%s"><figcaption><code>%s</code><br>%s</figcaption></figure>'%(guia(n),n,t) for n,t in [('maniqui-busto-3-4.png','Cabeza, cara y cuello (parte 1)'),('maniqui-busto-frente.png','Vista de frente, opcional'),('maniqui-pata.png','Botas (parte 1)')])+'</div>'
 '<div class="guias dos" style="margin-top:4mm">'+''.join('<figure><img src="%s"><figcaption><code>%s</code><br>%s</figcaption></figure>'%(guia(n),n,t) for n,t in [('maniqui-cuerpo-3-4.png','Espalda, Mitpets de pie (tanda 2, obligatorio)'),('maniqui-lomo-3-4.png','Espalda en cuatro patas (tanda 2, opcional o recomendado)')])+'</div>')
# parte 1
h.append('<h2 class="salto">Parte 1 · Lo que falta de la tanda 1 (11 piezas)</h2>')
n=0
for k,nom,ran,nota,a,o in P1:
    n+=1
    if k=='mago':
        h.append('<div class="ficha"><div class="im"><img src="%s"></div><div><h4>%d. %s <small>así se ve hoy en el catálogo</small></h4><p><span class="eti">%s</span><span class="eti ok">«detrás» ya llegó</span><code>%s</code></p><div class="lado"><div><p>%s</p><p class="arch"><b>Entregar:</b> %s &nbsp; <b>De frente, opcional:</b> %s</p></div><img src="%s"></div></div></div>'%(
            mini(k),n,E(nom),ran,k,E(nota),' '.join('<code>%s</code>'%x for x in a),' '.join('<code>%s</code>'%x for x in o),recibido()))
        continue
    h.append('<div class="ficha"><div class="im"><img src="%s"></div><div><h4>%d. %s <small>así se ve hoy en el catálogo</small></h4><p><span class="eti">%s</span><code>%s</code></p><p>%s</p><p class="arch"><b>Entregar:</b> %s%s</p></div></div>'%(
        mini(k),n,E(nom),ran,k,E(nota),' '.join('<code>%s</code>'%x for x in a),(' &nbsp; <b>De frente, opcional:</b> '+' '.join('<code>%s</code>'%x for x in o)) if o else ''))
# parte 2
h.append('<h2 class="salto">Parte 2 · Tanda 2, la espalda (196 piezas)</h2><div class="caja"><p><b>Por qué hace falta.</b> Hoy las mochilas y capas son el dibujo de catálogo pegado detrás del Mitpet: no se ven las correas sobre los hombros ni la capa sale del cuello. Con dos capas, las correas y el broche quedan encima del Mitpet y la mochila o la tela detrás, como ya pasa con los sombreros.</p>'
 '<p><b>Dos maniquíes.</b> Dibuja cada pieza sobre el maniquí <b>de pie</b> (obligatorio). Nueve Mitpets andan en cuatro patas: Brinco, Burbu, Celeste, Draco, Jabato, Keta, Peco, Pintas y Rino. Para ellos puedes dibujar además la versión <b>de lomo</b>. En las capas la recomiendo, porque una capa colgada no se ve bien sobre un lomo. En lo demás es opcional: si no llega, uso la de pie.</p>'
 '<p><b>Las 101 alas, los halos, los globos, los estandartes y los escudos no se redibujan:</b> ya se ven bien detrás del Mitpet.</p></div>')
h.append('<h3 class="fam" style="margin-top:2mm">Qué va en cada capa, por tipo</h3><table><tr><th>Tipo</th><th>De pie (cuerpo 3/4)</th><th>En cuatro patas (lomo)</th></tr>'+''.join('<tr><td><b>%s</b><br><small>%d piezas · %s</small></td><td>%s</td><td>%s</td></tr>'%(TIPOS[t]['nom'],cnt[t],'lomo '+TIPOS[t]['lomo'],E(TIPOS[t]['regla']),E(TIPOS[t]['lomo_regla'])) for t in TIPOS)+'</table>')
h.append('<p style="margin-top:2.5mm"><b>Archivos por pieza:</b> <code>id-d.png</code> + <code>id-t.png</code> sobre el maniquí de pie (caparazones y conchas: solo <code>id-t.png</code>, más <code>id-d.png</code> si tienen correas). Versión de lomo: <code>id-lomo-d.png</code> + <code>id-lomo-t.png</code>.</p>')
for t,fs in G.items():
    h.append('<h2 class="salto">%s · %d piezas en %d diseño%s</h2><p>%s</p>'%(TIPOS[t]['nom'],cnt[t],fams[t],'s' if fams[t]>1 else '',E(TIPOS[t]['regla'])))
    tar=lambda k,nn:'<div class="t"><div class="im"><img src="%s"></div><div><b>%s</b><span>%s</span><span><i>%s</i></span></div></div>'%(mini(k,160),E(nn),k,' + '.join(x.replace(k,'id') for x in arch2(k,t)[0]))
    for f,its in fs.items():
        if len(its)>1: h.append('<div class="famb"><h3 class="fam">%s <small>· misma base, %d variantes: dibuja una y recolorea</small></h3><div class="rej">'%(E(f),len(its))+''.join(tar(k,nn) for k,nn in its)+'</div></div>')
    solos=[x for its in fs.values() if len(its)==1 for x in its]
    if solos: h.append('<h3 class="fam">%s</h3><div class="rej">'%('Diseños únicos' if len(solos)<cnt[t] else 'Piezas')+''.join(tar(k,nn) for k,nn in solos)+'</div>')
h.append('<h2 class="salto">Cómo me lo entregas</h2><ol>'
 '<li><b>Primero la parte 1</b> (11 piezas). Con eso cierro la tanda 1 y la publico.</li>'
 '<li><b>Luego la tanda 2 por grupos</b>, en el orden que quieras: capas, mochilas, caparazones y conchas, peluches y el resto. Cada grupo que llegue lo integro, lo pruebo en las 37 especies y te mando capturas de antes y ahora.</li>'
 '<li><b>Nombres:</b> como en cada ficha. Si mandas muchas a la vez, un ZIP por grupo ayuda.</li>'
 '<li><b>Dudas de una pieza:</b> si no sabes qué va en «delante» o «detrás», dibuja todo en «detrás» y avísame. Se ve como hoy, sin romper nada.</li></ol>'
 '<p style="margin-top:4mm;color:#6b5a86">Mitopía · Paquete de ilustración 2 · %d piezas · 20 de diciembre de 2026</p>'%TOT)
open('/tmp/fichas3.html','w').write(''.join(x for x in h if x))
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome'); pg=await b.new_page()
        await pg.goto('file:///tmp/fichas3.html'); await pg.pdf(path=OUT+'Mitopia-paquete-ilustracion-2.pdf',format='A4',print_background=True,prefer_css_page_size=True)
        await b.close()
asyncio.run(main())
print('ok',TOT,os.path.getsize(OUT+'Mitopia-paquete-ilustracion-2.pdf'))
