"""Quién responde por los datos de Mitopía y desde cuándo valen los textos, en un solo lugar.

Las páginas legales llevan huecos (``{{nombre}}``, ``{{domicilio}}``, ``{{correo}}``, ``{{vigente}}``) que aquí se
llenan con ``datos/responsable.json`` y ``datos/textos.json``. Mientras JROV no dé su nombre público y su correo de
contacto, el hueco queda a la vista («[falta: correo]») y el paso ``cierre`` se niega a cerrar la versión.
"""
import datetime
import html

from cambios import dato

FALTA = '[falta: '                            # así empieza un hueco que sigue vacío
OBLIGATORIOS = ('nombre', 'correo')          # el domicilio lo pide la ley, pero publicarlo lo decide JROV
_MESES = ('enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre',
          'noviembre', 'diciembre')


def fecha_con_letra(fecha: str) -> str:
    """«2026-12-27» como se dice: «27 de diciembre de 2026»."""
    dia = datetime.date.fromisoformat(fecha)
    return '%d de %s de %d' % (dia.day, _MESES[dia.month - 1], dia.year)


def lo_que_falta(responsable: dict) -> list[str]:
    """Los datos obligatorios que siguen vacíos."""
    return [campo for campo in OBLIGATORIOS if not responsable[campo].strip()]


def con_sus_datos(texto: str, responsable: dict | None = None, vigentes_desde: str | None = None) -> str:
    """El texto con los huecos llenos."""
    responsable = responsable or dato('responsable')
    vigentes_desde = vigentes_desde or dato('textos')['vigentes_desde']
    faltan = lo_que_falta(responsable)
    huecos = {campo: FALTA + campo + ']' if campo in faltan else html.escape(responsable[campo].strip())
              for campo in OBLIGATORIOS}
    domicilio = html.escape(responsable['domicilio'].strip())
    huecos['domicilio'] = ', con domicilio en %s' % domicilio if domicilio else ''
    huecos['vigente'] = fecha_con_letra(vigentes_desde)
    for hueco, valor in huecos.items():
        texto = texto.replace('{{%s}}' % hueco, valor)
    return texto
