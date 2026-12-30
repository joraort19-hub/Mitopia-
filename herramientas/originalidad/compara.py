"""Compara los dibujos del sitio con imágenes de referencia de otros sitios y dice cuáles se parecen demasiado.

Busca los mismos rasgos (esquinas, bordes, manchas) en los dos dibujos y pide que además estén acomodados igual: que un solo giro, tamaño y
corrimiento lleve de uno al otro. Dos dibujos del mismo tema no coinciden así; uno calcado o hecho encima del otro, sí. También prueba el
dibujo volteado en espejo.

Las referencias no se guardan en este repositorio, porque no son nuestras: se pasan en una carpeta. Hace falta ``requirements.txt``.

Con ``--anota`` compara solo lo que entró o cambió desde la última vez y guarda en datos/comparados.json lo que salió bien: lo que no se
parece a nada, lo que ya está ``porRedibujar`` y lo que una persona miró y anotó en ``revisados`` (datos/registro.json). Lo demás se queda
sin anotar, y el paso «revisa» no deja cerrar la versión.

Uso:  python3 compara.py <carpeta de referencias> --anota
      python3 compara.py <carpeta de referencias> [--solo 'img/ciudad-*.webp'] [--json <archivo>]
"""
import argparse
import fnmatch
import glob
import json
import os
import re
import sys
from typing import NamedTuple

import cv2
import numpy as np
from PIL import Image

AQUI = os.path.dirname(os.path.abspath(__file__))
sys.path[:0] = [AQUI, os.path.join(os.path.dirname(AQUI), 'paquetes')]

from cambios import registro  # noqa: E402  (vive en esta carpeta)
from comun.sitio import Sitio  # noqa: E402

RAIZ_DEL_SITIO = os.path.dirname(os.path.dirname(AQUI))
IMAGENES = ('.webp', '.jpg', '.jpeg', '.png')
_TAMANO = re.compile(r'-(?:[2-9]x|m?\d{3,4})(?=\.\w+$)')    # «isla-480.webp» es el mismo dibujo que «isla.webp»

LADO = 900                     # a este tamaño se comparan: basta para los detalles y no se tarda
RASGOS = 2000
PARECIDO = .8                  # un rasgo cuenta si su pareja se parece bastante más que la segunda mejor
TOLERANCIA = 9                 # cuánto puede fallar el acomodo, en puntos
ESCALAS = (.25, 4)             # fuera de aquí, el acomodo es una casualidad
SOSPECHOSO, MUY_PARECIDO = 18, 30      # rasgos iguales y en el mismo lugar


class Rasgos(NamedTuple):
    nombre: str
    lugares: np.ndarray
    senas: np.ndarray


class Parecido(NamedTuple):
    dibujo: str
    referencia: str
    rasgos: int
    espejo: bool

    @property
    def grado(self) -> str:
        return 'muy parecido' if self.rasgos >= MUY_PARECIDO else 'sospechoso'


def _abre(ruta: str) -> np.ndarray:
    with Image.open(ruta) as imagen:
        imagen.thumbnail((LADO, LADO), Image.LANCZOS)
        if imagen.mode in ('RGBA', 'LA', 'P'):                  # sobre blanco: lo transparente no tiene rasgos
            imagen = imagen.convert('RGBA')
            imagen = Image.alpha_composite(Image.new('RGBA', imagen.size, 'white'), imagen)
        return np.asarray(imagen.convert('L'))


def saca_rasgos(nombre: str, gris: np.ndarray, detector) -> Rasgos | None:
    puntos, senas = detector.detectAndCompute(gris, None)
    if senas is None or len(puntos) < 12:
        return None
    senas = np.sqrt(senas / (senas.sum(axis=1, keepdims=True) + 1e-7)).astype(np.float32)
    return Rasgos(nombre, np.float32([punto.pt for punto in puntos]), senas)


