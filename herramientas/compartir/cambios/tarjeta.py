"""Arma compartir.jpg: el letrero de Bosque dorado y unos Mitpets en el claro del bosque.

Todo es de los dibujos de JROV. Qué Mitpets salen, de qué alto y dónde se paran lo dice datos/tarjeta.json. Los chats que recortan la
imagen en cuadro se quedan con el centro: ahí tiene que caber el nombre completo (lo mira pruebas/prueba_tarjeta.py).
"""
import io

from PIL import Image, ImageDraw, ImageFilter

from comun.sitio import Sitio

from cambios import LETRERO, dato

SOMBRA = (16, 22, 6)
CALIDAD = 88


def configura(argumentos) -> None:
    """Este paso no tiene opciones propias."""


def _al_ancho(dibujo: Image.Image, ancho: int) -> Image.Image:
    return dibujo.resize((ancho, round(dibujo.height * ancho / dibujo.width)), Image.LANCZOS)


def _sin_margen(dibujo: Image.Image) -> Image.Image:
    return dibujo.crop(dibujo.getchannel('A').getbbox())


def fondo(escena: Image.Image, medidas: tuple[int, int]) -> Image.Image:
    """La escena a todo el ancho de la tarjeta, con el suelo completo: lo que sobra se quita de arriba."""
    escena = _al_ancho(escena.convert('RGBA'), medidas[0])
    return escena.crop((0, escena.height - medidas[1], *escena.size))


def _oscurece(tarjeta: Image.Image, mancha: Image.Image, suavidad: int) -> None:
    """Pone una sombra con la forma de ``mancha`` (una opacidad del tamaño de la tarjeta)."""
    sombra = Image.new('RGBA', tarjeta.size, SOMBRA)
    sombra.putalpha(mancha.filter(ImageFilter.GaussianBlur(suavidad)))
    tarjeta.alpha_composite(sombra)


def cuelga(tarjeta: Image.Image, letrero: Image.Image, arriba: int) -> tuple[int, int, int, int]:
    """El letrero centrado, con su sombra en el bosque. Devuelve la caja que ocupa."""
    izquierda = (tarjeta.width - letrero.width) // 2
    mancha = Image.new('L', tarjeta.size)
    mancha.paste(letrero.getchannel('A').point(lambda opacidad: opacidad * 3 // 5), (izquierda, arriba + 9))
    _oscurece(tarjeta, mancha, 11)
    tarjeta.alpha_composite(letrero, (izquierda, arriba))
    return izquierda, arriba, izquierda + letrero.width, arriba + letrero.height


def para(tarjeta: Image.Image, mitpet: Image.Image, alto: int, centro: int, suelo: int) -> tuple[int, int, int, int]:
    """Un Mitpet de pie en el pasto, con su sombra. Devuelve la caja que ocupa."""
    mitpet = mitpet.resize((round(mitpet.width * alto / mitpet.height), alto), Image.LANCZOS)
    izquierda, medio = centro - mitpet.width // 2, mitpet.width * 2 // 5
    for ancho, grueso, fuerza, suavidad in ((medio, 15, 150, 9), (medio * 3 // 4, 7, 130, 4)):
        mancha = Image.new('L', tarjeta.size)
        ImageDraw.Draw(mancha).ellipse((centro - ancho, suelo - 4 - grueso, centro + ancho, suelo - 4 + grueso), fill=fuerza)
        _oscurece(tarjeta, mancha, suavidad)
    tarjeta.alpha_composite(mitpet, (izquierda, suelo - alto))
    return izquierda, suelo - alto, izquierda + mitpet.width, suelo


def arma(sitio: Sitio, receta: dict) -> tuple[Image.Image, dict[str, tuple]]:
    """La tarjeta y la caja que ocupa en ella cada cosa («letrero» y cada Mitpet)."""
    tarjeta = fondo(Image.open(sitio.ruta(receta['escena'])), tuple(receta['medidas']))
    letrero = _al_ancho(Image.open(LETRERO).convert('RGBA'), receta['letrero']['ancho'])
    cajas = {'letrero': cuelga(tarjeta, letrero, receta['letrero']['arriba'])}
    for quien in receta['mitpets']:
        dibujo = _sin_margen(Image.open(sitio.ruta('img/especies/%s.webp' % quien['especie'])).convert('RGBA'))
        cajas[quien['especie']] = para(tarjeta, dibujo, quien['alto'], quien['centro'], quien['suelo'])
    return tarjeta.convert('RGB'), cajas


def ejecuta(opciones) -> None:
    sitio, receta = Sitio(opciones.sitio), dato('tarjeta')
    tarjeta, _ = arma(sitio, receta)
    archivo = io.BytesIO()
    tarjeta.save(archivo, 'JPEG', quality=CALIDAD, optimize=True, progressive=True)
    cambio = sitio.escribe_bytes(receta['archivo'], archivo.getvalue())
    print('tarjeta: %s, %d KB%s' % (receta['archivo'], len(archivo.getvalue()) // 1024, '' if cambio else ' (ya estaba al día)'))
