"""Los textos que decían que todo en Mitopía es original: el pie de cada página, los Términos de uso y los créditos.

Mientras un dibujo esté «por redibujar» en datos/registro.json, eso no se puede decir. Los textos nuevos dicen lo que sí es cierto: que
lo que se hizo para Mitopía tiene dueño y todos los derechos reservados, y que los mapas de las nueve tierras se dibujan de nuevo.

Cambia la página publicada y la plantilla de herramientas/confianza de donde salió. El paso «revisa» cuida que la frase no regrese.
"""
from comun import parches
from comun.sitio import Sitio

_PIE = ('Los dibujos, los personajes, la música y las historias son originales y todos los derechos están reservados.',
        'Los dibujos, los personajes, la música y las historias que se hicieron para Mitopía tienen todos los derechos reservados.')
_TERMINOS = ('Los dibujos, los personajes, la música, las historias y los nombres de Mitopía son originales y todos los derechos están reservados.',
             'Los dibujos, los personajes, la música, las historias y los nombres que se hicieron para Mitopía son de JROV y todos los derechos '
             'están reservados.')
_CREDITOS = (
    ('Mitopía es un proyecto original: los Mitpets, las tierras, los accesorios, los juegos y las ilustraciones se dibujaron para este mundo, '
     'inspirados en mitos y leyendas de muchas culturas y presentados con respeto.',
     'Mitopía es un proyecto de JROV. Los Mitpets, los accesorios, los juegos y las historias se hicieron para este mundo, inspirados en mitos y '
     'leyendas de muchas culturas y presentados con respeto. Los mapas de las nueve tierras se están dibujando de nuevo.'),
    ('<b>Los dibujos, los personajes, la música, las historias y los nombres son obra de JROV y todos los derechos están reservados.</b>',
     '<b>Los dibujos, los personajes, la música, las historias y los nombres que se hicieron para Mitopía son de JROV y todos los derechos están '
     'reservados.</b>'),
    ('Los GIF y botones de 88×31 son originales.', 'Los GIF y botones de 88×31 se hicieron para este sitio.'),
)

# (patrón del archivo, qué es, cambios)
CAMBIOS = (
    ('marco.*.js', 'el pie de las páginas', (_PIE,)),
    ('terminos.html', 'los Términos de uso', (_TERMINOS,)),
    ('herramientas/confianza/recursos/terminos.html', 'la plantilla de los Términos', (_TERMINOS,)),
    ('acerca.html', 'los créditos', _CREDITOS),
    ('herramientas/confianza/recursos/creditos.html', 'la plantilla de los créditos', _CREDITOS),
)


def configura(argumentos) -> None:
    """Este paso no tiene opciones propias."""


def ejecuta(opciones) -> None:
    sitio, cambiados = Sitio(opciones.sitio), 0
    for patron, que_es, cambios in CAMBIOS:
        archivo = sitio.unico(patron)
        cambiados += sitio.cambia(archivo, lambda texto: parches.aplica_cambios(texto, tuple((que_es, *cambio) for cambio in cambios)))
    print('textos: %d archivos cambiados%s' % (cambiados, '' if cambiados else ' (todo estaba al día)'))
