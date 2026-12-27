"""El salto visual de los juegos 3D: teatro de papel en Trineo veloz y un efecto con firma por tierra.

Compila ``herramientas/juegos3d`` y reemplaza la carpeta ``juegos3d/`` del sitio. Es el paso compartido
``pasos/juegos3d.py`` (herramientas/paquetes); ahí se explica qué necesita. Las piezas del teatro de papel
(``img/teatro/trineo/``) no las toca este paso: las arma ``herramientas/juegos3d/teatro/arma.py``.
"""
from pasos.juegos3d import configura, ejecuta  # noqa: F401  (aplica.py los busca en este módulo)
