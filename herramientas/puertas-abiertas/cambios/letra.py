"""La letra: una familia para leer y otra para títulos, incluidas en el sitio, y cinco tamaños con 14 px como mínimo.

Pasa todos los tamaños de las hojas de estilo, de las páginas y de los módulos a los cinco de recursos/letra.css. Se puede
correr las veces que haga falta: lo que ya usa los cinco se queda como está. También pone al día las hojas de recursos/ de
las demás herramientas, para que volver a correr un paso viejo no regrese los tamaños de antes.
"""
import re
import shutil
from pathlib import Path

from comun.parches import pon_bloque
from comun.sitio import Sitio

from cambios import CARPETA, recurso

FUENTES = ('fredoka.woff2', 'nunito.woff2')
LICENCIAS = ('OFL-Fredoka.txt', 'OFL-Nunito.txt')
SE_VAN = ('fredoka-400.woff2', 'fredoka-600.woff2', 'fredoka-700.woff2', 'comic-neue-400.woff2', 'comic-neue-700.woff2', 'vt323.woff2',
         'OFL-ComicNeue.txt', 'OFL-VT323.txt')

# Las hojas y los módulos con estilos del sitio. Los del mundo en 3D y los de la nube se compilan aparte.
HOJAS = ('*.css', 'tesoros/*.css', 'tesoros/*/*.css', 'anillos/*.css', 'trenza/*.css', 'secretos/*.css', 'sucesos/*.css')

# Los seis tamaños que había, con los cinco de ahora.
_DE_ANTES = {'1': 1, '2': 2, '3': 2, '4': 3, '5': 4, '6': 5}
# Hasta cuántos pixeles llega cada tamaño. Lo que pasa del último es un dibujo hecho con letras, no un texto.
_HASTA = ((12.9, 1), (16.9, 2), (21.5, 3), (28.5, 4), (40, 5))

# Los que se calculaban con el ancho de algo: su tamaño de ahora. En los letreros de la Copa el texto crece con el letrero.
_CALCULADOS = {
    'clamp(.66rem,1.5cqw,.84rem)': 'var(--tam-1)',
    'clamp(.74rem,3.45vw,.95rem)': 'var(--tam-2)',
    'clamp(1.1rem,4.6vw,1.7rem)': 'var(--tam-4)',
    'font-size:calc(var(--a)*var(--letra))': 'font-size:max(var(--tam-1),var(--a)*var(--letra))',
    'font:600 1.45cqw/1 ': 'font:600 max(var(--tam-1),1.45cqw)/1 ',
    'font:700 3.6cqi/1 ': 'font:700 max(var(--tam-1),3.6cqi)/1 ',
    'max(11px,1.25cqw)': 'max(var(--tam-1),1.25cqw)',
    'max(12px,1.5cqw)': 'max(var(--tam-1),1.5cqw)',
    'var(--t4,1.1rem)': 'var(--tam-3)',
}
# La invitación del buscador del pie, tan corta como la de la cabecera: con la letra de ahora, la de antes salía cortada.
_BUSCA_EN_EL_PIE = ('Escribe lo que buscas', 'Buscar…')
_VARIABLE = re.compile(r'var\(--t([1-6])\)')
_TAMANO = re.compile(r'(?P<propiedad>font-size:|font:)(?P<valor>[^;}"\'`<]+)')
_LITERAL = re.compile(r'(?<![\w.(,*-])(?P<cuanto>\d*\.?\d+)(?P<unidad>rem|px|em)\b')
_LETRA_DE_ANTES = re.compile(r'var\(--(comic|vt)\)')
_PRECARGAS = re.compile(r'(?:<link rel="preload" href="[^"]*fuentes/[^"]+\.woff2" as="font"[^>]*>\n?)+')


def configura(argumentos) -> None:
    """Este paso no tiene opciones propias."""


def _de_los_cinco(cuanto: float, unidad: str) -> str | None:
    if not cuanto:
        return None
    if unidad == 'em':
        return 'var(--tam-1)' if cuanto < .95 else '1em' if cuanto <= 1.15 else 'var(--tam-3)'
    pixeles = cuanto * 16 if unidad == 'rem' else cuanto
    return next(('var(--tam-%d)' % numero for tope, numero in _HASTA if pixeles <= tope), None)


