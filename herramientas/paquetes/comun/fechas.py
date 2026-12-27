"""Cómo se dicen las fechas y las horas en Mitopía. Lo mismo que ``MITOPIA_VOZ`` en pref.js, para lo que se escribe ya hecho.

La guía completa está en ``herramientas/voz/GUIA.md``.
"""
from datetime import date

DIAS = ('lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado', 'domingo')
MESES = ('enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre')

_ESPACIO_DURO = '\u00a0'                              # para que «2:55 p. m.» no se parta entre dos renglones


def dia(fecha: str) -> str:
    """«2026-12-27» → «27 de diciembre»."""
    leida = date.fromisoformat(fecha)
    return '%d de %s' % (leida.day, MESES[leida.month - 1])


def dia_de_la_semana(fecha: str) -> str:
    """«2026-12-27» → «Domingo 27 de diciembre»."""
    return '%s %s' % (DIAS[date.fromisoformat(fecha).weekday()].capitalize(), dia(fecha))


def hora(de_24: str) -> str:
    """«14:55» → «2:55 p. m.»."""
    horas, minutos = map(int, de_24.split(':'))
    return '%d:%02d' % (horas % 12 or 12, minutos) + _ESPACIO_DURO + ('a.' if horas < 12 else 'p.') + _ESPACIO_DURO + 'm.'
