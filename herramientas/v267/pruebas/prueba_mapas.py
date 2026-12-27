"""La marca que lleva la página de cada mapa, y que las recetas hablen de su página de verdad."""
import os
import unittest

from comun import parches

from cambios import mapas

SITIO = os.path.dirname(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))
CAJA = '<div class="mapa isla-m">'
# Lo que la página del mapa trae en los dos lugares que toca el paso, con lo justo alrededor.
PAGINA = '<main>' + CAJA + '<div class="lienzo"><img usemap="#m-isla"></div></div></main><script src="portal.js"></script>'


class MapasConProfundidad(unittest.TestCase):
    def setUp(self):
        self.pagina = mapas.marca_la_pagina(PAGINA, 'isla', CAJA, 0.1)

    def test_la_caja_del_mapa_queda_marcada_con_su_mapa_y_su_cielo(self):
        self.assertIn('<div class="mapa isla-m" data-vivo="isla" data-cielo="0.1"><div class="lienzo">', self.pagina)

    def test_el_guion_se_pide_despues_del_portal_y_sin_detener_la_carga(self):
        self.assertIn('<script src="portal.js"></script><script src="mapa-vivo.js" defer></script>', self.pagina)

    def test_correr_dos_veces_deja_lo_mismo(self):
        self.assertEqual(mapas.marca_la_pagina(self.pagina, 'isla', CAJA, 0.1), self.pagina)

    def test_si_la_pagina_cambio_de_forma_el_error_dice_que_cambio_no_entro(self):
        with self.assertRaisesRegex(parches.ParcheNoAplica, 'marca la caja del mapa'):
            mapas.marca_la_pagina(PAGINA.replace('isla-m', 'isla-mapa'), 'isla', CAJA, 0.1)

    def test_cada_mapa_de_la_lista_tiene_su_receta_con_pagina_y_cielo(self):
        for mapa in mapas.MAPAS:
            receta = mapas.lee_la_receta(mapa)
            self.assertEqual(receta['mapa'], mapa)
            self.assertTrue(receta['pagina'].endswith('.html'))
            self.assertTrue(0 <= receta['cielo'] < 1)

    def test_lo_que_una_receta_da_por_acostado_es_una_zona_de_su_pagina(self):
        for mapa in mapas.MAPAS:
            receta = mapas.lee_la_receta(mapa)
            with open(os.path.join(SITIO, receta['pagina']), encoding='utf-8') as archivo:
                pagina = archivo.read()
            for destino in receta['relieve']['acostados']:
                self.assertIn('href="%s"' % destino, pagina, mapa)


if __name__ == '__main__':
    unittest.main()
