#!/usr/bin/env python3
"""Compila el paisaje sonoro del portal: de src/portal.js sale paisaje-sonoro.js, un solo archivo sin dependencias.

Uso:  python3 arma.py [--a <carpeta>]      por omisión lo deja en la raíz del sitio

Usa el esbuild de herramientas/juegos3d (antes, una vez: `npm install` en esa carpeta). Los juegos no pasan por
aquí: importan la partitura directo de src/ cuando se compilan ellos.
"""
import argparse
import subprocess
import sys
from pathlib import Path

AQUI = Path(__file__).resolve().parent
SITIO = AQUI.parents[1]
CON_ESBUILD = AQUI.parent / 'juegos3d'
GUION = 'paisaje-sonoro.js'
AVISO = '/* Mitopía · paisaje sonoro. ARCHIVO GENERADO: la fuente es herramientas/paisaje-sonoro/src (ver su LEEME.md). */'


def compila() -> str:
    """Corre esbuild y devuelve el guion ya compilado."""
    orden = [
        'npx', 'esbuild', str(AQUI / 'src' / 'portal.js'), '--bundle', '--format=iife', '--minify', '--target=es2020',
        '--legal-comments=none', '--banner:js=' + AVISO,
    ]
    hecho = subprocess.run(orden, cwd=CON_ESBUILD, capture_output=True, text=True)
    if hecho.returncode:
        sys.exit(hecho.stderr[-3000:])
    return hecho.stdout


def main() -> None:
    opciones = argparse.ArgumentParser(description=__doc__.split('\n')[0])
    opciones.add_argument('--a', dest='destino', type=Path, default=SITIO, help='carpeta de destino (por omisión, la raíz del sitio)')
    destino = opciones.parse_args().destino.resolve()
    guion = compila()
    (destino / GUION).write_text(guion, encoding='utf-8')
    print('listo: %s, %d KB en %s' % (GUION, len(guion.encode()) // 1024, destino))


if __name__ == '__main__':
    main()
