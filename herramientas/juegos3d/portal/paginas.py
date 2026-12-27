#!/usr/bin/env python3
"""Páginas de los 27 juegos 3D + Gran Tablero, salón de juegos, juegos en cada ciudad, MDAT.juegos y textos."""
import pathlib, re, json, html, glob
W = pathlib.Path('/root/w/web/mitopia-web'); BAK = pathlib.Path('/root/w/mj/bak')
TIERRAS = [('isla', 'Centro de Mitopía', 'isla.html'), ('aurora', 'Aldea Aurora', 'ciudad-aurora.html'), ('caldera', 'Caldera de Engranes', 'ciudad-caldera.html'),
           ('coralina', 'Ciudad Coralina', 'ciudad-coralina.html'), ('cempasuchil', 'Pueblo Cempasúchil', 'ciudad-cempasuchil.html'), ('draco', 'Isla Draco', 'ciudad-draco.html'),
           ('dulce', 'Villa Dulce', 'ciudad-dulce.html'), ('heroes', 'Ciudad de los Héroes', 'ciudad-heroes.html'), ('oasis', 'Oasis Espejismo', 'ciudad-oasis.html')]
TN = {t[0]: t[1] for t in TIERRAS}; TP = {t[0]: t[2] for t in TIERRAS}
CORR = 'Flechas ← → para cambiar de carril, ↑ o la barra espaciadora para saltar y ↓ para agacharte. En el celular toca los lados para cambiar de carril y el centro para saltar, o desliza el dedo.'
AIRE = 'Flechas ← → para cambiar de carril y ↑ ↓ para subir o bajar. En el celular toca los lados para cambiar de carril, o desliza el dedo hacia arriba y abajo.'
MOV = 'Muévete con las flechas ← → o toca la pantalla del lado al que quieras ir.'
TAP = 'Toca la pantalla del juego (o haz clic) justo sobre cada uno.'
RIT = 'Usa las flechas ← ↓ ↑ → o toca el carril de cada círculo cuando el %s llegue a él.'
J = [  # id, tierra, nombre, segundos, controles
 ('vuelohada', 'isla', 'Vuelo de hadas', 70, AIRE), ('memoplaza', 'isla', 'Memorama de la plaza', 75, 'Toca o haz clic en dos cartas para voltearlas.'), ('rebotecoco', 'isla', 'Pelota de la aldea', 60, MOV),
 ('trineo', 'aurora', 'Trineo veloz', 70, CORR), ('patinaje', 'aurora', 'Patinaje en la laguna', 60, 'Usa las flechas para patinar hacia cualquier lado. En el celular mantén el dedo hacia donde quieras ir.'), ('juguetes', 'aurora', 'Bolas de nieve', 60, TAP),
 ('lava', 'caldera', 'Carrera de lava', 70, CORR), ('vagoneta', 'caldera', 'Vagoneta de engranes', 70, CORR), ('meteoritos', 'caldera', 'Lluvia de meteoritos', 60, MOV),
 ('nado', 'coralina', 'Nado entre corales', 70, AIRE), ('coro', 'coralina', 'Coro de caracolas', 120, 'Toca las caracolas en orden, o usa las flechas: ← la rosa, ↑ la amarilla, ↓ la verde y → la morada.'), ('rebotelago', 'coralina', 'Conchas saltarinas', 60, 'Toca la pantalla o pulsa la barra espaciadora para detener la barra de fuerza.'),
 ('calaveritas', 'cempasuchil', 'Calaveritas traviesas', 60, TAP), ('fantasmas', 'cempasuchil', 'Linterna valiente', 60, TAP), ('espiritus', 'cempasuchil', 'Espíritus de colores', 60, TAP),
 ('guardianes', 'draco', 'Guardianes del castillo', 60, TAP), ('ascenso', 'draco', 'Torre del castillo', 60, MOV), ('luciernagas', 'draco', 'Luciérnagas del castillo', 60, TAP),
 ('petalos', 'dulce', 'Lluvia de dulces', 60, MOV), ('ritmo', 'dulce', 'Ritmo de caramelo', 60, RIT % 'dulce'), ('torre', 'dulce', 'Torre de gelatina', 90, 'Toca la pantalla o pulsa la barra espaciadora para soltar cada gelatina.'),
 ('pelota', 'heroes', 'Gol de héroe', 60, 'Toca o haz clic dentro de la portería, justo donde quieras patear.'), ('saltos', 'heroes', 'Saltos de héroe', 60, 'Mantén presionado (con el dedo, el ratón o la barra espaciadora) y suelta para saltar.'), ('coco', 'heroes', 'Ritmo de tambores', 60, RIT % 'tambor'),
 ('memorama', 'oasis', 'Memorama del oasis', 75, 'Toca o haz clic en dos cartas para voltearlas.'), ('asteroides', 'oasis', 'Estrellas fugaces', 60, TAP), ('dunas', 'oasis', 'Carrera de dunas', 70, CORR),
]
AYUDA = {}
for f in glob.glob('/root/w/mj/src/juegos/*.js'):
    m = re.search(r"ayuda: '([^']*)'", open(f).read()); AYUDA[pathlib.Path(f).stem] = m.group(1)
