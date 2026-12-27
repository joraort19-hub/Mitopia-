"""La Panadería con Pompón Dulce detrás del mostrador.

Es un montaje: todo sale de dos dibujos de JROV, su lámina de la Panadería y su Mitpet «Pompón Dulce». Se quita a
quien atendía antes, se reconstruye lo que tapaba (ventana, repisa, cafetera y mueble), se pone al nuevo detrás de la
canasta y se vuelve a escribir la primera línea del letrero. Las coordenadas son de la lámina original, 3061 × 1312.
"""
import math
from pathlib import Path

import cv2
import numpy as np
from PIL import Image, ImageChops, ImageDraw, ImageFilter, ImageFont
from scipy.sparse import csc_matrix
from scipy.sparse.linalg import spsolve

MEDIDA = (3061, 1312)
ANCHOS = (800, 1600, 2400)
LETRERO = 'Panadería • Pompón Dulce'
CAFE = (74, 37, 19)

# Silueta amplia de quien salía, con sus alas y el botecito que le tocaba detrás.
SILUETA = [(1274, 632), (1278, 618), (1290, 608), (1345, 625), (1375, 640), (1390, 560), (1368, 500),
           (1366, 465), (1390, 453), (1670, 453), (1694, 465), (1692, 520), (1672, 600), (1690, 640),
           (1720, 620), (1770, 612), (1787, 620), (1789, 642), (1772, 680), (1764, 740), (1752, 780),
           (1746, 800), (1738, 822), (1758, 895), (1757, 905), (1740, 922), (1752, 960), (1760, 1000),
           (1752, 1035), (1725, 1045), (1300, 1045), (1302, 1000), (1310, 970), (1318, 945), (1330, 920),
           (1305, 902), (1311, 870), (1311, 800), (1307, 768), (1303, 747), (1300, 715), (1296, 688),
           (1288, 667), (1279, 647)]

# Lo que queda al frente: la canasta con su pan. El borde fino lo dan sus propios trazos.
CANASTA = [(1321, 1000), (1323, 990), (1332, 982), (1366, 990), (1367, 980), (1378, 970), (1390, 975),
           (1407, 985), (1422, 981), (1428, 962), (1440, 947), (1463, 939), (1487, 943), (1503, 950),
           (1520, 942), (1540, 939), (1564, 949), (1577, 964), (1582, 979), (1588, 961), (1600, 949),
           (1618, 946), (1637, 951), (1651, 964), (1668, 962), (1688, 973), (1698, 986), (1727, 982),
           (1735, 989), (1737, 1000), (1734, 1012), (1723, 1040), (1707, 1063), (1683, 1130), (1623, 1149),
           (1573, 1161), (1523, 1165), (1477, 1163), (1423, 1151), (1380, 1131), (1373, 1118), (1360, 1088),
           (1352, 1060), (1339, 1041), (1326, 1021)]


def mascara(poligono, holgura=0):
    capa = Image.new('L', MEDIDA)
    ImageDraw.Draw(capa).polygon(poligono, fill=255)
    m = np.asarray(capa).copy()
    if holgura:
        m = cv2.dilate(m, np.ones((holgura * 2 + 1,) * 2, np.uint8))
    return m


def suaviza(mascara_, sigma):
    return cv2.GaussianBlur(mascara_, (0, 0), sigma).astype(np.float32)[..., None] / 255


def traza(lienzo, puntos, ancho, color, cuadro):
    """Dibuja una línea con bordes suaves dentro del cuadro indicado."""
    x0, y0, x1, y1 = cuadro
    k = 4
    capa = Image.new('L', ((x1 - x0) * k, (y1 - y0) * k))
    d = ImageDraw.Draw(capa)
    pts = [((x - x0) * k, (y - y0) * k) for x, y in curva(puntos)]
    d.line(pts, fill=255, width=round(ancho * k), joint='curve')
    pinta(lienzo, capa.resize((x1 - x0, y1 - y0), Image.LANCZOS), color, (x0, y0))


