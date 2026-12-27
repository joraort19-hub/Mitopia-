"""Quién responde por los datos de Mitopía y desde cuándo valen los textos, en un solo lugar.

``datos/responsable.json`` guarda el nombre público, el correo de contacto y el domicilio; ``datos/textos.json``, la fecha.
Los tres datos los decide JROV y pueden faltar: los textos traen escrita la frase que vale con cada dato y la que vale
sin él, así que nunca queda un hueco a la vista ni se promete contestar donde no hay a dónde escribir.

En ``recursos/*.html``:
    ``{{correo}}``                            el dato
    ``{{con correo}}…{{fin}}``                solo si está
    ``{{sin correo}}…{{fin}}``                solo si falta

Para sumar un dato: escribirlo en el JSON y correr otra vez ``paginas`` y ``cierre``.
"""
import datetime
import html
import re

from cambios import dato

DATOS = ('nombre', 'correo', 'domicilio')
_MESES = ('enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre',
          'noviembre', 'diciembre')
# Un tramo sin otro dentro: al resolverlos de adentro hacia afuera se pueden anidar.
_TRAMO = re.compile(r'\{\{(con|sin) (\w+)\}\}((?:(?!\{\{(?:con|sin) ).)*?)\{\{fin\}\}', re.S)


def fecha_con_letra(fecha: str) -> str:
    """«2026-12-27» como se dice: «27 de diciembre de 2026»."""
    dia = datetime.date.fromisoformat(fecha)
    return '%d de %s de %d' % (dia.day, _MESES[dia.month - 1], dia.year)


def lo_que_falta(responsable: dict) -> list[str]:
    """Los datos que JROV todavía no da."""
    return [campo for campo in DATOS if not responsable[campo].strip()]


def con_sus_datos(texto: str, responsable: dict | None = None, vigentes_desde: str | None = None) -> str:
    """El texto con lo que se sabe del responsable y sin las frases que dependen de lo que falta."""
    responsable = responsable or dato('responsable')
    faltan = lo_que_falta(responsable)

    def resuelve(tramo: re.Match) -> str:
        cuando, campo, contenido = tramo.groups()
        if campo not in DATOS:
            raise ValueError('los textos preguntan por «%s», que no es un dato del responsable' % campo)
        return contenido if (campo in faltan) == (cuando == 'sin') else ''

    veces = 1
    while veces:
        texto, veces = _TRAMO.subn(resuelve, texto)
    for campo in DATOS:
        texto = texto.replace('{{%s}}' % campo, html.escape(responsable[campo].strip()))
    return texto.replace('{{vigente}}', fecha_con_letra(vigentes_desde or dato('textos')['vigentes_desde']))
