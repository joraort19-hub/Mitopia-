#!/usr/bin/env python3
"""Compila el motor de juegos 3D y deja el resultado en la carpeta juegos3d/ del sitio.

Uso (antes, una vez: `npm install` en esta carpeta):
    python3 build.py              compila y reemplaza juegos3d/
    python3 build.py --a <ruta>   compila a otra carpeta (para comparar o probar sin tocar el sitio)

Los nombres de los archivos llevan la huella de su contenido. Después de compilar hay que poner al día la
lista del service worker (ver LEEME.md).
"""
import argparse
import hashlib
import json
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

AQUI = Path(__file__).resolve().parent
SITIO = AQUI.parents[1] / 'juegos3d'


def compila(salida: Path) -> dict:
    """Corre esbuild y devuelve su reporte (qué archivo importa a cuál)."""
    reporte = salida / 'meta.json'
    orden = [
        'npx', 'esbuild', 'src/main.js', '--bundle', '--splitting', '--format=esm', '--minify', '--target=es2020',
        f'--outdir={salida}', '--entry-names=mj-[hash]', '--chunk-names=c-[hash]', '--legal-comments=none',
        f'--metafile={reporte}',
    ]
    hecho = subprocess.run(orden, cwd=AQUI, capture_output=True, text=True)
    if hecho.returncode:
        sys.exit(hecho.stderr[-3000:])
    datos = json.loads(reporte.read_text())
    reporte.unlink()
    return datos


def trozos_de_arranque(reporte: dict, entrada: str) -> list[str]:
    """Los trozos que la entrada importa de inmediato (no los de cada juego): conviene pedirlos en paralelo."""
    salidas = {Path(ruta).name: datos for ruta, datos in reporte['outputs'].items()}
    vistos, cola = [], [entrada]
    while cola:
        for importado in salidas[cola.pop()]['imports']:
            nombre = Path(importado['path']).name
            if importado['kind'] == 'import-statement' and nombre not in vistos:
                vistos.append(nombre)
                cola.append(nombre)
    return sorted(vistos)


def arma_pagina(salida: Path, reporte: dict) -> str:
    """Escribe juego.html y su hoja de estilos junto a lo compilado. Devuelve el nombre del archivo de entrada."""
    entrada = next(archivo.name for archivo in salida.iterdir() if archivo.name.startswith('mj-'))
    estilos = (AQUI / 'web' / 'juego.css').read_text()
    hoja = f'juego.{hashlib.sha1(estilos.encode()).hexdigest()[:8]}.css'
    (salida / hoja).write_text(estilos)
    adelantos = '\n'.join(f'<link rel="modulepreload" href="{trozo}">' for trozo in trozos_de_arranque(reporte, entrada))
    pagina = (AQUI / 'web' / 'juego.html').read_text()
    pagina = pagina.replace('__CSS__', hoja).replace('__JS__', entrada).replace('<!--ADELANTOS-->', adelantos)
    (salida / 'juego.html').write_text(pagina)
    return entrada


def main():
    opciones = argparse.ArgumentParser(description=__doc__.split('\n')[0])
    opciones.add_argument('--a', dest='destino', type=Path, default=SITIO, help='carpeta de destino (por omisión, juegos3d/ del sitio)')
    destino = opciones.parse_args().destino.resolve()

    with tempfile.TemporaryDirectory() as temporal:
        salida = Path(temporal) / 'juegos3d'
        salida.mkdir()
        entrada = arma_pagina(salida, compila(salida))
        shutil.rmtree(destino, ignore_errors=True)
        shutil.copytree(salida, destino)

    archivos = list(destino.iterdir())
    peso = sum(archivo.stat().st_size for archivo in archivos) // 1024
    print(f'listo: {len(archivos)} archivos, {peso} KB en {destino}; entrada {entrada}')


if __name__ == '__main__':
    main()
