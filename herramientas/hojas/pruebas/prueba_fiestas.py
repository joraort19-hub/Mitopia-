"""Las doce fiestas: una al mes, con su cinta dibujada y la misma lista en el servidor."""
import os
import re
import unittest
import xml.dom.minidom

from comun.sitio import Sitio

from cambios import CARPETA, cintas, fiestas

SITIO = Sitio(os.path.dirname(os.path.dirname(CARPETA)))
LAS_DOCE = fiestas.lee_las_doce()


class LasDoce(unittest.TestCase):
    def test_cada_mes_tiene_la_suya(self):
        """El mes es el de su último día: la de Año Nuevo empieza el 31 de diciembre y es la de enero."""
        self.assertEqual([int(fiesta['hasta'][:2]) for fiesta in LAS_DOCE], list(range(1, 13)))

    def test_cada_una_trae_su_cuento_su_objeto_y_su_tierra(self):
        for fiesta in LAS_DOCE:
            with self.subTest(fiesta['id']):
                self.assertTrue(fiesta['resumen'] and fiesta['objeto']['nombre'] and fiesta['tierra'])
                self.assertEqual(len(fiesta['cuento']), 3)

    def test_en_el_servidor_son_las_mismas(self):
        servidor = SITIO.lee('supabase/v32.0-fiestas.sql')
        for fiesta in LAS_DOCE:
            self.assertRegex(servidor, r"'%s'" % re.escape(fiesta['id']))


class LasCintas(unittest.TestCase):
    def test_estan_al_dia_y_son_dibujos_bien_hechos(self):
        for fiesta in LAS_DOCE:
            with self.subTest(fiesta['id']):
                cinta = SITIO.lee('img/fiestas/cinta-%s.svg' % fiesta['id'])
                self.assertEqual(cinta, cintas.dibuja(fiesta['id'], fiesta['colores']))
                xml.dom.minidom.parseString(cinta)

    def test_no_sobra_ninguna(self):
        self.assertEqual(SITIO.archivos('img/fiestas/cinta-*.svg'), sorted('img/fiestas/cinta-%s.svg' % fiesta['id'] for fiesta in LAS_DOCE))


if __name__ == '__main__':
    unittest.main()
