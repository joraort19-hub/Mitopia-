"""Termina un puesto: pincel, tinta con contorno por fuera, color y el resplandor de sus faroles, con fondo transparente."""
import sys

import numpy as np

from acabado import abre, cerdas, color, guarda, linea, nitido, pincel, por_fuera, resplandor, sin_sueltos, sin_vacio, tinta

SUELO, PASTO, MATA, COPA, HELECHO, HOJAS, PETALO, NIEVE, COSTILLA, FAROL, FOQUITO, LLAMA, AGUA, PELOTA, RED = 900, 901, 902, 903, 904, 905, 906, 907, 913, 914, 916, 917, 918, 919, 920
FOLLAJE = (SUELO, PASTO, MATA, COPA, HELECHO, HOJAS, PETALO, NIEVE, AGUA, RED)
LISOS = (921, 922)                                             # fuste estriado y cortina: sus pliegues van en la pintura, no en tinta

base, salida = sys.argv[1], sys.argv[2]
img, alfa, normal, hondo, indice = abre(base)
u = alfa.shape[1] / 2048

alfa, indice = sin_sueltos(alfa, indice)
img = sin_vacio(img, alfa)
img = pincel(img, 3.6 * u + .6, .80)
img = nitido(img, .8, 2.0 * u)
img = cerdas(img, .025, int(16 * u) + 3, 1.4 * u + .3)

dentro = np.where(indice == COSTILLA, FAROL, indice)          # cada farol lleva un solo contorno
fuerte, fina = tinta(normal, hondo, dentro, 3.4 * u + .3, .55, .035, FOLLAJE + LISOS, (SUELO, PASTO, MATA), contacto=0)
hojas, _ = tinta(normal, hondo, indice, 2.0 * u + .3, 9, .006)
img = linea(img, fina, .60)
img = linea(img, hojas * np.isin(indice, (COPA, HOJAS, PETALO)), .7, .3)
img = linea(img, hojas * np.isin(indice, (MATA, HELECHO, RED)), .35, .3)
img = linea(img, fuerte * ~np.isin(indice, (PASTO, MATA, RED)), .88, .28)
img = color(np.clip(img, 0, 1)**.82, 1.0, 1.02, sombra=(.05, .04, .06), luz=(.02, .01, .01))
img, alfa = por_fuera(img, alfa, indice, FOLLAJE[1:], 5.4 * u + .4, max(2.0, 2.6 * u + .3), (PASTO, MATA))
img, tibio = resplandor(img, np.isin(indice, (COSTILLA, FAROL, FOQUITO, LLAMA)), '#ffc65a', u)
img, frio = resplandor(img, indice == PELOTA, '#8ff0ff', u)
guarda(salida, img, np.maximum(alfa, .55 * np.maximum(tibio, frio)))
