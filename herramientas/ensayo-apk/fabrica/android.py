"""Compilar, juntar, firmar y revisar el APK con las herramientas que deja prepara.sh."""
import os
import re
import secrets
import subprocess
import zipfile
from pathlib import Path
from xml.sax.saxutils import escape

from .contenido import ANDROID

HERRAMIENTAS = Path(os.environ.get('ANDROID_ENSAYO', '/opt/android-ensayo'))
ANDROID_JAR = HERRAMIENTAS / 'android-all-15.jar'                                       # las clases
ANDROID_RECURSOS = Path('/usr/share/android-framework-res/framework-res.apk')          # los temas y atributos
R8 = HERRAMIENTAS / 'r8.jar'
SDK_MINIMO = '29'
JAVA = '11'

ALIAS = 'ensayo'
FECHA_FIJA = (2020, 1, 1, 0, 0, 0)          # el contenido manda, no la hora: el mismo sitio da los mismos archivos
YA_COMPRIMIDOS = {'webp', 'avif', 'png', 'jpg', 'woff2'}


class NoSeArmo(Exception):
    """Una herramienta falló o el APK no pasó la revisión."""


def _corre(*orden) -> str:
    resultado = subprocess.run([str(parte) for parte in orden], capture_output=True, text=True)
    if resultado.returncode:
        raise NoSeArmo(f'{Path(str(orden[0])).name} falló:\n{resultado.stdout}{resultado.stderr}')
    return resultado.stdout


# ---------- la llave ----------

class Llave:
    """La firma de la app. Android solo actualiza una app si la nueva trae la misma firma: hay que cuidar esta carpeta."""

    def __init__(self, carpeta: Path):
        self.almacen = carpeta / 'ensayo.p12'
        self.clave = carpeta / 'clave.txt'

    def existe(self) -> bool:
        return self.almacen.is_file() and self.clave.is_file()

    def estrena(self) -> None:
        if self.almacen.exists() or self.clave.exists():
            raise NoSeArmo(f'En {self.almacen.parent} ya hay una llave: no se reemplaza')
        self.clave.parent.mkdir(parents=True, exist_ok=True)
        self.clave.write_text(secrets.token_urlsafe(24), encoding='ascii')
        _corre('keytool', '-genkeypair', '-keystore', self.almacen, '-storetype', 'PKCS12', '-storepass:file', self.clave,
               '-alias', ALIAS, '-keyalg', 'RSA', '-keysize', '3072', '-validity', '10000', '-dname', 'CN=Mitopia Ensayo')


# ---------- de fuentes a APK ----------

def _recursos_de_la_version(carpeta: Path, textos: dict[str, str]) -> None:
    valores = carpeta / 'values'
    valores.mkdir(parents=True, exist_ok=True)
    renglones = ''.join(f'    <string name="{nombre}" translatable="false">{escape(texto)}</string>\n'
                        for nombre, texto in textos.items())
    (valores / 'version.xml').write_text(
        f'<?xml version="1.0" encoding="utf-8"?>\n<resources>\n{renglones}</resources>\n', encoding='utf-8')


def _base(obra: Path, generados: Path, version: str, numero: int) -> Path:
    """El APK con el manifiesto y los recursos, todavía sin código ni sitio."""
    paquetes = []
    for nombre, carpeta in (('propios', ANDROID / 'res'), ('generados', generados)):
        paquetes.append(obra / f'{nombre}.zip')
        _corre('aapt2', 'compile', '--dir', carpeta, '-o', paquetes[-1])
    base = obra / 'base.apk'
    _corre('aapt2', 'link', '-I', ANDROID_RECURSOS, '--manifest', ANDROID / 'AndroidManifest.xml', '--java', obra / 'r',
           '--version-code', numero, '--version-name', version, '-o', base, *paquetes)
    return base


