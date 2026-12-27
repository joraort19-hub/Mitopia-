"""La carpeta de una versión (``herramientas/v257``): lo que sus pasos copian al sitio y las listas que usan."""
import json
import os


class CarpetaDeVersion:
    """``recursos/`` (JavaScript, CSS y HTML escritos legibles) y ``datos/`` (``*.json``) de una versión."""

    def __init__(self, carpeta: str):
        self.carpeta = os.path.abspath(carpeta)

    def recurso(self, nombre: str) -> str:
        """Texto de ``recursos/<nombre>``."""
        with open(os.path.join(self.carpeta, 'recursos', nombre), encoding='utf-8') as archivo:
            return archivo.read()

    def dato(self, nombre: str):
        """Contenido de ``datos/<nombre>.json``."""
        with open(os.path.join(self.carpeta, 'datos', nombre + '.json'), encoding='utf-8') as archivo:
            return json.load(archivo)
