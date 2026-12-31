"""Los dibujos que visten el mundo: partículas y nubes de los mapas, cielos, sorpresas, puestos, fiestas y pantallas.

 1. Los de ``datos/dibujos.json``: cada uno, recortado y al tamaño en que se ve (al doble, para pantallas finas).
 2. La puerta del adviento, cerrada (la de JROV) y abierta (la misma, con la hoja girada y la luz adentro).
 3. El papel de carta de un Mitpet juguetón, enderezado para escribir encima.
 4. Los marcos del Modo foto, con su ventana abierta para que la foto se vea detrás.
 5. La piñata suelta (``pinata.py``); su patio lo hace ``completa/patio.py``.
 6. El barandal del Mirador, sencillo y de dos tramos (``barandal.py``).
 7. El farolito de tu rama (``farolito.py``).
 8. Los estudios del Modo foto, armados de frente con las paredes y los pisos que JROV pintó (``estudios.py``).
"""
import json
import os
from concurrent.futures import ProcessPoolExecutor

from PIL import Image, ImageChops, ImageDraw

from comun import imagenes, parches
from comun.sitio import Sitio

from cambios import barandal, dato, estudios, farolito, pinata, recurso
from cambios.planos import endereza, inclina, solo_la_figura

CALIDAD = 86
FOTOS = ('.jpeg', '.jpg')      # lo que no es PNG lleva su extensión en datos/dibujos.json

# Los marcos del Modo foto: la parte del dibujo que se usa, en %, y cuánto mide. Su ventana está en el portal.
MARCOS_DE_FOTO = 'herramientas/portal/src/datos/marcos-de-foto.json'
DEL_MARCO, LADO_DEL_MARCO = (10, 90), 900

# La puerta del adviento, en % del dibujo.
LADO_DE_LA_PUERTA = 300
HOJA = {'izquierda': 35.6, 'derecha': 67.4, 'arriba': 28.2, 'arco': 47, 'abajo_izquierda': 84, 'abajo_derecha': 80.6}
HOJA_ABIERTA = [(35.6, 28.2), (43.5, 34), (43.5, 79), (35.6, 84)]
LUZ = ((255, 252, 226), (255, 214, 96), (226, 128, 28))     # de adentro hacia afuera

# El papel de carta: sus cuatro esquinas (la de arriba a la derecha está doblada: es donde estaría).
PAPEL = [(32.5, 13.6), (80.4, 22.6), (62, 86), (12.2, 74)]
ANCHO_DEL_PAPEL, ALTO_DEL_PAPEL = 720, 900


# Los estilos de lo que antes se dibujaba con bordes y degradados.
JUBILADOS_DEL_PORTAL = ('.nube238{', '.p238.hoja{', '.p238.copo{', '.p238.chispa{', '.p238.burbuja{', '.p238.petalo{', '.p238.brillo{',
                        '.p238.confeti{', '.p238.grano{', '.farolito{', '.farolito.fijo{', '.liston{', '.liston.l1{', '.liston.ok{', '.liston.fijo{',
                        '.mapa .huevo{', '@media (max-width:600px){.vitrina-s{', '.adviento', 'html.noche .adviento')
JUBILADOS_DE_EXTRAS = ('.casita .adviento', '.vitrina-s')
# El dibujo del puesto, en el botón que lleva a él: página, dirección, dibujo y su alto (todos miden 190 de ancho).
PUESTOS = (('isla.html', 'puesto.html?en=puesto-isla', 'isla', 195), ('ciudad-oasis.html', 'puesto.html?en=oasis-bazar-del-oasis', 'oasis', 170),
           ('ciudad-dulce.html', 'puesto.html?en=puesto-dulce', 'dulce', 166), ('ciudad-aurora.html', 'puesto.html?en=puesto-aurora', 'aurora', 173),
           ('ciudad-coralina.html', 'puesto.html?en=puesto-coralina', 'coralina', 166), ('ciudad-draco.html', 'puesto.html?en=puesto-draco', 'draco', 179),
           ('ciudad-heroes.html', 'puesto.html?en=puesto-heroes', 'heroes', 164),
           ('ciudad-caldera.html', 'puesto.html?en=caldera-taller-del-hojalatero', 'caldera', 173),
           ('ciudad-cempasuchil.html', 'puesto.html?en=cempasuchil-tianguis-de-la-ofrenda', 'cempasuchil', 181))

# La página perdida, con el dibujo nuevo: lo que decía de él y lo que dice ahora.
PERDIDA = ('<img class="te-dibujo" src="img/estados/perdida.webp" width="320" height="240" alt="Un Mitpet con un farol mira un poste lleno de flechas que apuntan a todos lados">',
           '<img class="te-dibujo" src="img/estados/perdida.webp" width="320" height="240" alt="Una brújula despistada se rasca la cabeza entre pedazos de mapa que vuelan">')


def configura(argumentos) -> None:
    argumentos.add_argument('--solo', nargs='+', metavar='<destino>',
                            help='solo los de datos/dibujos.json y los estudios enteros que empiecen así, p. ej. img/mirador/ (por omisión, todo el paso)')


