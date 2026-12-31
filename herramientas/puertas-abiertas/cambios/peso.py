"""El peso: cada página baja las imágenes del tamaño en que se ven, y nada que no se vea.

De los dibujos grandes salen copias a la medida (al doble de lo que miden en pantalla, para que se vean nítidas en un celular).
Los originales se quedan en su lugar: son los que se usan cuando el dibujo se ve en grande.
"""
import json
import re
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path

from comun.parches import json_compacto, pon_bloque, quita_entre
from comun.sitio import Sitio
from PIL import Image

from cambios import recurso

LADO_DEL_OBJETO = 192       # los objetos se ven a 96 px o menos
CUADRO_CHICO, HASTA = 160, 80      # un Mitpet que camina, cuando mide 80 px o menos
CUADROS = 10                # los que tiene la hoja de un Mitpet que camina
ALTO_DE_RETRATO = 512       # un Mitpet a media página
ALTO_DEL_PUESTO = 280       # el botón del puesto de cada tierra, bajo su mapa
ANCHO_DE_MAPA = 1200        # un celular de 390 px con pantalla triple
SE_VEN_CHICOS = {           # se ven de un solo tamaño: el archivo queda al doble de ese ancho
    'criaturas/b-*.webp': 900,          # los bebés del Refugio
    'web/baldosa-*.webp': 560,
    'duelo/emblema.webp': 280,
}
FONDOS = {1920: 46, 2560: 40}    # ancho y calidad: solo asoma a los lados, detrás de un velo

_CHICO = re.compile(r'criaturas/m-(\w+\.webp\);--k:[^;]+;width:(\d+)px)')
_LISTA = re.compile(r'MDAT\.mete\("(\w+)",(\[\[.*?\]\])\)', re.S)
_MAPA = re.compile(r'(img/([\w/-]+)\.webp 960w, )(img/\2-2x\.webp 1920w)')
_LO_QUE_MIDE = '" sizes="(max-width:520px) 480px, 960px"', '" sizes="(max-width:820px) 96vw, 930px"'     # antes decía 480 px en cualquier celular
_RETRATO = re.compile(r'(<img src="img/especies/)(\w+\.webp")')
_PUESTO = re.compile(r'(<img src="img/puestos/)(\w+\.webp")([^>]*?)(?: loading="lazy")?( decoding="async">)')
_ES_ESENCIAL = re.compile(r'const ESENCIAL=(\[[^\]]*\])')
_LO_QUE_CARGA = re.compile(r'(?:<link rel="stylesheet"[^>]*?href|<script[^>]*?src)="([^"?]+)')
# lo que reemplaza recursos/copia.sw.js: bajar el sitio entero a quien solo pasa, y atender páginas y archivos desde ahí
_DE_LA_COPIA_ANTERIOR = (
    re.compile(r'let llenando=null;\n'),
    re.compile(r'async function llena\(\)\{.*?return falta\}\n', re.S),
    re.compile(r"self\.addEventListener\('message',e=>\{if\(e\.data==='llena'\).*?\n"),
    re.compile(r' /\* v20\.1 · las páginas salen al instante.*?\*/\n'),
)
_MANIFIESTO = re.compile(r'const MAN=(\{.*?\});', re.S)
_YA_NO_SE_PIDE = re.compile(r'img/(objetos/(accesorios|comidas|pinceles)-|fondo/central-)')     # siguen en el sitio: de ahí salen las copias
_UNA_PAGINA = re.compile(r"const limpia=r\.url\.split.*?caches\.match\('index\.html'\)\)\}\)\);return\}", re.S)
_UN_ARCHIVO = re.compile(r'e\.respondWith\(caches\.match\(r,.*?\n')


def configura(argumentos) -> None:
    argumentos.add_argument('--de-nuevo', action='store_true', help='rehace todas las copias, no solo las que faltan')


# ---------- las copias a la medida ----------

def _medidas(archivo: Path) -> tuple[int, int]:
    with Image.open(archivo) as dibujo:
        return dibujo.size


def _alto_para(archivo: Path, ancho: int) -> int:
    suyo, alto = _medidas(archivo)
    return round(alto * ancho / suyo)


def _ancho_para(archivo: Path, alto: int) -> int:
    ancho, suyo = _medidas(archivo)
    return round(ancho * alto / suyo)


