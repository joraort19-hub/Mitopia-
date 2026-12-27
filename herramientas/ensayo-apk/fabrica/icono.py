"""El icono de la app de ensayo: el de Mitopía con una banda ámbar que dice ENSAYO, para no confundirla con la de verdad.

Android pide dos capas de 108 × 108 dp y recorta la figura (círculo, cuadro redondeado…) dentro de los 72 dp del centro.
"""
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

LADO = 432                    # 108 dp en la densidad más alta (4 px por dp)
DIBUJO = 306                  # el icono del sitio, reducido para que la M quepa entera en el recorte
SUBE = 14                     # la M se corre hacia arriba para dejarle lugar a la banda
BANDA = (288, 340)            # de qué alto a qué alto va la banda
AMBAR, TINTA = '#FFC44D', '#3B2466'
LETRA = 40


def _fondo(icono: Image.Image) -> Image.Image:
    """El icono del sitio centrado; las orillas se rellenan estirando su propio borde, que es un degradado."""
    dibujo = icono.convert('RGB').resize((DIBUJO, DIBUJO), Image.Resampling.LANCZOS)
    dibujo = dibujo.crop((3, 3, DIBUJO - 3, DIBUJO - 3))      # el borde trae un filo de otro tono
    lado = dibujo.width
    izquierda = (LADO - lado) // 2
    arriba = izquierda - SUBE
    capa = Image.new('RGB', (LADO, LADO))
    capa.paste(dibujo.crop((0, 0, 1, lado)).resize((izquierda, lado)), (0, arriba))
    capa.paste(dibujo.crop((lado - 1, 0, lado, lado)).resize((LADO - izquierda - lado, lado)), (izquierda + lado, arriba))
    capa.paste(dibujo, (izquierda, arriba))
    capa.paste(capa.crop((0, arriba, LADO, arriba + 1)).resize((LADO, arriba)), (0, 0))
    abajo = arriba + lado
    capa.paste(capa.crop((0, abajo - 1, LADO, abajo)).resize((LADO, LADO - abajo)), (0, abajo))
    return capa


def _banda(fuente: Path) -> Image.Image:
    capa = Image.new('RGBA', (LADO, LADO), (0, 0, 0, 0))
    lapiz = ImageDraw.Draw(capa)
    lapiz.rectangle((0, BANDA[0] - 5, LADO, BANDA[1] + 5), fill=TINTA)
    lapiz.rectangle((0, *BANDA[:1], LADO, BANDA[1]), fill=AMBAR)
    lapiz.text((LADO / 2, sum(BANDA) / 2), 'ENSAYO', fill=TINTA, font=ImageFont.truetype(fuente, LETRA), anchor='mm')
    return capa


def dibuja(sitio: Path, recursos: Path) -> None:
    """Escribe las dos capas en la carpeta de recursos de Android."""
    carpeta = recursos / 'drawable-xxxhdpi'
    carpeta.mkdir(parents=True, exist_ok=True)
    with Image.open(sitio / 'icon-maskable-512.png') as icono:
        _fondo(icono).save(carpeta / 'icono_fondo.png')
    _banda(sitio / 'fuentes' / 'fredoka-700.woff2').save(carpeta / 'icono_banda.png')
