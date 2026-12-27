"""Los juegos 3D tocan el tema de su tierra, con la misma partitura que el portal.

Compila ``herramientas/juegos3d`` y reemplaza la carpeta ``juegos3d/`` del sitio. Es el paso compartido
``pasos/juegos3d.py`` (herramientas/paquetes); ahí se explica qué necesita. La partitura la toman de
``herramientas/paisaje-sonoro/src`` al compilarse; qué capas suenan en un juego está en el LEEME de esa carpeta.
"""
from pasos.juegos3d import configura, ejecuta  # noqa: F401  (aplica.py los busca en este módulo)
