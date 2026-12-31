"""Los estudios del Modo foto. JROV pintó paredes, pisos y adornos en perspectiva; la foto se toma de frente.

Cada estilo endereza sus planos (``planos.py``) y arma una pared y un piso de 1600 × 800, la forma de la foto apaisada: el
Mitpet se para a la mitad del piso.

Los cuartitos y los escenarios (v34.0) salen enteros, sin tocarles nada. Como no son tan anchos como la foto, lo que falta a los
lados se llena con ellos mismos: el cuartito, con sus colores fuera de foco; el escenario, con su orilla en espejo.
"""
import os

from PIL import Image, ImageChops, ImageDraw, ImageFilter, ImageOps, ImageStat

from comun import imagenes
from comun.sitio import Sitio

from cambios.planos import endereza, solo_la_figura

ANCHO, ALTO = 1600, 800
PISO = round(ALTO * .62)                              # dónde se junta la pared con el piso
CALIDAD = 84
CREMA = (246, 237, 218)                               # el color de la pared de la casa, a plena luz

# Los planos de cada dibujo, en %: arriba izquierda, arriba derecha, abajo derecha, abajo izquierda.
PARED_CON_VENTANA = [(14.6, 30), (49.7, 11.14), (49.7, 49.77), (14.6, 68.4)]
PARED_LISA = [(50.3, 11.3), (85.4, 30), (85.4, 68.4), (50.3, 49.9)]
PISO_DE_MADERA = [(50, 50.9), (85.4, 69.4), (50, 88), (14.6, 69.4)]
PANEL_DE_NUBES = [(12.4, 24.1), (78, 31.7), (78, 68.7), (12.4, 76.8)]
TIRA_DE_PASTEL = [(40, 40.4), (70.2, 55.6), (70.2, 87.8), (40, 71.8)]       # con sitio arriba para las paletas
FRANJA_LISA = (.11, .17)                              # de la altura de la pared: ahí no hay molduras ni ventana

# Lo que rodea a la tira de pastel y no es de ella, y el arco que cuelga bajo la viga del bosque.
LO_DE_ATRAS = [(40, 0), (70.5, 0), (70.5, 61.6), (51.5, 51.6), (46, 49), (40, 46.5)]
EL_ARCO = [(27, 100), (27, 45), (28.4, 38), (33, 29.5), (40.5, 24.2), (50, 22.4), (59.5, 24.2), (67, 29.5), (71.6, 38), (73, 45), (73, 100)]
VIGA = (5, 11.5, 95, 44.5)                            # izquierda, arriba, derecha, abajo
VIGA_SOLA = (42, 11.5, 58, 21.2)
TRONCO_IZQUIERDO, TRONCO_DERECHO = (5, 71.8, 28.2, 89), (71.8, 71.8, 95, 89)


def _abre(carpeta_arte: str, nombre: str) -> Image.Image:
    return imagenes.abre(os.path.join(carpeta_arte, 'nuevo', nombre + '.png'), 'RGBA')


def _sobre(fondo: Image.Image, capa: Image.Image, donde: tuple[int, int]) -> None:
    fondo.paste(capa, donde, capa)


def _en_puntos(dibujo: Image.Image, medidas) -> list:
    return [tuple(parte * dibujo.width / 100 for parte in punto) for punto in medidas]


def _pedazo(dibujo: Image.Image, caja: tuple[float, float, float, float], escala: float) -> Image.Image:
    """Lo que hay en ``caja`` (en %), a ``escala`` puntos por cada 1 % del dibujo."""
    recorte = dibujo.crop(tuple(round(parte * dibujo.width / 100) for parte in caja))
    return recorte.resize((round((caja[2] - caja[0]) * escala), round((caja[3] - caja[1]) * escala)), Image.LANCZOS)


def _sin(dibujo: Image.Image, contorno: list[tuple[float, float]]) -> Image.Image:
    """El dibujo sin lo que queda dentro de ``contorno`` (en %)."""
    mascara = Image.new('L', dibujo.size, 255)
    ImageDraw.Draw(mascara).polygon(_en_puntos(dibujo, contorno), fill=0)
    limpio = dibujo.copy()
    limpio.putalpha(ImageChops.multiply(dibujo.getchannel('A'), mascara))
    return limpio


def _tenido(imagen: Image.Image, color: str) -> Image.Image:
    """El dibujo multiplicado por un color: la luz y las vetas se quedan."""
    tenido = ImageChops.multiply(imagen.convert('RGB'), Image.new('RGB', imagen.size, color)).convert('RGBA')
    tenido.putalpha(imagen.getchannel('A'))
    return tenido


