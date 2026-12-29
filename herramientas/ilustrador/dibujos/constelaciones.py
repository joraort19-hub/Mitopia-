"""Las constelaciones: cada especie, calcada de su dibujo y pintada de noche, como las que ilustró JROV.

La figura no se vuelve a dibujar: son su trazo y sus volúmenes, llevados a los azules del cielo, con polvo de estrellas adentro y
un filo de luz. Encima van sus estrellas, unidas por líneas que cambian de oro a celeste; dónde va cada una lo dice
``datos/constelaciones.json``.
"""
import json
import os
import zlib

import cv2
import numpy as np

from lamina import de_lab, hexa, a_lab, paso, ruido

AQUI = os.path.dirname(os.path.abspath(__file__))
HERRAMIENTA = os.path.dirname(AQUI)
ESPECIES = os.path.join(os.path.dirname(os.path.dirname(HERRAMIENTA)), 'img', 'especies')

OCUPA = .75                                     # del lienzo: lo que mide el lado mayor de la figura
NOCHE = ('#170f2a', '#2a2956', '#454d88', '#6078ab', '#93bfd2')      # de la tinta a la luz
NUBES = ('#8a4fc0', '#2f93a8', '#c05fb0')
FILO, HALO = '#93e4ff', '#4a86ea'
TINTA = '#1a1130'
COLORES = {'o': ('#fff0b8', '#ffbe45'), 'c': ('#d8f8ff', '#4cc4ff')}           # corazón y resplandor
LINEA = {'o': '#ffe596', 'c': '#97ecff'}
RAYOS = {1: 15, 2: 23, 3: 32}                   # largo del rayo de cada estrella, en milésimos del lienzo
TIERRA = (217, 202, 175)                        # la sombra que algunos dibujos traen pintada en el piso


class Hoja:
    """Color premultiplicado con su opacidad: lo que se suma brilla sin ensuciar la orilla."""

    def __init__(self, lado):
        self.lado = lado
        self.color = np.zeros((lado, lado, 3), np.float32)
        self.opaco = np.zeros((lado, lado), np.float32)

    def pon(self, color, mascara, donde=...):
        """Pinta con la máscara; `donde` es la ventana de la hoja que ocupa (toda, si no se dice)."""
        m = np.clip(mascara, 0, 1)[..., None]
        self.color[donde] = self.color[donde] * (1 - m) + np.asarray(color, np.float32) * m
        self.opaco[donde] = self.opaco[donde] * (1 - m[..., 0]) + m[..., 0]

    def ilumina(self, color, mascara, donde=...):
        """Luz: aclara lo que hay debajo y, donde no hay nada, queda como resplandor transparente."""
        m = np.clip(mascara, 0, 1)[..., None]
        self.color[donde] = 1 - (1 - self.color[donde]) * (1 - np.asarray(color, np.float32) * m)
        self.opaco[donde] = 1 - (1 - self.opaco[donde]) * (1 - m[..., 0])

    def guarda(self, ruta):
        a = self.opaco[..., None]
        color = np.clip(np.divide(self.color, a, out=np.zeros_like(self.color), where=a > 1e-4), 0, 1)
        lista = np.dstack([color[..., ::-1], a])
        if not cv2.imwrite(ruta, (lista * 255 + .5).astype(np.uint8)):
            raise OSError('no se pudo escribir ' + ruta)


def _sin_piso(color, opaco):
    """Quita la sombra que algunos dibujos traen pintada bajo los pies: lo color de tierra que se toca con lo de afuera."""
    lejos = 100 * np.linalg.norm(a_lab(color) - a_lab(np.array(TIERRA, np.float32) / 255), axis=2)
    tierra = ((lejos < 11) & (opaco > .02) & (np.arange(len(opaco))[:, None] > .86 * len(opaco))).astype(np.uint8)
    _, partes = cv2.connectedComponents(tierra)
    afuera = cv2.dilate((opaco < .05).astype(np.uint8), np.ones((9, 9), np.uint8))
    del_piso = np.isin(partes, np.setdiff1d(np.unique(partes[(afuera > 0) & (tierra > 0)]), [0])).astype(np.uint8)
    del_piso = cv2.morphologyEx(cv2.dilate(del_piso, np.ones((5, 5), np.uint8)), cv2.MORPH_CLOSE, np.ones((9, 9), np.uint8))
    queda = cv2.morphologyEx(((opaco > .5) & (del_piso == 0)).astype(np.uint8), cv2.MORPH_OPEN, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (9, 9)))
    abajo = paso(.84, .88, np.arange(len(opaco))[:, None] / len(opaco))
    return opaco * (1 - abajo) + np.minimum(opaco, _difumina(queda, 1.6)) * abajo


