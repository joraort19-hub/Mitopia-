"""Frascos provisionales: un dibujo de JROV que sobraba, con el colgante de su clase y otro color de líquido.

Sirven mientras JROV dibuja los que faltan (``datos/dibujos.json``, «provisionales»; la lista de lo que falta está en
``herramientas/taller/datos/pendientes.json``). Nada se dibuja de nuevo: cada parte sale de un original suyo.
"""
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

_CONTORNO = 92              # un punto con menos luz que esto es la línea de tinta que rodea cada colgante
_ANCHO_DEL_CONTORNO = 13


def colgante(original: Image.Image, centro, radio: int) -> Image.Image:
    """El colgante, recortado por su contorno de tinta: se rellena desde el centro hasta la línea y se suma la línea."""
    x, y = centro
    trozo = original.crop((x - radio, y - radio, x + radio, y + radio)).convert('RGBA')
    tinta = trozo.convert('RGB').convert('L').point(lambda luz: 0 if luz < _CONTORNO else 255)
    ImageDraw.floodfill(tinta, (radio, radio), 128)
    forma = tinta.point(lambda valor: 255 if valor == 128 else 0)
    forma = forma.filter(ImageFilter.MaxFilter(_ANCHO_DEL_CONTORNO * 4 + 1)).filter(ImageFilter.MinFilter(_ANCHO_DEL_CONTORNO * 2 + 1))
    trozo.putalpha(forma.filter(ImageFilter.GaussianBlur(1.2)))
    return trozo.crop(forma.getbbox())


def _en_rango(tono, de, hasta):
    return (tono >= de) & (tono <= hasta) if de <= hasta else (tono >= de) | (tono <= hasta)


def _dentro(tamano, esquinas):
    zona = Image.new('1', tamano)
    ImageDraw.Draw(zona).polygon([(x * tamano[0], y * tamano[1]) for x, y in esquinas], fill=1)
    return np.asarray(zona)


def tinta(dibujo: Image.Image, reglas, zonas) -> Image.Image:
    """Cambia de color los tonos ``de`` por el tono ``a``. ``junta`` acerca los vecinos (0 los hace uno solo), ``luz`` y ``color``
    aclaran y avivan, y ``zona`` (una de ``zonas``, en partes del lienzo) dice en qué parte del frasco."""
    puntos = np.asarray(dibujo.convert('RGBA')).astype(np.float32) / 255
    color, opaco = puntos[..., :3], puntos[..., 3:]
    for regla in reglas:
        mayor, menor = color.max(axis=2), color.min(axis=2)
        croma = mayor - menor
        seguro = np.where(croma > 1e-4, croma, 1)
        rojo, verde, azul = color[..., 0], color[..., 1], color[..., 2]
        tono = np.where(mayor == rojo, ((verde - azul) / seguro) % 6,
                        np.where(mayor == verde, (azul - rojo) / seguro + 2, (rojo - verde) / seguro + 4)) * 60
        de, hasta = regla['de']
        toca = _en_rango(tono, de, hasta) & (croma > 0.05)
        if 'zona' in regla:
            toca &= _dentro(dibujo.size, zonas[regla['zona']])
        medio = (de + ((hasta - de) % 360) / 2) % 360
        nuevo = (regla['a'] + (((tono - medio + 180) % 360) - 180) * regla.get('junta', 1)) % 360
        luz = np.clip(mayor * regla.get('luz', 1), 0, 1)
        viveza = np.clip(croma / np.where(mayor > 1e-4, mayor, 1) * regla.get('color', 1), 0, 1)
        parte = nuevo / 60
        bajo = luz * (1 - viveza)
        x = bajo + (luz - bajo) * (1 - np.abs(parte % 2 - 1))
        tramo = parte.astype(int) % 6
        nuevos = np.stack([np.choose(tramo, [luz, x, bajo, bajo, x, luz]), np.choose(tramo, [x, luz, luz, x, bajo, bajo]),
                           np.choose(tramo, [bajo, bajo, x, luz, luz, x])], axis=2)
        peso = Image.fromarray((toca * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.5))
        peso = np.asarray(peso)[..., None] / 255
        color = color * (1 - peso) + nuevos * peso
    return Image.fromarray((np.concatenate([color, opaco], axis=2) * 255).round().astype(np.uint8), 'RGBA')


def sin_adornos(dibujo: Image.Image) -> Image.Image:
    """Deja solo el frasco: quita el resplandor y los copos que flotan alrededor."""
    opaco = dibujo.getchannel('A').point(lambda valor: 255 if valor > 235 else 0)
    ImageDraw.floodfill(opaco, (dibujo.width // 2, dibujo.height * 3 // 5), 128)
    frasco = opaco.point(lambda valor: 255 if valor == 128 else 0).filter(ImageFilter.MaxFilter(5))
    limpio = dibujo.copy()
    limpio.putalpha(Image.composite(dibujo.getchannel('A'), Image.new('L', dibujo.size), frasco))
    return limpio


def con_colgante(dibujo: Image.Image, prenda: Image.Image, centro, escala: float) -> Image.Image:
    """Pone la prenda encima, centrada en ese punto del lienzo."""
    prenda = prenda.resize((round(prenda.width * escala), round(prenda.height * escala)), Image.LANCZOS)
    puesto = dibujo.copy()
    puesto.alpha_composite(prenda, (centro[0] - prenda.width // 2, centro[1] - prenda.height // 2))
    return puesto
