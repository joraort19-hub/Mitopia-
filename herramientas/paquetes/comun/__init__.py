"""Piezas compartidas por los pasos que integran los paquetes de ilustraciones a Mitopía.

Cada módulo hace una sola cosa y no depende de los pasos:

- ``texto``     comparar nombres sin acentos ni signos y formar claves.
- ``fichas``    leer las listas (CSV) de los paquetes y cruzar cada archivo entregado con su ficha.
- ``imagenes``  abrir, limpiar y exportar ilustraciones en los tamaños que usa el sitio.
- ``recortes``  quedarse con una pieza de un dibujo que trae varias (un dije sin su cordón, una bota de un par).
- ``atuendos``  dónde se dibuja cada accesorio sobre la criatura.
- ``parches``   cambiar archivos del sitio de forma segura y repetible.
- ``sitio``     leer, escribir y borrar archivos del sitio, y encontrar los que llevan huella en el nombre.
- ``datos``     leer los datos (``datos/``) y los recursos (``recursos/``) de la integración.
"""
