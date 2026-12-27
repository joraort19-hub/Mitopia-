"""Cargas y errores con salida (mejora P15).

Cuando algo tarda o falla, un dibujo dice qué pasa y hay por dónde seguir: «Reintentar» o «Volver al mapa».

1. pref.js: el bloque «estados» (``recursos/errores.pref.js``) hace las tarjetas y rescata a la página si el portal, sus
   datos o su hoja de estilo no llegan.
2. portal.js: el bloque «errores» (``recursos/errores.portal.js``) y lo que antes se quedaba en «Cargando…», en blanco o
   con un renglón rojo: una página que no terminó de dibujarse, los juegos y todo lo del Mundo en línea.
3. en-linea.js: la conexión se vuelve a intentar sin abrir otra vez la página, y sola cuando vuelve la señal.
4. jugadores.js, plaza.js, reglamento.js y mando-nube.js usan las mismas tarjetas: ninguna lista vacía por una falla.
5. Páginas: las que decían «Cargando…» guardan el hueco de la espera; 404.html y sin-conexion.html, un solo dibujo.
6. sw.js: los dibujos y la página «Sin conexión» se guardan desde la primera visita.
"""
from comun import parches
from comun.sitio import Sitio

from cambios import errores_mundo as mundo
from cambios import errores_paginas as paginas
from cambios import errores_portal as portal


def configura(argumentos) -> None:
    """No tiene opciones propias."""


def ejecuta(opciones) -> None:
    sitio = Sitio(opciones.sitio)

    def cambia(archivo: str, *cambio: tuple[str, str]) -> None:
        sitio.cambia(archivo, lambda texto: parches.reemplaza(texto, *cambio))

    sitio.cambia('pref.js', paginas.cambia_pref)
    sitio.cambia('portal.js', portal.cambia_el_portal)
    for archivo, cambios in (('en-linea.js', mundo.CAMBIOS_EN_LA_CONEXION), ('jugadores.js', mundo.CAMBIOS_EN_JUGADORES),
                             ('plaza.js', mundo.CAMBIOS_EN_LA_PLAZA), ('reglamento.js', mundo.CAMBIOS_EN_EL_REGLAMENTO),
                             ('mando-nube.js', mundo.CAMBIOS_EN_EL_MANDO)):
        sitio.cambia(archivo, lambda codigo, cambios=cambios: parches.aplica_cambios(codigo, cambios))
    que_se_dibujan_solas = paginas.que_se_dibujan_solas(sitio)
    for pagina in que_se_dibujan_solas:
        cambia(pagina, paginas.CARGANDO, paginas.HUECO)
    for pagina, recuadro in paginas.RECUADROS.items():
        cambia(pagina, *recuadro)
    cambia('404.html', *paginas.PERDIDA)
    cambia('sin-conexion.html', *paginas.SIN_CONEXION)
    sitio.cambia(sitio.unico('portal.*.css'), paginas.cambia_la_hoja)
    sitio.cambia('sw.js', paginas.cambia_lo_esencial)
    print('errores: esperas y fallas con salida en %d páginas, los juegos y el Mundo en línea' % len(que_se_dibujan_solas))
