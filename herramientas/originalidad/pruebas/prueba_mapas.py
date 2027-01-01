"""Los mapas: el parche se reconoce, el que JROV dibujó de nuevo queda entero, la noche sale del día y cada zona queda en su lugar nuevo."""
import os
import unittest

import numpy as np
from PIL import Image

from comun.parches import ParcheNoAplica
from comun.sitio import Sitio

import cambios
from cambios import dato, mapas, noche, zonas

SITIO = Sitio(os.path.dirname(os.path.dirname(cambios.CARPETA)))
PLACA = (253, 243, 214)            # el color de un letrero del Centro
PAGINA = ('<map><area data-etq="1|2|30|28|14" shape="rect" coords="0,0,9,9" href="banco.html" alt="Banco">'
          '<area shape="rect" coords="5,5,8,8" href="casa.html?en=isla" alt="Casitas"></map>')


def _abre(relativa: str, modo: str = 'RGB') -> Image.Image:
    with Image.open(SITIO.ruta(relativa)) as imagen:
        return imagen.convert(modo)


class ElParche(unittest.TestCase):
    def setUp(self):
        self.parche = Image.new('RGBA', (8, 8), (0, 0, 0, 0))
        self.parche.paste((200, 40, 40, 255), (2, 2, 6, 6))

    def test_se_reconoce_aunque_se_haya_guardado_con_perdida(self):
        mapa = Image.new('RGB', (40, 40), (90, 160, 90))
        self.assertFalse(mapas.ya_esta(mapa, self.parche, (10, 10)))
        mapa.paste((203, 38, 43), (12, 12, 16, 16))
        self.assertTrue(mapas.ya_esta(mapa, self.parche, (10, 10)))

    def test_no_se_da_por_puesto_si_falta_un_retoque_chico(self):
        parche = Image.new('RGBA', (160, 160), (90, 160, 90, 255))
        mapa = parche.convert('RGB')
        parche.paste((200, 40, 40, 255), (64, 64, 76, 76))
        self.assertFalse(mapas.ya_esta(mapa, parche, (0, 0)))
        mapa.paste((200, 40, 40), (64, 64, 76, 76))
        self.assertTrue(mapas.ya_esta(mapa, parche, (0, 0)))


class ElMapaNuevo(unittest.TestCase):
    """Uno que JROV dibujó de nuevo y no mide 3 a 2."""

    def test_en_el_marco_de_tres_a_dos_se_ve_entero_y_sin_franjas_lisas(self):
        mapa = Image.new('RGB', (1600, 900), (40, 120, 200))
        mapa.paste((250, 60, 60), (0, 0, 80, 900))               # lo que está en sus dos orillas no se corta
        mapa.paste((60, 250, 60), (1520, 0, 1600, 900))
        copia = mapas.a_tres_medios(mapa, 960)
        self.assertEqual(copia.size, (960, 640))
        self.assertGreater(copia.getpixel((10, 320))[0], 200)
        self.assertGreater(copia.getpixel((950, 320))[1], 200)
        self.assertGreater(copia.getpixel((480, 5))[2], 150, 'arriba va el mismo mapa, no una franja negra')

    def test_la_pagina_le_guarda_su_alto(self):
        pagina = '<img src="img/ciudad-x.webp" srcset="img/ciudad-x-480.webp 480w" width="960" height="640" alt="X"><img src="img/otra.webp" width="960" height="640">'
        nueva = mapas.con_su_alto(pagina, 'ciudad-x', Image.new('RGB', (1920, 1080)))
        self.assertIn('width="960" height="540" alt="X"', nueva)
        self.assertIn('img/otra.webp" width="960" height="640"', nueva)

    def test_sin_la_carpeta_de_jrov_no_se_toca(self):
        for nombre, retoque in dato('mapas').items():
            if 'original' in retoque:
                self.assertFalse(mapas.pon(SITIO, nombre, retoque), nombre)


class LaNoche(unittest.TestCase):
    def test_oscurece_el_dia_enciende_las_luces_y_deja_los_letreros(self):
        dia = np.full((60, 120, 3), (150, 190, 110), np.uint8)
        dia[5:25, 5:25] = (255, 220, 60)                         # una ventana encendida
        dia[30:50, 60:110] = PLACA                               # un letrero
        de_noche = np.asarray(noche.de_noche(Image.fromarray(dia), [zonas.Letrero(30, 15, 25, 10, 2)], escala=2)).astype(int)
        self.assertLess(de_noche[50, 20].sum(), 300)
        self.assertGreater(de_noche[15, 15].sum(), 450)
        self.assertEqual(de_noche[40, 85].tolist(), list(PLACA))


