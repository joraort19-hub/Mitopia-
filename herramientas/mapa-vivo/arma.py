"""Arma el relieve y las zonas de un mapa con profundidad y los deja en el sitio.

Uso:  python3 -I arma.py <mapa> [--sitio <raíz del sitio>]      (por ejemplo: python3 -I arma.py isla)

La receta de cada mapa es ``<mapa>.json``, con las medidas de la ilustración base (las de los ``<area>``). Una
figura es {caja: [x0, y0, x1, y1]}, {elipse: [centro x, centro y, radio x, radio y]} o {poligono: [[x, y], ...]}:
  pagina, ilustracion, base [ancho, alto]   la página del mapa, su ilustración más grande y las medidas base
  cielo      fracción del alto del mapa que es cielo: por ahí pasan los pájaros (0 si el mapa no tiene cielo)
  relieve    horizonte y colinas (líneas quebradas de lado a lado), cielo, colina, suelo {lejos, cerca},
             planos sueltos: lejanos [{figura, profundidad}], detrás de los edificios, y primer_plano, delante de
             todo; acostados (destinos de zonas que no están de pie: plazas, agua) y tamano [ancho, alto] de la
             imagen que sale
  agua       color {tono [de, a], saturacion, brillo}, rios [{cauce, ancho}] trazados río abajo y estanques
             [{figura}]; un río o un estanque puede traer su propio color (la lava, un río de jarabe)
  mecida     [{figura, fuerza, color}]: copas, banderas, algas y faroles colgados
  flota      [{figura, fuerza, color}]: lo que sube y baja en el aire o en el agua: globos, barcos, peces
  zonas      tamano [ancho, alto] de la imagen de zonas

Deja ``img/vivo/<mapa>-relieve.webp`` e ``img/vivo/<mapa>-zonas.webp``, sin pérdida: son datos, no dibujos.
"""
from __future__ import annotations

import argparse
import json
import pathlib
import sys

from PIL import Image

AQUI = pathlib.Path(__file__).resolve().parent
sys.path.insert(0, str(AQUI))

import pagina  # noqa: E402
import relieve  # noqa: E402
import zonas  # noqa: E402

SITIO = AQUI.parents[1]
CARPETA = 'img/vivo'


def cajas_de_pie(tocables: list[dict], acostados: list[str]) -> list[list[float]]:
    """Las zonas de la página que están paradas en el suelo: todas menos las que la receta da por acostadas."""
    return [zona['caja'] for zona in tocables if zona['destino'] not in acostados]


def arma_receta(receta: dict, sitio: pathlib.Path) -> list[str]:
    """Arma las dos imágenes de una receta. Devuelve un renglón por imagen hecha."""
    base = tuple(receta['base'])
    tocables = pagina.zonas_de_la_pagina((sitio / receta['pagina']).read_text(encoding='utf-8'))
    ilustracion = Image.open(sitio / receta['ilustracion']).convert('RGB')
    carpeta = sitio / CARPETA
    carpeta.mkdir(parents=True, exist_ok=True)

    tamano = tuple(receta['relieve']['tamano'])
    de_pie = cajas_de_pie(tocables, receta['relieve'].get('acostados', []))
    letreros = [zona['letrero'] for zona in tocables if 'letrero' in zona]
    fondo = relieve.profundidad(receta['relieve'], de_pie, letreros, tamano, base)
    corre_x, corre_y = relieve.corriente(receta.get('agua', {}).get('rios', []), tamano, base)
    imagenes = {
        'relieve': relieve.imagen(fondo, corre_x, corre_y),
        'zonas': zonas.imagen(ilustracion.resize(tuple(receta['zonas']['tamano']), Image.LANCZOS), receta, base, letreros),
    }
    hechas = []
    for nombre, imagen in imagenes.items():
        destino = carpeta / f"{receta['mapa']}-{nombre}.webp"
        imagen.save(destino, 'WEBP', lossless=True, method=6)
        hechas.append(f'{destino.relative_to(sitio)}  {imagen.width}×{imagen.height}  {destino.stat().st_size // 1024} KB')
    return hechas


def arma(mapa: str, sitio: pathlib.Path) -> list[str]:
    return arma_receta(json.loads((AQUI / f'{mapa}.json').read_text(encoding='utf-8')), sitio)


def main() -> None:
    lector = argparse.ArgumentParser(description='Arma el relieve y las zonas de un mapa con profundidad.')
    lector.add_argument('mapa', help='nombre de la receta, sin .json (por ejemplo: isla)')
    lector.add_argument('--sitio', type=pathlib.Path, default=SITIO, help='raíz del sitio (por omisión, la de este repositorio)')
    argumentos = lector.parse_args()
    for renglon in arma(argumentos.mapa, argumentos.sitio):
        print(renglon)


if __name__ == '__main__':
    main()
