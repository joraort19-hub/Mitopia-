"""El lema, en los seis estandartes que traían pintado otro: «Un mundo de criaturas digitales».

Borra ese renglón y escribe el lema con la misma curva de su listón (datos/estandartes.json, medida en el estandarte de 2640 de ancho). El
de celular es una ventana del mismo dibujo, centrada en el nombre, así que sale con las mismas medidas a otra escala.

Es un arreglo mientras JROV dibuja el estandarte nuevo, con Mitpets que sí existen: está en el Word de ilustraciones desde cero.
Un estandarte ya rotulado no se vuelve a guardar: se reconoce porque su renglón ya no tiene la letra de antes (``huellas.json``).
"""
import hashlib
import io
import json
import os

import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

from comun.sitio import Sitio

from cambios import CARPETA, dato

ANCHO, CENTRO = 2640, 1320            # las medidas de datos/estandartes.json
VENTANA = 2.6                         # el de celular mide 2.6 veces de ancho lo que mide de alto
DOS_VECES = 4                         # la letra se dibuja más grande y se achica: así sale tersa aunque vaya inclinada
TRAZO = 15                            # más ancho que cualquier trazo de la letra: al cerrar la imagen con esto, la letra desaparece
CALIDAD = 88
# Tamaño grande, el chico que sale de él y su ancho.
PAREJAS = (('-2640', '-1320', 1320), ('-m1200', '-m800', 800))
HUELLAS = os.path.join(CARPETA, 'datos', 'huellas.json')


def configura(argumentos) -> None:
    """Este paso no tiene opciones propias."""


def _curva(puntos: list[list[float]], escala: float, centro: float):
    """La parábola que pasa por los tres puntos, en las medidas de esta copia del estandarte."""
    x = [(px - CENTRO) * escala + centro for px, _ in puntos]
    return np.poly1d(np.polyfit(x, [py * escala for _, py in puntos], 2)), x[0], x[-1]


def _borra(puntos: np.ndarray, curva, desde: float, hasta: float, alto: tuple[float, float], lisa: bool) -> None:
    """Quita el renglón: cada punto de letra toma el color del listón que tiene alrededor."""
    margen = 8
    x0, x1 = int(desde - margen), int(hasta + margen)
    columnas = np.arange(x0, x1)
    apoyo = curva(columnas)
    y0, y1 = int(apoyo.min() - alto[0] - 30), min(int(apoyo.max() + alto[1] + 12), puntos.shape[0])
    zona = puntos[y0:y1, x0:x1, :3].astype(float)
    renglones = np.arange(y0, y1)[:, None]
    banda = (renglones > apoyo - alto[0]) & (renglones < apoyo + alto[1])
    if lisa:
        letra = banda
    else:
        imagen = Image.fromarray(zona.astype(np.uint8))
        cerrada = np.asarray(imagen.filter(ImageFilter.MaxFilter(TRAZO)).filter(ImageFilter.MinFilter(TRAZO))).astype(float)
        letra = banda & ((cerrada - zona).max(axis=2) > 14)
        letra = np.asarray(Image.fromarray(letra).convert('L').filter(ImageFilter.MaxFilter(7))) > 0
        letra &= banda
        zona[letra] = cerrada[letra]
    for _ in range(1500 if lisa else 250):                       # el color se corre de los bordes hacia adentro
        vecinos = (np.roll(zona, 1, 0) + np.roll(zona, -1, 0) + np.roll(zona, 1, 1) + np.roll(zona, -1, 1)) / 4
        zona[letra] = vecinos[letra]
    puntos[y0:y1, x0:x1, :3] = zona.round().astype(np.uint8)


