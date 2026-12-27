"""El nombre de una tierra dentro de una frase: «del Centro de Mitopía», «en la Caldera de Engranes», «a Aldea Aurora».

Es la misma regla que ``MITOPIA_VOZ.lugar`` (herramientas/voz/recursos/voz.pref.js), para lo que se escribe al armar el sitio.
"""
ARTICULOS = {'Centro de Mitopía': 'el', 'Caldera de Engranes': 'la', 'Ciudad de los Héroes': 'la', 'Oasis Espejismo': 'el'}


def con_articulo(preposicion: str, nombre: str) -> str:
    """La preposición, el artículo que le toca al nombre y el nombre: ``con_articulo('de', 'Oasis Espejismo')``, «del Oasis Espejismo»."""
    articulo = ARTICULOS.get(nombre)
    if not articulo:
        return '%s %s' % (preposicion, nombre)
    if articulo == 'el' and preposicion in ('de', 'a'):
        return '%sl %s' % (preposicion, nombre)
    return '%s %s %s' % (preposicion, articulo, nombre)
