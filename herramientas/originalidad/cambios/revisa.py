"""El control de originalidad. No cambia nada: dice qué falta antes de publicar.

El cierre de cada versión lo corre solo (herramientas/paquetes/pasos/cierre.py). La versión no se cierra si:

 1. una imagen está en una carpeta que datos/registro.json no conoce, o la carpeta no dice de dónde salieron sus dibujos;
 2. un dibujo entró o cambió y no se ha comparado con las referencias (compara.py --anota);
 3. algo sigue por redibujar y un texto dice que todo es original, o ya no queda nada y el sitio sigue diciendo que los mapas se dibujan de nuevo;
 4. vuelve un nombre viejo o un lema viejo;
 5. una tierra dejó de tener algo solo suyo: la página de otra tierra lleva también ahí.
"""
import html
import json
import re

from comun.sitio import Sitio

from cambios import dato, lema, nombres, registro
from cambios.hilos import LAS_TIERRAS, pagina_de

DICE_TODO_ORIGINAL = re.compile(r'(?:100\s?%|totalmente|completamente|proyecto|arte|mundo|es todo|son todos)\s+original(?:es)?\b|historias (?:y los nombres )?(?:de Mitopía )?son originales',
                                re.I)
SE_DIBUJAN_DE_NUEVO = 'se están dibujando de nuevo'
CREDITOS = 'acerca.html'
_ENLACE = re.compile(r'\bhref="([^"?#]+)')


def configura(argumentos) -> None:
    """Este paso no tiene opciones propias."""


def de_los_dibujos(sitio: Sitio) -> list[str]:
    carpetas = dato('registro')['carpetas']
    fallas = ['datos/registro.json no dice de dónde salieron los dibujos de %s' % carpeta
              for carpeta in sorted({registro.carpeta_de(archivo) for archivo in registro.imagenes(sitio)} - set(carpetas))]
    for carpeta, suya in carpetas.items():
        raros = set(suya['de']) - set(registro.ORIGENES)
        if raros or not suya['de']:
            fallas.append('en datos/registro.json, %s dice que viene de «%s»; se puede decir: %s' % (carpeta, ', '.join(raros), ', '.join(registro.ORIGENES)))
    faltan = registro.sin_comparar(sitio)
    if faltan:
        fallas.append('%d dibujos entraron o cambiaron y no se han comparado con las referencias. Corre compara.py --anota (LEEME.md): %s%s'
                      % (len(faltan), ', '.join(faltan[:6]), '…' if len(faltan) > 6 else ''))
    return fallas


def de_los_textos(sitio: Sitio) -> list[str]:
    quedan = registro.por_redibujar()
    textos = {archivo: sitio.lee(archivo) for patron in ('*.html', '*.js') for archivo in sitio.archivos(patron)}
    fallas = []
    if quedan:
        fallas += ['%s: «%s» no se puede decir mientras haya %d dibujos por redibujar' % (archivo, hallazgo.group(), len(quedan))
                   for archivo, texto in textos.items() for hallazgo in DICE_TODO_ORIGINAL.finditer(html.unescape(texto))]
    if bool(quedan) != (SE_DIBUJAN_DE_NUEVO in textos[CREDITOS]):
        fallas.append('%s %s que los mapas %s' % (CREDITOS, 'no dice' if quedan else 'todavía dice', SE_DIBUJAN_DE_NUEVO))
    return fallas


def de_los_nombres(sitio: Sitio) -> list[str]:
    fallas = ['%s: vuelve un nombre viejo, «…%s…»' % (archivo, donde) for archivo in nombres.textos_del_sitio(sitio) for donde in nombres.pendientes(sitio.lee(archivo))]
    return fallas + ['%s: vuelve un lema viejo' % archivo for archivo in lema.con_otro_lema(sitio)]


def de_las_tierras(sitio: Sitio) -> list[str]:
    tierras, fallas = json.loads(sitio.lee(LAS_TIERRAS)), []
    lleva = {tierra: set(_ENLACE.findall(sitio.lee(pagina_de(tierra)))) for tierra in tierras}
    for tierra, suya in tierras.items():
        que, pagina = suya['soloAqui']['que'], suya['soloAqui']['enlace'].split('?')[0]
        if not sitio.existe(pagina):
            fallas.append('%s: «%s» lleva a %s, que no existe' % (tierra, que, pagina))
        fallas += ['%s: «%s» ya no es solo de ahí, %s también lleva a %s' % (tierra, que, pagina_de(otra), pagina)
                   for otra, paginas in lleva.items() if otra != tierra and pagina in paginas]
    return fallas


def fallas_de(sitio: Sitio) -> list[str]:
    return [*de_los_dibujos(sitio), *de_los_textos(sitio), *de_los_nombres(sitio), *de_las_tierras(sitio)]


def ejecuta(opciones) -> None:
    fallas = fallas_de(Sitio(opciones.sitio))
    if fallas:
        print('\n'.join('✗ ' + falla for falla in fallas))
        raise SystemExit('revisa: %d cosas por arreglar en el control de originalidad. Así no se puede cerrar la versión.' % len(fallas))
    print('revisa: cada dibujo tiene origen y está comparado; %d siguen por redibujar.' % len(registro.por_redibujar()))
