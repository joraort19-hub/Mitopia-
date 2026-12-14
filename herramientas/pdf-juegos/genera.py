# PDF: mecánicas de los juegos de Mitopía (sin el Gran Tablero). Uso: python3 genera.py
import asyncio, html, os
from playwright.async_api import async_playwright
W = '/root/w/web/mitopia-web'
OUT = '/mnt/project-files/mitopia-v23/Mitopia-mecanicas-de-los-juegos.pdf'
TOPE = 30000
def pts_tope(f): return -(-TOPE // f)

TIPOS = {
 'corredor': ('Corredor de tres carriles', 'Tu criatura avanza sola por una pista de tres carriles. Tocas la izquierda o la derecha de la pantalla (o deslizas, o usas ← →) para cambiar de carril, y el centro (↑ o espacio) para saltar. En los juegos de volar y nadar no se salta: hay tres alturas y se sube o se baja con arriba y abajo. Ganas puntos por la distancia recorrida (más velocidad = más puntos), por cada ficha que juntas (vienen en filas de 4) y por cada aro que cruzas (30 puntos). La velocidad sube poco a poco, aparecen más obstáculos y más juntos. Cada choque quita una vida y da 1.2 segundos de invencibilidad.'),
 'blancos': ('Toca a tiempo', 'Aparecen objetivos que duran poco tiempo en pantalla; hay que tocarlos antes de que se vayan. Cada acierto seguido suma una racha (+2 puntos por acierto, hasta +15) y cada 8 aciertos aparece el aviso «¡Racha!». Tocar el vacío corta la racha. Hay un objetivo especial dorado (8 % de las veces) que vale mucho más, y en algunos juegos hay objetivos prohibidos que restan puntos. Con el tiempo salen más seguido (de 1 por segundo hasta casi 3 por segundo) y duran menos (hasta 45 % menos).'),
 'atrapar': ('Atrapa y esquiva', 'Cosas caen del cielo y mueves a tu criatura a los lados con el dedo, el ratón o las flechas. Lo bueno suma 10 puntos más la racha (hasta +10); lo malo quita una vida. Si dejas caer algo bueno, la racha vuelve a cero. Con el tiempo todo cae más rápido, más seguido, y sube la proporción de cosas malas (de 18 % hasta 42 %).'),
 'memoria': ('Memorama', 'Hay 16 cartas (8 parejas). Al empezar se ven todas un instante (1.4 segundos) y luego se voltean. Tocas dos: si son iguales se quedan abiertas y ganas 100 puntos + 20 por cada pareja seguida; si no, se vuelven a voltear y la racha se pierde. Al completar el tablero ganas 8 puntos por cada segundo que sobró y el juego termina.'),
 'ritmo': ('Ritmo', 'Una canción llega por cuatro carriles de colores. Tocas el carril (o ← ↓ ↑ →) cuando la nota llega a su círculo. Si atinas dentro de 0.085 s es «perfecto» (30 puntos); dentro de 0.2 s es «bien» (15 puntos); además suma la racha (hasta +20). Fallar o dejar pasar una nota corta la racha. El juego termina cuando acaba la canción.'),
 'unico': ('Juego único', 'Mecánica propia, descrita en su ficha.'),
}

# id, tierra, tipo, duración, vidas, factor, objetivo, cómo se juega, puntos, peligros, dificultad
J = [
 ('vuelohada','Isla del Gran Árbol','corredor',70,3,13,'Volar entre las flores del Gran Árbol el mayor tiempo posible.','Corredor en el aire: tres carriles y tres alturas. Lados = cambiar de carril; arriba y abajo = subir o bajar.','Distancia + 10 por ficha + 30 por cada aro de luz.','Abejas y dientes de león. Tres choques terminan el vuelo.','La velocidad y los obstáculos aumentan con la distancia.'),
 ('memoplaza','Isla del Gran Árbol','memoria',75,None,9,'Encontrar las 8 parejas de criaturas de Mitopía.','Memorama con las ilustraciones de las especies de Mitopía (8 al azar cada partida).','100 + 20 por pareja seguida; bono de 8 por segundo sobrante.','Sin vidas: solo el reloj.','Las criaturas cambian en cada partida.'),
 ('rebotecoco','Isla del Gran Árbol','unico',60,3,12,'Que la pelota no toque el pasto.','Mueve a tu criatura debajo de la pelota (dedo, ratón o flechas) para rebotarla con la cabeza. La dirección del rebote depende de dónde pega.','10 por rebote + 1 por cada rebote seguido (hasta +10). Si la pelota toca una estrella: +30.','Si la pelota cae al pasto pierdes una vida y la racha vuelve a cero; sale otra pelota.','La pelota sube cada vez más alto y más rápido.'),
 ('trineo','Aldea Aurora','corredor',70,3,14,'Bajar la colina nevada sin chocar.','Corredor por tierra: lados = carril, centro = saltar.','Distancia + 10 por estrella.','Pinos y muñecos de nieve (hay que cambiar de carril), troncos y rocas (se saltan).','Más velocidad y obstáculos con la distancia.'),
 ('patinaje','Aldea Aurora','unico',60,3,12,'Juntar estrellas patinando sin caer en las grietas.','Patinaje con inercia en una laguna redonda: mantén el dedo donde quieres ir o usa las flechas. La criatura se desliza y frena poco a poco; en la orilla rebota.','15 por estrella (hay hasta 6 en el hielo; aparece una nueva cada 0.9 s).','Grietas que se abren y se cierran (duran de 7 a 11 s). Pisar una abierta quita una vida y te empuja al centro.','Cada vez hay más grietas y aparecen más seguido (cada 4 s al principio, cada 1.5 s al final).'),
 ('juguetes','Aldea Aurora','blancos',60,None,10,'Atinarle a los juguetes de la feria con bolas de nieve.','Toca los juguetes que salen de los estantes.','12 por juguete + racha; juguete especial 40.','Los regalos están prohibidos: pegarles resta 25 puntos (20 % de las apariciones).','Más rápido y con objetivos más breves.'),
 ('lava','Caldera de Engranes','corredor',70,3,14,'Correr por la Caldera sin quemarse.','Corredor por tierra: lados = carril, centro = saltar.','Distancia + 12 por ficha.','Charcos de lava y rocas (se saltan); chimeneas (hay que cambiar de carril).','Más velocidad y obstáculos con la distancia.'),
 ('vagoneta','Caldera de Engranes','corredor',70,3,14,'Recorrer las minas en vagoneta.','Corredor sobre rieles: lados = cambiar de riel, centro = saltar.','Distancia + 12 por cristal.','Vallas y rocas (se saltan) y carros parados en el riel (hay que cambiar de riel).','Más velocidad y obstáculos con la distancia.'),
 ('meteoritos','Caldera de Engranes','atrapar',60,3,12,'Atrapar los cristales de fuego que caen.','Mueve a tu criatura a los lados.','10 por cristal + racha; cristal dorado 40.','Meteoritos: cada uno quita una vida. Aquí la proporción de meteoritos puede llegar a 50 %.','Caen más rápido y más meteoritos.'),
 ('nado','Ciudad Coralina','corredor',70,3,13,'Nadar por el arrecife pasando por los aros de burbujas.','Corredor bajo el agua: tres carriles y tres profundidades. Lados = carril; arriba y abajo = subir o bajar.','Distancia + 10 por perla + 30 por aro de burbujas.','Medusas y erizos.','Más velocidad y obstáculos con la distancia.'),
 ('coro','Ciudad Coralina','unico',120,3,9,'Repetir la melodía de las caracolas, cada vez más larga.','Juego de memoria musical: cuatro caracolas cantan una secuencia; luego tocas las mismas en el mismo orden (o con las flechas). Cada ronda agrega una nota.','10 por nota correcta + 25 × número de ronda al completar la melodía.','Equivocarte quita una vida y la caracola vuelve a cantar la misma melodía.','Cada ronda la melodía es más larga y se canta más rápido.'),
 ('rebotelago','Ciudad Coralina','unico',60,None,11,'Lanzar conchas planas que reboten muchas veces sobre la laguna.','Una aguja sube y baja en la barra de fuerza; toca para lanzar.','Zona dorada (62 a 78 %): 6 a 8 rebotes. Justo al 70 %: 9 rebotes, «¡perfecto!» y +60. Fuera de lo dorado: de 1 a 6 rebotes. Cada rebote vale 15 + 3 por su número (el quinto vale más que el primero).','Sin vidas: solo el reloj.','La aguja se mueve 4 % más rápido con cada lanzamiento.'),
 ('calaveritas','Pueblo Cempasúchil','blancos',60,None,10,'Tocar las calaveritas de azúcar que se asoman por las macetas.','Toca rápido cada calaverita antes de que se esconda (duran 1.3 s al principio).','12 por calaverita + racha; calaverita especial 40.','Los gatitos están prohibidos: tocarlos resta 25 (20 % de las apariciones).','Salen más seguido y duran menos.'),
 ('fantasmas','Pueblo Cempasúchil','blancos',60,None,10,'Alumbrar a los fantasmitas para convertirlos en pétalos.','Toca a cada fantasmita con la linterna.','12 por fantasmita + racha; fantasma especial 40.','No hay objetivos prohibidos; el reto es la velocidad.','Salen más seguido y duran menos.'),
 ('espiritus','Pueblo Cempasúchil','unico',60,None,10,'Tocar solo los espíritus del color de la vela.','La vela del altar cambia de color (4 colores) cada 5 a 8 segundos; los espíritus suben flotando (4 de cada 10 son del color de la vela) y hay que tocar solo los del color encendido.','12 + racha (hasta +12) por espíritu correcto.','Tocar uno de otro color resta 15 y corta la racha.','Suben más espíritus cada vez (de uno cada 0.75 s hasta uno cada 0.3 s).'),
 ('guardianes','Isla Draco','unico',60,3,10,'Defender las antorchas del castillo.','Nubecitas traviesas avanzan hacia la muralla; tócalas para deshacerlas.','12 por nubecita; las doradas (8 %) valen 40.','Si una nubecita normal llega a la muralla apaga una antorcha y pierdes una vida (las doradas no hacen daño).','Llegan más seguido (de cada 1.3 s a cada 0.45 s) y después de 25 s a veces de dos en dos.'),
 ('ascenso','Isla Draco','unico',60,3,11,'Subir lo más alto posible por la torre del castillo.','Tu criatura rebota sola en cada plataforma; tú la mueves a los lados con el dedo o las flechas.','6 puntos por cada unidad de altura nueva + 25 por estrella.','Plataformas rosas (fijas), verdes (se mueven, desde la altura 15) y naranjas (se rompen, desde la altura 25). Caer fuera de la pantalla quita una vida y te devuelve a la plataforma más cercana.','Más plataformas móviles y frágiles mientras más subes.'),
 ('luciernagas','Isla Draco','blancos',60,None,10,'Atrapar las luciérnagas que revolotean de noche.','Toca cada luciérnaga mientras vuela.','10 por luciérnaga + racha; las doradas valen 40.','Las polillas restan 20 (15 % de las apariciones).','Salen más seguido y duran menos.'),
 ('petalos','Villa Dulce','atrapar',60,3,12,'Atrapar los dulces que llueven sobre Villa Dulce.','Mueve a tu criatura a los lados.','Caramelos 10, paletas 15, estrella dorada 40, más la racha.','Los chiles picosos quitan una vida.','Caen más rápido y más chiles.'),
 ('ritmo','Villa Dulce','ritmo',60,None,8,'Tocar los caramelos al ritmo de la música.','Ritmo de cuatro carriles a 116 pulsos por minuto.','Perfecto 30, bien 15, más la racha (hasta +20).','Sin vidas; fallar solo corta la racha.','La canción se genera en cada partida; después de los 20 s aparecen notas más seguidas (a medio pulso).'),
 ('torre','Villa Dulce','unico',90,None,10,'Apilar gelatinas lo más alto posible.','Cada gelatina se desliza de un lado a otro; toca para soltarla encima de la torre. Lo que sobresale se cae y la siguiente gelatina sale de ese tamaño.','10 + nivel por gelatina apilada; si atinas exacto (menos de 0.08 de diferencia) ganas además 20 + 5 por cada exacto seguido. Desde el tercer exacto seguido la gelatina vuelve a crecer un poco.','Si la sueltas completamente fuera de la torre, el juego termina.','Las piezas se hacen más pequeñas si no atinas.'),
 ('pelota','Ciudad de los Héroes','unico',60,None,10,'Meter goles al portero.','Toca dentro de la portería el lugar adonde quieres patear. El portero adivina el tiro con un poco de error.','30 + 6 por cada unidad de distancia al centro (las esquinas valen más). Pasar por un aro dorado: +50.','Si el portero llega, es «¡Atajada!» y no hay puntos.','Con cada gol el portero se equivoca menos (hasta 60 % menos error).'),
 ('saltos','Ciudad de los Héroes','unico',60,3,11,'Brincar de columna en columna sin caer.','Mantén presionado para cargar el salto y suelta para brincar a la siguiente columna; la distancia depende de cuánto cargaste.','20 por salto; 40 si caes en el centro de la columna («¡Al centro!»). Algunas columnas tienen una estrella: +25.','Quedarte corto o pasarte quita una vida y vuelves a la columna anterior.','Cada columna está a una distancia distinta (2.6 a 4.2) y tiene un tamaño distinto: hay que medir la carga.'),
 ('coco','Ciudad de los Héroes','ritmo',60,None,8,'Tocar los tambores del desfile al compás.','Ritmo de cuatro carriles a 108 pulsos por minuto, con sonido de tambor.','Perfecto 30, bien 15, más la racha (hasta +20).','Sin vidas; fallar solo corta la racha.','La canción se genera en cada partida; después de los 20 s aparecen notas más seguidas (a medio pulso).'),
 ('memorama','Oasis Espejismo','memoria',75,None,9,'Encontrar las 8 parejas de tesoros del oasis.','Memorama con dibujos del oasis: luna, palmera, vasija, camello, escarabajo, gema, sol y lámpara.','100 + 20 por pareja seguida; bono de 8 por segundo sobrante.','Sin vidas: solo el reloj.','Las cartas se barajan en cada partida.'),
 ('asteroides','Oasis Espejismo','blancos',60,None,10,'Tocar las estrellas fugaces antes de que se pierdan.','Las estrellas cruzan el cielo de un lado a otro; tócalas mientras pasan.','10 por estrella + racha; estrella dorada 45.','Los cometas rojos restan 25 (16 % de las apariciones).','Salen más seguido y cruzan más rápido.'),
 ('dunas','Oasis Espejismo','corredor',70,3,14,'Correr entre las dunas del oasis.','Corredor por tierra: lados = carril, centro = saltar.','Distancia + 10 por Mitopunto juntado.','Cactus y vasijas (se saltan); columnas (hay que esquivarlas).','Más velocidad y obstáculos con la distancia.'),
]
TITULOS = {}
import re
for jid, *_ in J:
    src = open(f'/root/w/mj/src/juegos/{jid}.js').read()
    TITULOS[jid] = re.search(r"titulo: '([^']+)'", src).group(1)

def ficha(j):
    jid, tierra, tipo, dur, vidas, fac, obj, como, pts, pel, dif = j
    t = TIPOS[tipo][0]
    chips = f'<span class="chip">{t}</span><span class="chip">{dur} s</span><span class="chip">{"3 vidas" if vidas else "sin vidas"}</span><span class="chip oro">×{fac} · tope con {pts_tope(fac):,} pts</span>'
    return f'''<section class="ficha"><div class="cab"><img src="file://{W}/img/juegos/{jid}-2x.webp"><div><small>{html.escape(tierra)}</small><h3>{html.escape(TITULOS[jid])}</h3>{chips}</div></div>
<dl><dt>Objetivo</dt><dd>{obj}</dd><dt>Cómo se juega</dt><dd>{como}</dd><dt>Puntos</dt><dd>{pts}</dd><dt>Peligros y final</dt><dd>{pel}</dd><dt>Se pone difícil</dt><dd>{dif}</dd></dl></section>'''

tierras = []
for j in J:
    if j[1] not in tierras: tierras.append(j[1])
cuerpo = ''
for ti in tierras:
    cuerpo += f'<h2 class="tierra">{ti}</h2>' + ''.join(ficha(j) for j in J if j[1] == ti)
tabla = ''.join(f'<tr><td>{TITULOS[j[0]]}</td><td>{j[1]}</td><td>{TIPOS[j[2]][0]}</td><td class="n">{j[3]} s</td><td class="n">{3 if j[4] else "—"}</td><td class="n">×{j[5]}</td><td class="n">{pts_tope(j[5]):,}</td></tr>' for j in J)
tipos = ''.join(f'<div class="tipo"><b>{v[0]}</b><p>{v[1]}</p></div>' for k, v in TIPOS.items() if k != 'unico')

HTML = f'''<!doctype html><html lang="es"><head><meta charset="utf-8"><style>
@font-face{{font-family:Fredoka;src:url(file://{W}/fuentes/fredoka-600.woff2);font-weight:600}}
@font-face{{font-family:Fredoka;src:url(file://{W}/fuentes/fredoka-700.woff2);font-weight:700}}
@font-face{{font-family:Fredoka;src:url(file://{W}/fuentes/fredoka-400.woff2);font-weight:400}}
@page{{size:A4;margin:14mm 13mm 16mm}}
body{{font:9.4pt/1.38 Fredoka,system-ui,sans-serif;color:#3b2a4a;margin:0}}
h1,h2,h3{{font-family:Fredoka;margin:0}}
.portada{{height:265mm;display:flex;flex-direction:column;justify-content:center;align-items:center;text-align:center;background:linear-gradient(160deg,#ffe3f1,#e6f0ff 55%,#fff6d6);border-radius:10mm;page-break-after:always;padding:0 14mm}}
.portada img.logo{{width:120mm}} .portada h1{{font-size:30pt;color:#8a2d8a;margin-top:6mm}} .portada p{{font-size:12pt;max-width:140mm}}
.mosaico{{display:grid;grid-template-columns:repeat(6,1fr);gap:2.4mm;width:160mm;margin-top:8mm}} .mosaico img{{width:100%;aspect-ratio:16/10;object-fit:cover;border-radius:2.5mm;border:.6mm solid #fff;box-shadow:0 1mm 2mm #0002}}
h2{{font-size:17pt;color:#8a2d8a;margin:0 0 3mm}} h2.tierra{{page-break-before:always;background:linear-gradient(90deg,#ffd6ec,#e3dcff);padding:2.5mm 5mm;border-radius:4mm;margin-bottom:4mm}}
.reglas{{}} .reglas li{{margin:1.3mm 0}}
.caja{{background:#fff7fb;border:.5mm solid #f3c6de;border-radius:4mm;padding:3mm 5mm;margin:3mm 0}}
.tipo{{background:#f5f2ff;border-radius:3mm;padding:2.5mm 4mm;margin:2.5mm 0}} .tipo b{{color:#5a3ec8;font-size:11pt}} .tipo p{{margin:1mm 0 0}}
table{{width:100%;border-collapse:collapse;font-size:9pt}} th{{background:#8a2d8a;color:#fff;text-align:left;padding:1.6mm 2mm}} td{{padding:1.3mm 2mm;border-bottom:.3mm solid #eedcf0}} tr:nth-child(even) td{{background:#fdf6fb}} td.n{{text-align:right;white-space:nowrap}}
.ficha{{break-inside:avoid;border:.6mm solid #ecd5f0;border-radius:5mm;padding:2.6mm 4mm;margin:0 0 3mm;background:#fff}}
.cab{{display:flex;gap:4mm;align-items:center}} .cab img{{width:40mm;aspect-ratio:16/10;object-fit:cover;border-radius:3mm}} .cab small{{color:#a0609a;font-weight:600}} .cab h3{{font-size:13.5pt;color:#3b2a4a;margin:.5mm 0 1.5mm}}
.chip{{display:inline-block;background:#eef4ff;color:#2f5aa8;border-radius:10mm;padding:.4mm 2.6mm;margin:0 1.2mm 1.2mm 0;font-size:8.6pt;font-weight:600}} .chip.oro{{background:#fff1c2;color:#8a5a00}}
dl{{display:grid;grid-template-columns:29mm 1fr;gap:.8mm 3mm;margin:2mm 0 0}} dt{{font-weight:700;color:#8a2d8a}} dd{{margin:0}}
.pie{{font-size:8.5pt;color:#8a7a95}}
</style></head><body>
<div class="portada"><img class="logo" src="file://{W}/img/pieles/principal-m1200.webp"><h1>Mecánicas de los juegos</h1><p>Los 27 juegos de las nueve tierras de Mitopía: cómo se juegan, cómo se ganan puntos, qué los vuelve difíciles y cuántos Mitopuntos pagan. El Gran Tablero de dados no se incluye.</p>
<div class="mosaico">{''.join(f'<img src="file://{W}/img/juegos/{j[0]}.webp">' for j in J[:18])}</div><p class="pie">Versión del portal v23.3 · diciembre de 2026</p></div>
<div class="reglas"><h2>Reglas que comparten todos los juegos</h2><ul>
<li><b>Dónde están.</b> Hay 3 juegos por tierra (27 en total). Se llega desde el Salón de juegos o desde el mapa de cada tierra. Se juegan en 3D en el navegador (WebGPU, o WebGL2 si no hay).</li>
<li><b>Quién juega.</b> Hace falta tener una criatura: la criatura activa es la que aparece dentro del juego.</li>
<li><b>Controles.</b> Todo se juega con un dedo en el teléfono, con el ratón o con el teclado (flechas, espacio). Al empezar sale una tarjeta con la ayuda y una cuenta regresiva.</li>
<li><b>Fin de la partida.</b> Termina cuando se acaba el tiempo, cuando pierdes las 3 vidas (en los juegos que tienen vidas) o cuando completas la meta (memoramas, canciones y torre).</li>
<li><b>De puntos a Mitopuntos.</b> Mitopuntos = puntos × el multiplicador del juego, redondeado a 50, con un tope de {TOPE:,} MP por partida. Ejemplo: 1,800 puntos en un juego ×12 pagan 21,600 MP.</li>
<li><b>Partidas con premio.</b> Cada juego paga en las primeras 3 partidas del día; después puedes seguir jugando por diversión y por tu récord.</li>
<li><b>Poción de la fortuna.</b> Durante 10 minutos, los juegos pagan el doble de Mitopuntos.</li>
<li><b>Récords.</b> Se guarda tu mejor puntuación en cada juego («¡Nuevo récord personal!») y, con la cuenta en línea, el Salón de la fama muestra los récords de todo Mitopía. Cada partida con premio también da experiencia a tu cuenta.</li>
</ul>
<h2>Los cinco tipos de juego</h2>{tipos}
<div class="caja"><b>Juegos únicos.</b> Pelota de la aldea, Patinaje en la laguna, Coro de caracolas, Conchas saltarinas, Espíritus de colores, Guardianes del castillo, Torre del castillo, Torre de gelatina, Gol de héroe y Saltos de héroe tienen una mecánica propia, explicada en su ficha.</div></div>
<h2>Resumen</h2><table><tr><th>Juego</th><th>Tierra</th><th>Tipo</th><th>Tiempo</th><th>Vidas</th><th>Mult.</th><th>Pts para el tope</th></tr>{tabla}</table>
<p class="pie">«Pts para el tope»: puntos con los que una partida ya paga los {TOPE:,} MP máximos.</p>
{cuerpo}
<h2 class="tierra">Además: las ruedas de la suerte</h2>
<div class="caja"><p>Hay tres ruedas y cada una tiene sus propias vueltas: <b>3 vueltas gratis al día en cada rueda</b>, o sea 9 en total. La rueda gira y se detiene en el premio que te tocó.</p><ul><li>Rueda del Gran Árbol (dibujo Fantasía), en la Isla del Gran Árbol.</li><li>Rueda de la Torre Dona (dibujo Dulce), en Villa Dulce.</li><li>Rueda del Carrito de la suerte (dibujo Neón), en Aldea Aurora.</li></ul>
<p>Las tres usan la misma tabla de premios; cada vuelta da además un poco de experiencia:</p>
<table><tr><th>Premio</th><th>Probabilidad</th></tr><tr><td>5,000 MP</td><td class="n">22 %</td></tr><tr><td>10,000 MP</td><td class="n">18 %</td></tr><tr><td>Algo de comer (valor hasta 4,500 MP)</td><td class="n">18 %</td></tr><tr><td>¡Nada!</td><td class="n">14 %</td></tr><tr><td>25,000 MP</td><td class="n">10 %</td></tr><tr><td>Un pincel (valor hasta 40,000 MP)</td><td class="n">10 %</td></tr><tr><td>50,000 MP</td><td class="n">6 %</td></tr><tr><td>Premio mayor: 100,000 MP</td><td class="n">2 %</td></tr></table>
<p class="pie">En promedio, una vuelta paga unos 10,400 MP más las comidas y pinceles. La ruleta que aparece dentro del Gran Tablero es parte de ese juego y no cuenta como rueda diaria.</p></div>
</body></html>'''
os.makedirs(os.path.dirname(OUT), exist_ok=True)
open('/root/w/pdfj/juegos.html', 'w').write(HTML)
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--allow-file-access-from-files'])
        pg = await b.new_page()
        await pg.goto('file:///root/w/pdfj/juegos.html'); await pg.wait_for_timeout(1500)
        await pg.pdf(path=OUT, format='A4', print_background=True, display_header_footer=True, header_template='<span></span>', footer_template='<div style="font:8px sans-serif;color:#9a8aa5;width:100%;text-align:center">Mitopía · Mecánicas de los juegos · <span class="pageNumber"></span> de <span class="totalPages"></span></div>', margin={'top': '14mm', 'bottom': '16mm', 'left': '13mm', 'right': '13mm'})
asyncio.run(main())
print(OUT)
