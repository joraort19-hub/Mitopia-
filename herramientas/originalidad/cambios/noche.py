"""El mapa de noche sale del de día: más oscuro, menos vivo y hacia el azul, con las ventanas y los faroles encendidos. Los letreros se
quedan como de día, para que se lean.
"""
import numpy as np
from PIL import Image, ImageDraw, ImageEnhance, ImageFilter

from cambios.zonas import Letrero

BRILLO, VIVEZA = .52, .75
AZUL, CUANTO_AZUL = (40, 60, 125), .28
LUZ, CUANTA_LUZ, HALO = (255, 214, 120), .85, 3
SOMBRA, CUANTA_SOMBRA, BAJA, DIFUMINA = (60, 45, 50), .28, 4, 5      # la que da la placa de un letrero


def _encendido(dia: np.ndarray) -> np.ndarray:
    """Qué puntos son una luz: los de amarillo muy claro."""
    rojo, verde, azul = (dia[..., canal].astype(int) for canal in range(3))
    return (rojo > 238) & (verde > 185) & (azul < 110) & (rojo - azul > 130)


def _placas(tamano: tuple[int, int], letreros: list[Letrero], escala: float) -> Image.Image:
    """La silueta de todos los letreros, a su medida en la ilustración."""
    fino = 2                                                         # se dibuja al doble y se reduce: orillas sin dientes
    silueta = Image.new('L', (tamano[0] * fino, tamano[1] * fino), 0)
    pluma = ImageDraw.Draw(silueta)
    for letrero in letreros:
        x, y, ancho, alto, radio = (medida * escala * fino for medida in letrero)
        pluma.rounded_rectangle((x, y, x + ancho, y + alto), radio, fill=255)
    return silueta.resize(tamano, Image.LANCZOS)


def _mezcla(abajo: np.ndarray, arriba, cuanto: Image.Image, fuerza: float = 1.) -> np.ndarray:
    peso = np.asarray(cuanto).astype(float)[..., None] / 255 * fuerza
    return abajo * (1 - peso) + np.asarray(arriba, float) * peso


def de_noche(dia: Image.Image, letreros: list[Letrero], escala: float) -> Image.Image:
    """``escala``: cuántos puntos de la ilustración mide uno de la página, que es en lo que vienen los letreros."""
    apagado = ImageEnhance.Color(ImageEnhance.Brightness(dia).enhance(BRILLO)).enhance(VIVEZA)
    pintado = np.asarray(Image.blend(apagado, Image.new('RGB', dia.size, AZUL), CUANTO_AZUL)).astype(float)
    luces = Image.fromarray(_encendido(np.asarray(dia)).astype(np.uint8) * 255).filter(ImageFilter.GaussianBlur(HALO))
    pintado = _mezcla(pintado, LUZ, luces, CUANTA_LUZ)
    placas = _placas(dia.size, letreros, escala)
    sombra = Image.new('L', dia.size, 0)
    sombra.paste(placas, (0, BAJA))
    pintado = _mezcla(pintado, SOMBRA, sombra.filter(ImageFilter.GaussianBlur(DIFUMINA)), CUANTA_SOMBRA)
    return Image.fromarray(_mezcla(pintado, np.asarray(dia), placas).round().clip(0, 255).astype(np.uint8))