TAB = ('tablero', 'isla', 'El Gran Tablero', 0, 'En tu turno toca «¡Tirar el dado!» o pulsa la barra espaciadora. Las fichas avanzan solas.')
esc = html.escape

def tema(tierra):
    s = (W / TP[tierra]).read_text()
    body = re.search(r'<body class="([^"]*)"[^>]*?(?: data-clima="([^"]*)")?>', s)
    return {'clase': body.group(1), 'clima': body.group(2), 'css': re.search(r'id="css-tema" href="([^"]+)"', s).group(1), 'style': re.search(r'<style>(.*?)</style>', s, re.S).group(1)}

# ---------------------------------------------------------------- MDAT.juegos
dat = sorted(W.glob('datos.*.js'))[0]; d = dat.read_text()
nuevo = {j[0]: [j[2], j[1]] for j in J}; nuevo['tablero'] = ['El Gran Tablero', 'isla']
i = d.index('"juegos":{'); k = d.index('}', i) + 1
d = d[:i] + '"juegos":' + json.dumps(nuevo, ensure_ascii=False, separators=(',', ':')) + ',"tierras":' + json.dumps(TN, ensure_ascii=False, separators=(',', ':')) + d[k:]
dat.write_text(d)

# ---------------------------------------------------------------- páginas de juego
plantilla = (W / 'juego-trineo.html').read_text() if not (BAK / 'juego-trineo.html').exists() else (BAK / 'juego-trineo.html').read_text()
if not (BAK / 'juego-trineo.html').exists(): (BAK / 'juego-trineo.html').write_text(plantilla)
def pagina(jid, tierra, nombre, seg, ctrl):
    t = tema(tierra); s = plantilla
    desc = 'El juego principal de Mitopía: dados por las 9 tierras' if jid == 'tablero' else 'Juego de ' + TN[tierra]
    s = s.replace('<title>Trineo veloz · Mitopía</title>', '<title>' + esc(nombre) + ' · Mitopía</title>')
    s = s.replace('content="Juego de Cumbres Nevadas"', 'content="' + esc(desc) + '"').replace('content="Trineo veloz · Mitopía"', 'content="' + esc(nombre) + ' · Mitopía"')
    s = re.sub(r'<style>.*?</style>', lambda m: '<style>' + t['style'] + '</style>', s, count=1, flags=re.S)
    s = s.replace('href="t-r-nieve.1da161ca.css"', 'href="' + t['css'] + '"')
    s = s.replace('<body class="tema-r-nieve tema-emb-copo" data-pagina="juego" data-id="trineo" data-clima="nieve">', '<body class="' + t['clase'] + '" data-pagina="juego" data-id="' + jid + '"' + (' data-clima="' + t['clima'] + '"' if t['clima'] else '') + '>')
    s = s.replace('<span aria-current="page">Trineo veloz</span>', '<span aria-current="page">' + esc(nombre) + '</span>')
    s = s.replace('<h1>Trineo veloz</h1><p>Juego de Cumbres Nevadas</p>', '<h1>' + esc(nombre) + '</h1><p>' + ('★ Juego principal · <a href="' + TP[tierra] + '">' + esc(TN[tierra]) + '</a>' if jid == 'tablero' else 'Juego 3D de <a href="' + TP[tierra] + '">' + esc(TN[tierra]) + '</a>') + '</p>')
    s = s.replace('<a href="records.html">Salón de la fama</a><a href="diarias.html">Diarias</a></nav>', '<a href="records.html">Salón de la fama</a><a href="' + TP[tierra] + '">' + esc(TN[tierra]) + '</a></nav>', 1)
    s = s.replace('src="img/juegos/trineo.webp" width="320" height="240" alt="Vista del juego Trineo veloz"', 'src="img/juegos/' + jid + '.webp" srcset="img/juegos/' + jid + '.webp 320w, img/juegos/' + jid + '-2x.webp 640w" sizes="320px" width="320" height="240" alt="Vista del juego ' + esc(nombre) + '"')
    s = s.replace('<span>MitoPlayer</span><span>50 segundos</span>', '<span>Mito3D</span><span>' + ('partida de unos 5 minutos' if jid == 'tablero' else str(seg) + ' segundos') + '</span>')
    if jid == 'tablero':
        como = ('<p>Recorre las 9 tierras de Mitopía tirando el dado contra 3 criaturas. Cada casilla trae una sorpresa: bolsas de Mitopuntos, regalos de comida, objetos de rareza al azar, ruletas, duelos de dados, tormentas, atajos y resbalones.</p>'
                '<p>Al llegar a la META, el <b>Cofre del Gran Árbol</b> se abre y te da <b>10,000, 20,000, 50,000, 80,000 o 100,000 Mitopuntos</b>, más lo que juntaste en tu bolsa (hasta 30,000). Llegar primero da más probabilidad de los premios grandes.</p>'
                '<p class="nota">' + esc(ctrl) + ' El cofre con premio se abre una vez al día; después puedes seguir jugando de práctica. Ilustración del tablero: JROV.</p>')
    else:
        como = '<p>' + esc(AYUDA[jid]) + '</p><p class="nota">' + esc(ctrl) + '</p>'
    s = re.sub(r'<h2>Cómo se juega</h2><div class="in">.*?</div></div>', lambda m: '<h2>Cómo se juega</h2><div class="in">' + como + '</div></div>', s, count=1, flags=re.S)
    if jid == 'tablero':
        s = s.replace('<h2>Tus premios</h2>', '<h2>Cofre del día</h2>').replace('<th>Hoy</th>', '<th>Premio de hoy</th>')
        obj = sorted(W.glob('datos-obj.*.js'))[0].name
        s = s.replace('<script src="portal.js"></script>', '<script src="' + obj + '"></script>\n<script src="portal.js"></script>')
    (W / ('juego-' + jid + '.html')).write_text(s)