def _reduce(tarea: tuple) -> int:
    """(origen, destino, ancho, alto, calidad): una copia más chica. Las proporciones ya vienen calculadas."""
    origen, destino, ancho, alto, calidad = tarea
    with Image.open(origen) as dibujo:
        modo = 'RGBA' if 'A' in dibujo.getbands() else 'RGB'
        dibujo = dibujo.convert(modo).resize((ancho, alto), Image.LANCZOS)
    destino.parent.mkdir(exist_ok=True)
    dibujo.save(destino, quality=calidad, **({'method': 6} if destino.suffix == '.webp' else {'speed': 4}))
    return 1


def _recorta(tarea: tuple) -> int:
    """(hoja, [(columna, fila, destino)], columnas): cada objeto de una hoja de dibujos, en su propio archivo."""
    hoja, objetos, columnas = tarea
    objetos[0][2].parent.mkdir(exist_ok=True)
    with Image.open(hoja) as dibujos:
        dibujos = dibujos.convert('RGBA')
        lado = dibujos.width // columnas
        for columna, fila, destino in objetos:
            casilla = dibujos.crop((columna * lado, fila * lado, (columna + 1) * lado, (fila + 1) * lado))
            casilla.resize((LADO_DEL_OBJETO, LADO_DEL_OBJETO), Image.LANCZOS).save(destino, quality=82, method=6)
    return len(objetos)


def _datos(sitio: Sitio) -> dict:
    guion = sitio.lee(sitio.unico('datos.*.js'))
    return json.JSONDecoder().raw_decode(guion, guion.index('{'))[0]


def _especies(sitio: Sitio) -> list[str]:
    return list(_datos(sitio)['esp'])


def _objetos(sitio: Sitio) -> dict[str, list]:
    """Qué objetos hay en cada hoja de dibujos: {«accesorios-cabeza-0»: [(columna, fila, «acc-mago»)]}."""
    datos = _datos(sitio)
    hojas: dict[str, list] = {}
    for tipo, nombre in (('com', 'comidas'), ('pin', 'pinceles')):
        for objeto, (*_, hoja, columna, fila) in datos[tipo].items():
            hojas.setdefault('%s-%s' % (nombre, hoja), []).append((columna, fila, '%s-%s' % (tipo, objeto)))
    for lista, filas in _LISTA.findall(sitio.lee(sitio.unico('datos-obj.*.js'))):
        for objeto, *_, hoja, columna, fila in json.loads(filas):
            hojas.setdefault('accesorios-%s-%s' % (lista, hoja), []).append((columna, fila, 'acc-' + objeto))
    return hojas


def _copias(sitio: Sitio, de_nuevo: bool) -> tuple[list, list]:
    """Qué copias faltan (o todas, si se pide de nuevo): las que solo se reducen y las que se recortan de una hoja de objetos."""
    imagenes = Path(sitio.raiz) / 'img'
    chicos = imagenes / 'objetos/chicos'
    reduce, recorta = [], []

    def copia(origen: Path, destino: Path, ancho: int, calidad: int) -> None:
        if de_nuevo or not destino.exists():
            reduce.append((origen, destino, ancho, _alto_para(origen, ancho), calidad))

    for hoja, objetos in _objetos(sitio).items():
        dibujos = imagenes / ('objetos/%s.webp' % hoja)
        faltan = [(columna, fila, chicos / (objeto + '.webp')) for columna, fila, objeto in objetos
                  if de_nuevo or not (chicos / (objeto + '.webp')).exists()]
        if faltan:
            recorta.append((dibujos, faltan, 16))
    for camina in sorted((imagenes / 'criaturas').glob('m-*.webp')):
        copia(camina, camina.with_name('c-' + camina.name[2:]), CUADRO_CHICO * CUADROS, 80)
    for especie in _especies(sitio):
        retrato = imagenes / ('especies/%s.webp' % especie)
        copia(retrato, retrato.with_name('medianos') / retrato.name, _ancho_para(retrato, ALTO_DE_RETRATO), 84)
    for puesto in sorted(imagenes.glob('puestos/*.webp')):
        copia(puesto, puesto.with_name('chicos') / puesto.name, _ancho_para(puesto, ALTO_DEL_PUESTO), 84)
    for mapa in sorted([*imagenes.glob('*-2x.webp'), *imagenes.glob('aldeas/*-2x.webp')]):
        if mapa.with_name(mapa.name.replace('-2x', '-480')).exists():
            copia(mapa, mapa.with_name(mapa.name.replace('-2x', '-1200')), ANCHO_DE_MAPA, 74)
    for patron, ancho in SE_VEN_CHICOS.items():
        reduce += [(dibujo, dibujo, ancho, _alto_para(dibujo, ancho), 84) for dibujo in sorted(imagenes.glob(patron)) if _medidas(dibujo)[0] > ancho]
    for ancho, calidad in FONDOS.items():
        copia(imagenes / 'fondo/central-3840.webp', imagenes / ('fondo/lados-%d.avif' % ancho), ancho, calidad)
        copia(imagenes / 'fondo/central-3840.webp', imagenes / ('fondo/lados-%d.webp' % ancho), ancho, calidad)
    return reduce, recorta


