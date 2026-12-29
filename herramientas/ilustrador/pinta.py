"""Pinta un dibujo de principio a fin y deja su original en grande.

    <python con estudio/requirements.txt> herramientas/ilustrador/pinta.py <dibujo>… --arte <carpeta> [--ancho 600]

Cada dibujo se hace con las piezas de ``estudio/``: contorno, luz por planos, sombra de una parte sobre otra y línea de peso
variable. ``--ancho`` saca un boceto chico en segundos, para revisar la composición antes de pintar en grande.
"""
import argparse
import importlib
import json
import os
import sys
from concurrent.futures import ProcessPoolExecutor

AQUI = os.path.dirname(os.path.abspath(__file__))
A_LA_VEZ = 3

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
    'pose-avellana': ('avellana', 'avellana', 1600),
    'eclipse': ('eclipse', 'eclipse', 1600),
    'estadio': ('estadio', 'estadio', 2688),
}


def pinta(dibujo: str, salida: str, ancho: int | None = None) -> str:
    sys.path[:0] = [os.path.join(AQUI, 'estudio'), os.path.join(AQUI, 'dibujos')]
    archivo, funcion, grande = RECETAS[dibujo]
    getattr(importlib.import_module(archivo), funcion)(ancho or grande).guarda(salida)
    return dibujo


def main() -> None:
    argumentos = argparse.ArgumentParser(description=__doc__.split('\n')[0])
    argumentos.add_argument('dibujos', nargs='+', choices=RECETAS, metavar='dibujo')
    argumentos.add_argument('--arte', required=True, help='carpeta donde quedan los originales')
    argumentos.add_argument('--ancho', type=int, help='ancho en puntos (por omisión, el del original)')
    opciones = argumentos.parse_args()
    with open(os.path.join(AQUI, 'datos', 'dibujos.json'), encoding='utf-8') as archivo:
        originales = json.load(archivo)
    os.makedirs(opciones.arte, exist_ok=True)
    with ProcessPoolExecutor(min(A_LA_VEZ, len(opciones.dibujos))) as taller:
        pedidos = [taller.submit(pinta, dibujo, os.path.join(opciones.arte, originales[dibujo]['original']), opciones.ancho) for dibujo in opciones.dibujos]
        for pedido in pedidos:
            print('listo:', pedido.result(), flush=True)


if __name__ == '__main__':
    main()
