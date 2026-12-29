"""Pinta un dibujo de principio a fin y deja su original en grande.

    <python con estudio/requirements.txt> herramientas/ilustrador/pinta.py <dibujo>… --arte <carpeta> [--ancho 600]

Cada dibujo se hace con las piezas de ``estudio/``: contorno, luz por planos, sombra de una parte sobre otra y línea de peso
variable. Los lugares (``escenas/``) se modelan con volumen y sol, y después se pasan a pincel y tinta; esos piden además
``escenas/requirements.txt``. ``--ancho`` saca un boceto chico en segundos, para revisar la composición antes de pintar en grande.
"""
import argparse
import importlib
import json
import os
import subprocess
import sys
import tempfile
from collections.abc import Sequence
from concurrent.futures import ProcessPoolExecutor

AQUI = os.path.dirname(os.path.abspath(__file__))
A_LA_VEZ = 3
HILOS = ('OMP_NUM_THREADS', 'OPENBLAS_NUM_THREADS', 'NUMBA_NUM_THREADS')

# dibujo: (archivo de «dibujos/», función, ancho del original)
RECETAS = {
    'emblema': ('duelo', 'emblema', 1600),
    'copa-raiz': ('copas', 'copa_raiz', 1600),
    'copa-rama': ('copas', 'copa_rama', 1600),
    'copa-estrella': ('copas', 'copa_estrella', 1600),
    'corona': ('duelo', 'corona', 1600),
    'banderin': ('duelo', 'banderin', 1600),
    'hoja': ('duelo', 'hoja_dorada', 1600),
    'reverso': ('duelo', 'reverso', 1500),
    'mesa': ('mesa', 'mesa', 2400),
    'mesa-circulo': ('mesa', 'circulo', 800),
    'pose-avellana': ('avellana', 'avellana', 1600),
    'pocion-cuerda': ('frascos_de_tesoro', 'cuerda', 1600),
    'pocion-nido': ('frascos_de_tesoro', 'nido', 1600),
    'pocion-bano': ('frascos_de_mar', 'bano', 1600),
    'pocion-trueque': ('frascos_de_mar', 'trueque', 1800),
    'pocion-ofrenda': ('frascos_de_ofrenda', 'ofrenda', 1600),
    'pocion-marchante': ('frascos_de_ofrenda', 'marchante', 1600),
}
# lugar: (modelo de «escenas/», ancho del original, muestras de luz); su pincel es «<modelo>_acabado»
LUGARES = {'estadio': ('estadio', 2688, 26, None), 'edificio': ('edificio', 2048, 26, None), 'vitrales': ('vitrales', 2688, 26, 'sala-de-los-vitrales')}
MUESTRAS_DE_BOCETO = 6
# Los que se arman con personajes de JROV, que originales.py deja en grande en «<arte>/originales/»: (archivo, función, ancho, quiénes)
EN_POSE = ('bombon', 'brasita', 'colmillo', 'cosmo', 'leoncio', 'mechas', 'remiendo', 'torito', 'ventisca')
CON_PERSONAJES = {
    **{'pose-' + clave: (clave, clave, 1600, (clave,)) for clave in EN_POSE},
    'cartel': ('cartel', 'cartel', 1536, ('mechas', 'leoncio', 'ventisca', 'cosmo', 'avellana')),
}
# «constelacion-<especie>»: todas salen de la misma receta, con las estrellas de datos/constelaciones.json
CONSTELACION, ANCHO_DE_CONSTELACION = 'constelacion-', 1536


def _originales(salida: str, claves: Sequence[str]) -> list[str]:
    """Los dibujos de JROV de los que parte una receta: están en «<arte>/originales/»."""
    originales = [os.path.join(os.path.dirname(salida), 'originales', clave + '.png') for clave in claves]
    if faltan := [original for original in originales if not os.path.exists(original)]:
        raise SystemExit('Falta %s: el LEEME dice de dónde sale' % ', '.join(faltan))
    return originales


def _lugar(nombre: str, salida: str, ancho: int | None) -> None:
    modelo, grande, muestras, de_jrov = LUGARES[nombre]
    encima = _originales(salida, [de_jrov]) if de_jrov else []
    with tempfile.TemporaryDirectory() as mesa:
        base = os.path.join(mesa, nombre)
        for guion, *senas in ((modelo, base, ancho or grande, MUESTRAS_DE_BOCETO if ancho else muestras), (modelo + '_acabado', base, *encima, salida)):
            subprocess.run([sys.executable, os.path.join(AQUI, 'escenas', guion + '.py'), *map(str, senas)], check=True)


def _con_personajes(dibujo: str, salida: str, ancho: int | None) -> None:
    archivo, funcion, grande, quienes = CON_PERSONAJES[dibujo]
    figura = importlib.import_module('personaje').figura
    getattr(importlib.import_module(archivo), funcion)(*map(figura, _originales(salida, quienes)), ancho or grande).guarda(salida)


def pinta(dibujo: str, salida: str, ancho: int | None = None) -> str:
    if dibujo in LUGARES:
        _lugar(dibujo, salida, ancho)
        return dibujo
    sys.path[:0] = [os.path.join(AQUI, 'estudio'), os.path.join(AQUI, 'dibujos')]
    if dibujo.startswith(CONSTELACION):
        importlib.import_module('constelaciones').constelacion(dibujo.removeprefix(CONSTELACION), ancho or ANCHO_DE_CONSTELACION).guarda(salida)
        return dibujo
    importlib.import_module('cv2').setNumThreads(1)
    if dibujo in CON_PERSONAJES:
        _con_personajes(dibujo, salida, ancho)
        return dibujo
    archivo, funcion, grande = RECETAS[dibujo]
    getattr(importlib.import_module(archivo), funcion)(ancho or grande).guarda(salida)
    return dibujo


def main() -> None:
    with open(os.path.join(AQUI, 'datos', 'dibujos.json'), encoding='utf-8') as archivo:
        originales = json.load(archivo)
    argumentos = argparse.ArgumentParser(description=__doc__.split('\n')[0])
    argumentos.add_argument('dibujos', nargs='+', choices=list(originales), metavar='dibujo')
    argumentos.add_argument('--arte', required=True, help='carpeta donde quedan los originales')
    argumentos.add_argument('--ancho', type=int, help='ancho en puntos (por omisión, el del original)')
    opciones = argumentos.parse_args()
    os.makedirs(opciones.arte, exist_ok=True)
    os.environ.update(dict.fromkeys(HILOS, '1'))        # cada dibujo con su procesador: si se los pelean, tarda diez veces más
    with ProcessPoolExecutor(min(A_LA_VEZ, len(opciones.dibujos))) as taller:
        pedidos = [
            taller.submit(pinta, dibujo, os.path.join(opciones.arte, originales[dibujo]['original']), opciones.ancho) for dibujo in opciones.dibujos
        ]
        for pedido in pedidos:
            print('listo:', pedido.result(), flush=True)


if __name__ == '__main__':
    main()