for j in J + [TAB]: pagina(*j)

# ---------------------------------------------------------------- tarjetas
def tarjeta(jid, nombre, sub, premio=True):
    return ('<a class="tarjeta maquina" href="juego-' + jid + '.html"><i class="ic ic-j' + jid + ' picto" aria-hidden="true"></i><div class="marco-obj" style="width:100%;height:auto;aspect-ratio:4/3"><img src="img/juegos/' + jid + '.webp" srcset="img/juegos/' + jid + '.webp 320w, img/juegos/' + jid + '-2x.webp 640w" sizes="(max-width:520px) 45vw, 220px" alt="" width="320" height="240" loading="lazy" style="max-width:100%;height:auto;max-height:none"></div><b>' + esc(nombre) + '</b><small>' + esc(sub) + '</small>'
            + ('<small class="premio-juego" data-j="' + jid + '">&nbsp;</small>' if premio else '<small class="premio-juego">★ 1 cofre al día</small>') + '</a>')
DEST = ('<div class="caja destacado-tablero"><h2>★ El Gran Tablero de Mitopía</h2><div class="in" style="display:flex;gap:14px;flex-wrap:wrap;align-items:center">'
        '<a href="juego-tablero.html" style="flex:0 1 320px"><img src="img/juegos/tablero.webp" srcset="img/juegos/tablero.webp 320w, img/juegos/tablero-2x.webp 640w" sizes="320px" width="320" height="240" alt="El Gran Tablero de Mitopía" style="max-width:100%;height:auto;border-radius:10px;border:3px solid var(--borde,#7a4fd8)"></a>'
        '<div style="flex:1 1 220px"><p><b>¡El juego principal!</b> Tira el dado y recorre las 9 tierras contra 3 criaturas. Al final, el Cofre del Gran Árbol da de <b>10,000 a 100,000 Mitopuntos</b>.</p><p><a class="btn verde-b" href="juego-tablero.html">🎲 Jugar al Gran Tablero</a></p></div></div></div>')

