"""La fila de cinco Mitpets del Comedor de los Gigantes: una sola lámina con un cuadro por criatura."""
from pathlib import Path

from PIL import Image

CRIATURAS = ('jabato', 'pintas', 'gordis', 'rulito', 'zumbis')
CUADRO = 480                # cada criatura va centrada en su cuadro y con los pies en el mismo renglón
MAXIMO = 448
SUELO = 472


def exporta(especies: str, destino: str) -> None:
    lamina = Image.new('RGBA', (CUADRO * len(CRIATURAS), CUADRO))
    for lugar, criatura in enumerate(CRIATURAS):
        dibujo = Image.open(Path(especies) / (criatura + '.webp')).convert('RGBA')
        dibujo = dibujo.crop(dibujo.getchannel('A').getbbox())
        escala = MAXIMO / max(dibujo.size)
        dibujo = dibujo.resize([round(lado * escala) for lado in dibujo.size], Image.LANCZOS)
        lamina.paste(dibujo, (lugar * CUADRO + (CUADRO - dibujo.width) // 2, SUELO - dibujo.height))
    lamina.save(destino, quality=84, method=6)