def _corrido(tramo: Image.Image, ancho: int) -> Image.Image:
    """El tramo repetido a lo ancho, una vez al derecho y otra al revés: así sus orillas siempre coinciden."""
    tira = Image.new('RGBA', (ancho, tramo.height), (0, 0, 0, 0))
    for vuelta, x in enumerate(range(0, ancho, tramo.width)):
        tira.paste(ImageOps.mirror(tramo) if vuelta % 2 else tramo, (x, 0))
    return tira


def _a_plena_luz(pared: Image.Image) -> Image.Image:
    """La pared con la misma luz en todas sus columnas: en el dibujo se oscurece hacia el rincón, y aquí no hay rincón."""
    franja = pared.convert('RGB').crop((0, round(pared.height * FRANJA_LISA[0]), pared.width, round(pared.height * FRANJA_LISA[1])))
    luz = franja.resize((pared.width, 1), Image.BOX).filter(ImageFilter.GaussianBlur(12))
    ganancias = [[tono / max(1, valor) for valor in canal.tobytes()] for tono, canal in zip(CREMA, luz.split())]
    canales = []
    for canal, ganancia in zip(pared.convert('RGB').split(), ganancias):
        datos = canal.tobytes()
        canales.append(Image.frombytes('L', pared.size, bytes(min(255, round(valor * ganancia[punto % pared.width])) for punto, valor in enumerate(datos))))
    return Image.merge('RGB', canales).convert('RGBA')


