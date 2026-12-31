"""Los nombres nuevos con su artículo, el lema y lo que se dice de los dibujos."""
import os
import unittest

from comun.sitio import Sitio

import cambios
from cambios import dato, nombres, revisa, textos

SITIO = Sitio(os.path.dirname(os.path.dirname(cambios.CARPETA)))


class LosNombres(unittest.TestCase):
    CASOS = {
        'Lánzale una moneda al Árbol del Dinero.': 'Lánzale una moneda a la Rama que Regala.',
        'Los regalos del Árbol del Dinero': 'Los regalos de la Rama que Regala',
        'El Árbol de donaciones tiene regalos': 'La Rama que Regala tiene regalos',
        'Baña a tu Mitpet en la Piscina Arcoíris': 'Baña a tu Mitpet en la Poza de los Tintes',
        'junto a la Piscina': 'junto a la Poza',
        'para la <a href="fuente.html">Piscina Arcoíris</a>': 'para la <a href="fuente.html">Poza de los Tintes</a>',
        'la sala de los Caracoles de colección': 'el Caracolario',
        'Ve a la sala de los Caracoles de colección': 'Ve al Caracolario',
        'Caracoles de colección · Coralina': 'Caracolario · Coralina',
    }

    def test_llevan_el_articulo_que_les_toca(self):
        for antes, ahora in self.CASOS.items():
            with self.subTest(antes):
                self.assertEqual(nombres.renombra(antes), ahora)
                self.assertEqual(nombres.renombra(ahora), ahora)

    def test_no_toca_el_codigo_ni_el_mueble(self):
        for igual in ('abrePiscina(1)', 'puesto.html?en=coralina-caracoles-de-coleccion', 'Vitrina de caracoles de colección'):
            with self.subTest(igual):
                self.assertEqual(nombres.renombra(igual), igual)

    def test_dice_donde_queda_uno_viejo(self):
        self.assertEqual(nombres.pendientes('a <b>Piscina Arcoíris</b> z'), ['a <b>Piscina Arcoíris</b> z'])
        self.assertEqual(nombres.pendientes('la Poza de los Tintes'), [])


class LoQueSeDice(unittest.TestCase):
    def test_el_revisor_conoce_las_frases_que_se_quitaron(self):
        for viejo in (textos._PIE[0], textos._TERMINOS[0], textos._CREDITOS[0][0]):
            with self.subTest(viejo[:40]):
                self.assertRegex(viejo, revisa.DICE_TODO_ORIGINAL)

    def test_las_frases_nuevas_pasan(self):
        for nuevo in (textos._PIE[1], textos._TERMINOS[1], *(nuevo for _, nuevo in textos._CREDITOS), 'el tamaño original', 'Dibujo original de la tienda'):
            with self.subTest(nuevo[:40]):
                self.assertNotRegex(nuevo, revisa.DICE_TODO_ORIGINAL)

    def test_el_lema_esta_junto_al_logo_de_todas_las_paginas(self):
        lema = dato('identidad')['lema']
        for pagina in SITIO.archivos('*.html'):
            html = SITIO.lee(pagina)
            if 'class="logo"' in html:
                with self.subTest(pagina):
                    self.assertRegex(html, 'class="logo"[^>]* aria-label="[^"]*%s' % lema)


if __name__ == '__main__':
    unittest.main()
