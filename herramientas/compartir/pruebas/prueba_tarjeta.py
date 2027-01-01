"""La tarjeta: nada cortado ni encimado, el nombre a la vista aunque la recorten, y la del sitio es la de la receta."""
import itertools
import os
import unittest

import numpy as np
from PIL import Image

from cambios import CARPETA, dato, tarjeta
from comun.sitio import Sitio

SITIO = Sitio(os.path.dirname(os.path.dirname(CARPETA)))
RECETA = dato('tarjeta')
ANCHO, ALTO = RECETA['medidas']
LETRERO_DE_ORIGEN = 1296                                # lo que mide de ancho recursos/letrero.webp
PESO_MAXIMO = 300 * 1024                                # con más, algunos chats no la enseñan


class LaTarjeta(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.imagen, cls.cajas = tarjeta.arma(SITIO, RECETA)

    def test_todo_cabe_entero(self):
        for nombre, (izquierda, arriba, derecha, abajo) in self.cajas.items():
            with self.subTest(nombre):
                self.assertGreaterEqual(min(izquierda, arriba), 8)
                self.assertLessEqual(derecha, ANCHO - 8)
                self.assertLessEqual(abajo, ALTO - 8)

    def test_los_mitpets_no_se_enciman_entre_si(self):
        mitpets = {nombre: caja for nombre, caja in self.cajas.items() if nombre != 'letrero'}
        for (uno, a), (otro, b) in itertools.combinations(mitpets.items(), 2):
            with self.subTest('%s y %s' % (uno, otro)):
                self.assertLess(min(a[2], b[2]) - max(a[0], b[0]), 12)

    def test_el_nombre_cabe_en_un_recorte_en_cuadro(self):
        izquierda = self.cajas['letrero'][0]
        escala = RECETA['letrero']['ancho'] / LETRERO_DE_ORIGEN
        desde, hasta = (izquierda + orilla * escala for orilla in RECETA['letrero']['nombre'])
        self.assertGreater(desde, (ANCHO - ALTO) / 2)
        self.assertLess(hasta, (ANCHO + ALTO) / 2)

    def test_la_del_sitio_es_esta(self):
        with Image.open(SITIO.ruta(RECETA['archivo'])) as publicada:
            self.assertEqual(publicada.size, (ANCHO, ALTO))
            distancia = np.abs(np.asarray(publicada, np.int16) - np.asarray(self.imagen, np.int16)).mean()
        self.assertLess(distancia, 4, 'compartir.jpg no es la de la receta: corre «tarjeta» y después «paginas»')
        self.assertLess(os.path.getsize(SITIO.ruta(RECETA['archivo'])), PESO_MAXIMO)


if __name__ == '__main__':
    unittest.main()