# salón de juegos
jh = (BAK / 'juegos.html').read_text() if (BAK / 'juegos.html').exists() else (W / 'juegos.html').read_text()
if not (BAK / 'juegos.html').exists(): (BAK / 'juegos.html').write_text(jh)
jh = jh.replace('<p>25 juegos · 3 partidas con premio en cada uno al día</p>', '<p>27 juegos en 3D · 3 partidas con premio en cada uno al día · y el Gran Tablero</p>').replace('25 juegos · 3 partidas con premio en cada uno al día', '27 juegos en 3D y el Gran Tablero de dados')
i = jh.index('<div class="tarjetas">'); k = jh.index('</main>')
sec = DEST
for tid, tnom, tpag in TIERRAS:
    sec += '<div class="caja"><h2><a href="' + tpag + '">' + esc(tnom) + '</a></h2><div class="in"><div class="tarjetas">' + ''.join(tarjeta(j[0], j[2], tnom) for j in J if j[1] == tid) + '</div></div></div>'
jh = jh[:i] + sec + '\n' + jh[k:]
jh = jh.replace('<style>', '<style>.caja>h2 a{color:inherit!important;text-decoration:none}.caja>h2 a:hover,.caja>h2 a:focus{text-decoration:underline}', 1)
(W / 'juegos.html').write_text(jh)

# ciudades: zonas con los juegos de su tierra + caja «Juegos de …»
REMAP = {
 'aurora': {'juego-vagoneta.html': ('juegos.html', 'salón de juegos'), 'juego-juguetes.html': ('juego-juguetes.html', 'Bolas de nieve'), 'juego-patinaje.html': ('juego-patinaje.html', 'Patinaje en la laguna')},
 'caldera': {'juego-vagoneta.html': ('juego-vagoneta.html', 'Vagoneta de engranes')},
 'cempasuchil': {'juego-coco.html': ('juegos.html', 'salón de juegos'), 'juego-espiritus.html': ('juego-espiritus.html', 'Espíritus de colores')},
 'coralina': {'juego-rebotelago.html': ('juego-rebotelago.html', 'Conchas saltarinas'), 'juego-nado.html': ('juego-nado.html', 'Nado entre corales')},
 'draco': {'juego-guardianes.html': ('juego-guardianes.html', 'Guardianes del castillo'), 'juego-ritmo.html': ('juego-luciernagas.html', 'Luciérnagas del castillo'), 'juego-juguetes.html': ('juego-ascenso.html', 'Torre del castillo')},
 'heroes': {'juego-coro.html': ('juego-coco.html', 'Ritmo de tambores'), 'juego-pelota.html': ('juego-pelota.html', 'Gol de héroe')},
 'oasis': {'juego-asteroides.html': ('juego-asteroides.html', 'Estrellas fugaces'), 'juego-memorama.html': ('juego-memorama.html', 'Memorama del oasis'), 'juego-guardianes.html': ('juego-dunas.html', 'Carrera de dunas'), 'juego-rebotecoco.html': ('juegos.html', 'salón de juegos')},
}
for tid, tnom, tpag in TIERRAS:
    b = BAK / tpag
    if not b.exists(): b.write_text((W / tpag).read_text())
    s = b.read_text()
    for old, (new, lab) in REMAP.get(tid, {}).items():
        def area(m):
            a = m.group(0).replace('href="' + old + '"', 'href="' + new + '"')
            return re.sub(r'(alt|title)="([^"·]*?)(?: · [^"]*)?"', lambda n: n.group(1) + '="' + (n.group(2).strip() + ' · ' + lab if '·' in m.group(0) else lab) + '"', a)
        s = re.sub(r'<area[^>]*href="' + re.escape(old) + r'"[^>]*>', area, s)
        s = re.sub(r'<a href="' + re.escape(old) + r'">([^<]*?)(?: <small>\([^)]*\)</small>)?</a>', lambda m: '<a href="' + new + '">' + m.group(1) + ' <small>(' + lab + ')</small></a>', s)
    cards = ''.join(tarjeta(j[0], j[2], 'Juego 3D') for j in J if j[1] == tid)
    if tid == 'isla': cards = tarjeta('tablero', 'El Gran Tablero', '★ Juego principal', False) + cards
    caja = '<div class="caja juegos-tierra"><h2>Juegos de ' + esc(tnom) + '</h2><div class="in"><div class="tarjetas">' + cards + '</div><p class="nota">Cada juego da premio en 3 partidas al día. <a href="juegos.html">Ver los 27 juegos »</a></p></div></div>'
    i = s.index('</main>'); s = s[:i] + caja + '\n' + s[i:]
    (W / tpag).write_text(s)