def rellena(lienzo, puntos, color, cuadro):
    x0, y0, x1, y1 = cuadro
    k = 4
    capa = Image.new('L', ((x1 - x0) * k, (y1 - y0) * k))
    ImageDraw.Draw(capa).polygon([((x - x0) * k, (y - y0) * k) for x, y in curva(puntos)], fill=255)
    pinta(lienzo, capa.resize((x1 - x0, y1 - y0), Image.LANCZOS), color, (x0, y0))


def pinta(lienzo, capa, color, donde):
    lienzo.paste(Image.new('RGB', capa.size, color), donde, capa)


def curva(puntos, pasos=12):
    """Catmull-Rom: una curva suave que pasa por todos los puntos."""
    p = [puntos[0], *puntos, puntos[-1]]
    salida = []
    for a, b, c, d in zip(p, p[1:], p[2:], p[3:]):
        for i in range(pasos):
            t = i / pasos
            salida.append(tuple(
                0.5 * (2 * b[e] + (c[e] - a[e]) * t + (2 * a[e] - 5 * b[e] + 4 * c[e] - d[e]) * t * t
                       + (3 * b[e] - a[e] - 3 * c[e] + d[e]) * t ** 3) for e in (0, 1)))
    return salida + [puntos[-1]]


def separa_canasta(foto):
    """La canasta y el pan, recortados por sus trazos oscuros."""
    gris = cv2.cvtColor(foto, cv2.COLOR_RGB2GRAY)
    tono, saturacion, _ = cv2.split(cv2.cvtColor(foto, cv2.COLOR_RGB2HSV))
    zona = mascara(CANASTA, 1)
    # Las manos son lo único rosa y nunca se quedan, estén donde estén.
    fuera = ((tono > 150) | (tono < 4)) & (saturacion > 18) & (gris > 105)
    # El delantal solo se quita donde asoma: los brillos del pan también son claros.
    asoma = mascara([(1366, 930), (1428, 930), (1440, 942), (1428, 975), (1424, 992), (1366, 985)]) \
        | mascara([(1570, 930), (1700, 930), (1700, 985), (1590, 985), (1578, 975)])
    fuera |= (saturacion < 90) & (gris > 85) & (asoma > 0)
    fuera = cv2.morphologyEx(fuera.astype(np.uint8), cv2.MORPH_OPEN, np.ones((3, 3), np.uint8))
    fuera = cv2.dilate(fuera, np.ones((3, 3), np.uint8)) > 0
    frente = np.where(fuera | (zona == 0), 0, 255).astype(np.uint8)
    return cv2.morphologyEx(frente, cv2.MORPH_OPEN, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (7, 7)))


def armoniza(trozo, hueco):
    """Rellena el hueco con la superficie más suave que respeta su orilla."""
    alto, ancho = hueco.shape
    numero = -np.ones(hueco.shape, int)
    numero[hueco] = np.arange(hueco.sum())
    filas, columnas, valores = [], [], []
    fuente = np.zeros((hueco.sum(), 3))
    for y, x in zip(*np.where(hueco)):
        i, vecinos = numero[y, x], 0
        for v, u in ((y - 1, x), (y + 1, x), (y, x - 1), (y, x + 1)):
            if 0 <= v < alto and 0 <= u < ancho:
                vecinos += 1
                if hueco[v, u]:
                    filas.append(i), columnas.append(numero[v, u]), valores.append(-1.0)
                else:
                    fuente[i] += trozo[v, u]
        filas.append(i), columnas.append(i), valores.append(float(vecinos))
    matriz = csc_matrix((valores, (filas, columnas)))
    lleno = trozo.copy()
    lleno[hueco] = spsolve(matriz, fuente)
    return lleno