class LasZonas(unittest.TestCase):
    def test_se_mueve_la_que_se_pide_y_lo_demas_queda_igual(self):
        nueva = zonas.acomoda(PAGINA, {'banco.html': {'caja': [4, 5, 60, 70], 'letrero': [7.5, 8, 30, 28, 14]}, 'casa.html': {'caja': [1, 1, 2, 2]}})
        self.assertIn('data-etq="7.5|8|30|28|14" shape="rect" coords="4,5,60,70" href="banco.html" alt="Banco"', nueva)
        self.assertIn('coords="1,1,2,2" href="casa.html?en=isla"', nueva)
        self.assertEqual(zonas.letreros_de(nueva), [zonas.Letrero(7.5, 8, 30, 28, 14)])

    def test_el_letrero_que_es_otra_zona_se_mueve_solo(self):
        pagina = ('<area data-rotulo data-etq="1|2|30|28|4" shape="rect" coords="1,2,31,30" href="juegos.html?en=a"><area data-etq="1|2|30|28|4" shape="rect" '
                  'coords="0,0,9,9" href="juegos.html?en=a"><area data-etq="7|7|7|7|4" shape="rect" coords="5,5,8,8" href="juegos.html?en=b">')
        self.assertEqual(zonas.acomoda(pagina, {'juegos.html?en=a': {'letrero': [3, 4, 30, 28, 4]}}),
                         pagina.replace('1|2|30|28|4', '3|4|30|28|4').replace('coords="1,2,31,30"', 'coords="3,4,33,32"'))

    def test_avisa_si_el_mapa_no_tiene_esa_zona(self):
        with self.assertRaises(ParcheNoAplica):
            zonas.acomoda(PAGINA, {'volcan.html': {'caja': [0, 0, 1, 1]}})


class EsteSitio(unittest.TestCase):
    def test_cada_mapa_ya_tiene_su_retoque(self):
        for nombre, retoque in dato('mapas').items():
            if 'parche' not in retoque:
                continue
            with self.subTest(nombre):
                parche = Image.open(os.path.join(cambios.CARPETA, 'recursos', 'mapas', retoque['parche'] + '.webp')).convert('RGBA')
                self.assertTrue(mapas.ya_esta(_abre('img/%s-2x.webp' % nombre), parche, tuple(retoque['esquina'])))

    def test_cada_mapa_mide_en_su_pagina_lo_que_mide_de_verdad(self):
        for nombre in dato('mapas'):
            with self.subTest(nombre):
                ancho, alto = _abre('img/%s.webp' % nombre).size
                pagina = SITIO.lee({'mapa-central': 'mapa'}.get(nombre, nombre) + '.html')
                self.assertRegex(pagina, r'<img src="img/%s\.webp"[^>]* width="%d" height="%d"' % (nombre, ancho, alto))

    def test_los_que_no_miden_tres_a_dos_tienen_su_copia(self):
        for nombre in dato('mapas'):
            if nombre == 'mapa-central':
                continue
            ancho, alto = _abre('img/%s.webp' % nombre).size
            with self.subTest(nombre):
                self.assertEqual(abs(ancho / alto - 3 / 2) > .01, os.path.exists(SITIO.ruta('img/%s-3x2.webp' % nombre)))

    def test_las_zonas_estan_al_dia_y_ningun_letrero_tapa_a_otro(self):
        for pagina, lugares in dato('zonas').items():
            texto = SITIO.lee(pagina)
            self.assertEqual(zonas.acomoda(texto, lugares), texto)
            letreros = sorted(set(zonas.letreros_de(texto)))
            for i, uno in enumerate(letreros):
                for otro in letreros[i + 1:]:
                    aparte = (uno.x + uno.ancho <= otro.x or otro.x + otro.ancho <= uno.x or uno.y + uno.alto <= otro.y or otro.y + otro.alto <= uno.y)
                    self.assertTrue(aparte, (uno, otro))

    def test_cada_letrero_esta_pintado_donde_dice_la_pagina(self):
        mapa = np.asarray(_abre('img/isla-2x.webp')).astype(int)
        for letrero in zonas.letreros_de(SITIO.lee('isla.html')):
            izquierda, arriba, derecha, abajo = (round(v * 2) for v in (letrero.x, letrero.y, letrero.x + letrero.ancho, letrero.y + letrero.alto))
            medio = slice((arriba + abajo) // 2 - 8, (arriba + abajo) // 2 + 8)
            with self.subTest(letrero):
                for orilla in (slice(izquierda + 6, izquierda + 14), slice(derecha - 14, derecha - 6)):
                    self.assertLess(np.abs(mapa[medio, orilla] - PLACA).mean(), 12)
                self.assertLess(mapa[arriba:abajo, izquierda:derecha].sum(axis=2).min(), 150)          # su letra


if __name__ == '__main__':
    unittest.main()
