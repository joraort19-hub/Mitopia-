"""Los juegos 3D responden al talento de la criatura que entra.

Compila ``herramientas/juegos3d`` y reemplaza la carpeta ``juegos3d/`` del sitio. Es el paso compartido
``pasos/juegos3d.py`` (herramientas/paquetes); ahí se explica qué necesita. Qué hace cada talento dentro de cada
juego está en ``herramientas/juegos3d`` (``src/talentos.js`` y su LEEME.md, sección «Talentos de especie»).
"""
from pasos.juegos3d import configura, ejecuta  # noqa: F401  (aplica.py los busca en este módulo)
