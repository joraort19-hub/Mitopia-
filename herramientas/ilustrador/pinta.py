"""Pinta un dibujo de principio a fin y deja su original en grande.

    <python con estudio/requirements.txt> herramientas/ilustrador/pinta.py <dibujo>… --arte <carpeta> [--boceto]

Primero se modela con volumen y luz (Blender, sin ventana) y luego se le da el acabado: pincel, tinta y color. ``--boceto``
sale en segundos, chico y con grano, para revisar la composición antes de pintar en grande.
"""
import argparse
import json
import os
import subprocess
import sys
import tempfile

AQUI = os.path.dirname(os.path.abspath(__file__))
DORADO = 'brillo=#ffd873'

# dibujo: (modelo y sus señas, ancho, muestras de luz, acabado y sus opciones)
RECETAS = {
    'emblema': (['copa', 'emblema'], 1200, 40, ['pieza_acabado']),
    'copa-raiz': (['copa', 'copa_raiz'], 1200, 40, ['pieza_acabado']),
    'copa-rama': (['copa', 'copa_rama'], 1200, 40, ['pieza_acabado']),
    'copa-estrella': (['copa', 'copa_estrella'], 1200, 40, ['pieza_acabado', DORADO, 'chispas=.6,.13,46;.24,.29,26;.80,.35,30']),
    'corona': (['copa', 'corona'], 1200, 40, ['pieza_acabado', DORADO, 'chispas=.41,.21,34;.53,.70,40;.865,.30,26']),
    'banderin': (['copa', 'banderin'], 1200, 40, ['pieza_acabado']),
    'hoja': (['copa', 'hoja'], 1200, 40, ['pieza_acabado', 'contorno=16']),
    'reverso': (['copa', 'reverso'], 1200, 40, ['pieza_acabado']),
    'eclipse': (['eclipse'], 1400, 64, ['eclipse_acabado']),
    'estadio': (['estadio'], 2688, 26, ['estadio_acabado']),
}
A_MANO = {'pose-avellana': 'avellana'}            # las criaturas se pintan directo, sin modelo
BOCETO = (420, 6)


def corre(guion: str, *senas) -> None:
    camino = os.pathsep.join([os.path.join(AQUI, 'estudio'), os.environ.get('PYTHONPATH', '')])
    subprocess.run([sys.executable, os.path.join(AQUI, 'dibujos', guion + '.py'), *map(str, senas)], check=True,
                   env={**os.environ, 'PYTHONPATH': camino})


def pinta(dibujo: str, salida: str, boceto: bool) -> None:
    if dibujo in A_MANO:
        corre(A_MANO[dibujo], salida)
        return
    (modelo, *senas), ancho, muestras, (acabado, *opciones) = RECETAS[dibujo]
    if boceto:
        ancho, muestras = BOCETO
    with tempfile.TemporaryDirectory() as mesa:
        base = os.path.join(mesa, dibujo)
        corre(modelo, *senas, base, ancho, muestras)
        corre(acabado, base, salida, *opciones)


def main() -> None:
    argumentos = argparse.ArgumentParser(description=__doc__.split('\n')[0])
    argumentos.add_argument('dibujos', nargs='+', choices=[*RECETAS, *A_MANO], metavar='dibujo')
    argumentos.add_argument('--arte', required=True, help='carpeta donde quedan los originales')
    argumentos.add_argument('--boceto', action='store_true')
    opciones = argumentos.parse_args()
    with open(os.path.join(AQUI, 'datos', 'dibujos.json'), encoding='utf-8') as archivo:
        originales = json.load(archivo)
    os.makedirs(opciones.arte, exist_ok=True)
    for dibujo in opciones.dibujos:
        pinta(dibujo, os.path.join(opciones.arte, originales[dibujo]['original']), opciones.boceto)


if __name__ == '__main__':
    main()