def _pared_lisa(base: Image.Image) -> Image.Image:
    return _corrido(_a_plena_luz(endereza(base, PARED_LISA, ANCHO // 2, PISO)), ANCHO)


def _piso(base: Image.Image) -> Image.Image:
    """Las tablas de la casa, vistas de frente: se abren hacia quien mira."""
    tablas = _corrido(endereza(base, PISO_DE_MADERA, ANCHO // 4, 560), ANCHO)
    return endereza(tablas, [(0, 0), (100, 0), (84, 100), (16, 100)], ANCHO, ALTO - PISO)


def _arma(pared: Image.Image, piso: Image.Image) -> Image.Image:
    """La pared, el piso y la sombra corta que los separa."""
    estudio = Image.new('RGBA', (ANCHO, ALTO))
    estudio.paste(pared, (0, 0))
    estudio.paste(piso, (0, PISO))
    sombra = Image.linear_gradient('L').resize((ANCHO, 30)).point(lambda valor: (255 - valor) * 80 // 255)
    _sobre(estudio, Image.merge('RGBA', [Image.new('L', sombra.size, tono) for tono in (58, 30, 16)] + [sombra]), (0, PISO))
    return estudio


def madera(carpeta_arte: str) -> Image.Image:
    base, lado = _abre(carpeta_arte, 'cua-base'), 500
    ventana = _a_plena_luz(endereza(base, PARED_CON_VENTANA, lado, PISO))
    pared = _pared_lisa(base)
    pared.paste(ventana, (0, 0))
    pared.paste(ImageOps.mirror(ventana), (ANCHO - lado, 0))
    return _arma(pared, _piso(base))


def bosque(carpeta_arte: str) -> Image.Image:
    base, adornos = _abre(carpeta_arte, 'cua-base'), _abre(carpeta_arte, 'cua-estilo-bosque')
    estudio = _arma(_tenido(_pared_lisa(base), '#d6e8bd'), _tenido(_piso(base), '#dcc79c'))
    escala = 13
    viga = solo_la_figura(_sin(adornos, EL_ARCO), [.5, .185])
    _sobre(estudio, _corrido(_pedazo(viga, VIGA_SOLA, escala), ANCHO), (0, 0))
    mitad = round((VIGA[2] - VIGA[0]) / 2 * escala)
    _sobre(estudio, _pedazo(viga, (VIGA[0], VIGA[1], 50, VIGA[3]), escala), (0, 0))
    _sobre(estudio, _pedazo(viga, (50, VIGA[1], VIGA[2], VIGA[3]), escala), (ANCHO - mitad, 0))
    # Cada tronco sale de la orilla del estudio: ahí queda el corte donde el dibujo tenía el arco.
    for caja, a_la_derecha in ((TRONCO_IZQUIERDO, True), (TRONCO_DERECHO, False)):
        tronco = _pedazo(adornos, caja, 10)
        _sobre(estudio, tronco, (ANCHO - tronco.width if a_la_derecha else 0, PISO - tronco.height + 52))
    return estudio


def nubes(carpeta_arte: str) -> Image.Image:
    panel = endereza(_abre(carpeta_arte, 'cua-estilo-nube'), PANEL_DE_NUBES, ANCHO // 2, PISO)
    tablas = ImageOps.colorize(_piso(_abre(carpeta_arte, 'cua-base')).convert('L'), '#7f97c9', '#ffffff', mid='#d3e2fb', midpoint=140)
    return _arma(ImageOps.mirror(_corrido(ImageOps.mirror(panel), ANCHO)), tablas.convert('RGBA'))


def dulce(carpeta_arte: str) -> Image.Image:
    base = _abre(carpeta_arte, 'cua-base')
    tira = solo_la_figura(_sin(_abre(carpeta_arte, 'cua-estilo-dulce'), LO_DE_ATRAS), [.5, .7])
    tira = endereza(tira, TIRA_DE_PASTEL, 320, 280)
    estudio = _arma(_tenido(_pared_lisa(base), '#ffd9e8'), Image.blend(_tenido(_piso(base), '#ffe9c4'), Image.new('RGBA', (ANCHO, ALTO - PISO), '#ffe6c2'), .38))
    _sobre(estudio, _corrido(tira, ANCHO), (0, PISO - tira.height + 16))
    # En el techo, la misma tira de cabeza y sin paletas: el betún cuelga.
    techo = ImageOps.flip(tira.crop((0, 122, tira.width, tira.height))).resize((267, 124), Image.LANCZOS)
    _sobre(estudio, _corrido(techo, ANCHO + 2).crop((0, 0, ANCHO, techo.height)), (0, -14))
    return estudio


ESTILOS = {'madera': madera, 'bosque': bosque, 'nubes': nubes, 'dulce': dulce}


# ---- los que van enteros

ENTEROS = ('cuartito-bosque', 'cuartito-madera', 'cuartito-nubes', 'cuartito-dulce', 'escenario-cine', 'escenario-maquinitas', 'escenario-globos')
AIRE = 15                                             # lo que queda libre arriba y abajo de un cuartito
CREMA_DE_LEJOS = (255, 250, 238, 255)
FUERA_DE_FOCO, CON_CREMA = 70, .5                     # cuánto se desenfocan los colores de un cuartito y cuánta crema llevan
EN_ESPEJO = 5                                         # lo que se suaviza la orilla de un escenario


def _color_de(dibujo: Image.Image) -> tuple[int, ...]:
    """El color que más se ve en lo pintado: con él se rellena lo transparente antes de desenfocar."""
    chico = dibujo.resize((64, 64), Image.BOX)
    return tuple(ImageStat.Stat(canal, chico.getchannel('A').point(lambda valor: 255 * (valor > 200))).median[0] for canal in chico.split()[:3]) + (255,)


def _cuartito(dibujo: Image.Image) -> Image.Image:
    dibujo = imagenes.sin_orilla_transparente(dibujo)
    de_lejos = Image.new('RGBA', dibujo.size, _color_de(dibujo))
    de_lejos.alpha_composite(dibujo)
    de_lejos = ImageOps.fit(de_lejos, (ANCHO, ALTO), Image.BICUBIC).filter(ImageFilter.GaussianBlur(FUERA_DE_FOCO))
    estudio = Image.blend(de_lejos, Image.new('RGBA', (ANCHO, ALTO), CREMA_DE_LEJOS), CON_CREMA)
    chico = ImageOps.contain(dibujo, (ANCHO, ALTO - 2 * AIRE), Image.LANCZOS)
    estudio.alpha_composite(chico, ((ANCHO - chico.width) // 2, (ALTO - chico.height) // 2))
    return estudio


def _escenario(escena: Image.Image) -> Image.Image:
    escena = ImageOps.contain(escena.convert('RGB'), (ANCHO, ALTO), Image.LANCZOS)
    izquierda = (ANCHO - escena.width) // 2
    derecha = ANCHO - escena.width - izquierda
    estudio = Image.new('RGB', (ANCHO, ALTO))
    estudio.paste(escena, (izquierda, 0))
    estudio.paste(ImageOps.mirror(escena.crop((0, 0, izquierda, ALTO))), (0, 0))
    estudio.paste(ImageOps.mirror(escena.crop((escena.width - derecha, 0, escena.width, ALTO))), (ANCHO - derecha, 0))
    suave = estudio.filter(ImageFilter.GaussianBlur(EN_ESPEJO))
    suave.paste(escena, (izquierda, 0))
    return suave


def entero(carpeta_arte: str, nombre: str) -> Image.Image:
    dibujo = imagenes.abre(os.path.join(carpeta_arte, 'originales', nombre + '.png'), 'RGBA')
    return _cuartito(dibujo) if nombre.startswith('cuartito') else _escenario(dibujo)


def exporta(raiz: str, carpeta_arte: str, estilo: str) -> None:
    imagenes.guarda_webp(ESTILOS[estilo](carpeta_arte).convert('RGB'), Sitio(raiz).ruta('img/foto/estudio-%s.webp' % estilo), CALIDAD)


def exporta_entero(raiz: str, carpeta_arte: str, nombre: str) -> None:
    imagenes.guarda_webp(entero(carpeta_arte, nombre).convert('RGB'), Sitio(raiz).ruta('img/foto/%s.webp' % nombre), CALIDAD)