# textos generales
for f in ['index.html', 'noticias.html', 'ayuda.html', 'guia.html', 'acerca.html']:
    p = W / f
    if not p.exists(): continue
    b = BAK / f
    if not b.exists(): b.write_text(p.read_text())
    s = b.read_text().replace('25 juegos', '27 juegos').replace('75 partidas', '81 partidas')
    p.write_text(s)
# noticia
p = W / 'noticias.html'; s = p.read_text()
if 'id="n22-3"' not in s:
    art = ('<article class="noticia tema-juegos" id="n22-3"><div class="noticia-cab"><span class="mo" style="--hoja:url(img/criaturas/m-pelusi.webp);--k:0;width:56px" role="img" aria-label="Pelusi"></span><div><h3>¡Mitopuntos, 27 juegos en 3D y el Gran Tablero!</h3><small>Publicado por <b>Chispas</b> el <time data-fecha="2026-12-13">2026-12-13</time> a las 18:00 HM</small></div><button class="meg" data-post="n22-3" aria-label="Me gusta"><i class="ic ic-corazon" aria-hidden="true"></i><span>0</span></button></div>'
           '<div class="noticia-cuerpo"><div class="verde"><b>¡Novedad!</b> Las monedas ahora se llaman <b>Mitopuntos</b>. Tu saldo, los precios y los premios se multiplicaron por 100, así que nadie perdió nada.</div>'
           '<p>Cada una de las 9 tierras tiene ahora <b>3 juegos en 3D</b>, hechos con gráficos de nueva generación (WebGPU, y WebGL2 en los equipos que no lo tienen). Entre ellos se estrenan la <a href="juego-torre.html">Torre de gelatina</a> en Villa Dulce y la <a href="juego-dunas.html">Carrera de dunas</a> en el Oasis Espejismo. Encuéntralos todos en el <a href="juegos.html">Salón de juegos</a>.</p>'
           '<p>Y llega el juego principal: <a href="juego-tablero.html"><b>El Gran Tablero de Mitopía</b></a>, ilustrado por JROV. Tira el dado por las 9 tierras contra 3 criaturas. El Cofre del Gran Árbol te espera en la META con 10,000, 20,000, 50,000, 80,000 o 100,000 Mitopuntos.</p></div></article>')
    i = s.index('<article class="noticia'); s = s[:i] + art + s[i:]; p.write_text(s)
print('listo')