def reconstruye_fondo(foto):
    """Lo que había detrás: ventana difuminada, repisa, mueble y el canto de la cafetera."""
    alto, ancho = foto.shape[:2]
    quitar = mascara(SILUETA, 5)
    fondo = foto.copy()

    # Ventana: cada punto queda en el promedio de sus vecinos (ecuación de Laplace).
    ventana = quitar.copy()
    ventana[822:] = 0
    k = 4
    x0, x1, y0, y1 = 1180 // k, 1880 // k, 440 // k, 824 // k
    chica = cv2.resize(foto, (ancho // k, alto // k), interpolation=cv2.INTER_AREA)[y0:y1, x0:x1]
    hueco = cv2.resize(ventana, (ancho // k, alto // k), interpolation=cv2.INTER_NEAREST)
    hueco = cv2.dilate(hueco, np.ones((7, 7), np.uint8)) > 0
    # El toldo, la cafetera, los cubiertos y la mata no son ventana: no deben teñir el relleno.
    for a, b, c, d in ((1100, 0, 1900, 452), (1100, 655, 1312, 828), (1744, 740, 1900, 828)):
        hueco[b // k:d // k, a // k:c // k] = True
    mata = np.zeros((alto, ancho), np.uint8)
    mata[440:668, 1740:1880] = cv2.cvtColor(foto[440:668, 1740:1880], cv2.COLOR_RGB2GRAY) < 205
    mata = cv2.dilate(mata, np.ones((9, 9), np.uint8))
    hueco |= cv2.resize(mata, (ancho // k, alto // k), interpolation=cv2.INTER_NEAREST) > 0
    grande = cv2.resize(armoniza(chica.astype(np.float64), hueco[y0:y1, x0:x1]).astype(np.float32),
                        ((x1 - x0) * k, (y1 - y0) * k), interpolation=cv2.INTER_CUBIC)
    # El grano del papel sale de un pedazo limpio de la misma ventana.
    muestra = foto[470:570, 1690:1750].astype(np.float32)
    grano = muestra - cv2.GaussianBlur(muestra, (0, 0), 6)
    grano = np.tile(np.block([[[grano], [grano[:, ::-1]]], [[grano[::-1]], [grano[::-1, ::-1]]]]), (4, 7, 1))
    parche = foto.astype(np.float32)
    parche[y0 * k:y1 * k, x0 * k:x1 * k] = grande + grano[:grande.shape[0], :grande.shape[1]]
    # La orilla se funde despacio con las manchas de acuarela, sin pisar lo que está delante.
    orilla = cv2.dilate(ventana, np.ones((25, 25), np.uint8))
    for a, b, c, d in ((1100, 655, 1312, 824), (1748, 740, 1900, 824)):
        orilla[b:d, a:c] = 0
    orilla[822:] = 0
    a = np.maximum(suaviza(orilla, 7), ventana[..., None] / 255)
    a[:450] = a[:, 1789:] = 0
    a[:620] *= 1 - suaviza(mata * 255, 1)[:620]
    fondo = (parche * a + fondo * (1 - a)).clip(0, 255).astype(np.uint8)

    # Repisa y cubierta: cada renglón sigue parejo desde un tramo limpio de la derecha.
    for y in range(822, 932):
        a, b = (1738, 1754) if y < 858 else (1754, 1758) if y < 890 else (1790, 1830)
        fondo[y, quitar[y] > 0] = foto[y, a:b].mean(0)
    # Mueble de la derecha: se baja por columnas entre lo que se ve arriba y abajo de la mano.
    arriba, abajo = foto[936:950].mean(0), foto[1036:1042].mean(0)
    for y in range(932, 1047):
        t = np.clip((y - 943) / 95, 0, 1)
        tramo = np.where(quitar[y] > 0)[0]
        derecha = tramo[tramo > 1724]
        fondo[y, derecha] = arriba[derecha] * (1 - t) + abajo[derecha] * t
        izquierda = tramo[tramo <= 1724]
        fondo[y, izquierda] = foto[y, 1288:1296].mean(0)
    return Image.fromarray(fondo)


def remata_cafetera(lienzo, foto):
    """El canto derecho de la cafetera, que quedaba detrás de un ala."""
    contorno = [(1286, 690), (1297, 689), (1304, 695), (1307, 706), (1307, 768)]
    cuerpo = np.asarray(lienzo).copy()
    for y in range(688, 768):
        muestra = foto[max(y, 713), 1279:1285] if y < 749 else foto[762:768, 1288:1294].mean(0, keepdims=True)[0]
        cuerpo[y, 1276:1312] = muestra.mean(0)
    capa = Image.new('L', MEDIDA)
    ImageDraw.Draw(capa).polygon([(1276, 688), *curva(contorno), (1276, 768)], fill=255)
    quitado = Image.fromarray(mascara(SILUETA, 9))
    lienzo.paste(Image.fromarray(cuerpo), mask=ImageChops.darker(capa, quitado))
    traza(lienzo, contorno, 2.6, (62, 48, 40), (1280, 670, 1325, 780))
    traza(lienzo, [(1291, 752), (1298, 748), (1307, 744)], 3, (62, 48, 40), (1280, 670, 1325, 780))


def remata_mata(lienzo):
    """El tallo de la mata colgante, que rozaba la punta del otro ala."""
    traza(lienzo, [(1787, 614), (1788, 630), (1789, 645), (1789, 660)], 2.4, (140, 138, 72), (1770, 600, 1800, 670))


def remata_asas(lienzo):
    """Los dos extremos del borde trenzado, que quedaban debajo de las manos."""
    sombra, trenza, trazo = (104, 62, 34), (190, 130, 74), (66, 32, 16)
    for lado in (1, -1):
        def p(x, y):
            # El asa derecha es el espejo de la izquierda y termina antes, donde empieza el pan.
            return (x, y) if lado == 1 else (max(3059 - x, 1698), y)
        cuadro = (1300, 960, 1400, 1040) if lado == 1 else (1660, 960, 1760, 1040)
        rellena(lienzo, [p(1339, 999), p(1345, 993), p(1358, 994), p(1363, 1001), p(1354, 1007), p(1347, 1016),
                         p(1341, 1009)], sombra, cuadro)
        rellena(lienzo, [p(1326, 984), p(1338, 978), p(1352, 978), p(1368, 987), p(1369, 1001), p(1352, 993),
                         p(1340, 995)], trenza, cuadro)
        traza(lienzo, [p(1323, 995), p(1325, 987), p(1331, 980), p(1341, 977), p(1354, 978), p(1369, 986)], 4, trazo, cuadro)
        traza(lienzo, [p(1339, 998), p(1345, 993), p(1355, 994), p(1369, 1002)], 3, trazo, cuadro)
        for x in (1343, 1355):
            traza(lienzo, [p(x, 979), p(x + 3, 986), p(x + 2, 993)], 2, trazo, cuadro)


def pon_personaje(lienzo, personaje, escala=0.65, donde=(1233, 490)):
    """Pompón Dulce detrás de la canasta, con la sombra que deja en el mueble."""
    dibujo = Image.open(personaje).convert('RGBA')
    dibujo = dibujo.resize([round(l * escala) for l in dibujo.size], Image.LANCZOS)
    capa = Image.new('RGBA', MEDIDA)
    capa.paste(dibujo, donde)
    capa.paste((0, 0, 0, 0), (0, 992, 1700, 1312))     # las patas quedan detrás del mostrador
    alfa = np.asarray(capa.getchannel('A'))
    sombra = cv2.GaussianBlur(np.roll(alfa, (10, 8), (0, 1)), (0, 0), 12).astype(np.float32) / 255
    sombra[:826] *= 0
    base = np.asarray(lienzo).astype(np.float32) * (1 - 0.26 * sombra[..., None])
    salida = Image.fromarray(base.clip(0, 255).astype(np.uint8))
    salida.paste(capa.convert('RGB'), mask=capa.getchannel('A'))
    return salida, alfa


def pon_canasta(lienzo, foto, frente, silueta):
    """La canasta y el pan otra vez al frente, con su sombra sobre quien atiende."""
    sombra = cv2.GaussianBlur(np.roll(frente, -8, 0), (0, 0), 11).astype(np.float32) / 255
    sombra *= silueta.astype(np.float32) / 255 * 0.34
    base = np.asarray(lienzo).astype(np.float32)
    tinte = np.array([96, 40, 60], np.float32)
    base = base * (1 - sombra[..., None]) + tinte * sombra[..., None]
    a = suaviza(frente, 0.8)
    junta = np.asarray(foto).astype(np.float32) * a + base * (1 - a)
    return Image.fromarray(junta.clip(0, 255).astype(np.uint8))


def rehace_letrero(lienzo, letra_del_letrero):
    """Borra la primera línea de la cinta y la escribe de nuevo sobre el mismo arco."""
    foto = np.asarray(lienzo).copy()
    zona = mascara([(1095, 165), (1300, 130), (1530, 118), (1760, 130), (1962, 165), (1962, 240), (1900, 234),
                    (1820, 224), (1715, 213), (1640, 208), (1530, 204), (1420, 208), (1345, 213), (1240, 224),
                    (1160, 234), (1100, 240)])
    letras = ((cv2.cvtColor(foto, cv2.COLOR_RGB2GRAY) < 190) & (zona > 0)).astype(np.uint8) * 255
    letras = cv2.dilate(letras, np.ones((9, 9), np.uint8))
    limpio = cv2.inpaint(foto, letras, 7, cv2.INPAINT_TELEA)
    base = Image.fromarray(limpio)

    # El arco pasa por la línea de base de las letras originales: extremos en y=228 y centro en y=194.
    centro, y_centro, y_extremo, medio = 1531, 194, 228, 415
    radio = (medio ** 2 + (y_extremo - y_centro) ** 2) / (2 * (y_extremo - y_centro))
    tipo = ImageFont.truetype(letra_del_letrero, 300)
    largo = tipo.getlength(LETRERO)
    escala = 2 * medio / largo
    capa = Image.new('L', MEDIDA)
    for i, letra in enumerate(LETRERO):
        if letra == ' ':
            continue
        # La posición de cada letra respeta el espaciado (kerning) de la palabra completa.
        antes = tipo.getlength(LETRERO[:i + 1]) - tipo.getlength(letra)
        ancho = tipo.getlength(letra)
        angulo = ((antes + ancho / 2) * escala - medio) / radio
        x, y = centro + radio * math.sin(angulo), y_centro + radio * (1 - math.cos(angulo))
        hoja = Image.new('L', (900, 900))
        ImageDraw.Draw(hoja).text((450 - ancho / 2, 450), letra, font=tipo, fill=255, anchor='ls')
        c, s = math.cos(angulo) / escala, math.sin(angulo) / escala
        puesta = hoja.filter(ImageFilter.GaussianBlur(0.45 / escala)).transform(
            MEDIDA, Image.AFFINE, (c, s, 450 - c * x - s * y, -s, c, 450 + s * x - c * y), Image.BICUBIC)
        capa = Image.fromarray(np.maximum(np.asarray(capa), np.asarray(puesta)))
    pinta(base, capa, CAFE, (0, 0))
    return base


def monta(original, personaje, letra):
    """La lámina nueva, a su tamaño completo."""
    foto = Image.open(original).convert('RGB')
    if foto.size != MEDIDA:
        raise ValueError('la lámina mide %s y se esperaba %s' % (foto.size, MEDIDA))
    pixeles = np.asarray(foto)
    escena = reconstruye_fondo(pixeles)
    remata_cafetera(escena, pixeles)
    remata_mata(escena)
    escena, silueta = pon_personaje(escena, personaje)
    escena = pon_canasta(escena, foto, separa_canasta(pixeles), silueta)
    remata_asas(escena)
    return rehace_letrero(escena, letra)


def exporta(lamina, carpeta):
    """Los mismos tamaños y calidades que las demás tiendas (herramientas/interiores/imagenes.py)."""
    carpeta, (w, h) = Path(carpeta), lamina.size
    for ancho in ANCHOS:
        chica = lamina.resize((ancho, round(h * ancho / w)), Image.LANCZOS)
        chica.save(carpeta / ('panaderia-%d.webp' % ancho), quality=84, method=6)
        chica.save(carpeta / ('panaderia-%d.avif' % ancho), quality=60, speed=5)
    lado, cx, cy = h * 0.56, w / 2, h * 0.60
    retrato = lamina.crop([round(v) for v in (cx - lado / 2, cy - lado / 2, cx + lado / 2, cy + lado / 2)])
    retrato.resize((480, 480), Image.LANCZOS).save(carpeta / 'panaderia-retrato.webp', quality=86, method=6)
