"""El mapa de Isla Draco con el letrero «Sala de los Vitrales» en vez de «Capilla de los Vitrales».

Solo se repinta el primer renglón («Capilla de»), con la misma letra, el mismo tamaño y en el mismo lugar; la placa y el
resto del mapa de JROV no cambian. Guardar una imagen comprimida pierde un poco de nitidez, así que cada tamaño se repinta una
sola vez: solo si es, byte por byte, el que decía el nombre de antes (``datos/letrero.json``).
"""
import hashlib

from PIL import Image, ImageDraw, ImageFont

from comun.sitio import Sitio

from cambios import dato, sin_opciones

configura = sin_opciones

RENGLON, FUENTE = 'Sala de', 'fuentes/fredoka-600.woff2'
TINTA, PLACA = (241, 240, 230), (44, 45, 53)

# Medidas en el mapa grande, de 1920 puntos de ancho.
ANCHO_DEL_MAPA = 1920
EL_DE_ANTES = (1200, 976, 1352, 1012)          # «Capilla de», con un poco de aire y sin tocar el segundo renglón
MEDIO, BASE, CUERPO_DE_LETRA = 1276, 1003, 30.5
DETALLE = 8                                    # las letras se dibujan más grandes y se reducen, para que no salgan dentadas


def con_el_letrero(mapa: Image.Image, fuente: str) -> Image.Image:
    escala = mapa.width / ANCHO_DEL_MAPA
    izquierda, arriba, derecha, abajo = (round(lado * escala) for lado in EL_DE_ANTES)
    tinta = Image.new('L', ((derecha - izquierda) * DETALLE, (abajo - arriba) * DETALLE), 0)
    ImageDraw.Draw(tinta).text(((MEDIO * escala - izquierda) * DETALLE, (BASE * escala - arriba) * DETALLE), RENGLON, fill=255, anchor='ms',
                               font=ImageFont.truetype(fuente, CUERPO_DE_LETRA * escala * DETALLE))
    renglon = Image.new('RGB', (derecha - izquierda, abajo - arriba), PLACA)
    renglon.paste(TINTA, mask=tinta.resize(renglon.size, Image.LANCZOS))
    con_nombre = mapa.copy()
    con_nombre.paste(renglon, (izquierda, arriba))
    return con_nombre


def ejecuta(opciones) -> None:
    sitio, repintados = Sitio(opciones.sitio), 0
    for archivo, huella_de_antes in dato('letrero').items():
        ruta = sitio.ruta(archivo)
        with open(ruta, 'rb') as contenido:
            if hashlib.sha256(contenido.read()).hexdigest() != huella_de_antes:
                continue
        con_el_letrero(Image.open(ruta).convert('RGB'), sitio.ruta(FUENTE)).save(ruta, quality=90, method=6)
        repintados += 1
    print('letrero: %d mapas repintados%s' % (repintados, '' if repintados else ' (ya decían el nombre de hoy)'))
