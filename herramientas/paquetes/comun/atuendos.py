"""Dónde se dibuja cada accesorio sobre la criatura (tabla N24A de los motores).

Es la misma regla con la que v24.3 integró los 144 accesorios (herramientas/objetos24/objetos243.py), escrita
una sola vez para los paquetes: un dibujo nuevo de un accesorio que ya existe cae donde caía el anterior.
La criatura ocupa un cuadro de 200 × 200; las cajas son ``[x, y, ancho, alto]`` en esas unidades.
"""
from .texto import comparable

# ranura → (centro x, centro y, ancho máximo, alto máximo); las piezas de espalda dependen de qué son
_EN_LA_ESPALDA = {
    'mochila': (146, 112, 96, 96),
    'escudo': (40, 125, 95, 95),
    'capa': (100, 150, 200, 150),
    'alas': (100, 100, 232, 140),
    'estandarte': (170, 80, 90, 180),
}
ALARGADO = 0.62          # ancho ÷ alto por debajo del cual algo que va en la mano se sostiene más arriba


def _clase_de_espalda(nombre: str) -> str:
    nombre = comparable(nombre)
    for clase in ('escudo', 'capa', 'alas'):
        if nombre.startswith(clase):
            return clase
    return 'estandarte' if 'estandarte' in nombre else 'mochila'


def caja_sobre_la_criatura(ranura: str, nombre: str, aspecto: float) -> list[float]:
    """Caja del accesorio según su ranura, su nombre y la proporción (ancho ÷ alto) de su dibujo."""
    def que_quepa(ancho_maximo: float, alto_maximo: float) -> tuple[float, float]:
        ancho = min(ancho_maximo, alto_maximo * aspecto)
        return ancho, ancho / aspecto

    nombre = comparable(nombre)
    if ranura == 'espalda':
        centro_x, centro_y, ancho_maximo, alto_maximo = _EN_LA_ESPALDA[_clase_de_espalda(nombre)]
        ancho, alto = que_quepa(ancho_maximo, alto_maximo)
        caja = [centro_x - ancho / 2, centro_y - alto / 2, ancho, alto]
    elif ranura == 'cabeza':                                   # apoyado sobre la coronilla
        ancho, alto = que_quepa(104, 78)
        caja = [100 - ancho / 2, 50 - alto, ancho, alto]
    elif ranura == 'cara':
        if nombre.startswith('monoculo'):                      # sobre un solo ojo
            ancho, alto = que_quepa(40, 52)
            caja = [122 - ancho / 2, 90 - alto / 2, ancho, alto]
        else:
            ancho, alto = que_quepa(92, 48)
            caja = [100 - ancho / 2, 88 - alto / 2, ancho, alto]
    elif ranura == 'cuello':                                   # cuelga desde el cuello
        if nombre.startswith(('bufanda', 'collar')):
            ancho, alto = que_quepa(92, 74)
            caja = [100 - ancho / 2, 110, ancho, alto]
        else:
            ancho, alto = que_quepa(54, 62)
            caja = [100 - ancho / 2, 116, ancho, alto]
    elif ranura == 'pies':
        ancho, alto = que_quepa(86, 44)
        caja = [100 - ancho / 2, 178 - alto / 2, ancho, alto]
    elif ranura == 'mano':
        if aspecto < ALARGADO:
            ancho, alto = que_quepa(64, 100)
            caja = [156 - ancho / 2, 118 - alto / 2, ancho, alto]
        else:
            ancho, alto = que_quepa(66, 74)
            caja = [156 - ancho / 2, 128 - alto / 2, ancho, alto]
    else:
        raise ValueError('ranura desconocida: %s' % ranura)
    return [round(valor, 1) for valor in caja]
