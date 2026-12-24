"""El sitio de Mitopía como carpeta de archivos: leer, escribir solo si algo cambió y encontrar archivos con huella."""
import glob
import os
from typing import Callable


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
        if self.existe(relativa) and self.lee(relativa) == texto:
            return False
        with open(self.ruta(relativa), 'w', encoding='utf-8') as archivo:
            archivo.write(texto)
        return True

    def cambia(self, relativa: str, cambio: Callable[[str], str]) -> bool:
        """Aplica ``cambio(texto) → texto`` a un archivo. Devuelve si el archivo cambió."""
        return self.escribe(relativa, cambio(self.lee(relativa)))

    def quita(self, relativa: str) -> bool:
        """Borra un archivo del sitio si existe. Devuelve si lo borró."""
        if not self.existe(relativa):
            return False
        os.remove(self.ruta(relativa))
        return True

    def archivos(self, patron: str) -> list[str]:
        """Archivos del sitio que cumplen un patrón («juego-*.html»), como rutas relativas y en orden."""
        return sorted(os.path.relpath(ruta, self.raiz) for ruta in glob.glob(self.ruta(patron)))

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
