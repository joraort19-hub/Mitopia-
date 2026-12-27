"""Arma la app de ensayo de Mitopía (APK de Android) con cualquier versión del sitio, publicada o no. Ver LEEME.md.

Uso:  python3 -I arma.py --version-de origin/<rama>        una rama o un commit de este repositorio
      python3 -I arma.py --carpeta <raíz del sitio>        una carpeta, tal como está
"""
import argparse
import datetime
import json
import shutil
import sys
import tempfile
import zoneinfo
from pathlib import Path

AQUI = Path(__file__).resolve().parent
sys.path.insert(0, str(AQUI))

from fabrica import android, contenido, icono  # noqa: E402

REPOSITORIO = AQUI.parent.parent
CASA = Path('/mnt/project-files/mitopia-ensayo')
HORA_DE_JROV = zoneinfo.ZoneInfo('America/Mexico_City')
MESES = ('ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic')


def _opciones() -> argparse.Namespace:
    argumentos = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    origen = argumentos.add_mutually_exclusive_group(required=True)
    origen.add_argument('--version-de', metavar='RAMA', help='rama o commit del que sale el sitio')
    origen.add_argument('--carpeta', type=Path, help='carpeta con el sitio')
    argumentos.add_argument('--llave', type=Path, default=CASA / 'llave', help='carpeta de la firma (por omisión, %(default)s)')
    argumentos.add_argument('--estrena-llave', action='store_true',
                            help='crea la firma; solo la primera vez, porque con otra firma el celular no actualiza la app')
    argumentos.add_argument('--salida', type=Path, default=CASA, help='carpeta donde queda el APK (por omisión, %(default)s)')
    return argumentos.parse_args()


def _cuando(ahora: datetime.datetime) -> str:
    return f'{ahora.day} {MESES[ahora.month - 1]} {ahora.year}, {ahora:%H:%M}'


def main() -> None:
    opciones = _opciones()
    llave = android.Llave(opciones.llave)
    if opciones.estrena_llave:
        llave.estrena()
    if not llave.existe():
        raise SystemExit(f'No está la firma en {opciones.llave}. Sin la misma de siempre, el celular no actualiza la app: '
                         'búscala antes de crear otra con --estrena-llave.')

    with tempfile.TemporaryDirectory(prefix='ensayo-') as temporal:
        obra, generados = Path(temporal, 'obra'), Path(temporal, 'res')
        obra.mkdir()
        sitio = opciones.carpeta
        if sitio is None:
            sitio = Path(temporal, 'sitio')
            sitio.mkdir()
            print('Sitio sacado del commit', contenido.saca_de_git(REPOSITORIO, opciones.version_de, sitio))
        elegidos = contenido.elige(sitio)
        contenido.revisa_que_quede_aislada(elegidos, contenido.servidor_de_los_jugadores(sitio))

        ficha = json.loads((sitio / 'version.json').read_text(encoding='utf-8'))
        ahora = datetime.datetime.now(HORA_DE_JROV)
        textos = {'version': ficha['version'], 'huella': ficha['huella'], 'armada': _cuando(ahora)}
        numero = int(ahora.timestamp()) // 60        # siempre crece: así cualquier app nueva se instala encima de la anterior
        icono.dibuja(sitio, generados)
        recien = obra / f'Mitopia-ensayo-{ficha["version"]}.apk'
        android.arma(obra, generados, elegidos, textos, numero, llave, recien)
        firma = android.revisa(recien, elegidos)
        opciones.salida.mkdir(parents=True, exist_ok=True)
        apk = Path(shutil.copy(recien, opciones.salida))      # solo se entrega un APK que pasó la revisión
    print(f'{apk}: versión {ficha["version"]}, {len(elegidos)} archivos del sitio, {apk.stat().st_size / 1e6:.0f} MB')
    print('Firma', firma)


if __name__ == '__main__':
    main()
