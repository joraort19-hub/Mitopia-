"""Las postales de la Flota: nueve rincones de los mapas de JROV a los que no se llega a pie.

Cada una es un recorte del mapa de su tierra (``img/<mapa>-2x.webp``), sin letreros, a la medida de una postal. Qué
rincón es cada una está en ``datos/postales.json``: el lado izquierdo, el de arriba y el ancho del recorte, en partes del
mapa; el alto sale de la proporción de la postal. Las claves son las de ``DESTINOS`` en ``recursos/tesoros/flota.js``.

Cuando JROV dibuje una postal propia, se guarda en ``recursos/postales/<clave>.png`` y gana sobre el recorte. Las de
``seConservan`` ya no cambian: su rincón salió del mapa cuando JROV lo volvió a dibujar, y la postal lo recuerda.
"""
import io
import os

from PIL import Image

from comun.sitio import Sitio

from cambios import CARPETA, dato

CARPETA_EN_EL_SITIO = 'img/flota'
DIBUJOS_PROPIOS = os.path.join(CARPETA, 'recursos', 'postales')
CALIDAD = 84


def configura(argumentos) -> None:
    """Este paso no tiene opciones propias."""


def recorta(mapa: Image.Image, izquierda: float, arriba: float, ancho: float, medida: tuple[int, int]) -> Image.Image:
    """El rincón de ese mapa, llevado a la medida de la postal. Si se sale por un borde, se arrima hacia adentro."""
    de_ancho = round(mapa.width * ancho)
    de_alto = round(de_ancho * medida[1] / medida[0])
    equis, ye = min(round(mapa.width * izquierda), mapa.width - de_ancho), min(round(mapa.height * arriba), mapa.height - de_alto)
    return mapa.crop((equis, ye, equis + de_ancho, ye + de_alto)).resize(medida, Image.LANCZOS)


def _en_webp(postal: Image.Image) -> bytes:
    archivo = io.BytesIO()
    postal.save(archivo, 'WEBP', quality=CALIDAD, method=6)
    return archivo.getvalue()


def ejecuta(opciones) -> None:
    sitio, postales = Sitio(opciones.sitio), dato('postales')
    medida = postales['ancho'], postales['alto']
    sitio.carpeta(CARPETA_EN_EL_SITIO)
    cambiadas = []
    for clave, rincon in postales['recortes'].items():
        propio = os.path.join(DIBUJOS_PROPIOS, clave + '.png')
        if os.path.exists(propio):
            postal = Image.open(propio).convert('RGB').resize(medida, Image.LANCZOS)
        elif clave in postales['seConservan']:
            continue
        else:
            with Image.open(sitio.ruta('img/%s-2x.webp' % rincon['mapa'])) as mapa:
                postal = recorta(mapa.convert('RGB'), rincon['izquierda'], rincon['arriba'], rincon['ancho'], medida)
        if sitio.escribe_bytes('%s/%s.webp' % (CARPETA_EN_EL_SITIO, clave), _en_webp(postal)):
            cambiadas.append(clave)
    print('postales: %d cambiadas%s' % (len(cambiadas), ': ' + ', '.join(cambiadas) if cambiadas else ' (todo estaba al día)'))