def _codigo(obra: Path) -> Path:
    clases = obra / 'clases'
    fuentes = [*sorted((ANDROID / 'java').rglob('*.java')), *sorted((obra / 'r').rglob('*.java'))]
    _corre('javac', '-Xlint:all,-options,-classfile,-deprecation,-serial', '-Werror', '--release', JAVA, '-encoding', 'UTF-8',
           '-cp', ANDROID_JAR, '-d', clases, *fuentes)
    _corre('java', '-cp', R8, 'com.android.tools.r8.D8', '--release', '--min-api', SDK_MINIMO, '--lib', ANDROID_JAR,
           '--output', obra, *sorted(clases.rglob('*.class')))
    return obra / 'classes.dex'


def _mete(paquete: zipfile.ZipFile, nombre: str, contenido: bytes, comprime: bool) -> None:
    ficha = zipfile.ZipInfo(nombre, FECHA_FIJA)
    paquete.writestr(ficha, contenido, zipfile.ZIP_DEFLATED if comprime else zipfile.ZIP_STORED)


def _junta(base: Path, codigo: Path, sitio: dict[str, Path], destino: Path) -> None:
    with zipfile.ZipFile(base) as origen, zipfile.ZipFile(destino, 'w') as paquete:
        for ficha in origen.infolist():
            _mete(paquete, ficha.filename, origen.read(ficha), ficha.compress_type == zipfile.ZIP_DEFLATED)
        _mete(paquete, codigo.name, codigo.read_bytes(), True)
        for ruta, archivo in sitio.items():
            _mete(paquete, f'assets/www/{ruta}', archivo.read_bytes(), archivo.suffix[1:] not in YA_COMPRIMIDOS)


def arma(obra: Path, generados: Path, sitio: dict[str, Path], textos: dict[str, str], numero: int, llave: Llave, destino: Path) -> None:
    """Deja en `destino` el APK firmado. `obra` es una carpeta temporal y `generados` trae el icono."""
    _recursos_de_la_version(generados, textos)
    base = _base(obra, generados, f'{textos["version"]}-ensayo', numero)
    suelto, alineado = obra / 'suelto.apk', obra / 'alineado.apk'
    _junta(base, _codigo(obra), sitio, suelto)
    _corre('zipalign', '-f', '-p', '4', suelto, alineado)
    _corre('apksigner', 'sign', '--ks', llave.almacen, '--ks-type', 'PKCS12', '--ks-pass', f'file:{llave.clave}',
           '--ks-key-alias', ALIAS, '--min-sdk-version', SDK_MINIMO, '--v1-signing-enabled', 'false', '--v4-signing-enabled', 'false', '--out', destino, alineado)


# ---------- la revisión ----------

def revisa(apk: Path, sitio: dict[str, Path]) -> str:
    """Comprueba el APK terminado: firma, alineación, permisos y que el sitio vaya completo. Devuelve la huella de la firma."""
    _corre('zipalign', '-c', '-p', '4', apk)
    firma = _corre('apksigner', 'verify', '--verbose', '--print-certs', apk)
    permisos = set(re.findall(r"uses-permission: name='([^']+)'", _corre('aapt2', 'dump', 'badging', apk)))
    if permisos != {'android.permission.VIBRATE'}:
        raise NoSeArmo(f'La app solo puede pedir permiso para vibrar, y pide: {", ".join(sorted(permisos)) or "ninguno"}')
    with zipfile.ZipFile(apk) as paquete:
        if paquete.testzip():
            raise NoSeArmo(f'El APK salió dañado: {paquete.testzip()}')
        dentro = {nombre.removeprefix('assets/www/') for nombre in paquete.namelist() if nombre.startswith('assets/www/')}
    if dentro != set(sitio):
        raise NoSeArmo(f'El sitio no quedó completo: {sorted(dentro ^ set(sitio))[:10]}')
    return re.search(r'certificate SHA-256 digest: (\w+)', firma).group(1)