def _abre(carpeta_arte: str, archivo: str) -> Image.Image:
    return imagenes.abre(os.path.join(carpeta_arte, archivo if os.path.splitext(archivo)[1] in FOTOS else archivo + '.png'), 'RGBA')


def en_su_lienzo(dibujo: Image.Image, ancho: int, alto: int) -> Image.Image:
    """El dibujo lo más grande que quepa, centrado y apoyado abajo, en un lienzo transparente."""
    escala = min(ancho / dibujo.width, alto / dibujo.height)
    chico = dibujo.resize((round(dibujo.width * escala), round(dibujo.height * escala)), Image.LANCZOS)
    lienzo = Image.new('RGBA', (ancho, alto), (0, 0, 0, 0))
    lienzo.paste(chico, ((ancho - chico.width) // 2, alto - chico.height))
    return lienzo


def exporta_uno(raiz: str, carpeta_arte: str, destino: str, ficha: dict) -> None:
    dibujo = _abre(carpeta_arte, ficha['archivo'])
    if not ficha.get('entero'):
        dibujo = imagenes.sin_orilla_transparente(solo_la_figura(dibujo, ficha['semilla']) if 'semilla' in ficha else dibujo)
    lista = en_su_lienzo(dibujo, *ficha['cabe']) if 'cabe' in ficha else imagenes.que_quepa(dibujo, ficha['lado'])
    imagenes.guarda_webp(lista, Sitio(raiz).ruta(destino), CALIDAD)


# ---- la puerta del adviento

def _forma_de_la_hoja(lado: int) -> Image.Image:
    """La silueta de la hoja de la puerta: recta abajo y en arco arriba."""
    en = {parte: valor * lado / 100 for parte, valor in HOJA.items()}
    forma = Image.new('L', (lado, lado), 0)
    lapiz = ImageDraw.Draw(forma)
    lapiz.ellipse((en['izquierda'], en['arriba'], en['derecha'], 2 * en['arco'] - en['arriba']), fill=255)
    lapiz.polygon([(en['izquierda'], en['arco']), (en['derecha'], en['arco']), (en['derecha'], en['abajo_derecha']), (en['izquierda'], en['abajo_izquierda'])], fill=255)
    return forma


def _la_luz(lado: int) -> Image.Image:
    """Luz cálida: del centro del hueco hacia las orillas."""
    lejos = Image.radial_gradient('L').resize((lado, lado))
    adentro, medio, afuera = LUZ
    franjas = [lejos.point([round(a + (m - a) * min(1, v / 90) if v < 90 else m + (f - m) * min(1, (v - 90) / 70)) for v in range(256)]) for a, m, f in zip(adentro, medio, afuera)]
    return Image.merge('RGB', franjas)


def abierta(puerta: Image.Image) -> Image.Image:
    """La puerta con su hoja girada hacia adentro y la luz del regalo en el hueco."""
    lado = puerta.width
    forma = _forma_de_la_hoja(lado)
    abierta_ = puerta.copy()
    luz = _la_luz(lado)
    abierta_.paste(ImageChops.offset(luz, round(lado * .02), round(lado * .08)), (0, 0), forma)
    hoja = puerta.copy()
    hoja.putalpha(ImageChops.multiply(puerta.getchannel('A'), forma))
    caja = tuple(round(HOJA[parte] * lado / 100) for parte in ('izquierda', 'arriba', 'derecha', 'abajo_izquierda'))
    girada = inclina(hoja.crop(caja), puerta, HOJA_ABIERTA)
    girada = Image.composite(girada, Image.new('RGBA', girada.size, (0, 0, 0, 0)), ImageChops.multiply(girada.getchannel('A'), forma))
    return Image.alpha_composite(abierta_, girada)


def exporta_la_puerta(raiz: str, carpeta_arte: str) -> None:
    sitio, puerta = Sitio(raiz), _abre(carpeta_arte, 'nuevo/adv-puerta').resize((1024, 1024), Image.LANCZOS)
    puerta = solo_la_figura(puerta, [.5, .6])
    caja = puerta.getbbox()                           # la misma para las dos: al abrirse, el marco no se mueve
    for nombre, cual in (('cerrada', puerta), ('abierta', abierta(puerta))):
        imagenes.guarda_webp(imagenes.que_quepa(cual.crop(caja), LADO_DE_LA_PUERTA), sitio.ruta('img/fiestas/puerta-%s.webp' % nombre), CALIDAD)


def exporta_el_papel(raiz: str, carpeta_arte: str) -> None:
    papel = endereza(solo_la_figura(_abre(carpeta_arte, 'nuevo/car-juguetona'), [.4, .4]), PAPEL, ANCHO_DEL_PAPEL, ALTO_DEL_PAPEL)
    imagenes.guarda_webp(papel, Sitio(raiz).ruta('img/cartas/juguetona.webp'), CALIDAD)


def _ventana(marco: dict, lado: int) -> Image.Image:
    """Lo que deja ver el marco: su hueco, o su óvalo [centro x, centro y, medio ancho, medio alto, inclinación]."""
    forma = Image.new('L', (lado, lado), 0)
    lapiz = ImageDraw.Draw(forma)
    if 'hueco' in marco:
        lapiz.polygon([(x * lado / 100, y * lado / 100) for x, y in marco['hueco']], fill=255)
        return forma
    x, y, ancho, alto, giro = marco['ovalo']
    lapiz.ellipse([parte * lado / 100 for parte in (x - ancho, y - alto, x + ancho, y + alto)], fill=255)
    return forma.rotate(-giro, Image.BICUBIC, center=(x * lado / 100, y * lado / 100))


def exporta_el_marco(raiz: str, carpeta_arte: str, clave: str, marco: dict) -> None:
    dibujo = _abre(carpeta_arte, 'nuevo/' + marco['nombre'])
    desde, hasta = (round(parte * dibujo.width / 100) for parte in DEL_MARCO)
    dibujo = dibujo.crop((desde, desde, hasta, hasta))
    ventana = ImageChops.invert(_ventana(marco, dibujo.width))
    dibujo.putalpha(ImageChops.multiply(dibujo.getchannel('A'), ventana))
    dibujo = dibujo.resize((LADO_DEL_MARCO, LADO_DEL_MARCO), Image.LANCZOS)
    imagenes.guarda_webp(dibujo, Sitio(raiz).ruta('img/foto/marco-%s.webp' % clave), CALIDAD)


def dibuja_solo(sitio: Sitio, arte: str, comienzos: list[str]) -> int:
    """Escribe los dibujos cuyo destino empieza como se pide y devuelve cuántos son."""
    dibujos = {destino: ficha for destino, ficha in dato('dibujos').items() if destino.startswith(tuple(comienzos))}
    enteros = [nombre for nombre in estudios.ENTEROS if ('img/foto/' + nombre).startswith(tuple(comienzos))]
    with ProcessPoolExecutor() as varios:
        hechos = [varios.submit(exporta_uno, sitio.raiz, arte, destino, ficha) for destino, ficha in dibujos.items()]
        hechos += [varios.submit(estudios.exporta_entero, sitio.raiz, arte, nombre) for nombre in enteros]
        for hecho in hechos:
            hecho.result()
    return len(hechos)


def dibuja(sitio: Sitio, arte: str) -> int:
    """Escribe todos los dibujos y devuelve cuántos son."""
    dibujos = {destino: ficha for destino, ficha in dato('dibujos').items() if destino != '_'}
    marcos = json.loads(sitio.lee(MARCOS_DE_FOTO))
    with ProcessPoolExecutor() as varios:
        hechos = [varios.submit(exporta_uno, sitio.raiz, arte, destino, ficha) for destino, ficha in dibujos.items()]
        hechos += [varios.submit(exporta_el_marco, sitio.raiz, arte, clave, marco) for clave, marco in marcos.items()]
        hechos += [varios.submit(parte, sitio.raiz, arte) for parte in (exporta_la_puerta, exporta_el_papel, pinata.exporta, barandal.exporta, farolito.exporta)]
        hechos += [varios.submit(estudios.exporta, sitio.raiz, arte, estilo) for estilo in estudios.ESTILOS]
        hechos += [varios.submit(estudios.exporta_entero, sitio.raiz, arte, nombre) for nombre in estudios.ENTEROS]
        for hecho in hechos:
            hecho.result()
    return len(hechos)


def ejecuta(opciones) -> None:
    sitio = Sitio(opciones.sitio)
    if opciones.arte:
        print('dibujos: %d hechos' % (dibuja_solo(sitio, opciones.arte, opciones.solo) if opciones.solo else dibuja(sitio, opciones.arte)))
    sitio.cambia(sitio.unico('portal.*.css'), lambda hoja: parches.pon_bloque(parches.sin_lineas(hoja, JUBILADOS_DEL_PORTAL), 'dibujos del mundo', recurso('mundo.css')))
    sitio.cambia(sitio.unico('extras.*.css'), lambda hoja: parches.pon_bloque(parches.sin_lineas(hoja, JUBILADOS_DE_EXTRAS), 'fiestas y foto', recurso('fiestas.css')))
    for pagina, direccion, dibujo, alto in PUESTOS:
        enlace = '<a class="btn verde-b" href="%s">' % direccion
        if enlace + '<img src="img/puestos/' not in sitio.lee(pagina):          # «peso» (../puertas-abiertas) lo cambia después por el chico
            imagen = '<img src="img/puestos/%s.webp" width="190" height="%d" alt="" decoding="async">' % (dibujo, alto)
            sitio.cambia(pagina, lambda texto: parches.reemplaza(texto, enlace, enlace + imagen))
    sitio.cambia('404.html', lambda texto: parches.reemplaza(texto, *PERDIDA))
    print('dibujos: estilos y páginas al día')
