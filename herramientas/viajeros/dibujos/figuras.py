"""Las figuras recortadas de los 41 retratos: salen de ``img/avatares/<id>-c.webp`` y se quedan con el fondo transparente.

Los retratos de JROV vienen sobre un color casi liso. Se ajusta ese fondo como un plano (tiene un poco de degradado), se inunda desde
la orilla todo lo que se le parece y el borde que queda se vuelve translúcido en la medida en que se aparta del fondo, sin arrastrar su
color. Lo que está encerrado por la figura no se toca: varias panzas son del mismo tono que el fondo.

Dos retratos piden algo más: Rebote trae sombra y rayitas de movimiento, que no son parte de su cuerpo, y Lucero viene en un círculo de
noche, así que su contorno va trazado a mano (LUCERO).
"""
import os

import numpy as np
from PIL import Image, ImageChops, ImageDraw, ImageFilter

LADO = 256
SE_PARECE = 26
ORILLA = 14
BORDE_DE_CALCOMANIA = 7

# Rectángulos (x0, y0, x1, y1) que se vacían porque no son de la figura.
SOBRA = {'r-rebote': ((70, 206, 190, 236), (195, 98, 216, 134))}

# Contorno por fuera de la raya, en píxeles del retrato. «None» marca una esquina: ahí termina una curva y empieza otra.
LUCERO = [
    (141, 20.3), (147, 22), (152, 28.5), (157, 38), (162, 53), (166, 64), (168.5, 69), None,
    (168.5, 69), (180, 70), (195, 73.5), (210, 78.5), (218.5, 83), (223, 89), (222.5, 96), (217, 106), (207, 120), (197, 130), (189.5, 137), None,
    (189.5, 137), (190.5, 147), (191.5, 160), (190.5, 171), (187.5, 177.5), (181, 179.3), (170, 176), (160, 171.8), None,
    (160, 171.8), (166, 177), (177, 188.5), (181.3, 196), (180, 202), (174, 205.8), (166, 205.8), (161, 203.5), None,
    (161, 203.5), (161.5, 209), (162, 214.5), None,
    (162, 214.5), (170, 217), (180, 217.8), (190, 215.5), (198, 209), (203, 200), (204.5, 188), (204, 178), (202.7, 168), (203.5, 160), (207, 155),
    (214, 153.5), (219, 150), (224, 147.5), (230, 149), (234, 154), (234, 159), (240, 163.5), (242.3, 171), (241, 178), (235, 182.8), (228, 180), (224, 177), None,
    (224, 177), (219, 180), (217, 187), (216, 197), (213, 208), (206, 219), (196, 226.5), (183, 230), (170, 229), (161.5, 227), None,
    (161.5, 227), (161, 234), (162.8, 242), (159, 248), (151, 250), (143, 246), (137, 238), (133, 230.5), None,
    (133, 230.5), (126, 231), (119.5, 230.5), None,
    (119.5, 230.5), (116, 238), (110, 245), (101, 247.8), (94, 245), (93, 239), (96, 233), None,
    (96, 233), (95, 226), (92, 213), (90.5, 203.5), None,
    (90.5, 203.5), (84, 204.3), (75, 202.7), (69.3, 197), (71, 190), (80, 182.5), (89, 175.5), (95, 169.5), None,
    (95, 169.5), (85, 171.8), (74, 173), (63, 172), (58.3, 166), (57.3, 155), (59, 144), (63.8, 130.5), None,
    (63.8, 130.5), (57, 118.5), (48, 102.5), (43, 89), (41.3, 77), (45, 70.3), (55, 67), (70, 65), (92, 65), None,
    (92, 65), (98, 57), (110, 43), (122, 31), (133, 22.5), (141, 20.3),
]


def _crece(mancha: np.ndarray) -> np.ndarray:
    crecida = mancha.copy()
    crecida[1:] |= mancha[:-1]
    crecida[:-1] |= mancha[1:]
    crecida[:, 1:] |= mancha[:, :-1]
    crecida[:, :-1] |= mancha[:, 1:]
    return crecida


def _inunda(semilla: np.ndarray, puede: np.ndarray) -> np.ndarray:
    mancha = semilla & puede
    while True:
        crecida = _crece(mancha) & puede
        if crecida.sum() == mancha.sum():
            return mancha
        mancha = crecida


def _fondo(pixeles: np.ndarray) -> np.ndarray:
    alto, ancho, _ = pixeles.shape
    y, x = np.mgrid[:alto, :ancho].astype(np.float32)
    anillo = np.zeros((alto, ancho), bool)
    anillo[:ORILLA] = anillo[-ORILLA:] = True
    anillo[:, :ORILLA] = anillo[:, -ORILLA:] = True
    liso = anillo & (np.abs(pixeles - np.median(pixeles[anillo], 0)).max(-1) < SE_PARECE)
    puntos = np.stack([np.ones(liso.sum()), x[liso], y[liso]], 1)
    plano = np.linalg.lstsq(puntos, pixeles[liso], rcond=None)[0]
    return plano[0] + x[..., None] * plano[1] + y[..., None] * plano[2]