def _una_medida(hallada: re.Match) -> str:
    if 'var(--tam-' in hallada['valor']:
        return hallada.group(0)
    valor = _LITERAL.sub(lambda literal: _de_los_cinco(float(literal['cuanto']), literal['unidad']) or literal.group(0),
                         hallada['valor'], count=1)
    return hallada['propiedad'] + valor


def con_cinco_tamanos(texto: str) -> str:
    for antes, ahora in _CALCULADOS.items():
        texto = texto.replace(antes, ahora)
    texto = _VARIABLE.sub(lambda hallada: 'var(--tam-%d)' % _DE_ANTES[hallada.group(1)], texto)
    texto = _LETRA_DE_ANTES.sub(lambda hallada: 'var(--sans)' if hallada.group(1) == 'comic' else 'var(--red)', texto)
    return _TAMANO.sub(_una_medida, texto)


def _hoja_principal(estilos: str) -> str:
    """Fuera las letras y las variables de antes; las de ahora van en su bloque."""
    estilos = re.sub(r'@font-face\{font-family:(?:Fredoka|"Comic Neue"|VT323);src:url\(fuentes/(?:fredoka-|comic-|vt)[^}]*\}\n?', '', estilos)
    estilos = re.sub(r'\n? ?--red:Fredoka[^;]*;--comic:[^;]*;--sans:[^;]*;--vt:[^;}]*(?=\})', '', estilos)
    estilos = re.sub(r'--t1:[^;]*;--t2:[^;]*;--t3:[^;]*;--t4:[^;]*;--t5:[^;]*;--t6:[^;]*;', '', estilos)
    return pon_bloque(estilos, 'letra', recurso('letra.css'))


def _pagina(pagina: str) -> str:
    precargas = ''.join('<link rel="preload" href="fuentes/%s" as="font" type="font/woff2" crossorigin>\n' % fuente for fuente in FUENTES)
    return con_cinco_tamanos(_PRECARGAS.sub(precargas, pagina))


def _fuentes(sitio: Sitio) -> None:
    carpeta = Path(sitio.raiz) / 'fuentes'
    for fuente in (*FUENTES, *LICENCIAS):
        shutil.copyfile(Path(CARPETA) / 'recursos/fuentes' / fuente, carpeta / fuente)
    for fuente in SE_VAN:
        (carpeta / fuente).unlink(missing_ok=True)


def _recursos_de_las_herramientas(sitio: Sitio) -> int:
    herramientas = Path(sitio.raiz) / 'herramientas'
    cambiadas = 0
    for hoja in sorted(herramientas.glob('*/recursos/**/*.css')):
        antes = hoja.read_text(encoding='utf-8')
        ahora = con_cinco_tamanos(antes)
        if ahora != antes:
            hoja.write_text(ahora, encoding='utf-8')
            cambiadas += 1
    return cambiadas


def ejecuta(opciones) -> None:
    sitio = Sitio(opciones.sitio)
    principal = sitio.unico('portal.*.css')
    hojas = [hoja for patron in HOJAS for hoja in sitio.archivos(patron)]
    cambiadas = sum(sitio.cambia(hoja, con_cinco_tamanos) for hoja in hojas)
    sitio.cambia(principal, _hoja_principal)
    sitio.cambia('pieles.css', lambda hoja: re.sub(r'\n --p-letra:Georgia[^}]*(?=\})', '', hoja))
    sitio.cambia(sitio.unico('marco.*.js'), lambda marco: marco.replace(*_BUSCA_EN_EL_PIE))
    paginas = sum(sitio.cambia(pagina, _pagina) for pagina in sitio.archivos('*.html'))
    _fuentes(sitio)
    recursos = _recursos_de_las_herramientas(sitio)
    print('letra: %d hojas, %d páginas y %d recursos de herramientas con los cinco tamaños' % (cambiadas, paginas, recursos))