def cuantos_coinciden(dibujo: Rasgos, referencia: Rasgos) -> int:
    """Rasgos iguales que además están acomodados igual en los dos."""
    iguales = dibujo.senas @ referencia.senas.T
    mejor = iguales.argmax(axis=1)
    filas = np.arange(len(mejor))
    primera = iguales[filas, mejor]
    de_vuelta = iguales.argmax(axis=0)[mejor] == filas          # la pareja también lo elige: así un rasgo no se cuenta dos veces
    iguales[filas, mejor] = -1
    segunda = iguales.max(axis=1)
    lejos, mas_lejos = (np.sqrt(np.maximum(0, 2 - 2 * parecido)) for parecido in (primera, segunda))
    sirven = de_vuelta & (lejos < PARECIDO * mas_lejos)
    if sirven.sum() < 8:
        return 0
    acomodo, dentro = cv2.estimateAffinePartial2D(dibujo.lugares[sirven], referencia.lugares[mejor[sirven]], method=cv2.RANSAC,
                                                  ransacReprojThreshold=TOLERANCIA, maxIters=4000)
    if acomodo is None or not ESCALAS[0] < np.hypot(acomodo[0, 0], acomodo[1, 0]) < ESCALAS[1]:
        return 0
    lugares = np.unique((dibujo.lugares[sirven][dentro.ravel() > 0] // TOLERANCIA).astype(int), axis=0)
    return len(lugares)                                         # varios rasgos en el mismo punto cuentan una vez


def por_dibujo(archivos: list[str]) -> list[list[str]]:
    """Los archivos juntos por dibujo: el mismo en sus tamaños y formatos."""
    juntos: dict[str, list[str]] = {}
    for archivo in archivos:
        juntos.setdefault(os.path.splitext(_TAMANO.sub('', archivo))[0], []).append(archivo)
    return list(juntos.values())


def el_que_se_compara(sitio: Sitio, archivos: list[str]) -> str | None:
    """De un dibujo, el archivo del tamaño más cercano a ``LADO``. Un dibujo que solo está en vectores no se puede comparar."""
    def distancia(archivo: str) -> int:
        with Image.open(sitio.ruta(archivo)) as imagen:
            return abs(max(imagen.size) - LADO)
    return min((archivo for archivo in archivos if archivo.lower().endswith(IMAGENES)), key=distancia, default=None)


def compara(sitio: Sitio, archivos: list[str], referencias: list[Rasgos], detector, avisa=lambda hechos: None) -> list[Parecido]:
    encontrados = []
    for hechos, archivo in enumerate(archivos, 1):
        gris = _abre(sitio.ruta(archivo))
        for espejo in (False, True):
            dibujo = saca_rasgos(archivo, np.ascontiguousarray(gris[:, ::-1]) if espejo else gris, detector)
            for referencia in referencias if dibujo else ():
                rasgos = cuantos_coinciden(dibujo, referencia)
                if rasgos >= SOSPECHOSO:
                    encontrados.append(Parecido(archivo, referencia.nombre, rasgos, espejo))
        avisa(hechos)
    return sorted(encontrados, key=lambda parecido: -parecido.rasgos)


def anota(sitio: Sitio, dibujos: list[list[str]], encontrados: list[Parecido]) -> list[str]:
    """Guarda como comparados los dibujos que salieron bien. Devuelve los que no: se parecen a algo y nadie ha dicho qué hacer con ellos."""
    por_redibujar, revisados = registro.por_redibujar(), registro.revisados()
    dudosos = {parecido.dibujo for parecido in encontrados} - set(revisados)
    dudosos = {dudoso for dudoso in dudosos if not any(uno.incluye(dudoso) for uno in por_redibujar)}
    registro.anota(sitio, [archivo for archivos in dibujos if not dudosos & set(archivos) for archivo in archivos])
    return sorted(dudosos)


def main() -> None:
    argumentos = argparse.ArgumentParser(description=__doc__.split('\n')[0])
    argumentos.add_argument('referencias')
    argumentos.add_argument('--sitio', default=RAIZ_DEL_SITIO)
    argumentos.add_argument('--solo', action='append', help='patrón de los dibujos por comparar; se puede repetir')
    argumentos.add_argument('--anota', action='store_true', help='compara lo que entró o cambió y lo guarda en datos/comparados.json')
    argumentos.add_argument('--json', help='guarda ahí lo encontrado')
    opciones = argumentos.parse_args()
    sitio, detector = Sitio(opciones.sitio), cv2.SIFT_create(RASGOS)
    de_otros = sorted(ruta for ruta in glob.glob(os.path.join(opciones.referencias, '**', '*'), recursive=True) if ruta.lower().endswith(IMAGENES))
    referencias = [rasgos for ruta in de_otros if (rasgos := saca_rasgos(os.path.basename(ruta), _abre(ruta), detector))]
    if not referencias:
        raise SystemExit('no hay imágenes de referencia en %s' % opciones.referencias)
    archivos = registro.sin_comparar(sitio) if opciones.anota else registro.imagenes(sitio)
    if opciones.solo:
        archivos = [archivo for archivo in archivos if any(fnmatch.fnmatchcase(archivo, patron) for patron in opciones.solo)]
    dibujos = por_dibujo(archivos)
    se_comparan = [suyo for archivos in dibujos if (suyo := el_que_se_compara(sitio, archivos))]
    print('%d dibujos contra %d referencias' % (len(se_comparan), len(referencias)), flush=True)
    encontrados = compara(sitio, se_comparan, referencias, detector,
                          lambda hechos: hechos % 500 == 0 and print('  %d de %d' % (hechos, len(se_comparan)), flush=True))
    for parecido in encontrados:
        print('%-14s %4d rasgos  %s  ≈  %s%s' % (parecido.grado, parecido.rasgos, parecido.dibujo, parecido.referencia, ' (en espejo)' if parecido.espejo else ''))
    if not encontrados:
        print('ninguno se parece')
    if opciones.json:
        with open(opciones.json, 'w', encoding='utf-8') as salida:
            json.dump([parecido._asdict() for parecido in encontrados], salida, ensure_ascii=False, indent=1)
    if opciones.anota and (dudosos := anota(sitio, dibujos, encontrados)):
        raise SystemExit('sin anotar, porque se parecen a una referencia y datos/registro.json no dice qué hacer con ellos: %s' % ', '.join(dudosos))


if __name__ == '__main__':
    main()