def _sobre_liso(retrato: Image.Image, sobra=()) -> Image.Image:
    pixeles = np.asarray(retrato).astype(np.float32)
    fondo = _fondo(pixeles)
    lejos = np.clip(np.abs(pixeles - fondo).max(-1), 0, 255).astype(np.uint8)
    lejos = np.asarray(Image.fromarray(lejos).filter(ImageFilter.MedianFilter(3))).astype(np.float32)
    parecido = lejos < SE_PARECE
    orilla = np.zeros_like(parecido)
    orilla[0] = orilla[-1] = orilla[:, 0] = orilla[:, -1] = True
    vacio = _inunda(orilla, parecido)
    for x0, y0, x1, y1 in sobra:
        vacio[y0:y1, x0:x1] = True
    contorno = _crece(_crece(vacio)) & ~vacio
    pleno = np.asarray(Image.fromarray(lejos.astype(np.uint8)).filter(ImageFilter.MaxFilter(5))).astype(np.float32)
    alfa = np.where(vacio, 0, 1.0)
    alfa = np.where(contorno, np.clip(lejos / np.maximum(pleno, 40), 0, 1), alfa)
    color = (pixeles - (1 - alfa[..., None]) * fondo) / np.maximum(alfa[..., None], .08)
    return Image.fromarray(np.dstack([np.clip(color, 0, 255), alfa * 255]).astype(np.uint8), 'RGBA')


def _curva(puntos: list, pasos: int = 12) -> list:
    """Catmull-Rom: pasa por todos los puntos."""
    guia = [puntos[0], *puntos, puntos[-1]]
    linea = []
    for a, b, c, d in zip(guia, guia[1:], guia[2:], guia[3:]):
        for paso in range(pasos):
            t = paso / pasos
            linea.append(tuple(.5 * (2 * q + (r - p) * t + (2 * p - 5 * q + 4 * r - s) * t * t + (3 * q - p - 3 * r + s) * t ** 3)
                               for p, q, r, s in zip(a, b, c, d)))
    return linea + [puntos[-1]]


def _con_trazo(retrato: Image.Image, trazo: list) -> Image.Image:
    fino = 8
    linea, tramo = [], []
    for punto in [*trazo, None]:
        if punto is None:
            linea += _curva(tramo)
            tramo = []
        else:
            tramo.append(punto)
    mascara = Image.new('L', (LADO * fino, LADO * fino))
    ImageDraw.Draw(mascara).polygon([(x * fino, y * fino) for x, y in linea], fill=255)
    figura = retrato.convert('RGBA')
    figura.putalpha(mascara.resize((LADO, LADO), Image.LANCZOS))
    return figura


def _al_ras(figura: Image.Image) -> Image.Image:
    """La figura sin aire alrededor: así se para justo donde se la ponga y se toca justo donde se ve."""
    return figura.crop(figura.getchannel('A').point(lambda valor: 255 if valor > 12 else 0).getbbox())


def _en_cuadro(figura: Image.Image, margen: int) -> Image.Image:
    """La figura completa, centrada en un cuadro."""
    escala = min(1, (LADO - 2 * margen) / max(figura.size))
    figura = figura.resize((round(figura.width * escala), round(figura.height * escala)), Image.LANCZOS)
    lienzo = Image.new('RGBA', (LADO, LADO))
    lienzo.paste(figura, ((LADO - figura.width) // 2, (LADO - figura.height) // 2))
    return lienzo


def figura(carpeta: str, nombre: str) -> Image.Image:
    retrato = Image.open(os.path.join(carpeta, nombre + '-c.webp')).convert('RGB')
    recorte = _con_trazo(retrato, LUCERO) if nombre == 'r-lucero' else _sobre_liso(retrato, SOBRA.get(nombre, ()))
    return _al_ras(recorte)


def calcomania(recorte: Image.Image) -> Image.Image:
    """La misma figura con su borde blanco troquelado."""
    figura_chica = _en_cuadro(recorte, BORDE_DE_CALCOMANIA + 3)
    silueta = figura_chica.getchannel('A')
    fino = silueta.resize((LADO * 2, LADO * 2), Image.LANCZOS).point(lambda valor: 255 if valor > 90 else 0)
    # Una orilla recta desenfocada baja a 14 de 255 a 1.6 veces el radio: así el borde sale parejo y con las esquinas redondas.
    borde = fino.filter(ImageFilter.GaussianBlur(BORDE_DE_CALCOMANIA * 2 / 1.6)).point(lambda valor: 255 if valor > 14 else 0)
    borde = borde.filter(ImageFilter.GaussianBlur(2)).resize((LADO, LADO), Image.LANCZOS)
    papel = Image.new('RGBA', (LADO, LADO), (255, 255, 255, 0))
    papel.putalpha(ImageChops.lighter(borde, silueta))
    papel.alpha_composite(figura_chica)
    return papel
