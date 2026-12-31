"""La escena de la portada: un Mitpet grande en la baranda del Mirador y, detrás, el mundo. Se arma con dibujos que ya están en
el sitio (img/mirador e img/especies) según datos/escena.json, y sale en img/portada, en AVIF y en WebP."""
from pathlib import Path

import numpy as np
from PIL import Image

from cambios import dato

CARPETA = 'img/portada'
BRUMA = (214, 232, 232, 255)             # a lo que se aclara lo que está lejos
HORIZONTE_DEL_CIELO = .335               # en qué parte del alto de cielo-ancho.webp empieza el mar
AIRE_DEL_CIELO = 1.12                    # cuánto más grande que la escena es el cielo, para poder acomodarlo
FORMATOS = {'avif': dict(quality=58, speed=3), 'webp': dict(quality=80, method=6)}


def _dibujo(img: Path, nombre: str, *, ancho: int = 0, alto: int = 0) -> Image.Image:
    with Image.open(img / nombre) as original:
        dibujo = original.convert('RGBA')
    return _a_la_medida(dibujo, ancho or round(dibujo.width * alto / dibujo.height))


def _a_la_medida(dibujo: Image.Image, ancho: int) -> Image.Image:
    return dibujo.resize((ancho, round(dibujo.height * ancho / dibujo.width)), Image.LANCZOS)


def _con_bruma(isla: Image.Image, cuanta: float) -> Image.Image:
    lejana = Image.blend(isla, Image.new('RGBA', isla.size, BRUMA), cuanta)
    lejana.putalpha(isla.getchannel('A'))
    return lejana


def _sin_piso(mitpet: Image.Image) -> Image.Image:
    """Los dibujos de los Mitpets traen pintada bajo los pies una sombra clara, para fondos blancos. Aquí pisan madera."""
    pixeles = np.array(mitpet)
    colores = pixeles[..., :3].astype(int)
    claro, oscuro = colores.max(axis=2), colores.min(axis=2)
    abajo = np.arange(mitpet.height)[:, None] > mitpet.height * .9
    pixeles[..., 3][(claro - oscuro < 34) & (claro > 150) & abajo] = 0
    return Image.fromarray(pixeles, 'RGBA')


def _arma(img: Path, escena: dict) -> Image.Image:
    ancho, alto = escena['ancho'], escena['alto']
    lienzo = Image.new('RGBA', (ancho, alto))
    with Image.open(img / 'mirador/cielo-ancho.webp') as original:
        escala = max(ancho / original.width, alto / original.height) * AIRE_DEL_CIELO
        cielo = _a_la_medida(original.convert('RGBA'), round(original.width * escala))
    arriba = max(min(round(escena['horizonte'] - cielo.height * HORIZONTE_DEL_CIELO), 0), alto - cielo.height)
    lienzo.paste(cielo, ((ancho - cielo.width) * 2 // 3, arriba))
    for tierra, x, y, mide, bruma in escena['islas']:
        lienzo.alpha_composite(_con_bruma(_dibujo(img, 'mirador/lejos-%s.webp' % tierra, ancho=mide), bruma), (x, y))
    mide, bajo_el_borde = escena['baranda']
    baranda = _dibujo(img, 'mirador/baranda-doble.webp', ancho=mide)
    lienzo.alpha_composite(baranda, ((ancho - mide) // 2, alto - baranda.height + bajo_el_borde))
    especie, x, pisa, mide = escena['mitpet']
    with Image.open(img / 'especies' / (especie + '.webp')) as original:
        mitpet = _sin_piso(original.convert('RGBA'))
    mitpet = _a_la_medida(mitpet, round(mitpet.width * mide / mitpet.height))
    lienzo.alpha_composite(mitpet, (x, pisa - mitpet.height))
    return lienzo.convert('RGB')


def pinta(raiz: str) -> None:
    img = Path(raiz) / 'img'
    carpeta = Path(raiz) / CARPETA
    carpeta.mkdir(exist_ok=True)
    for nombre, escena in dato('escena').items():
        if nombre == '_':
            continue
        completa = _arma(img, escena)
        for ancho in escena['anchos']:
            medida = _a_la_medida(completa, ancho) if ancho != completa.width else completa
            for formato, opciones in FORMATOS.items():
                medida.save(carpeta / ('%s-%d.%s' % (nombre, ancho, formato)), formato.upper(), **opciones)
