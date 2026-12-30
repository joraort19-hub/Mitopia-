"""Las historias y los módulos de la Trenza.

 1. Copia ``recursos/trenza/`` a la carpeta ``trenza/`` del sitio: las reglas, el dibujo, las vistas y la hoja de estilos. Van tal
    cual, legibles; cada página pide solo los suyos.
 2. Arma con los datos ``indice.js`` (lo que hace falta saber de todos los nudos, de cada lugar y de cada personaje) y un
    ``nudos/<nudo>.js`` por nudo, con sus versiones y lo que recuerda cada objeto, que se descarga al abrirlo.

Lo del portal se escribe en ``herramientas/portal/src``; este paso deja lo demás del sitio. Se puede volver a correr.
"""
import json
import os

from comun.sitio import Sitio

from cambios import CARPETA, CARPETA_EN_EL_SITIO, dato, historia
from cambios.historia import HILOS
from cambios.revisa import revisa

FUENTE_DE_LOS_MODULOS = os.path.join(CARPETA, 'recursos', CARPETA_EN_EL_SITIO)
GENERADO = '// ARCHIVO GENERADO por herramientas/trenza (paso «modulos»): los textos se cambian en su carpeta datos/.\n'
_DEL_INDICE = ('id', 'titulo', 'tramo', 'cuando', 'gancho', 'tierra', 'lugares', 'quienes')


def configura(argumentos) -> None:
    """Este paso no tiene opciones propias."""


def _escrito(valor) -> str:
    return json.dumps(valor, ensure_ascii=False, indent=1)


def _objetos_de(nudo: str, papeles: list[tuple[str, str, str, str]]) -> dict[str, list[str]]:
    return {hilo: [objeto for otro, objeto, suyo, _ in papeles if otro == nudo and suyo == hilo] for hilo in HILOS}


def el_indice(nudos: list[dict], papeles: list, lugares: dict[str, dict], personajes: dict[str, str]) -> str:
    """trenza/indice.js. Los objetos van en un renglón por hilo: son muchos y nadie los lee uno por uno."""
    filas = []
    for lugar, nudo in enumerate(nudos):
        fila = {campo: nudo[campo] for campo in _DEL_INDICE} | ({'primero': True} if lugar == 0 else {}) | ({'ultimo': True} if nudo.get('ultimo') else {})
        objetos = ', '.join("%s: '%s'.split(' ')" % (hilo, ' '.join(suyos)) for hilo, suyos in _objetos_de(nudo['id'], papeles).items())
        filas.append(' { ...%s, objetos: { %s } },\n' % (json.dumps(fila, ensure_ascii=False), objetos))
    de_la_trenza = dato('hilos')
    constantes = (('ENTRADA', de_la_trenza['entrada']), ('HILOS', de_la_trenza['hilos']), ('TRAMOS', de_la_trenza['tramos']),
                  ('LUGARES', lugares), ('PERSONAJES', personajes))
    return (GENERADO + ''.join('\nexport const %s = %s;\n' % (nombre, _escrito(valor)) for nombre, valor in constantes) +
            '\n// Los nudos, del más viejo al último. `objetos`: los que se acuerdan de cada uno, por hilo.\nexport const NUDOS = [\n%s];\n' % ''.join(filas))


def un_nudo(nudo: dict, papeles: list, caras: dict[str, str]) -> str:
    """trenza/nudos/<nudo>.js: lo que se lee al abrirlo."""
    def version(cual: str) -> dict[str, str]:
        quien, texto = nudo[cual]
        return {'quien': quien, 'cara': caras.get(historia.sin_articulo(quien), ''), 'texto': texto}

    return '%sexport default %s;\n' % (GENERADO, _escrito({
        **{cual: version(cual) for cual in (*HILOS, 'manos')},
        **{campo: nudo[campo] for campo in ('preguntas', 'ley', 'secreto', 'cabo')},
        'papeles': {objeto: papel for otro, objeto, _, papel in papeles if otro == nudo['id']}}))


def los_archivos(sitio: Sitio) -> dict[str, str]:
    """Lo que va en la carpeta del sitio: { nombre del archivo: contenido }."""
    archivos = {}
    for nombre in sorted(os.listdir(FUENTE_DE_LOS_MODULOS)):
        with open(os.path.join(FUENTE_DE_LOS_MODULOS, nombre), encoding='utf-8') as fuente:
            archivos[nombre] = fuente.read()
    nudos, papeles, caras = historia.los_nudos(), historia.los_papeles(), historia.las_caras(sitio)
    archivos['indice.js'] = el_indice(nudos, papeles, historia.los_lugares(sitio), historia.los_personajes())
    archivos.update({'nudos/%s.js' % nudo['id']: un_nudo(nudo, papeles, caras) for nudo in nudos})
    return archivos


def ejecuta(opciones) -> None:
    sitio = Sitio(opciones.sitio)
    males = revisa(sitio)
    if males:
        raise SystemExit('modulos: la historia no cuadra (paso «revisa»): ' + '; '.join(males))
    for carpeta in ('', '/nudos'):
        sitio.carpeta(CARPETA_EN_EL_SITIO + carpeta)
    cambiados = [nombre for nombre, contenido in los_archivos(sitio).items() if sitio.escribe(CARPETA_EN_EL_SITIO + '/' + nombre, contenido)]
    print('modulos: %d archivos cambiados%s' % (len(cambiados), ': ' + ', '.join(cambiados) if cambiados else ' (todo estaba al día)'))
