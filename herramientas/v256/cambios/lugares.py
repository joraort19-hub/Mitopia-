"""Lugares sin estados del tiempo ni modo nocturno: las ilustraciones se ven igual de día y de noche.

Qué pasaba: de noche (o con el tema oscuro) los mapas de las tierras se oscurecían con un filtro, la Isla cambiaba
a su dibujo nocturno y los interiores se atenuaban; encima caían lluvia, niebla, tormenta o ventisca según el
«clima del día». En el celular los dibujos de JROV casi no se distinguían.

Qué se cambia:
 1. El portal: se quita el clima del día (función, pastilla junto al reloj, renglón del Heraldo, lluvia y niebla
    de la Isla, letrero «Hoy en…» bajo cada mapa) y todo lo que cambiaba un dibujo de noche (Isla nocturna, tinte y
    lucecitas de los mapas, copa nocturna del árbol, Mirador y foto de noche). Quedan las partículas propias de cada
    tierra, las estaciones del año y el tema oscuro de la interfaz, que ya no toca las ilustraciones.
 2. El botón «Ambiente» (sonido de la tierra) deja de flotar sobre la página: va en un renglón bajo el mapa.
 3. Hojas de estilo: fuera las reglas que solo servían al clima y a la noche (datos/estilos_que_sobran.json).
 4. Se borran los dibujos nocturnos de la copa del árbol, que ya nadie pide.

Lo que no cambia: el secreto de la hoja dorada de la Isla sigue saliendo uno de cada diez días (antes, los días de
niebla); las noches especiales y la estrella fugaz dependen del reloj, no del aspecto, y siguen igual.

Lo del portal se escribe en ``herramientas/portal/src``; este paso deja lo demás del sitio.
"""
import os

from comun import parches
from comun.sitio import Sitio

from cambios import Cambio, aplica, dato, quita_lo_que_sobra, recurso

# ---------------------------------------------------------------- hojas de estilo

CAMBIOS_EN_LA_HOJA: tuple[Cambio, ...] = (
    ('sin animaciones: ya no hay aurora ni rayo que detener',
     '.quieto .vida238 .p238,.quieto .nube238,.quieto .aurora238,.quieto .rayo238{animation:none}',
     '.quieto .vida238 .p238,.quieto .nube238{animation:none}'),
    ('celular: ya no hay pastilla del clima que acortar',
     '.jugador .btn.gris,.jugador .tiempo-hoy span{display:none}', '.jugador .btn.gris{display:none}'),
    ('el botón «Ambiente» deja de ser flotante',
     '.amb238{position:fixed;left:14px;bottom:14px;z-index:850;font-size:13px;', '.amb238{font-size:13px;'),
)

# El escudo del letrero «Hoy en…» venía de los paquetes 4–6: se corrige aquí y en su fuente, para que coincidan.
ESCUDO_DEL_LETRERO: tuple[Cambio, ...] = (
    ('escudo de cada tierra: ya no hay letrero del clima',
     '/* letrero «Hoy en…» y fama por tierra */\n.clima238 .escudo,.fama240 .escudo,.tierra240 .escudo{',
     '/* fama por tierra */\n.fama240 .escudo,.tierra240 .escudo{'),
)
FUENTE_DE_LOS_ESCUDOS = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))),
                                     'paquetes', 'recursos', 'escudos.css')

DIBUJOS_QUE_SOBRAN = 'img/n-copa-*.webp'


def configura(argumentos) -> None:
    """Este paso no tiene opciones propias."""


def cambia_la_hoja(hoja: str, reglas_que_sobran: list[str]) -> str:
    hoja = aplica(quita_lo_que_sobra(hoja, reglas_que_sobran), CAMBIOS_EN_LA_HOJA + ESCUDO_DEL_LETRERO)
    return parches.pon_bloque(hoja, 'lugares256', recurso('lugares.css'))


def corrige_la_fuente_de_los_escudos() -> None:
    with open(FUENTE_DE_LOS_ESCUDOS, encoding='utf-8') as archivo:
        fuente = archivo.read()
    corregida = aplica(fuente, ESCUDO_DEL_LETRERO)
    if corregida != fuente:
        with open(FUENTE_DE_LOS_ESCUDOS, 'w', encoding='utf-8') as archivo:
            archivo.write(corregida)


def ejecuta(opciones) -> None:
    sitio = Sitio(opciones.sitio)
    sobran = dato('estilos_que_sobran')
    for patron in ('portal.*.css', 'nuevo.*.css'):
        hoja = sitio.unico(patron)
        if patron == 'portal.*.css':
            sitio.cambia(hoja, lambda texto: cambia_la_hoja(texto, sobran[patron]))
        else:
            sitio.cambia(hoja, lambda texto: quita_lo_que_sobra(texto, sobran[patron]))
    corrige_la_fuente_de_los_escudos()
    for dibujo in sitio.archivos(DIBUJOS_QUE_SOBRAN):
        os.remove(sitio.ruta(dibujo))
    print('lugares: listo')