def _lee(especie, con_piso):
    """El dibujo de la especie, sin piso ni motitas sueltas."""
    dibujo = cv2.imread(os.path.join(ESPECIES, especie + '.webp'), cv2.IMREAD_UNCHANGED)
    color, opaco = dibujo[..., 2::-1].astype(np.float32) / 255, dibujo[..., 3].astype(np.float32) / 255
    if con_piso:
        opaco = _sin_piso(color, opaco)
    _, partes, medidas, _ = cv2.connectedComponentsWithStats((opaco > .3).astype(np.uint8))
    cuerpo = partes == 1 + np.argmax(medidas[1:, cv2.CC_STAT_AREA])
    return color, opaco * cv2.dilate(cuerpo.astype(np.uint8), np.ones((3, 3), np.uint8))


def _al_lienzo(imagen, lado, escala, corre):
    return cv2.warpAffine(imagen, np.float32([[escala, 0, corre[0]], [0, escala, corre[1]]]), (lado, lado),
                          flags=cv2.INTER_CUBIC if escala >= 1 else cv2.INTER_AREA)


def _de_noche(color, figura):
    """Los volúmenes del dibujo en azules: su luz decide el tono y su matiz lo lleva hacia el turquesa o el violeta."""
    lab = a_lab(color) * 100
    luz, dentro = lab[..., 0], figura > .5
    media, tinta = np.median(luz[dentro]), np.percentile(luz[dentro], 2)
    # la tinta se queda oscura; lo demás se junta en tonos medios, para que las estrellas sean lo más claro
    sube = np.clip((luz - tinta) / (media - tinta), 0, 1) ** 1.25 * .54 + np.clip((luz - media) / max(100 - media, 1), 0, 1) * .36
    escala = np.stack([a_lab(hexa(tono)) for tono in NOCHE]) * 100
    lugar = np.linspace(0, 1, len(NOCHE))
    noche = np.stack([np.interp(sube, lugar, escala[:, canal]) for canal in range(3)], axis=2)
    matiz = lab[..., 1:] - np.median(lab[..., 1:][dentro], axis=0)
    fuerza = np.clip(sube * 1.6, 0, 1)
    noche[..., 1] += np.clip(matiz[..., 0] * .32 - matiz[..., 1] * .10, -4, 5) * fuerza
    noche[..., 2] += np.clip(matiz[..., 0] * .08 + matiz[..., 1] * .20, -4, 4) * fuerza
    return de_lab(noche / 100), luz


def _ventana(lado, puntos, margen):
    """La parte de la hoja que rodea a los puntos, con la posición de cada uno de sus puntos."""
    x0, y0 = np.maximum(np.min(puntos, 0) - margen, 0).astype(int)
    x1, y1 = np.minimum(np.max(puntos, 0) + margen + 1, lado).astype(int)
    Y, X = np.mgrid[y0:y1, x0:x1].astype(np.float32)
    return (slice(y0, y1), slice(x0, x1)), X, Y


def _segmento(X, Y, desde, hasta):
    """Distancia de cada punto al segmento y a qué altura de él queda (0 a 1)."""
    rumbo = np.subtract(hasta, desde)
    t = np.clip(((X - desde[0]) * rumbo[0] + (Y - desde[1]) * rumbo[1]) / (rumbo @ rumbo), 0, 1)
    return np.hypot(X - desde[0] - t * rumbo[0], Y - desde[1] - t * rumbo[1]), t