# ---------- quién usa cada una ----------

def _con_chicos(texto: str) -> str:
    texto = _CHICO.sub(lambda hallado: 'criaturas/%s-%s' % ('c' if int(hallado[2]) <= HASTA else 'm', hallado[1]), texto)
    texto = _RETRATO.sub(r'\1medianos/\2', texto)
    texto = _PUESTO.sub(r'\1chicos/\2\3 loading="lazy"\4', texto)
    return _MAPA.sub(r'\1img/\2-1200.webp 1200w, \3', texto).replace(*_LO_QUE_MIDE)


def _hoja(estilos: str) -> str:
    """El fondo del portal solo se baja donde se ve: a los lados, en una pantalla más ancha que el sitio."""
    estilos = quita_entre(estilos, '/* v22.5 · fondo único', 'html.ahorro::before{background-image:none!important}\n')
    return pon_bloque(estilos, 'fondo', recurso('fondo.css'))


def _esencial(sitio: Sitio, lista: list[str]) -> list[str]:
    """Las páginas de todos los días, con sus estilos, sus guiones y las dos letras; y lo que se ve cuando algo falla."""
    paginas = [archivo for archivo in lista if archivo.endswith('.html') and archivo != 'motor/motor.html']
    cargan = {suyo for pagina in paginas for suyo in _LO_QUE_CARGA.findall(sitio.lee(pagina))}
    letras = {'fuentes/fredoka.woff2', 'fuentes/nunito.woff2'}
    demas = {archivo for archivo in lista if not archivo.endswith(('.html', '.css', '.js'))}
    return [*demas & {'./'}, *paginas, *sorted(cargan | letras | (demas - {'./'}))]


def _trabajador(sitio: Sitio, guion: str) -> str:
    """Al entrar por primera vez se guarda lo que hace falta para abrir Mitopía sin red; lo demás, conforme se usa."""
    guion = _ES_ESENCIAL.sub(lambda lista: 'const ESENCIAL=' + json_compacto(_esencial(sitio, json.loads(lista[1]))), guion)
    guion = _MANIFIESTO.sub(lambda lista: 'const MAN=%s;' % json_compacto(
        {archivo: huella for archivo, huella in json.loads(lista[1]).items() if not _YA_NO_SE_PIDE.match(archivo)}), guion)
    for ya_no in _DE_LA_COPIA_ANTERIOR:
        guion = ya_no.sub('', guion)
    guion = _UNA_PAGINA.sub('e.respondWith(unaPagina(e));return}', guion)
    guion = _UN_ARCHIVO.sub('e.respondWith(unArchivo(r))});\n', guion)
    return pon_bloque(guion, 'copia', recurso('copia.sw.js'))


def ejecuta(opciones) -> None:
    sitio = Sitio(opciones.sitio)
    reduce, recorta = _copias(sitio, opciones.de_nuevo)
    with ProcessPoolExecutor(max_workers=3) as cuadrilla:
        hechas = sum(cuadrilla.map(_reduce, reduce)) + sum(cuadrilla.map(_recorta, recorta))
    usan = [*sitio.archivos('*.html'), sitio.unico('marco.*.js')]
    cambiadas = sum(sitio.cambia(archivo, _con_chicos) for archivo in usan)
    sitio.cambia(sitio.unico('portal.*.css'), _hoja)
    sitio.cambia('sw.js', lambda guion: _trabajador(sitio, guion))
    print('peso: %d copias a la medida y %d archivos que ya las usan' % (hechas, cambiadas))
