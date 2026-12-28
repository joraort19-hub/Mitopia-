"""Los dibujos que visten el mundo: partículas y nubes de los mapas, cielos, sorpresas, puestos, fiestas y pantallas.

 1. Los de ``datos/dibujos.json``: cada uno, recortado y al tamaño en que se ve (al doble, para pantallas finas).
 2. La puerta del adviento, cerrada (la de JROV) y abierta (la misma, con la hoja girada y la luz adentro).
 3. El papel de carta de un Mitpet juguetón, enderezado para escribir encima.
 4. Los fondos del Cuarto, armados de frente con las paredes y los pisos que JROV pintó en perspectiva (``cuartos.py``).
"""
import os
from concurrent.futures import ProcessPoolExecutor

from PIL import Image, ImageChops, ImageDraw

from comun import imagenes
from comun.sitio import Sitio

from cambios import cuartos, dato
from cambios.planos import endereza, inclina, solo_la_figura

CALIDAD = 86
MARCO = 860                                           # los marcos de foto van enteros: la foto se acomoda en su ventana

# La puerta del adviento, en % del dibujo.
LADO_DE_LA_PUERTA = 300
HOJA = {'izquierda': 35.6, 'derecha': 67.4, 'arriba': 28.2, 'arco': 47, 'abajo_izquierda': 84, 'abajo_derecha': 80.6}
HOJA_ABIERTA = [(35.6, 28.2), (43.5, 34), (43.5, 79), (35.6, 84)]
LUZ = ((255, 252, 226), (255, 214, 96), (226, 128, 28))     # de adentro hacia afuera

# El papel de carta: sus cuatro esquinas (la de arriba a la derecha está doblada: es donde estaría).
PAPEL = [(32.5, 13.6), (80.4, 22.6), (62, 86), (12.2, 74)]
ANCHO_DEL_PAPEL, ALTO_DEL_PAPEL = 720, 900


def configura(argumentos) -> None:
    """Este paso no tiene opciones propias."""


def _abre(carpeta_arte: str, archivo: str) -> Image.Image:
    return imagenes.abre(os.path.join(carpeta_arte, archivo + '.png'), 'RGBA')


def en_su_lienzo(dibujo: Image.Image, ancho: int, alto: int) -> Image.Image:
    """El dibujo lo más grande que quepa, centrado y apoyado abajo, en un lienzo transparente."""
    escala = min(ancho / dibujo.width, alto / dibujo.height)
    chico = dibujo.resize((round(dibujo.width * escala), round(dibujo.height * escala)), Image.LANCZOS)
    lienzo = Image.new('RGBA', (ancho, alto), (0, 0, 0, 0))
    lienzo.paste(chico, ((ancho - chico.width) // 2, alto - chico.height))
    return lienzo


def exporta_uno(raiz: str, carpeta_arte: str, destino: str, ficha: dict) -> None:
    dibujo = _abre(carpeta_arte, ficha['archivo'])
    if ficha.get('lado') == 0:                        # entero, sin recortar: hay medidas tomadas sobre él
        lista = dibujo.resize((MARCO, MARCO), Image.LANCZOS)
    else:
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


def ejecuta(opciones) -> None:
    if not opciones.arte:
        raise SystemExit('dibujos: hace falta --arte (la carpeta con los dibujos de JROV)')
    sitio = Sitio(opciones.sitio)
    dibujos = {destino: ficha for destino, ficha in dato('dibujos').items() if destino != '_'}
    with ProcessPoolExecutor() as varios:
        hechos = [varios.submit(exporta_uno, sitio.raiz, opciones.arte, destino, ficha) for destino, ficha in dibujos.items()]
        hechos += [varios.submit(parte, sitio.raiz, opciones.arte) for parte in (exporta_la_puerta, exporta_el_papel)]
        hechos += [varios.submit(cuartos.exporta, sitio.raiz, opciones.arte, estilo) for estilo in cuartos.ESTILOS]
        for hecho in hechos:
            hecho.result()
    print('dibujos: %d, la puerta del adviento, el papel de carta y %d fondos del Cuarto' % (len(dibujos), len(cuartos.ESTILOS)))
