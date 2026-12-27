"""Qué archivos del sitio van dentro de la app de ensayo."""
import re
import subprocess
from pathlib import Path

ANDROID = Path(__file__).resolve().parent.parent / 'android'

# Carpetas del repositorio que no son parte del sitio que ven los jugadores.
FUERA_CARPETAS = {'herramientas', 'supabase'}
# Notas del repositorio, y el trabajador sin conexión: dentro de la app sobra, y guardaría páginas de la versión anterior.
FUERA_ARCHIVOS = {'LEEME.txt', 'sw.js'}
# Lo que la app cambia: el mundo en línea va apagado.
REEMPLAZOS = {'social-config.js': ANDROID / 'sitio' / 'social-config.js'}

DE_TEXTO = {'html', 'js', 'css', 'json', 'svg', 'txt'}


class SitioInvalido(Exception):
    """El sitio no se puede empacar como está."""


def tipos() -> set[str]:
    """Las extensiones que la app sabe entregar (la misma lista que lee la app)."""
    renglones = (ANDROID / 'res' / 'raw' / 'tipos.properties').read_text(encoding='utf-8').splitlines()
    return {renglon.split('=')[0] for renglon in renglones if renglon and not renglon.startswith('#')}


def saca_de_git(repositorio: Path, version: str, destino: Path) -> str:
    """Deja en `destino` los archivos de una rama o commit, sin tocar la carpeta de trabajo. Devuelve el commit corto."""
    commit = subprocess.run(['git', '-C', repositorio, 'rev-parse', '--short', '--verify', f'{version}^{{commit}}'],
                            check=True, capture_output=True, text=True).stdout.strip()
    archivo = subprocess.Popen(['git', '-C', repositorio, 'archive', commit], stdout=subprocess.PIPE)
    subprocess.run(['tar', 'x', '-C', destino], stdin=archivo.stdout, check=True)
    archivo.stdout.close()
    if archivo.wait():
        raise SitioInvalido(f'git no pudo sacar los archivos de {version}')
    return commit


def _va(relativa: Path, extensiones: set[str]) -> bool:
    if relativa.parts[0] in FUERA_CARPETAS or any(parte.startswith(('.', '_')) for parte in relativa.parts):
        return False
    return relativa.name not in FUERA_ARCHIVOS and relativa.suffix[1:] in extensiones


def elige(sitio: Path) -> dict[str, Path]:
    """Ruta dentro del sitio → archivo que se empaca, en orden.

    Donde un dibujo viene en AVIF y en WebP solo va el AVIF: es el que usan los celulares de hoy, y a quien pida el WebP
    la app le entrega el AVIF (Rutas.gemelo). Ahorra casi 100 MB sin cambiar lo que se ve.
    """
    if not (sitio / 'version.json').is_file() or not (sitio / 'index.html').is_file():
        raise SitioInvalido(f'{sitio} no parece el sitio de Mitopía: le falta index.html o version.json')
    extensiones = tipos()
    elegidos = {}
    for archivo in sorted(sitio.rglob('*')):
        relativa = archivo.relative_to(sitio)
        if not archivo.is_file() or not _va(relativa, extensiones):
            continue
        if archivo.suffix == '.webp' and archivo.with_suffix('.avif').is_file():
            continue
        elegidos[relativa.as_posix()] = REEMPLAZOS.get(relativa.as_posix(), archivo)
    return elegidos


def servidor_de_los_jugadores(sitio: Path) -> str:
    """El nombre del servidor real, tal como lo trae el sitio."""
    configuracion = (sitio / 'social-config.js').read_text(encoding='utf-8')
    hallado = re.search(r'url:\s*"https://([^"/]+)', configuracion)
    if not hallado:
        raise SitioInvalido('social-config.js ya no dice cuál es el servidor: no se puede comprobar que la app quede aislada')
    return hallado.group(1)


def revisa_que_quede_aislada(elegidos: dict[str, Path], servidor: str) -> None:
    """Ningún archivo empacado puede nombrar al servidor de los jugadores."""
    culpables = [ruta for ruta, archivo in elegidos.items()
                 if archivo.suffix[1:] in DE_TEXTO and servidor in archivo.read_text(encoding='utf-8')]
    if culpables:
        raise SitioInvalido(f'Estos archivos nombran al servidor de los jugadores ({servidor}): {", ".join(culpables)}')
