"""Piezas que crecen con lo que llevan dentro: un botón, un listón, un marco.

El navegador estira una imagen por partes: las puntas (o las esquinas) se quedan como son y el tramo de en medio se repite. JROV
las dibuja enteras, así que aquí se busca en su propio dibujo un tramo cuyo final case con su principio y con la otra punta, y la
pieza se guarda compacta: punta, un tramo y punta. Nada se deforma y no se le nota la costura.
"""
import numpy as np

COSTURA = 10             # cuántos pixeles se comparan y se funden a cada lado de una unión
LARGO = .06               # lo que cuesta repetir todo lo que hay entre las puntas: entre dos tramos que casan igual, el corto


def _a_numeros(dibujo: np.ndarray) -> np.ndarray:
    """De 0 a 1 y con el color multiplicado por su opacidad, para que lo transparente no tiña al mezclar ni al comparar."""
    numeros = dibujo.astype(np.float32) / 255
    numeros[..., :3] *= numeros[..., 3:]
    return numeros


def _a_dibujo(numeros: np.ndarray) -> np.ndarray:
    alfa = np.maximum(numeros[..., 3:], 1e-4)
    return np.clip(np.dstack([numeros[..., :3] / alfa, numeros[..., 3:]]) * 255 + .5, 0, 255).astype(np.uint8)


def _largo(tiras: list[np.ndarray], desde: int, hasta: int, minimo: int) -> int:
    """Cuánto mide el tramo que se repite entre dos puntas: el que mejor casa en todas las tiras a la vez."""
    def desajuste(largo: int) -> float:
        cerca = [[tira[:, columna - COSTURA:columna + COSTURA] for columna in (desde + largo, desde, hasta)] for tira in tiras]
        return sum(np.abs(final - inicio).mean() + np.abs(final - punta).mean() for final, inicio, punta in cerca) + LARGO * largo / (hasta - desde)

    return min(range(min(minimo, hasta - desde), hasta - desde + 1), key=desajuste)


def _tramo(tira: np.ndarray, desde: int, largo: int) -> np.ndarray:
    """Ese tramo, con su principio fundido con lo que sigue a su final: repetido, no se le ve la unión."""
    corte = tira[:, desde:desde + largo].copy()
    peso = np.linspace(0, 1, COSTURA, dtype=np.float32)[None, :, None]
    corte[:, :COSTURA] = corte[:, :COSTURA] * peso + tira[:, desde + largo:desde + largo + COSTURA] * (1 - peso)
    return corte


def banda(dibujo: np.ndarray, izquierda: int, derecha: int, minimo: int, liso: bool = False) -> np.ndarray:
    """Un botón o un listón: punta, tramo y punta. ``liso``: lo de en medio es igual a todo lo ancho, sin nada que se repita (focos,
    puntadas); basta con el promedio de sus columnas, y así el grano del dibujo no hace rayas."""
    numeros = _a_numeros(dibujo)
    hasta = numeros.shape[1] - derecha
    if liso:
        en_medio = numeros[:, izquierda:izquierda + minimo].mean(1, keepdims=True).repeat(minimo, 1)
    else:
        en_medio = _tramo(numeros, izquierda, _largo([numeros], izquierda, hasta, minimo))
    return _a_dibujo(np.concatenate([numeros[:, :izquierda], en_medio, numeros[:, hasta:]], 1))


def marco(dibujo: np.ndarray, cortes: tuple[int, int, int, int], minimo: int, relleno: bool = False) -> np.ndarray:
    """Cuatro esquinas y cuatro orillas; en medio, nada, o el color del dibujo si lleva ``relleno``. ``cortes``: arriba, derecha,
    abajo e izquierda."""
    numeros = _a_numeros(dibujo)
    arriba, derecha, abajo, izquierda = cortes
    al_pie, al_lado = numeros.shape[0] - abajo, numeros.shape[1] - derecha

    def orillas(una: np.ndarray, otra: np.ndarray, desde: int, hasta: int) -> list[np.ndarray]:
        largo = _largo([una, otra], desde, hasta, minimo)
        return [_tramo(tira, desde, largo) for tira in (una, otra)]

    techo, piso = orillas(numeros[:arriba], numeros[al_pie:], izquierda, al_lado)
    un_lado, otro_lado = (tira.swapaxes(0, 1) for tira in orillas(
        numeros[:, :izquierda].swapaxes(0, 1), numeros[:, al_lado:].swapaxes(0, 1), arriba, al_pie))
    centro = np.zeros((un_lado.shape[0], techo.shape[1], 4), np.float32)
    if relleno:
        centro[:] = numeros[arriba:al_pie, izquierda:al_lado].mean((0, 1))
    return _a_dibujo(np.concatenate([
        np.concatenate([numeros[:arriba, :izquierda], techo, numeros[:arriba, al_lado:]], 1),
        np.concatenate([un_lado, centro, otro_lado], 1),
        np.concatenate([numeros[al_pie:, :izquierda], piso, numeros[al_pie:, al_lado:]], 1)]))


def sin_costura(dibujo: np.ndarray, orilla: int) -> np.ndarray:
    """Una textura que se repite hacia los dos lados: su final se funde con lo que trae su principio."""
    numeros = _a_numeros(dibujo)
    for eje in (0, 1):
        largo = numeros.shape[eje] - orilla
        peso = np.linspace(0, 1, orilla, dtype=np.float32).reshape((-1, 1, 1) if eje == 0 else (1, -1, 1))
        inicio, final = np.split(numeros, [largo], eje)
        cabeza, resto = np.split(inicio, [orilla], eje)
        numeros = np.concatenate([cabeza * peso + final * (1 - peso), resto], eje)
    return _a_dibujo(numeros)
