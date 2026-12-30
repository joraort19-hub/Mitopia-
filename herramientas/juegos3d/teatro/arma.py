"""Arma las piezas del teatro de papel de un juego y las deja en el sitio.

Uso:  python3 -I arma.py <juego> --arte <carpeta con los originales> [--sitio <raíz del sitio>] [--solo <pieza>…]

La receta de cada juego es ``<juego>.json``: adónde van las piezas y de dónde sale cada una.
  "original": "<archivo>"   una pieza ya recortada (PNG con transparencia) de la carpeta de los originales, la misma del Ilustrador
  "de" + "caja"             o un trozo de una ilustración del sitio, que se usa tal cual (el cielo)
  "entera": true            el original se usa sin recortar ni orilla (las texturas del suelo, que se repiten)
  "alto"                    alto de la pieza terminada, en pixeles · "orilla": grosor del papel, fracción del alto
"""
from __future__ import annotations

import argparse
import json
import pathlib
import sys

from PIL import Image

AQUI = pathlib.Path(__file__).resolve().parent
sys.path.insert(0, str(AQUI))

import recortes  # noqa: E402

SITIO = AQUI.parents[2]
CALIDAD_WEBP = 90


def hace(pieza: dict, orilla_de_la_receta: float, arte: pathlib.Path, sitio: pathlib.Path) -> Image.Image:
    """La imagen terminada de una pieza, según de dónde salga."""
    if 'de' in pieza:
        return recortes.a_la_medida(Image.open(sitio / pieza['de']).convert('RGB').crop(tuple(pieza['caja'])), pieza['alto'])
    original = Image.open(arte / pieza['original'])
    if pieza.get('entera'):
        return recortes.a_la_medida(original.convert('RGB'), pieza['alto'])
    return recortes.termina_la_pieza(original, pieza['alto'], pieza.get('orilla', orilla_de_la_receta))


def arma(receta: dict, arte: pathlib.Path, sitio: pathlib.Path, solo: list[str] | None = None) -> list[str]:
    """Arma las piezas de una receta (o solo las que se pidan). Devuelve un renglón por pieza hecha."""
    carpeta = sitio / receta['carpeta']
    carpeta.mkdir(parents=True, exist_ok=True)
    hechas = []
    for nombre in solo or receta['piezas']:
        imagen = hace(receta['piezas'][nombre], receta.get('orilla', 0), arte, sitio)
        imagen.save(carpeta / f'{nombre}.webp', quality=CALIDAD_WEBP, method=6, exact=True)
        hechas.append(f'{nombre} {imagen.width}×{imagen.height}')
    return hechas


def main() -> None:
    argumentos = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    argumentos.add_argument('juego', choices=sorted(ruta.stem for ruta in AQUI.glob('*.json')), help='nombre de la receta')
    argumentos.add_argument('--arte', type=pathlib.Path, required=True, help='carpeta con los originales')
    argumentos.add_argument('--sitio', type=pathlib.Path, default=SITIO, help='raíz del sitio (por omisión, este repositorio)')
    argumentos.add_argument('--solo', nargs='*', help='piezas por hacer (por omisión, todas)')
    opciones = argumentos.parse_args()
    receta = json.loads((AQUI / f'{opciones.juego}.json').read_text(encoding='utf-8'))
    for linea in arma(receta, opciones.arte, opciones.sitio, opciones.solo):
        print('teatro:', linea)


if __name__ == '__main__':
    main()
