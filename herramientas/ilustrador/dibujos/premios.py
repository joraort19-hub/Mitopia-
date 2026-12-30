"""Lo que se gana en el Salón de la fama y en la Gran Colección: tres copas, la corona, la escarapela, el podio y los cuatro pedestales."""
import numpy as np

import materiales  # noqa: F401 (registra metales, telas y maderas)
from lamina import MATERIAS, Materia, curva, elipse
from orfebre import GEMAS

GEMAS.setdefault('diamante', ['#0f5f9c', '#2f90cc', '#62bdee', '#9ce0ff', '#d2f4ff', '#ffffff'])
GEMAS.setdefault('rubi', ['#5a0416', '#9a0f2c', '#dc2c4a', '#ff6478', '#ffb0b4', '#fff0ee'])
MATERIAS.setdefault('pintado-verde', Materia(['#14523a', '#1f7450', '#2f9a68', '#52bb84', '#8edcae', '#e0ffe8'], brillo=.14, rebote='#ffe08a', tinta='#0c3424', escalones=.35, agua=.05))
MATERIAS.setdefault('pintado-celeste', Materia(['#23659c', '#3688c4', '#58aae2', '#84c8f6', '#b8e2ff', '#f0faff'], brillo=.14, rebote='#ffe08a', tinta='#173f66', escalones=.35, agua=.05))
MATERIAS.setdefault('plata-clara', Materia(['#565d7e', '#8088a8', '#a9b1cc', '#ced5e6', '#ecf0f9', '#ffffff'], metal=.42, brillo=.6, fino=28, rebote='#c9b0ff', tinta='#2a2c48', escalones=.22, agua=0))


def huella(L, f, k, mat, tinta=4.0, sombra=(1, 4, 3, .3), dentro=None):
    """Huellita de cuatro dedos y palma. `f` la pone en su lugar; mide unas dos `k`."""
    for x, y, a, b, g in ((-.74, -.10, .24, .32, -24), (-.28, -.62, .25, .35, -7), (.28, -.62, .25, .35, 7), (.74, -.10, .24, .32, 24)):
        L.forma(f(elipse(x * k, y * k, a * k, b * k, g)), mat, tinta=tinta, sombra=sombra, dentro=dentro)
    palma = np.array([(0, .02), (.36, .16), (.62, .52), (.60, .86), (.30, .94), (0, .86), (-.30, .94), (-.60, .86), (-.62, .52), (-.36, .16)]) * k
    L.forma(f(curva(palma, True, 10)), mat, tinta=tinta, sombra=sombra, dentro=dentro)


# ---------- copas ----------


# ---------- la corona y la escarapela ----------


# ---------- podio y pedestales ----------