def _escribe(imagen: Image.Image, lema: str, estilo: dict, curva, escala: float, centro: float) -> None:
    """Letra por letra, cada una derecha sobre su pedazo de curva."""
    ruta = os.path.join(CARPETA, 'recursos', 'letras', estilo['letra'] + '.woff2')
    ancho = estilo['ancho'] * escala
    cuerpo = 100 * ancho / ImageFont.truetype(ruta, 100).getlength(lema)
    letra = ImageFont.truetype(ruta, cuerpo * DOS_VECES)
    x0, y0 = int(centro - ancho / 2 - 20), int(curva(centro) - 90 * escala - 20)
    capa = Image.new('RGBA', (int(ancho + 40), int(180 * escala + 40)))
    grande = Image.new('L', (capa.width * DOS_VECES, capa.height * DOS_VECES))
    borde = Image.new('L', grande.size) if estilo.get('contorno') else None
    grueso = round(cuerpo * DOS_VECES * .12)
    pendiente = curva.deriv()
    for lugar in range(len(lema)):
        if lema[lugar] == ' ':
            continue
        antes, hasta_aqui = letra.getlength(lema[:lugar]), letra.getlength(lema[:lugar + 1])
        medio = centro - ancho / 2 + (antes + hasta_aqui) / 2 / DOS_VECES
        lado = int(cuerpo * DOS_VECES * 2.4)
        for hoja, trazo in ((borde, grueso), (grande, 0)):
            if hoja is None:
                continue
            una = Image.new('L', (lado, lado))
            ImageDraw.Draw(una).text((lado / 2, lado / 2), lema[lugar], font=letra, fill=255, anchor='ms', stroke_width=trazo)
            una = una.rotate(-np.degrees(np.arctan(pendiente(medio))), Image.BICUBIC)
            esquina = (round((medio - x0) * DOS_VECES - lado / 2), round((curva(medio) - y0) * DOS_VECES - lado / 2))
            hoja.paste(255, (*esquina, esquina[0] + lado, esquina[1] + lado), una)
    for hoja, color in ((borde, estilo.get('contorno')), (grande, estilo['tinta'])):
        if hoja is not None:
            mascara = hoja.resize(capa.size, Image.LANCZOS)
            alfa = imagen.getchannel('A')
            imagen.paste(tuple(color) + (255,), (x0, y0), mascara)
            imagen.putalpha(alfa)


def rotula(imagen: Image.Image, estilo: dict, lema: str) -> Image.Image:
    """El estandarte con el lema en lugar de lo que decía."""
    de_celular = imagen.width / imagen.height < VENTANA + .5
    alto = estilo['alto_del_dibujo']
    escala = imagen.height / alto if de_celular else imagen.width / ANCHO
    centro = imagen.width / 2
    curva, desde, hasta = _curva(estilo['curva'], escala, centro)
    puntos = np.asarray(imagen).copy()
    _borra(puntos, curva, desde, hasta, tuple(medida * escala for medida in estilo['alto']), estilo.get('lisa', False))
    nueva = Image.fromarray(puntos, 'RGBA')
    _escribe(nueva, lema, estilo, curva, escala, centro)
    return nueva


def _huella(ruta: str) -> str:
    with open(ruta, 'rb') as archivo:
        return hashlib.sha256(archivo.read()).hexdigest()[:16]


def ejecuta(opciones) -> None:
    sitio, lema = Sitio(opciones.sitio), dato('identidad')['lema']
    hechas = json.load(open(HUELLAS, encoding='utf-8')) if os.path.exists(HUELLAS) else {}
    rotulados = []
    for tema, estilo in dato('estandartes').items():
        with Image.open(sitio.ruta('img/pieles/%s-2640.webp' % tema)) as grande:
            estilo['alto_del_dibujo'] = grande.height
        for grande, chico, ancho in PAREJAS:
            relativa, menor = ('img/pieles/%s%s.webp' % (tema, sufijo) for sufijo in (grande, chico))
            if hechas.get(relativa) == _huella(sitio.ruta(relativa)):
                continue
            with Image.open(sitio.ruta(relativa)) as abierta:
                nueva = rotula(abierta.convert('RGBA'), estilo, lema)
            for destino, medida in ((relativa, nueva), (menor, nueva.resize((ancho, round(ancho * nueva.height / nueva.width)), Image.LANCZOS))):
                salida = io.BytesIO()
                medida.save(salida, 'WEBP', quality=CALIDAD, method=6)
                sitio.escribe_bytes(destino, salida.getvalue())
            hechas[relativa] = _huella(sitio.ruta(relativa))
            rotulados.append(relativa)
    with open(HUELLAS, 'w', encoding='utf-8') as archivo:
        json.dump(hechas, archivo, indent=1, sort_keys=True)
        archivo.write('\n')
    print('estandartes: %s' % (', '.join(rotulados) or 'todo estaba al día'))
