"""Las hojas de estilo sin las reglas que solo pintaban el Cuarto.

``sin_reglas`` lee la hoja como la lee el navegador, regla por regla, y quita las que ya no pintan nada: aquellas en las que
todos sus selectores piden una clase que no existe más. Si una regla era del Cuarto y de otra cosa, se queda con la otra. Lo
demás sale tal cual, hasta el último espacio.

El paso las limpia y les pone el bloque de ``recursos/estilos.css``: cómo se ve de cerca un objeto. Se puede volver a correr.
"""
import re

from comun import parches
from comun.sitio import Sitio

from cambios import recurso

HOJAS = ('portal.*.css', 'extras.*.css', 'pieles.css')
BLOQUE = 'sin cuarto'

# Las clases del Cuarto y de las tarjetas de sus piezas: ninguna página ni módulo del sitio las vuelve a poner.
CLASES = re.compile(r'\.(?:cuarto(?:243)?|(?:saludo-)?hab|mb|mb-[a-z]+|mb24c?|fxw?244|pz244(?:caja)?|rz244(?:-[a-z]+)?|fam246|repisa243|sub243|puestos243|t-tapete|t-techo|'
                    r'disco-nota|con-disco)(?![\w-])')
ANIMACIONES = {'disco-sube'}                      # «brillo244» se queda: con ella respiran las insignias y los objetos de cerca
COMENTARIOS = {
    'v24.3 · cuarto de autor, puestos de las tierras y reliquias': 'v24.3 · puestos de las tierras y reliquias',
    'v24.4 · piezas de autor de las tierras (capa de efecto que respira)': '', 'fin v24.4': '',
    'v24.6 · piezas de autor por familias': '',
    'En la fila, el dibujo de una pieza del cuarto mide como los demás: si no, estira todas las tarjetas.': '',
    'Mientras suena un disco, del cuarto salen notas.': '',
}
CON_REGLAS_ADENTRO = ('@media', '@supports')


def configura(argumentos) -> None:
    """Este paso no tiene opciones propias."""


def _separa(selectores: str) -> list[str]:
    """Los selectores de una regla. La coma de ``:is(a,b)`` no separa."""
    partes, hondo = [''], 0
    for letra in selectores:
        hondo += (letra == '(') - (letra == ')')
        if letra == ',' and not hondo:
            partes.append('')
        else:
            partes[-1] += letra
    return partes


def _donde_cierra(hoja: str, abre: int) -> int:
    hondo = 0
    for lugar in range(abre, len(hoja)):
        hondo += (hoja[lugar] == '{') - (hoja[lugar] == '}')
        if not hondo:
            return lugar
    raise ValueError('una regla de la hoja de estilo no cierra: «%s…»' % hoja[abre - 40:abre + 20])


def _la_regla(encabezado: str, cuerpo: str) -> str:
    """La regla como debe quedar; '' si no pinta nada."""
    if encabezado.startswith(CON_REGLAS_ADENTRO):
        adentro = sin_reglas(cuerpo)
        return '%s{%s}' % (encabezado, adentro) if adentro.strip() else ''
    if encabezado.startswith('@'):
        return '' if encabezado.split()[-1] in ANIMACIONES else '%s{%s}' % (encabezado, cuerpo)
    vivos = [selector for selector in _separa(encabezado) if not CLASES.search(selector)]
    return '%s{%s}' % (','.join(vivos), cuerpo) if vivos else ''


def sin_reglas(hoja: str) -> str:
    """La hoja (o lo de adentro de un ``@media``) sin las reglas del Cuarto."""
    queda, lugar = '', 0
    while lugar < len(hoja):
        if hoja.startswith('/*', lugar):
            fin = hoja.index('*/', lugar) + 2
            dice = hoja[lugar + 2:fin - 2].strip()
            pieza = '/* %s */' % COMENTARIOS[dice] if COMENTARIOS.get(dice) else '' if dice in COMENTARIOS else hoja[lugar:fin]
        elif hoja[lugar].isspace():
            fin, pieza = lugar + 1, hoja[lugar]
        else:
            abre = hoja.find('{', lugar)
            if abre < 0:                                   # lo que sobra al final, sin regla
                return queda + hoja[lugar:]
            fin = _donde_cierra(hoja, abre) + 1
            pieza = _la_regla(hoja[lugar:abre], hoja[abre + 1:fin - 1])
        queda += pieza
        if not pieza and queda[-1:] in ('', '\n') and hoja[fin:fin + 1] == '\n':
            fin += 1                                       # el renglón se fue entero: tampoco deja su hueco
        lugar = fin
    return queda


def sin_el_cuarto(hoja: str) -> str:
    """Una hoja de estilo sin el Cuarto. El bloque «muebles» entero era suyo."""
    abre, cierra = '/* muebles */', '/* fin muebles */\n'
    return sin_reglas(parches.quita_entre(hoja, abre, cierra) if abre in hoja else hoja)


def ejecuta(opciones) -> None:
    sitio = Sitio(opciones.sitio)
    for patron in HOJAS:
        sitio.cambia(sitio.unico(patron), sin_el_cuarto)
    sitio.cambia(sitio.unico('portal.*.css'), lambda hoja: parches.pon_bloque(hoja, BLOQUE, recurso('estilos.css')))
    print('estilos: las hojas de estilo, sin el Cuarto')