def _destello(X, Y, lugar, rayo, puntas=4, ancho=.62):
    """Estrella de puntas afiladas: astroide de lados hundidos, con orilla limpia."""
    dx, dy = np.abs(X - lugar[0]) / rayo, np.abs(Y - lugar[1]) / rayo
    forma = dx**ancho + dy**ancho
    if puntas == 8:
        u, v = (dx + dy) / np.sqrt(2) / .62, np.abs(dx - dy) / np.sqrt(2) / .62
        forma = np.minimum(forma, u**ancho + v**ancho)
    return paso(1.0 + .9 / rayo, 1.0 - .9 / rayo, forma)


def _estrella(hoja, lugar, rayo, tono, fuerza=1.0, puntas=4, brilla=.8):
    """Una estrella con su resplandor; las grandes llevan la orilla del color y el centro blanco."""
    e = hoja.lado / 1000
    corazon, resplandor = (hexa(color) for color in COLORES[tono])
    donde, X, Y = _ventana(hoja.lado, [lugar], (rayo + 32) * e)
    m = _destello(X, Y, lugar, rayo * e, puntas)
    if brilla:
        hoja.ilumina(resplandor, np.clip(_difumina(m, max(rayo * .38, 4) * e) * 2.1, 0, 1) * brilla, donde)
        hoja.pon(resplandor, _destello(X, Y, lugar, rayo * 1.14 * e, puntas) * fuerza, donde)
    hoja.pon(corazon, m * fuerza, donde)
    if rayo >= RAYOS[1]:
        hoja.pon(np.ones(3), _destello(X, Y, lugar, rayo * .55 * e), donde)


def _difumina(mascara, cuanto):
    return cv2.GaussianBlur(mascara.astype(np.float32), (0, 0), cuanto)


def _polvo(lado, azar, cuantas, dentro, chica, grande):
    """Motas redondas de luz, regadas donde diga la máscara."""
    m = np.zeros((lado, lado), np.float32)
    alto, ancho = np.nonzero(dentro)
    for lugar in azar.integers(0, len(alto), cuantas):
        cv2.circle(m, (int(ancho[lugar] * 16), int(alto[lugar] * 16)), int(azar.uniform(chica, grande) * 16), float(azar.uniform(.35, 1)), -1, cv2.LINE_AA, 4)
    return m


def _cielo(hoja, figura, azar):
    """Alrededor de la figura: estrellas sueltas, arcos punteados, una órbita con su planeta. Nada la toca."""
    lado, e = hoja.lado, hoja.lado / 1000
    lejos = cv2.distanceTransform((figura < .05).astype(np.uint8), cv2.DIST_L2, 5) / e
    Y, X = np.mgrid[0:lado, 0:lado].astype(np.float32) / e
    del_centro = np.hypot(X - 500, Y - 500)
    libre = (lejos > 26) & (del_centro < 455)
    hoja.ilumina(hexa('#cfe4ff'), _polvo(lado, azar, 46, libre, 1.2 * e, 2.6 * e) * .8)
    puestas = []
    alto, ancho = np.nonzero(libre & (lejos > 42) & (del_centro > 250))
    for lugar in azar.permutation(len(alto))[:4000]:
        x, y = ancho[lugar] / e, alto[lugar] / e
        if all(np.hypot(x - a, y - b) > 105 for a, b in puestas):
            _estrella(hoja, (x * e, y * e), azar.uniform(9, 14.5) + 5 * (len(puestas) % 4 == 0), 'oc'[len(puestas) % 3 == 0], .9, brilla=.35)
            puestas.append((x, y))
        if len(puestas) == 13:
            break
    # dos arcos de la carta del cielo y una órbita ladeada, donde haya lugar
    rumbo = azar.uniform(0, 360)
    for radio, fuerza, inicio in ((432, .55, rumbo), (404, .42, rumbo + azar.uniform(150, 200))):
        largo = azar.uniform(48, 80)
        a = np.radians(np.arange(inicio, inicio + largo, 1.55))
        m = np.zeros((lado, lado), np.float32)
        for uno, otro in zip(a[::2], a[1::2]):
            puntos = [tuple(int((500 + radio * parte(giro)) * e * 16) for parte in (np.cos, np.sin)) for giro in (uno, otro)]
            cv2.line(m, *puntos, 1.0, max(1, round(1.8 * e)), cv2.LINE_AA, 4)
        for giro in (a[0], a[-1]):
            cv2.circle(m, tuple(int((500 + radio * parte(giro)) * e * 16) for parte in (np.cos, np.sin)), int(4.2 * e * 16), 1.0, -1, cv2.LINE_AA, 4)
        hoja.ilumina(hexa('#a9c8f5'), m * fuerza * (lejos > 14))
    for x, y in puestas:
        lejos = np.minimum(lejos, np.hypot(X - x, Y - y))
    lugares = np.argwhere((lejos > 62) & (del_centro < 410))
    if len(lugares):
        y, x = lugares[azar.integers(len(lugares))] / e
        m = np.zeros((lado, lado), np.float32)
        eje, giro = azar.uniform(46, 56), azar.uniform(-35, 35)
        cv2.ellipse(m, (int(x * e * 16), int(y * e * 16)), (int(eje * e * 16), int(eje * .3 * e * 16)), giro, 0, 318, 1.0, max(1, round(2 * e)), cv2.LINE_AA, 4)
        hoja.ilumina(hexa('#b9cdf7'), m * .55 * (lejos > 10))
        bola = np.zeros_like(m)
        cv2.circle(bola, (int(x * e * 16), int(y * e * 16)), int(8 * e * 16), 1.0, -1, cv2.LINE_AA, 4)
        hoja.pon(hexa('#8fb6ec'), bola * .9)
        hoja.pon(hexa('#dff0ff'), np.roll(_difumina(bola, 2 * e), (-round(2.5 * e), -round(2.5 * e)), (0, 1)) * bola * .7)


