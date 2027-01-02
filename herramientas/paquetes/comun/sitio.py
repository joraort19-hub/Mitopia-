"""El sitio de Mitopía como carpeta de archivos: leer, escribir solo si algo cambió y encontrar archivos con huella."""
import glob
import os
from typing import Callable

_FUENTE = 'herramientas/portal/src'
SE_COMPILAN = {                          # lo que se arma desde su fuente (herramientas/portal, build.mjs): aquí no se escribe
    'portal.js': _FUENTE, 'portal-historias.js': _FUENTE, 'portal-retirados.js': _FUENTE,
    'portal-min.css': 'portal.*.css', 'pieles-min.css': 'pieles.css', 'pref-min.js': 'pref.js',
}


class SeCompila(Exception):
    """Un paso quiso escribir a mano un archivo que se arma desde su fuente."""


class Sitio:
    """Raíz del sitio publicado (la carpeta que tiene index.html, portal.js, img/…)."""

    def __init__(self, raiz: str):
        self.raiz = os.path.abspath(raiz)

    def ruta(self, relativa: str) -> str:
        """Ruta completa de un archivo del sitio."""
        return os.path.join(self.raiz, relativa)

    def existe(self, relativa: str) -> bool:
        return os.path.isfile(self.ruta(relativa))

    def lee(self, relativa: str) -> str:
        with open(self.ruta(relativa), encoding='utf-8') as archivo:
            return archivo.read()

    def escribe(self, relativa: str, texto: str) -> bool:
        """Escribe el archivo solo si su contenido cambia. Devuelve si lo escribió."""
        if relativa in SE_COMPILAN:
            raise SeCompila('%s no se cambia a mano: cambia su fuente en %s y ármalo' % (relativa, SE_COMPILAN[relativa]))
        if self.existe(relativa) and self.lee(relativa) == texto:
            return False
        with open(self.ruta(relativa), 'w', encoding='utf-8') as archivo:
            archivo.write(texto)
        return True

    def escribe_bytes(self, relativa: str, contenido: bytes) -> bool:
        """Escribe un archivo que no es de texto (una imagen) solo si cambia. Devuelve si lo escribió."""
        if self.existe(relativa):
            with open(self.ruta(relativa), 'rb') as archivo:
                if archivo.read() == contenido:
                    return False
        with open(self.ruta(relativa), 'wb') as archivo:
            archivo.write(contenido)
        return True

    def borra(self, relativa: str) -> None:
        """Quita un archivo del sitio."""
        os.remove(self.ruta(relativa))

    def cambia(self, relativa: str, cambio: Callable[[str], str]) -> bool:
        """Aplica ``cambio(texto) → texto`` a un archivo. Devuelve si el archivo cambió."""
        return self.escribe(relativa, cambio(self.lee(relativa)))

    def archivos(self, patron: str) -> list[str]:
        """Archivos del sitio que cumplen un patrón («juego-*.html», «secretos/**/*.js»), como rutas relativas y en orden."""
        return sorted(os.path.relpath(ruta, self.raiz) for ruta in glob.glob(self.ruta(patron), recursive=True))

    def unico(self, patron: str) -> str:
        """El único archivo que cumple el patrón: sirve para los que llevan huella («portal.*.css»)."""
        encontrados = self.archivos(patron)
        if len(encontrados) != 1:
            raise FileNotFoundError('se esperaba un solo «%s» y hay %d' % (patron, len(encontrados)))
        return encontrados[0]

    def carpeta(self, relativa: str) -> str:
        """Ruta completa de una carpeta del sitio; la crea si no existe."""
        ruta = self.ruta(relativa)
        os.makedirs(ruta, exist_ok=True)
        return ruta
