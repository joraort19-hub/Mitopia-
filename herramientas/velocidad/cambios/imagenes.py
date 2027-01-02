"""Lo que se baja en todas las páginas, del tamaño en que se ve.

- **Un Mitpet en su pose.** Las hojas `img/criaturas/m-<especie>.webp` traen diez cuadros y una página enseña uno: por los tres que duermen
  al pie se bajaban 187 KB en cada página. De aquí sale cada pose en su propio archivo, `img/criaturas/cuadros/<talla>-<especie>-<pose>.webp`:
  «c» para los que miden 80 px o menos y «m» para los demás. El portal las pide en `mascotaDePapel` (src/mitpet/retrato.js).
- **Los bebés del Refugio.** Eran el fondo de una caja, que se bajaba cuando la tarjeta ya estaba a la vista: al deslizar salían en blanco.
  Ahora cada uno es una imagen que se pide antes de llegar a ella, pesa menos y enseña uno de sus tres cuadros con `object-position`.
- **El encabezado, los iconos y los dibujos de «no hay nada».** Además del WebP llevan su AVIF, que pesa cerca de la mitad. Solo lo pide el
  navegador que sabe abrirlo. El encabezado mide 390 px en un celular y 550 en una computadora: con 880 le basta, y el de 1320 queda para las
  computadoras de pantalla doble.

Los originales se quedan: de ellos salen las copias. Si un dibujo cambia, `--de-nuevo` las rehace.
"""
import re
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path

from comun.parches import pon_bloque
from comun.sitio import Sitio
from PIL import Image

from cambios.orden import PANTALLA_DOBLE

LADO_DE_LA_HOJA = 480                    # cada cuadro de una hoja «m»
POSES = range(5)                         # las que enseñan las páginas; las otras cinco eran de los juegos de antes
LADO_CHICO, LADO_GRANDE = 160, 420       # al doble o al triple de lo que miden en pantalla
HASTA = 80                               # los que miden esto o menos usan la talla chica
EN_GRANDE = ('mono-4', 'pip-1', 'plumas-2', 'pompon-1')    # las tarjetas de «todavía no hay nada» (`vacio`, en el portal)
MODELO = 'plumas', 1600                  # la hoja de modelo que enseña Acerca de, y su ancho
ENCABEZADOS = 'pieles/*-1320.webp', 60   # qué archivos y con qué calidad de AVIF
ENCABEZADO_CHICO, SU_CALIDAD = 880, 55
ICONOS = 'ic/*.webp', 62
VACIOS = 'estados/*.webp', 60            # lo que se ve donde todavía no hay nada (src/nucleo/vacios.js)
BEBES = 'criaturas/b-*.webp', 60

_SABE_ABRIR = '@supports (background:image-set(url(a) type("image/avif"))){\n%s}\n'      # quien no, se queda con el WebP
_MITPET = re.compile(r'<span class=(\\?")mo\1 style=\1--hoja:url\(img/criaturas/[cm]-(\w+)\.webp\);--k:(\d);width:(\d+)px\1 '
                     r'role=\1img\1 aria-label=\1([^"\\]*)\1></span>')
_BEBE = re.compile(r'<span class="bb" style="--hoja:url\((img/criaturas/b-\w+)\.webp\)" role="img" aria-label="([^"]*)"></span>')
_ENCABEZADO = re.compile(r'(html\[data-piel=\w+\])\{--p-ban:url\((img/pieles/[\w-]+)-1320\.webp\)')
_LA_HOJA_COMO_FONDO = (';background:var(--hoja) 0 0/1000% 100% no-repeat;background-position:calc(var(--k,0)*11.111%) 0}', '}')    # regla de .mo
_EL_BEBE_COMO_FONDO = (                     # reglas de .bb
    ('.bb{display:block;width:96px;aspect-ratio:1;margin:0 auto;background:var(--hoja) 0 0/300% 100% no-repeat;transition:transform .2s}',
     '.bb{display:block;width:96px;height:auto;aspect-ratio:1;margin:0 auto;object-position:0 0;transition:transform .2s}'),
    ('.cuna:nth-child(3n) .bb{background-position:50% 0}', '.cuna:nth-child(3n) .bb{object-position:50% 0}'),
)
_ICONO = re.compile(r'(?:^|(?<=[}\n]))([^{}@/\n]*)\{--ic247:url\((img/ic/[\w-]+)\.webp\)')


def configura(argumentos) -> None:
    argumentos.add_argument('--de-nuevo', action='store_true', help='rehace todas las copias, no solo las que faltan')


# ---------- las copias ----------

def _guarda(dibujo: Image.Image, destino: Path, calidad: int) -> None:
    destino.parent.mkdir(exist_ok=True)
    dibujo.save(destino, quality=calidad, **({'method': 5} if destino.suffix == '.webp' else {'speed': 4}))


def _saca_las_poses(tarea: tuple) -> int:
    """(hoja, [(pose, lado, destino)]): cada pose que falta, recortada de la hoja de su especie."""
    hoja, faltan = tarea
    with Image.open(hoja) as cuadros:
        cuadros = cuadros.convert('RGBA')
    for pose, lado, destino in faltan:
        cuadro = cuadros.crop((pose * LADO_DE_LA_HOJA, 0, (pose + 1) * LADO_DE_LA_HOJA, LADO_DE_LA_HOJA))
        _guarda(cuadro.resize((lado, lado), Image.LANCZOS), destino, 82)
    return len(faltan)


