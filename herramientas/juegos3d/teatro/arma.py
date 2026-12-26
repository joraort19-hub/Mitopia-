"""Arma las piezas del teatro de papel de un juego y las deja en el sitio.

Uso:  python3 -I arma.py <juego> [--sitio <raíz del sitio>]      (por ejemplo: python3 -I arma.py trineo)

La receta de cada juego es ``<juego>.json``: adónde van las piezas y de dónde sale cada una.
  "archivo": "<ruta>"   una pieza ya recortada (PNG con transparencia), como las entrega JROV
  "de" + "caja"         provisional: un trozo de una ilustración del sitio; se separa sola del fondo, y las pistas
                        "figura" y "fondo" (cajas de 0 a 1 dentro del trozo) ayudan cuando no acierta
  "entera": true        el trozo se usa tal cual, sin separar nada (cielos y texturas de suelo)
  "mosaico": true       además se le quitan las costuras, para repetirlo como textura de suelo
  "dibujo": "<nombre>"  provisional: una figura sencilla hecha por código (provisionales.py)
  "alto"                alto de la pieza terminada, en pixeles · "orilla": grosor del papel, fracción del alto
  "provisional"         de dónde salió mientras no exista el dibujo de JROV; se quita cuando llega
"""
from __future__ import annotations

import argparse
import json
import pathlib
import sys

from PIL import Image

AQUI = pathlib.Path(__file__).resolve().parent
sys.path.insert(0, str(AQUI))

import provisionales  # noqa: E402
import recortes  # noqa: E402

SITIO = AQUI.parents[2]
CALIDAD_WEBP = 90


def trozo(sitio: pathlib.Path, pieza: dict) -> Image.Image:
    return Image.open(sitio / pieza['de']).convert('RGB').crop(tuple(pieza['caja']))


def hace(sitio: pathlib.Path, pieza: dict, orilla_de_la_receta: float) -> Image.Image:
    """La imagen terminada de una pieza, según de dónde salga."""
    alto = pieza['alto']
    if pieza.get('entera'):
        entera = recortes.a_la_medida(trozo(sitio, pieza), alto)
        return recortes.sin_costuras(entera) if pieza.get('mosaico') else entera
    if 'archivo' in pieza:
        recortada = Image.open(sitio / pieza['archivo']).convert('RGBA')
    elif 'dibujo' in pieza:
        recortada = provisionales.DIBUJOS[pieza['dibujo']](alto)
    else:
        recortada = trozo(sitio, pieza).convert('RGBA')
        recortada.putalpha(recortes.separa_la_figura(recortada, pieza.get('figura', ()), pieza.get('fondo', ())))
    return recortes.termina_la_pieza(recortada, alto, pieza.get('orilla', orilla_de_la_receta))


def arma(juego: str, sitio: pathlib.Path) -> list[str]:
    """Arma las piezas de la receta ``<juego>.json``. Devuelve un renglón por pieza hecha."""
    return arma_receta(json.loads((AQUI / f'{juego}.json').read_text(encoding='utf-8')), sitio)


def arma_receta(receta: dict, sitio: pathlib.Path) -> list[str]:
    carpeta = sitio / receta['carpeta']
    carpeta.mkdir(parents=True, exist_ok=True)
    hechas = []
    for nombre, pieza in receta['piezas'].items():
        imagen = hace(sitio, pieza, receta.get('orilla', 0))
        imagen.save(carpeta / f'{nombre}.webp', quality=CALIDAD_WEBP, method=6, exact=True)
        hechas.append(f'{nombre} {imagen.width}×{imagen.height}' + (' (provisional)' if pieza.get('provisional') else ''))
    return hechas


def main() -> None:
    argumentos = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    argumentos.add_argument('juego', help='nombre de la receta, sin .json')
    argumentos.add_argument('--sitio', default=str(SITIO), help='raíz del sitio (por omisión, este repositorio)')
    opciones = argumentos.parse_args()
    for linea in arma(opciones.juego, pathlib.Path(opciones.sitio)):
        print('teatro:', linea)


if __name__ == '__main__':
    main()