def constelacion(especie, lado=1536):
    with open(os.path.join(HERRAMIENTA, 'datos', 'constelaciones.json'), encoding='utf-8') as archivo:
        ficha = json.load(archivo)[especie]
    azar = np.random.default_rng(zlib.crc32(especie.encode()))
    e = lado / 1000
    color, opaco = _lee(especie, ficha.get('piso', False))
    alto, ancho = opaco.shape
    escala = OCUPA * lado / max(alto, ancho)
    corre = ((lado - ancho * escala) / 2, (lado - alto * escala) / 2)
    en = lambda x, y: np.array([corre[0] + x / 100 * ancho * escala, corre[1] + y / 100 * alto * escala])
    figura = np.clip(_al_lienzo(opaco, lado, escala, corre), 0, 1)
    # el color se extiende un poco hacia afuera, para que la orilla no traiga el negro de lo transparente
    lleno = cv2.inpaint((color * 255).astype(np.uint8), ((opaco > .02) & (opaco < .9)).astype(np.uint8), 3, cv2.INPAINT_TELEA)
    noche, luz = _de_noche(np.clip(_al_lienzo(np.where((opaco > .02)[..., None], lleno, 30).astype(np.float32) / 255, lado, escala, corre), 0, 1), figura)

    hoja = Hoja(lado)
    solida = (figura > .5).astype(np.uint8)
    hoja.ilumina(hexa(HALO), _difumina(solida, 62 * e) * .34)
    hoja.ilumina(hexa(HALO), _difumina(solida, 22 * e) * .5)
    _cielo(hoja, figura, azar)

    # la nebulosa: manchas de color y polvo, más vivas hacia el centro del cuerpo
    hondo = cv2.distanceTransform(solida, cv2.DIST_L2, 5) / e
    centro = paso(6, 60, hondo)
    cuerpo = noche
    claro = np.clip((luz - 28) / 40, 0, 1)                       # nunca sobre la tinta
    for turno, tono in enumerate(NUBES):
        nube = ruido(lado, lado, 150 * e, int(azar.integers(1e6)) + turno)
        nube = paso(np.percentile(nube, 62), np.percentile(nube, 97), nube) * centro * claro
        tinte = hexa(tono)
        cuerpo = cuerpo * (1 - nube[..., None] * .7) + (1 - (1 - cuerpo * .8) * (1 - tinte * .6)) * nube[..., None] * .7
    for tono, cuantas, chica, grande in (('#e9f2ff', 230, .6, 1.3), ('#ffd9b0', 90, .6, 1.4), ('#e2b8ff', 50, .8, 1.6), ('#f4f8ff', 26, 1.7, 2.7)):
        motas = _difumina(_polvo(lado, azar, cuantas, (hondo > 12) & (luz > 40), chica * e, grande * e), .5 * e)
        cuerpo = 1 - (1 - cuerpo) * (1 - hexa(tono) * motas[..., None])
    # el filo de luz, pegado por dentro al contorno; más fuerte arriba a la izquierda. En lo delgado (antenas, dedos)
    # el contorno y el filo adelgazan, para que no se coman la figura
    delgado = np.clip(_difumina(cv2.dilate(hondo, np.ones((2 * round(9 * e) + 1,) * 2, np.uint8)), 5 * e) / 14, .3, 1)
    orilla = hondo / delgado
    suave = _difumina(hondo, 5 * e)
    gx, gy = cv2.Sobel(suave, cv2.CV_32F, 1, 0), cv2.Sobel(suave, cv2.CV_32F, 0, 1)
    hacia = (gx * .55 + gy * .83) / (np.hypot(gx, gy) + 1e-6)
    filo = paso(5, 6.5, orilla) * (1 - paso(8, 12, orilla)) * (.34 + .6 * np.clip(hacia, 0, 1)) * paso(25, 55, luz)
    # y uno más tenue junto a la tinta de adentro, como grabado en vidrio
    tinta = np.clip((_difumina(luz, 9 * e) - luz) / 26, 0, 1)
    grabado = np.clip(np.roll(_difumina(tinta, 1.6 * e), (round(3 * e), round(3 * e)), (0, 1)) - tinta, 0, 1) * paso(9, 16, hondo)
    for m, cuanto in ((filo, .8), (grabado, .34)):
        cuerpo = 1 - (1 - cuerpo) * (1 - hexa(FILO) * (m * cuanto)[..., None])
    # el contorno, de tinta entera, para que la figura se recorte sobre cualquier cielo
    cuerpo = cuerpo + (hexa(TINTA) - cuerpo) * (1 - paso(3.6, 5.2, orilla))[..., None]
    hoja.pon(hexa(TINTA), np.clip(_difumina(cv2.dilate(solida, np.ones((3, 3), np.uint8)), .8 * e), 0, 1))
    hoja.pon(cuerpo, figura)

    estrellas = [(en(x, y), grande, tono) for x, y, grande, tono in ficha['estrellas']]
    ojos = [en(*ojo) for ojo in ficha['ojos']]
    # las estrellas del cuerpo que no llevan línea, lejos de la cara y de las que sí
    ocupado = np.ones((lado, lado), np.uint8)
    for lugar, cuanto in [(lugar, 34) for lugar, _, _ in estrellas] + [(ojo, 58) for ojo in ojos]:
        cv2.circle(ocupado, tuple(lugar.astype(int)), int(cuanto * e), 0, -1)
    sueltas = np.argwhere((hondo > 24) & (luz > 45) & (ocupado > 0))
    for y, x in sueltas[azar.integers(0, len(sueltas), 9)]:
        _estrella(hoja, (x, y), azar.uniform(6, 9.5), 'co'[azar.integers(2)], .85, brilla=0)

    for union in ficha['uniones']:
        camino = [estrellas[int(numero)] for numero in union.split('-')]
        for (desde, _, uno), (hasta, _, otro) in zip(camino, camino[1:]):
            donde, X, Y = _ventana(lado, [desde, hasta], 20 * e)
            lejos, t = _segmento(X, Y, desde, hasta)
            for pinta, tonos, m in ((hoja.ilumina, (COLORES[uno][1], COLORES[otro][1]), np.exp(-(lejos / (6.5 * e))**2) * .62),
                                    (hoja.pon, (LINEA[uno], LINEA[otro]), paso(2.2 * e + .7, 2.2 * e - .7, lejos) * .96)):
                a, b = (hexa(tono) for tono in tonos)
                pinta(a + (b - a) * paso(.15, .85, t)[..., None], m, donde)
    for lugar, grande, tono in estrellas:
        _estrella(hoja, lugar, RAYOS[grande], tono, puntas=8 if grande == 3 else 4)
    for ojo in ojos:
        _estrella(hoja, ojo, 11, 'o', brilla=.45)
    return hoja