def _pasa_a_avif(tarea: tuple) -> int:
    origen, destino, ancho, calidad = tarea
    with Image.open(origen) as dibujo:
        copia = dibujo.convert('RGBA' if 'A' in dibujo.getbands() else 'RGB')
    _guarda(copia.resize((ancho, round(copia.height * ancho / copia.width)), Image.LANCZOS) if ancho else copia, destino, calidad)
    return 1


def _poses_de(hoja: Path) -> list[tuple]:
    especie, cuadros = hoja.stem[2:], hoja.parent / 'cuadros'
    return [(pose, lado, cuadros / ('%s-%s-%d.webp' % (talla, especie, pose)))
            for pose in POSES for talla, lado in (('c', LADO_CHICO), ('m', LADO_GRANDE))
            if talla == 'c' or '%s-%d' % (especie, pose) in EN_GRANDE]


def _la_de_modelo(criaturas: Path) -> Path:
    return criaturas / ('cuadros/hoja-%s.webp' % MODELO[0])


def copias(sitio: Sitio, de_nuevo: bool) -> int:
    imagenes = Path(sitio.raiz) / 'img'
    hojas = sorted((imagenes / 'criaturas').glob('m-*.webp'))
    poses = [(hoja, [una for una in _poses_de(hoja) if de_nuevo or not una[2].exists()]) for hoja in hojas]
    en_avif = [(dibujo, dibujo.with_suffix('.avif'), 0, calidad) for patron, calidad in (ENCABEZADOS, ICONOS, VACIOS, BEBES)
               for dibujo in sorted(imagenes.glob(patron))]
    en_avif += [(dibujo, dibujo.with_name(dibujo.name.replace('1320.webp', '%d.avif' % ENCABEZADO_CHICO)), ENCABEZADO_CHICO, SU_CALIDAD)
                for dibujo in sorted(imagenes.glob(ENCABEZADOS[0]))]
    en_avif = [tarea for tarea in en_avif if de_nuevo or not tarea[1].exists()]
    with ProcessPoolExecutor(max_workers=3) as cuadrilla:
        hechas = sum(cuadrilla.map(_saca_las_poses, [tarea for tarea in poses if tarea[1]])) + sum(cuadrilla.map(_pasa_a_avif, en_avif))
    modelo = _la_de_modelo(imagenes / 'criaturas')
    if de_nuevo or not modelo.exists():
        with Image.open(imagenes / ('criaturas/m-%s.webp' % MODELO[0])) as hoja:
            _guarda(hoja.convert('RGBA').resize((MODELO[1], hoja.height * MODELO[1] // hoja.width), Image.LANCZOS), modelo, 82)
        hechas += 1
    return hechas


# ---------- quién usa cada una ----------

def _en_su_pose(hallado: re.Match) -> str:
    comilla, especie, pose, ancho, nombre = hallado.groups()
    return '<img class="mo" src="img/criaturas/cuadros/{0}-{1}-{2}.webp" width="{3}" height="{3}" alt="{4}" loading="lazy" decoding="async">'.format(
        'c' if int(ancho) <= HASTA else 'm', especie, pose, ancho, nombre).replace('"', comilla)


def con_las_poses(texto: str) -> str:
    """Una página, o el guion del marco (donde las comillas van escapadas), con cada Mitpet en su pose."""
    texto = _BEBE.sub(r'<picture><source type="image/avif" srcset="\1.avif"><img class="bb" src="\1.webp" width="300" height="300" alt="\2" '
                      r'loading="lazy" decoding="async"></picture>', texto)
    return _MITPET.sub(_en_su_pose, texto).replace('<img src="img/criaturas/m-%s.webp"' % MODELO[0],
                                                   '<img src="img/criaturas/cuadros/hoja-%s.webp"' % MODELO[0])


def encabezados_en_avif(hoja: str) -> str:
    def reglas(ancho: int) -> str:
        return ''.join('%s{--p-ban:url(%s-%d.avif)}\n' % (tema, dibujo, ancho) for tema, dibujo in _ENCABEZADO.findall(hoja))
    en_doble = '@media %s{\n%s}\n' % (PANTALLA_DOBLE, reglas(1320))
    return pon_bloque(hoja, 'encabezados-en-avif', _SABE_ABRIR % (reglas(ENCABEZADO_CHICO) + en_doble))


def la_hoja_del_portal(hoja: str) -> str:
    """Un Mitpet en su pose ya es una imagen, no un trozo de su hoja; y los iconos, en AVIF."""
    for de_antes, de_hoy in (_LA_HOJA_COMO_FONDO, *_EL_BEBE_COMO_FONDO):
        hoja = hoja.replace(de_antes, de_hoy)
    reglas = ''.join('%s{--ic247:url(%s.avif)}\n' % regla for regla in _ICONO.findall(hoja))
    return pon_bloque(hoja, 'iconos-en-avif', _SABE_ABRIR % reglas)


def ejecuta(opciones) -> None:
    sitio = Sitio(opciones.sitio)
    hechas = copias(sitio, opciones.de_nuevo)
    usan = [*sitio.archivos('*.html'), sitio.unico('marco.*.js')]
    cambiadas = sum(sitio.cambia(archivo, con_las_poses) for archivo in usan)
    sitio.cambia('pieles.css', encabezados_en_avif)
    sitio.cambia(sitio.unico('portal.*.css'), la_hoja_del_portal)
    print('imagenes: %d copias nuevas y %d archivos que ya las usan' % (hechas, cambiadas))
